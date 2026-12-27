"""The shape of the code, held by tests: which way imports point, who may talk to Anki, how big a module may get.

The rules and the reasons: docs/adr/0022, 0023; requirement ids: changes/001-one-way, 002-planner, 003-core.
"""
from __future__ import annotations

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYERS = ("trellis", "planner", "scripts")          # a module may import its own layer and the ones to its left
OUTSIDE_THE_PROJECT = {"scripts/reposition_new.py", "scripts/rename_decks.py"}  # run with Anki's own library, without this one
BIGGEST, LONGEST_FUNCTION = 500, 80   # lines
# planner/ is cut into layers; a module may import its own layer and the ones listed here (PL-1, changes/002-planner).
# `quick` writes to Anki itself (push, the waiting deck), so it may use `apply`.
PLANNER_MAY_IMPORT = {
    "model": set(),
    "inputs": {"model"},
    "decide": {"model", "inputs"},
    "apply": {"model", "inputs", "decide"},
    "report": {"model", "inputs", "decide"},
    "quick": {"model", "inputs", "apply"},
    "questions": {"model", "inputs"},
}
PLANNER_STEPS = {"planner.quick_day"}   # steps in order for more than one command: above the layers, used by scripts only
PLANNER_MODULE_LINES = 400


def modules() -> dict[str, Path]:
    found = {}
    for layer in LAYERS:
        for path in sorted((ROOT / layer).rglob("*.py")):
            name = ".".join(path.relative_to(ROOT).with_suffix("").parts)
            found[name.removesuffix(".__init__")] = path
    return found


def imports(name: str, path: Path, known: dict[str, Path]) -> set[str]:
    """Every module of the project that `path` imports, at the top or inside a function."""
    package = name.split(".") if path.name == "__init__.py" else name.split(".")[:-1]
    out: set[str] = set()
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            wanted = [alias.name for alias in node.names]
        elif isinstance(node, ast.ImportFrom):
            base = package[: len(package) - node.level + 1] if node.level else []
            module = ".".join([*base, *([node.module] if node.module else [])])
            wanted = [f"{module}.{alias.name}" for alias in node.names]
            wanted = [w if w in known or f"scripts.{w}" in known else module for w in wanted]
        else:
            continue
        for target in wanted:
            out |= {t for t in (target, f"scripts.{target}") if t in known and t != name}   # scripts import each other by bare name
    return out


def graph() -> dict[str, set[str]]:
    known = modules()
    return {name: imports(name, path, known) for name, path in known.items()}


def cycles(edges: dict[str, set[str]]) -> list[list[str]]:
    """The groups of modules that can all reach each other (Tarjan)."""
    index: dict[str, int] = {}
    low: dict[str, int] = {}
    stack: list[str] = []
    found = []

    def visit(v: str) -> None:
        index[v] = low[v] = len(index)
        stack.append(v)
        for w in sorted(edges[v]):
            if w not in index:
                visit(w)
                low[v] = min(low[v], low[w])
            elif w in stack:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            group = [stack.pop()]
            while group[-1] != v:
                group.append(stack.pop())
            if len(group) > 1:
                found.append(sorted(group))

    for v in edges:
        if v not in index:
            visit(v)
    return found


def defined(path: Path) -> set[str]:
    """The names a module has at its top level."""
    names: set[str] = set()

    def bind(target: ast.AST) -> None:
        names.update(n.id for n in ast.walk(target) if isinstance(n, ast.Name))

    def read(body: list[ast.stmt]) -> None:
        for node in body:
            if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
                names.add(node.name)
            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                names.update((a.asname or a.name).split(".")[0] for a in node.names)
            elif isinstance(node, ast.Assign):
                for target in node.targets:
                    bind(target)
            elif isinstance(node, (ast.AnnAssign, ast.For, ast.With)):
                bind(node)
            for part in ("body", "orelse", "finalbody"):
                if isinstance(node, (ast.If, ast.Try, ast.For, ast.With)):
                    read(getattr(node, part, []))
    read(ast.parse(path.read_text(encoding="utf-8")).body)
    return names


def test_every_name_taken_from_another_module_exists():
    """Scripts import late, inside functions, so a renamed function would only be missed when the command runs."""
    known = modules()
    have = {name: defined(path) for name, path in known.items()}
    missing = []
    for name, path in known.items():
        tree = ast.parse(path.read_text(encoding="utf-8"))
        package = name.split(".") if path.name == "__init__.py" else name.split(".")[:-1]
        alias: dict[str, str] = {}
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for a in node.names:
                    target = next((t for t in (a.name, f"scripts.{a.name}") if t in known), None)
                    if target and (a.asname or "." not in a.name):
                        alias[a.asname or a.name] = target
            elif isinstance(node, ast.ImportFrom):
                base = package[: len(package) - node.level + 1] if node.level else []
                module = ".".join([*base, *([node.module] if node.module else [])])
                for a in node.names:
                    if f"{module}.{a.name}" in known:
                        alias[a.asname or a.name] = f"{module}.{a.name}"
                    else:
                        target = next((t for t in (module, f"scripts.{module}") if t in known), None)
                        if target and a.name != "*" and a.name not in have[target]:
                            missing.append(f"{name} takes {a.name} from {target}")
        for node in ast.walk(tree):
            if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id in alias:
                target = alias[node.value.id]
                if node.attr not in have[target] and f"{target}.{node.attr}" not in known and not node.attr.startswith("__"):
                    missing.append(f"{name}:{node.lineno} uses {target}.{node.attr}")
    assert missing == []


def test_the_graph_sees_lazy_and_relative_imports():
    edges = graph()
    assert "trellis.skeleton" in edges["trellis.cards"] or "trellis.skeleton" in edges["trellis.build"]
    assert len(edges) > 100


def test_DP_1_the_library_knows_nothing_of_its_callers():
    wrong = [(a, b) for a, targets in graph().items() for b in targets
             if LAYERS.index(b.split(".")[0]) > LAYERS.index(a.split(".")[0])]
    assert wrong == []
    edits = [str(p.relative_to(ROOT)) for p in (ROOT / "trellis").rglob("*.py") if "sys.path.insert" in p.read_text(encoding="utf-8")]
    assert edits == []


def test_DP_2_no_cycles():
    assert cycles(graph()) == []


def test_DP_3_one_client_for_anki():
    """The port is how a private client gives itself away."""
    have = [str(p.relative_to(ROOT)) for p in modules().values() if ":8765" in p.read_text(encoding="utf-8")]
    assert have == ["trellis/anki.py"]


# Known big modules, each with today's size as its ceiling. The list may only shrink: take a module off it when it is under BIGGEST.
OVER_BIGGEST = {
    "trellis/ingest.py": 585,
}


def test_CO_3_no_giant_modules():
    sizes = {str(p.relative_to(ROOT)): len(p.read_text(encoding="utf-8").splitlines()) for p in modules().values()}
    unlisted = {f: n for f, n in sizes.items() if n > BIGGEST and f not in OVER_BIGGEST}
    grown = {f: (sizes[f], ceiling) for f, ceiling in OVER_BIGGEST.items() if sizes.get(f, 0) > ceiling}
    shrunk = [f for f in OVER_BIGGEST if sizes.get(f, 0) <= BIGGEST]
    assert unlisted == {}, f"over {BIGGEST} lines: split them, or (for a known one) list them with today's size"
    assert grown == {}, "a listed module grew past its ceiling"
    assert shrunk == [], f"under {BIGGEST} lines: take them off OVER_BIGGEST"


# The known long function with its length as its ceiling; the list may only shrink. `run` is one page of HTML as a template.
OVER_LONGEST = {"trellis/kit/build_report_html.py:run": 126}


def test_CO_6_no_function_does_everything():
    lengths = {}
    for path in modules().values():
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                lengths[f"{path.relative_to(ROOT)}:{node.name}"] = node.end_lineno - node.lineno + 1
    unlisted = {f: n for f, n in lengths.items() if n > LONGEST_FUNCTION and f not in OVER_LONGEST}
    grown = {f: (lengths[f], ceiling) for f, ceiling in OVER_LONGEST.items() if lengths.get(f, 0) > ceiling}
    shrunk = [f for f in OVER_LONGEST if lengths.get(f, 0) <= LONGEST_FUNCTION]
    assert unlisted == {}, f"over {LONGEST_FUNCTION} lines: name its steps"
    assert grown == {}, "a listed function grew past its ceiling"
    assert shrunk == [], f"under {LONGEST_FUNCTION} lines: take them off OVER_LONGEST"


def planner_layer(name: str) -> str:
    parts = name.split(".")
    return parts[1] if parts[0] == "planner" and len(parts) > 2 else ""


def test_PL_1_each_layer_of_the_planner_imports_only_what_is_to_its_left():
    edges = graph()
    inside = {name: targets for name, targets in edges.items() if name.startswith("planner.")}
    assert any(planner_layer(n) == "model" for n in inside) and any(planner_layer(n) == "inputs" for n in inside)
    wrong = []
    for name, targets in inside.items():
        layer = planner_layer(name)
        if not layer and name not in PLANNER_STEPS and name.removeprefix("planner.") not in PLANNER_MAY_IMPORT:   # a layer's own __init__
            wrong.append(f"{name} is in no layer")
        if layer and layer not in PLANNER_MAY_IMPORT:
            wrong.append(f"{name} is in a layer the table does not know")
        for target in targets:
            other = planner_layer(target)
            if layer and other and other != layer and other not in PLANNER_MAY_IMPORT.get(layer, set()):
                wrong.append(f"{name} imports {target}")
            if layer and target in PLANNER_STEPS:
                wrong.append(f"{name} imports {target}, which stands above the layers")
    assert wrong == []


def test_PL_1_the_planner_is_not_reached_from_the_library_nor_does_it_reach_a_script():
    wrong = [(a, b) for a, targets in graph().items() for b in targets
             if (a.startswith("planner") and b.startswith("scripts")) or (a.startswith("trellis") and b.startswith("planner"))]
    assert wrong == []


def test_PL_2_what_decides_reads_and_writes_nothing():
    """`model` and `decide` get values and give values: no file, no Anki, no clock, no program."""
    outside = {"open", "read_text", "write_text", "read_bytes", "write_bytes", "now", "today", "time", "environ", "getenv", "run", "Popen", "invoke",
               "cards_info", "notes_info", "exists", "glob", "rglob", "mkdir", "unlink", "print"}
    wrong = []
    for name, path in modules().items():
        if planner_layer(name) not in ("model", "decide"):
            continue
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            used = node.func if isinstance(node, ast.Call) else node if isinstance(node, ast.Attribute) and node.attr == "environ" else None
            word = getattr(used, "attr", getattr(used, "id", None))
            if word in outside:
                wrong.append(f"{name}:{node.lineno} {word}")
    assert wrong == []


def test_the_planner_stays_in_small_modules():
    sizes = {name: len(path.read_text(encoding="utf-8").splitlines()) for name, path in modules().items() if name.startswith("planner")}
    assert {name: n for name, n in sizes.items() if n > PLANNER_MODULE_LINES} == {}


def test_the_planner_gets_every_path_of_sources_local_from_config():
    stray = []
    for name, path in modules().items():
        if not name.startswith("planner") or name == "planner.inputs.config":
            continue
        tree = ast.parse(path.read_text(encoding="utf-8"))
        docstrings = {id(n.body[0].value) for n in ast.walk(tree)
                      if isinstance(n, (ast.Module, ast.FunctionDef, ast.ClassDef)) and n.body and isinstance(n.body[0], ast.Expr)}
        stray += [f"{name}:{n.lineno}" for n in ast.walk(tree)
                  if isinstance(n, ast.Constant) and isinstance(n.value, str) and "sources/local" in n.value and id(n) not in docstrings]
    assert stray == []


def test_study_plan_is_the_order_of_its_steps_and_a_command_line_and_nothing_more():
    assert len((ROOT / "scripts/study_plan.py").read_text(encoding="utf-8").splitlines()) < 140  # the order of the steps; each follow-up job is a small function of its own


# markup that must stay byte for byte as Anki and the page get it (JS, CSS and SVG inside a string): the only lines over the limit
LONG_LINES_KEPT = {"planner/quick/preview.py": 2, "planner/model/backs.py": 1, "planner/report/svg.py": 1}


def test_planner_lines_stay_within_140_characters():
    long = {}
    for name, path in modules().items():
        if name.startswith("planner") or name == "study_plan":
            n = sum(1 for line in path.read_text(encoding="utf-8").splitlines() if len(line) > 140)
            if n:
                long[str(path.relative_to(ROOT))] = n
    assert long == LONG_LINES_KEPT
