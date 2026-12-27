"""Writers work in chunks: a todo file names the source cards or problems to write questions for, the writers' part files answer it, a
review checks the parts against the todo file and merges them, and only a verified chunk is imported."""
from __future__ import annotations

import collections
import datetime
import json
import re
from pathlib import Path
from typing import Callable

from trellis.anki import invoke

from ..inputs import config
from ..inputs import sources as source_inputs
from ..model.backs import lc_number, plain
from .backs import done
from .bank import HOME, SETS, SHOWN, AlgorithmTree, authored, records, source_cards
from .importing import import_sourced
from .lint import lint_file, lint_from_sources, say

EXCERPT = {"front": 1200, "back": 1800}   # what a writer sees of each side: whole cards (writers did not open cut-off ones)
GENERIC = {"基础", "进阶", "其他", "综合应用", "进阶（选做）", "遍历", "搜索", "思维题", "基础题"}   # leaf names that are not technique names


def plan_order(algorithm: AlgorithmTree) -> list[tuple[str, tuple]]:
    """Every tree problem once, in the order the plan studies them: the core problems first, a round taking one more
    problem from every leaf (most asked first), two lists alternating. -> [(slug, leaf path)]"""
    out, seen = [], set()
    for only in (algorithm.core, None):
        per_list = [[(leaf.path, [s for s in leaf.problems if only is None or s in only]) for leaf in leaves] for leaves in algorithm.lists]
        for r in range(max((len(p) for leaves in per_list for _, p in leaves), default=0)):
            rows = [[(p[r], path) for path, p in leaves if r < len(p)] for leaves in per_list]
            rows = [row for row in rows if row]
            for a in range(0, len(rows), 2):   # two lists at a time, one problem each in turn
                pair = rows[a:a + 2]
                for k in range(max(map(len, pair))):
                    for row in pair:
                        if k < len(row) and row[k][0] not in seen:
                            seen.add(row[k][0])
                            out.append(row[k])
    return out


def recog_todo(n: int, algorithm: AlgorithmTree, chunk: int = 0, call: Callable = invoke) -> int:
    """The next `n` tree problems with no recognition question, with what the writer needs: statement and the gist.
    With `chunk`, one file per `chunk` problems (recog-todo-<date>-01.md …), each answered by recog-<date>-01.json."""
    tree = {c["slug"]: (num, c) for num, c in source_inputs.tree_cards(call).items()}
    have = {lc_number(q.get("title", "")) for q in records(SETS["recog"].questions)}
    rows = [(slug, path) for slug, path in plan_order(algorithm) if slug in tree and tree[slug][0] not in have][:n]
    today = str(datetime.date.today())
    parts = [rows[i:i + chunk] for i in range(0, len(rows), chunk)] if chunk else [rows]
    for k, part in enumerate(parts, 1):
        tail = f"-{k:02d}" if chunk else ""
        lines = [f"# 模式识别：{len(part)} 道题\n",
                 "按 research/agents/daily-quiz.md 的「模式识别」一节，每题写一道识别题，**保持下面的顺序**，写进 "
                 f"{SHOWN}/recog-{today}{tail}.json。\n"]
        for slug, path in part:
            num, card = tree[slug]
            front = plain(re.sub(r'<span class="meta">.*?</span>', " ｜ ", card["front"], flags=re.S), 260)
            gist = plain(card["back"].split("</p>")[0], 160)
            lines.append(f"- topic: leetcode-tree::{slug}\n  - 题目：{front}\n  - 所在叶子（不要写进题目）：{' › '.join(path)}\n  - 解法要点：{gist}")
        (HOME / f"recog-todo-{today}{tail}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(rows)} problems -> {len(parts)} file(s) {SHOWN}/recog-todo-{today}*.md")
    return 0


def _todo_entries(todo: Path) -> list[dict]:
    out = []
    for block in re.split(r"\n(?=- topic: )", todo.read_text(encoding="utf-8")):
        m = re.match(r"- topic: (\S+)\n  - 题目：(LC \d+)[^\n]*\n  - 所在叶子（不要写进题目）：([^\n]*)", block)
        if m:
            out.append({"topic": m.group(1), "lc": m.group(2), "leaf": [x.strip() for x in m.group(3).split("›")]})
    return out


def _parts(kind: str, nn: str) -> tuple[list[Path], list[dict]]:
    parts = sorted(HOME.glob(f"{kind}-bulk-{nn}.part*.json"))
    return parts, [q for p in parts for q in json.loads(p.read_text(encoding="utf-8"))]


def _show(qs: list[dict]) -> None:
    for i, q in enumerate(qs, 1):
        right = q["correct"] if isinstance(q["correct"], list) else [q["correct"]]
        print(f"{i}. {q['title']} ｜ {q.get('statement', '')} ｜ {q['question']}")
        print("   ✓ " + " + ".join(q["options"][k] for k in right) + " ✗ " + " / ".join(o for k,
                o in enumerate(q["options"]) if k not in right))
        print(f"   why: {q['why']} 〔{q['point']}〕")


def _longest(single: list[dict]) -> int:
    return sum(1 for q in single if len(q["options"][q["correct"]]) > max(len(o) for k, o in enumerate(q["options"]) if k != q["correct"]))


def _merge(kind: str, nn: str, qs: list[dict]) -> None:
    out = authored(f"{kind}-bulk-{nn}.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(qs, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"merged -> {out.relative_to(config.ROOT)}")


def review_recog(nn: str, show: bool = False) -> int:
    """Check one chunk of recognition questions written by a card agent against its todo file, and merge its parts when clean.

    Every problem answered once, in order, with the entry's topic and LC number; the importer's lint (per question and the length tell
    over the file); no option repeated as filler across the chunk more than a few times. Leaf words on the front are listed as notes.
    The reading itself (is each wrong option really wrong?) stays with the orchestrator: `show`."""
    todo = next(iter(sorted(HOME.glob(f"recog-todo-*-{nn}.md"))), None)
    if not todo:
        print(f"no todo file for chunk {nn}")
        return 2
    want = _todo_entries(todo)
    parts, qs = _parts("recog", nn)
    problems, notes = [], []   # notes: worth a look, not blocking (a tree problem has to say 二叉树)
    if [q.get("topic") for q in qs] != [e["topic"] for e in want]:
        got, need = [q.get("topic") for q in qs], [e["topic"] for e in want]
        missing = [t for t in need if t not in got]
        extra = [t for t in got if t not in need]
        problems.append(f"topics differ from the todo file: {len(qs)} written, {len(want)} wanted; missing {missing[:5]}, "
                        f"extra {extra[:5]}{'' if missing or extra else ' (same set, different order)'}")
    by_topic = {e["topic"]: e for e in want}
    for i, q in enumerate(qs, 1):
        e = by_topic.get(q.get("topic"))
        if not e:
            continue
        if not q.get("title", "").startswith(e["lc"] + " "):
            problems.append(f"{i}: title {q.get('title', '')[:24]!r} is not {e['lc']}")
        front = q.get("statement", "") + q.get("question", "")
        for name in e["leaf"][1:]:   # the list's own title (链表、二叉树与回溯) names structures, not techniques
            for piece in re.split(r"[（）()/、 ]+", name):
                if len(piece) >= 3 and piece not in GENERIC and piece in front:
                    notes.append(f"{i}: {e['lc']} has a leaf word on the front: {piece!r}")
    for i, err in lint_file(qs):
        problems.append(f"{i + 1 if i >= 0 else 'file'}: {err}")
    filler = collections.Counter(o for q in qs for k, o in enumerate(q.get("options", []))
                                 if k not in (q["correct"] if isinstance(q.get("correct"), list) else [q.get("correct")]))
    for o, n in filler.most_common(5):
        if n > max(4, len(qs) // 20):
            problems.append(f"file: the wrong option {o!r} is used {n} times: filler")
    single = [q for q in qs if isinstance(q.get("correct"), int)]
    print(f"chunk {nn}: {len(qs)} questions in {len(parts)} part(s); {len(qs) - len(single)} multi-select; "
          f"correct option longest in {_longest(single)}/{len(single)}; {len(problems)} problem(s)")
    for p in problems:
        print("  ", p)
    for p in sorted(set(notes)):
        print("   note:", p)
    if show:
        _show(qs)
    if not problems:
        _merge("recog", nn, qs)
    return 1 if problems else 0


# ---------------------------------------------------------------- the sets written from source cards

def status(kind: str, call: Callable = invoke) -> int:
    src, have = source_cards(kind, call), done(kind)
    left = [s for s in src if s["id"] not in have]
    print(f"{kind}: {len(src)} source cards, {len(src) - len(left)} with a question, {len(left)} to write")
    for group in dict.fromkeys(s["group"] for s in src):
        g = [s for s in src if s["group"] == group]
        print(f"  {group or SETS[kind].deck}: {sum(1 for s in g if s['id'] in have)}/{len(g)}")
    return 0


def written(kind: str) -> set[str]:
    """Sources that already have a question in a part file (written, perhaps not imported yet)."""
    out = set()
    for f in HOME.glob(f"{kind}-bulk-*.part*.json"):
        try:
            out |= {q.get("source") for q in json.loads(f.read_text(encoding="utf-8"))}
        except json.JSONDecodeError:
            pass
    return out


def todo(kind: str, chunk: int, start: int = 1, call: Callable = invoke) -> int:
    """Chunk files for the source cards that have no question yet (neither imported nor written), numbered from `start`;
    chunk files below `start` are left as they are."""
    have = set(done(kind)) | written(kind)
    rows = [s for s in source_cards(kind, call) if s["id"] not in have]
    for old in HOME.glob(f"{kind}-todo-[0-9][0-9].md"):
        if int(old.stem[-2:]) >= start:
            old.unlink()
    parts = [rows[i:i + chunk] for i in range(0, len(rows), chunk)]
    for k, part in enumerate(parts, start):
        lines = [f"# {SETS[kind].deck}：{len(part)} 张原卡，每张写一道测试题\n",
                 f"规则见 research/agents/card-test-questions.md。**保持下面的顺序**，写进 {SHOWN}/{kind}-bulk-{k:02d}.part1.json "
                 f"和 part2.json（各一半）。\n"]
        for s in part:
            front = EXCERPT["front"] if s["back"] else EXCERPT["front"] + EXCERPT["back"]   # a cloze card is all front
            lines.append(f"- source: {s['id']}\n  - 位置：{s['crumb'] or s['deck']}\n  - 正面：{plain(s['front'], front)}\n"
                         f"  - 背面：{plain(s['back'], EXCERPT['back']) or '（填空卡：正面已含全部内容）'}")
        (HOME / f"{kind}-todo-{k:02d}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(rows)} source cards -> {len(parts)} file(s) {SHOWN}/{kind}-todo-NN.md, from {start:02d}")
    return 0


def lint_command(kind: str, path: Path) -> int:
    qs = json.loads(path.read_text(encoding="utf-8"))
    bad = lint_from_sources(kind, qs)
    say(bad)
    print(f"{len(qs)} questions pass the lint" if not bad else f"{len({i for i, _ in bad})} of {len(qs)} questions fail the lint")
    return 1 if bad else 0


def review(kind: str, nn: str, show: bool = False) -> int:
    """A chunk's part files against its todo file; merged when clean."""
    want = re.findall(r"^- source: (\S+)", (HOME / f"{kind}-todo-{nn}.md").read_text(encoding="utf-8"), flags=re.M)
    parts, qs = _parts(kind, nn)
    got = [q.get("source") for q in qs]
    problems = []
    if got != want:
        problems.append(f"sources differ from the todo file: {len(got)} written, {len(want)} wanted; missing "
                        f"{[x for x in want if x not in got][:5]}, extra {[x for x in got if x not in want][:5]}"
                        + ("" if set(got) != set(want) else " (same set, different order)"))
    problems += [f"{i + 1 if i >= 0 else 'file'}: {e}" for i, e in lint_from_sources(kind, qs)]
    single = [q for q in qs if isinstance(q.get("correct"), int)]
    print(f"{kind} chunk {nn}: {len(qs)} questions in {len(parts)} part(s); {len(qs) - len(single)} multi-select; "
          f"right option longest in {_longest(single)}/{len(single)}; {len(problems)} problem(s)")
    for p in problems:
        print("  ", p)
    if show:
        _show(qs)
    if not problems:
        _merge(kind, nn, qs)
    return 1 if problems else 0


def _state(kind: str) -> dict:
    f = HOME / f"{kind}-state.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def import_ready(kind: str, call: Callable = invoke) -> int:
    """Import what is ready, in study order: the questions of the verified chunks, group by group, up to the first
    source card that has no verified question yet. New cards take their position from the order they are added in, so
    a later card is never added before an earlier one of its group."""
    pool = {}
    for nn, stage in _state(kind).items():
        f = authored(f"{kind}-bulk-{nn}.json")
        if stage == "verified" and f.exists():
            pool.update({q["source"]: q for q in json.loads(f.read_text(encoding="utf-8"))})
    src, have = source_cards(kind, call), done(kind)
    ready, waiting = [], {}
    for group in dict.fromkeys(s["group"] for s in src):
        for s in (x for x in src if x["group"] == group):
            if s["id"] in have:
                continue
            if s["id"] not in pool:
                waiting[group or SETS[kind].deck] = s["id"]
                break
            ready.append(pool[s["id"]])
    for g, sid in waiting.items():
        print(f"  {g}: waits for {sid}")
    if not ready:
        print(f"{kind}: nothing ready to import")
        return 0
    return import_sourced(kind, ready, update=False, src=src, call=call)


def chunks(kind: str, mark: tuple[str, str] | None = None) -> int:
    """Where each chunk stands: written (part files exist) → verified (marked by the orchestrator once the verifier's
    report is read) → imported (every source of the chunk has a question in Anki). `mark` sets a chunk's stage."""
    state = _state(kind)
    if mark:
        state[mark[0]] = mark[1]
        (HOME / f"{kind}-state.json").write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    have = done(kind)
    line = []
    for f in sorted(HOME.glob(f"{kind}-todo-[0-9][0-9].md")):
        nn = f.stem[-2:]
        want = re.findall(r"^- source: (\S+)", f.read_text(encoding="utf-8"), flags=re.M)
        if want and all(x in have for x in want):
            stage = "imported"
        elif state.get(nn):
            stage = state[nn]
        elif list(HOME.glob(f"{kind}-bulk-{nn}.part*.json")):
            stage = "written"
        else:
            stage = "-"
        line.append(f"{nn}:{stage}")
    print(f"{kind}: " + "  ".join(line))
    return 0
