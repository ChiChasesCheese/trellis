"""The Atlas contract of research/atlas/CONTRACT.md, checked on the synthetic fixture (scripts/atlas_fixture.py)."""

from __future__ import annotations

import copy
import filecmp
import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import atlas_fixture as fx  # noqa: E402

from trellis.atlas import Scope, company_words, load_config, load_published  # noqa: E402
from trellis.export import PrivateTermError, export, schema_text  # noqa: E402
from trellis.hold import SEALS_AT, WEAK_BELOW, assess  # noqa: E402
from trellis.sanitize import clean_markdown, clean_tags  # noqa: E402
from trellis.snapshot import load_snapshots  # noqa: E402
from trellis.traces import Trace  # noqa: E402

FIXTURE = ROOT / "tests" / "fixtures" / "atlas"
SRC, DATA = FIXTURE / "src", FIXTURE / "data"


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def cards_of(domain: str) -> dict[str, dict]:
    return {c["id"]: c for c in map(json.loads, (DATA / "d" / domain / "cards.jsonl").read_text().splitlines())}


def nodes_of(domain: str) -> dict[str, dict]:
    return {n["id"]: n for n in load(DATA / "d" / f"{domain}.json")["nodes"]}


@pytest.fixture(scope="module")
def published():
    config = load_config(SRC)
    tracked = {p.relative_to(SRC).as_posix() for p in SRC.rglob("*") if p.is_file()}
    pub, _ = load_published(SRC, Scope(config, company_words(config, tracked)), tracked)
    return pub, config


def run_export(published, out: Path, snapshots=None, **kw):
    pub, config = published
    export(pub, load_snapshots(SRC) if snapshots is None else snapshots, out, generated_at=fx.GENERATED_AT,
           site=config.site, private=kw.pop("private", None), **{"root": SRC, **kw})
    return out


# -- the fixture ---------------------------------------------------------------------------------

def test_fixture_is_up_to_date(tmp_path):
    fx.build(tmp_path / "f")
    cmp = filecmp.dircmp(tmp_path / "f", FIXTURE)

    def same(c) -> bool:
        return not (c.left_only or c.right_only or c.diff_files or c.funny_files) and all(same(s) for s in c.subdirs.values())

    assert same(cmp), "tests/fixtures/atlas is stale: run `uv run python scripts/atlas_fixture.py`"


def test_every_fixture_file_validates_against_its_schema():
    jsonschema = pytest.importorskip("jsonschema")

    def check(kind: str, data) -> None:
        schema = json.loads(schema_text(kind))
        jsonschema.Draft202012Validator.check_schema(schema)
        jsonschema.Draft202012Validator(schema).validate(data)

    check("index", load(DATA / "index.json"))
    check("site", load(DATA / "site.json"))
    check("history", load(DATA / "history.json"))
    check("daily", load(DATA / "daily.json"))
    check("snapshot", load(next((SRC / "snapshots").glob("*.json"))))
    for path in sorted((DATA / "d").glob("*.json")):
        check("domain", load(path))
    for path in sorted((DATA / "d").glob("*/cards.jsonl")):
        for line in path.read_text().splitlines():
            check("card", json.loads(line))
    for path in sorted((DATA / "schema").glob("*.schema.json")):
        assert load(path) == json.loads(schema_text(path.name.split(".")[0]))


def test_site_json_carries_config_thresholds_and_definitions():
    site = load(DATA / "site.json")
    assert (site["title"], site["expand_depth"], site["sort"], site["show_next"]) == ("Trellis 样例", 2, "studied", True)
    assert site["snapshot_date"] == fx.TODAY and site["generated_at"] == fx.GENERATED_AT and site["lang"] == "zh"
    assert site["thresholds"] == {"mature_days": 21, "weak_below": WEAK_BELOW, "seals_at": SEALS_AT, "min_seen": 3}
    assert set(site["definitions"]) == {"reach", "hold", "weak", "ready", "sealed"}
    assert "代理" in site["definitions"]["hold"] and "不是实测" in site["definitions"]["hold"]
    assert site["schemas"] == {k: 1 for k in ("index", "domain", "card", "card-where", "card-find", "daily", "history", "site")}


def test_site_defaults_apply_without_a_site_block(published, tmp_path):
    pub, _ = published
    export(pub, [], tmp_path / "o", site=None, private=None)
    site = load(tmp_path / "o" / "site.json")
    assert (site["title"], site["expand_depth"], site["sort"], site["show_next"]) == ("Trellis", 2, "studied", True)
    assert site["snapshot_date"] is None
    assert "tagline" not in site                    # optional: left out until the owner writes one


def test_site_tagline_is_optional_and_additive(published, tmp_path):
    pub, _ = published
    export(pub, [], tmp_path / "a", site={"tagline": "  一句话说明这是什么  "}, private=None)
    site = load(tmp_path / "a" / "site.json")
    assert site["tagline"] == "一句话说明这是什么"
    jsonschema = pytest.importorskip("jsonschema")
    jsonschema.Draft202012Validator(json.loads(schema_text("site"))).validate(site)
    export(pub, [], tmp_path / "b", site={"tagline": "   "}, private=None)
    assert "tagline" not in load(tmp_path / "b" / "site.json")


# -- ready, sealed, bearing ----------------------------------------------------------------------

def test_ready_rule_on_the_fixture():
    n = nodes_of("alpha")
    assert n["basics.two"]["ready"] is True                    # prerequisite holds, nothing studied
    assert n["basics.three"]["ready"] is False                 # a studied leaf is not ready
    assert n["gap.empty"]["ready"] is False                    # uncovered
    assert n["hard.sealed"]["ready"] is False and n["hard.sealed"]["sealed_by"] == ["hard.weak"]
    assert n["hard.svg"]["ready"] is True                      # no prerequisites at all
    assert n["basics"]["ready"] is False                       # only leaves are ready
    assert n["basics.one"]["required_by"] == ["basics.two", "basics.three"]
    assert n["hard.weak"]["bearing"] == 1 and n["basics.one"]["bearing"] == 2


def test_a_prerequisite_without_hold_blocks_ready_but_does_not_seal(published, tmp_path):
    snaps = copy.deepcopy(load_snapshots(SRC))
    del snaps[-1]["domains"]["alpha"]["nodes"]["basics.one"]["hold"]
    run_export(published, tmp_path / "o", snapshots=snaps)
    two = {n["id"]: n for n in load(tmp_path / "o/d/alpha.json")["nodes"]}["basics.two"]
    assert two["ready"] is False and two["sealed_by"] == []


def test_a_prerequisite_at_the_bar_allows_ready(published, tmp_path):
    snaps = copy.deepcopy(load_snapshots(SRC))
    snaps[-1]["domains"]["alpha"]["nodes"]["basics.one"]["hold"] = SEALS_AT
    run_export(published, tmp_path / "o", snapshots=snaps)
    two = {n["id"]: n for n in load(tmp_path / "o/d/alpha.json")["nodes"]}["basics.two"]
    assert two["ready"] is True


def test_weak_order_is_the_assess_order():
    pub = {"gamma": None}
    config = load_config(SRC)
    tracked = {p.relative_to(SRC).as_posix() for p in SRC.rglob("*") if p.is_file()}
    published, _ = load_published(SRC, Scope(config, company_words(config, tracked)), tracked)
    sk, cards, _ = fx.gamma()
    traces = {cid: Trace(**{**fx.trace_for(state).__dict__, "card_id": cid})
              for cid, (_, state, *_r) in cards.items() if fx.trace_for(state)}
    want = [s.node.id for s in assess(published["gamma"].skeleton, published["gamma"].cards, traces).weaknesses()]
    got = load(DATA / "d" / "gamma.json")["next"]["weak"]
    assert len(want) == 6 and [w["id"] for w in got] == want[:5]
    assert [w["urgency"] for w in got] == sorted((w["urgency"] for w in got), reverse=True)
    assert all(set(w) == {"id", "hold", "judged", "bearing", "urgency"} for w in got)


def test_next_lists_are_capped_at_five_and_counts_are_complete():
    g = load(DATA / "d" / "gamma.json")
    assert (g["weak_count"], g["ready_count"], g["sealed_count"], g["uncovered_count"]) == (6, 7, 6, 0)
    assert len(g["next"]["weak"]) == 5 and len(g["next"]["ready"]) == 5
    assert g["next"]["sealed"] == 6 and g["next"]["uncovered"] == 0
    ready = g["next"]["ready"]
    assert [r["id"] for r in ready] == ["start.s5", "start.s6", "start.s0", "start.s1", "start.s2"]   # core first, then skeleton order
    assert [r["core"] for r in ready] == [True, True, False, False, False]
    assert g["due"] == 2


def test_sealed_leaves_are_exactly_the_ones_the_fixture_builds_to_be_sealed():
    """Expected values come from how the fixture is built (scripts/atlas_fixture.py), not from the export's own output:
    every gamma `dep.d<i><j>` requires the slipped `weak.w<i>`, and alpha's `hard.sealed` requires `hard.weak`."""
    want_gamma = {f"dep.d{i}{j}": [f"weak.w{i}"] for i in range(6) for j in range(i % 3)}
    assert len(want_gamma) == 6
    for domain, want in (("gamma", want_gamma), ("alpha", {"hard.sealed": ["hard.weak"]})):
        nodes = nodes_of(domain)
        got = {i: n["sealed_by"] for i, n in nodes.items() if n["sealed_by"]}
        assert got == want
        assert {i for i, n in nodes.items() if "sealed" in n["flags"]} == set(want)
        d = load(DATA / "d" / f"{domain}.json")
        assert d["sealed_count"] == d["next"]["sealed"] == len(want)
    index = {r["id"]: r for r in load(DATA / "index.json")["domains"]}
    assert (index["alpha"]["uncovered_count"], index["alpha"]["weak_count"], index["alpha"]["ready_count"]) == (1, 1, 4)


def test_no_node_is_both_ready_and_sealed():
    for path in (DATA / "d").glob("*.json"):
        for n in load(path)["nodes"]:
            assert not (n["ready"] and (n["sealed_by"] or "sealed" in n["flags"])), (path.name, n["id"])


def test_the_snapshot_writes_no_sealed_flag_and_the_export_ignores_one(published, tmp_path):
    snap = load(next((SRC / "snapshots").glob("*.json")))
    flags = {f for d in snap["domains"].values() for e in d["nodes"].values() for f in e.get("flags", [])}
    assert flags <= {"weak", "uncovered", "settling"} and "weak" in flags
    snaps = copy.deepcopy(load_snapshots(SRC))
    nodes = snaps[-1]["domains"]["alpha"]["nodes"]
    nodes["basics.two"]["flags"] = ["sealed"]               # an old Snapshot says sealed; its prerequisite holds
    nodes["hard.sealed"]["flags"] = []                       # and one that forgot a seal it should carry
    run_export(published, tmp_path / "o", snapshots=snaps)
    n = {x["id"]: x for x in load(tmp_path / "o/d/alpha.json")["nodes"]}
    assert n["basics.two"]["ready"] is True and "sealed" not in n["basics.two"]["flags"]
    assert n["hard.sealed"]["flags"] == ["sealed"] and n["hard.sealed"]["ready"] is False


def test_a_snapshot_that_overstates_or_names_an_unpublished_domain_is_clamped_and_ignored(published, tmp_path):
    snaps = copy.deepcopy(load_snapshots(SRC))
    block = snaps[-1]["domains"]["alpha"]
    cards = len([c for c in published[0]["alpha"].cards])
    block["studied"] = cards + 50
    block["nodes"]["basics.one"]["studied"] = 999
    snaps[-1]["domains"]["ghost"] = copy.deepcopy(block)           # a domain nobody publishes
    run_export(published, tmp_path / "o", snapshots=snaps)
    row = {r["id"]: r for r in load(tmp_path / "o/index.json")["domains"]}["alpha"]
    assert row["studied"] == row["cards"] == cards and row["reach"] == 1.0
    node = {n["id"]: n for n in load(tmp_path / "o/d/alpha.json")["nodes"]}["basics.one"]
    assert node["studied"] == node["cards"] and node["reach"] == 1.0
    history = load(tmp_path / "o/history.json")["domains"]
    assert "ghost" not in history and not (tmp_path / "o/d/ghost.json").exists()


def test_only_a_leaf_carries_the_sealed_flag_though_its_parent_names_the_same_prerequisite(published, tmp_path):
    pub, config = published
    pub = copy.deepcopy(pub)
    pub["alpha"].skeleton.by_id["hard"].requires = ["hard.weak"]    # a branch, not a leaf
    export(pub, load_snapshots(SRC), tmp_path / "o", generated_at=fx.GENERATED_AT, site=config.site, private=None, root=SRC)
    n = {x["id"]: x for x in load(tmp_path / "o/d/alpha.json")["nodes"]}
    assert n["hard"]["sealed_by"] == ["hard.weak"] and "sealed" not in n["hard"]["flags"]
    assert "sealed" in n["hard.sealed"]["flags"]


def test_a_domain_the_snapshot_lacks_has_no_snapshot_date():
    assert load(DATA / "d" / "beta.json")["snapshot_date"] is None
    assert load(DATA / "d" / "alpha.json")["snapshot_date"] == fx.TODAY == load(DATA / "index.json")["snapshot_date"]


def test_definitions_are_written_from_the_thresholds():
    from trellis.hold import MATURE_DAYS, MIN_SEEN
    d = load(DATA / "site.json")["definitions"]
    assert f"{MATURE_DAYS} 天" in d["hold"] and f"{MIN_SEEN} 张" in d["weak"]
    assert f"{WEAK_BELOW:g}" in d["weak"] and d["ready"].count(f"{SEALS_AT:g}") == 1 and f"{SEALS_AT:g}" in d["sealed"]
    from trellis import export as ex
    assert ex.DEFINITIONS["weak"] == d["weak"]


def test_card_files_split_by_top_level_branch_and_add_up():
    a = load(DATA / "d" / "alpha.json")
    assert a["card_files"] == {b: f"d/alpha/cards/{b}.jsonl" for b in ("basics", "hard", "media")}   # `gap` has no card
    every = (DATA / "d/alpha/cards.jsonl").read_text().splitlines()
    parts = [line for path in a["card_files"].values() for line in (DATA / path).read_text().splitlines()]
    assert sorted(parts) == sorted(every) and len(every) == a["cards"]
    top = {n["id"]: n["parent"] for n in load(DATA / "d/alpha.json")["nodes"]}
    for branch, path in a["card_files"].items():
        for line in (DATA / path).read_text().splitlines():
            node = json.loads(line)["node"]
            while top[node] is not None:
                node = top[node]
            assert node == branch
    assert load(DATA / "d" / "beta.json")["card_files"] == {"part": "d/beta/cards/part.jsonl"}


def test_where_names_the_branch_file_that_holds_each_card():
    a = load(DATA / "d" / "alpha.json")
    assert a["card_where"] == "d/alpha/cards/where.json"
    where = load(DATA / a["card_where"])
    assert where["schema"] == "trellis.card-where/1"
    every = {json.loads(line)["id"] for line in (DATA / "d/alpha/cards.jsonl").read_text().splitlines()}
    assert set(where["cards"]) == every
    for card, branch in where["cards"].items():
        ids = {json.loads(line)["id"] for line in (DATA / a["card_files"][branch]).read_text().splitlines()}
        assert card in ids


def test_find_lists_every_card_with_its_node_and_the_label_its_line_carries():
    a = load(DATA / "d" / "alpha.json")
    assert a["card_find"] == "d/alpha/cards/find.json"
    find = load(DATA / a["card_find"])
    assert find["schema"] == "trellis.card-find/1"
    lines = {c["id"]: c for c in map(json.loads, (DATA / "d/alpha/cards.jsonl").read_text().splitlines())}
    assert {cid for cid, _, _ in find["cards"]} == set(lines)
    for cid, node, label in find["cards"]:
        assert (node, label) == (lines[cid]["node"], lines[cid]["label"])
    # study order within a node: steps rise, cards without a step come last
    by_node: dict = {}
    for cid, node, _ in find["cards"]:
        by_node.setdefault(node, []).append(lines[cid]["step"])
    for steps in by_node.values():
        keys = [(s is None, s or 0) for s in steps]
        assert keys == sorted(keys)


def test_card_label_is_the_opening_bold_title_else_the_first_line():
    from trellis.labels import LABEL_MAX, card_label
    assert card_label("**为什么要分区**\n\n正文", "x") == "为什么要分区"
    assert card_label("\n\n  第一行 `code` 与 [链接](https://e.x)\n第二行", "x") == "第一行 code 与 链接"
    assert card_label("{{c1::Raft}} 用任期号防止脑裂", "x") == "Raft 用任期号防止脑裂"
    long = "长" * 50
    assert card_label(long, "x") == "长" * (LABEL_MAX - 1) + "…"
    assert card_label("", "the-id") == "the-id"


def test_judged_and_due_are_per_node_aggregates():
    n = nodes_of("alpha")
    assert (n["basics.one"]["judged"], n["basics.one"]["due"]) == (4, 1)
    assert (n["basics"]["judged"], n["basics"]["due"]) == (4, 1)          # a branch sums its leaves
    assert n["hard.weak"]["judged"] == 3 and n["basics.three"]["judged"] == 0   # a young card has no verdict
    snap = load(next((SRC / "snapshots").glob("*.json")))
    assert "due" not in snap["domains"]["alpha"]["nodes"]["hard.weak"]       # zero is omitted


# -- no snapshot ---------------------------------------------------------------------------------

def test_a_domain_the_snapshot_has_not_seen_has_no_learning_fields():
    beta = load(DATA / "d" / "beta.json")
    assert beta["next"] is None and beta["studied"] is None and beta["due"] is None
    assert beta["weak_count"] is None and beta["ready_count"] is None and beta["uncovered_count"] == 1
    for n in beta["nodes"]:
        assert n["studied"] is None and n["ready"] is None and n["sealed_by"] is None and n["judged"] is None
        assert isinstance(n["bearing"], int) and isinstance(n["required_by"], list)


def test_no_snapshot_at_all(published, tmp_path):
    pub, config = published
    export(pub, [], tmp_path / "o", site=config.site, private=None)
    assert load(tmp_path / "o/site.json")["snapshot_date"] is None
    index = load(tmp_path / "o/index.json")
    assert index["snapshot_date"] is None and all(r["due"] is None and r["weak_count"] is None for r in index["domains"])
    assert load(tmp_path / "o/daily.json") == {"schema": "trellis.daily/1", "date": None, "daily": {}}
    assert all(load(p)["next"] is None for p in (tmp_path / "o/d").glob("*.json"))


# -- cards: sanitising and tags ------------------------------------------------------------------

def test_hostile_html_comes_out_clean_and_text_survives():
    a = cards_of("alpha")["alpha-hostile-1"]["a"]
    for bad in ("<script", "onerror", "onclick", "javascript:", "<iframe", "<style", "foreignObject", "data:", "evil.example"):
        assert bad not in a, bad
    assert "<b>bold</b>" in a and "a < b" in a


def test_inline_svg_mermaid_and_code_survive():
    cards = cards_of("alpha")
    svg = cards["alpha-svg-1"]["a"]
    for kept in ("<svg", "viewBox=", "<marker", "<rect", "<text", "marker-end=\"url(#arr)\"", "<circle"):
        assert kept in svg, kept
    a = cards["alpha-mermaid-1"]["a"]
    assert "```mermaid\ngraph TD\n  A[client] --> B{cache}\n  B -->|miss| C[(db)]\n```" in a
    assert "`Map<K, V>`" in a and "`<K, V>`" in a


@pytest.mark.parametrize("src,gone", [
    ('<img src="https://x/y.png" onerror="1">', "onerror"),
    ('<a href="  javascript:alert(1)">x</a>', "javascript"),
    ('<svg><style>*{}</style><script>1</script></svg>', "<script"),
    ('<svg><a xlink:href="javascript:1"><text>t</text></a></svg>', "xlink"),
    ('<div style="background:url(x)">d</div>', "style"),
    ('<object data="x"></object><embed src="x"><form action="x"><input></form>', "<object"),
    ('<!-- c --><math><mi>x</mi></math>', "<math"),
])
def test_sanitiser_removes(src, gone):
    assert gone not in clean_markdown(src)


def test_sanitiser_keeps_the_allowed_and_plain_characters():
    assert clean_markdown('<img src="https://x/y.png" alt="a"> <img src="rel/a.png">') == '<img src="https://x/y.png" alt="a"> <img src="rel/a.png">'
    # text characters come back as written (`>` keeps a quote a quote); an entity is decoded, as a browser would
    assert clean_markdown("a < b && c > d\n> quote &amp; &lt;x&gt;") == "a < b && c > d\n> quote & &lt;x>"
    assert "<details><summary>s</summary>t</details>" in clean_markdown("<details><summary>s</summary>t</details>")
    assert "<table><tbody><tr><td>1</td></tr></tbody></table>" in clean_markdown("<table><tr><td>1</td></tr></table>")
    assert clean_markdown("~~~\n<script>x</script>\n~~~") == "~~~\n<script>x</script>\n~~~"     # code text, kept as written
    assert "<script" not in render("~~~\n<script>x</script>\n~~~") and "&lt;script&gt;" in render("~~~\n<script>x</script>\n~~~")


def render(markdown: str) -> str:
    """What a browser gets: the Markdown renderer with raw HTML on (as the page's `marked` has it)."""
    from markdown_it import MarkdownIt
    return MarkdownIt("commonmark", {"html": True}).enable(["table", "strikethrough"]).render(markdown)


@pytest.mark.parametrize("attr,tag", [("href", "a"), ("src", "img")])
@pytest.mark.parametrize("url", ["java&#115;cript:alert(1)", "&#x6A;avascript:alert(1)", "jav&#x09;ascript:alert(1)",
                                 "java&Tab;script:alert(1)", "&#106;&#97;vascript:alert(1)", "&#x6A;&#x61;&#x76;ascript:alert(1)"])
def test_entity_encoded_schemes_do_not_get_through(attr, tag, url):
    out = clean_markdown(f'<{tag} {attr}="{url}">x</{tag}>')
    assert "javascript" not in out.lower() and "script:" not in out.lower() and f"{attr}=" not in out
    assert "javascript" not in render(out).lower()


@pytest.mark.parametrize("url", ["java&#115;cript:alert(1)", "&#x6A;avascript:alert(1)", "jav&#x09;ascript:alert(1)",
                                 "JaVaScRiPt:alert(1)", "data:text/html;base64,AAAA", "vbscript:x"])
def test_markdown_link_destinations_are_checked_too(url):
    for md in (f"[x]({url})", f"![x]({url})", f"[x]: {url}\n\n[x]"):
        out = clean_markdown(md)
        assert "script" not in out.lower() and "data:" not in out
    assert clean_markdown("[a](https://x.org/y_(z)) [b](rel/p.md) [c](mailto:a@b.c) [d](#frag)") == \
        "[a](https://x.org/y_(z)) [b](rel/p.md) [c](mailto:a@b.c) [d](#frag)"


@pytest.mark.parametrize("src", [
    "<div>\n```\n<script>alert(1)</script>\n```\n</div>",                       # a fence inside an HTML block is HTML
    "<p>use `<script>alert(1)</script>` here</p>",                                 # inline code inside HTML is HTML
    "<details><summary>s</summary>\n```js\n<img src=x onerror=alert(1)>\n```\n</details>",
    "<table><tr><td>\n~~~\n<script>alert(1)</script>\n~~~\n</td></tr></table>",
])
def test_code_markers_inside_html_do_not_protect_html(src):
    out = clean_markdown(src)
    assert "<script" not in out and "onerror" not in out and "alert(1)" not in render(out).replace("&lt;", "<")


@pytest.mark.parametrize("src,kept", [
    ("```\n<script>alert(1)</script>\n```", "<script>alert(1)</script>"),
    ("   ```\n<script>alert(1)</script>\n   ```", "<script>alert(1)</script>"),          # an indented fence
    ("    <script>alert(1)</script>", "<script>alert(1)</script>"),                       # an indented code block
    ("> ```\n> <script>alert(1)</script>\n> ```", "<script>alert(1)</script>"),            # in a quote
    ("- item\n  ```\n  <img src=x onerror=alert(1)>\n  ```", "onerror=alert(1)"),         # in a list item
    ("see `<script>alert(1)</script>` and ``a ` <b>`` too", "`<script>alert(1)</script>`"),
    ("| a |\n|---|\n| `<img src=x onerror=1>` |", "`<img src=x onerror=1>`"),             # in a table cell
    ("```\n<script>never closed", "<script>never closed"),
])
def test_real_code_survives_as_code_text_only(src, kept):
    out = clean_markdown(src)
    assert kept in out and out == src
    html = render(out)
    assert "<script" not in html and "<img" not in html and "&lt;" in html


def test_a_backtick_that_closes_nothing_is_not_code():
    out = clean_markdown("a ` b <script>alert(1)</script> c")
    assert "<script" not in out and "alert(1)" not in out


def test_wikilinks_are_rewritten_outside_code_only():
    from trellis.sanitize import plain_markdown
    assert plain_markdown("[[a|b]] and [[c]] ![[pic.png]] [d](obsidian://open?x=1)") == "b and c  d"
    assert plain_markdown("see <obsidian://open?x=1> and obsidian://open?y=2 here") == "see  and  here"   # bare links, with or without <>
    assert plain_markdown("`[[nodiscard]]` and `[[ -f x ]]` and `a[[0, 1]]`") == "`[[nodiscard]]` and `[[ -f x ]]` and `a[[0, 1]]`"
    assert plain_markdown("```cpp\n[[nodiscard]] int f();\n```\n[[x|y]]") == "```cpp\n[[nodiscard]] int f();\n```\ny"
    assert plain_markdown("    if [[ -f x ]]; then\n\n[[link]]") == "    if [[ -f x ]]; then\n\nlink"
    assert plain_markdown("| `a[[0]]` | [[t|u]] |\n|--|--|\n| 1 | 2 |").startswith("| `a[[0]]` | u |")


def test_sanitiser_is_idempotent():
    once = clean_markdown(cards_of("alpha")["alpha-hostile-1"]["a"])
    assert clean_markdown(once) == once
    for text in ("a < b && c > d\n> q &amp; &lt;x&gt; &copy; AT&T", "`x<y` and <b>b</b> &#115;", "```\n<a>\n```\n<i>i</i>"):
        assert clean_markdown(clean_markdown(text)) == clean_markdown(text)


def test_tag_allowlist():
    assert cards_of("alpha")["alpha-two-1"]["tags"] == ["榜单::高频", "必读", "trellis::core"]
    assert clean_tags(["榜单::x", "必读", "trellis::core", "公司::a", "id::1", "deck::d", "grown", "leaf::x"]) == ["榜单::x", "必读", "trellis::core"]
    assert all(t.startswith(("榜单::", "必读", "trellis::core")) for d in ("alpha", "beta", "gamma") for c in cards_of(d).values() for t in c["tags"])


# -- daily, determinism, private terms -----------------------------------------------------------

def test_daily_is_the_last_182_days():
    daily = load(DATA / "daily.json")["daily"]
    assert len(daily) == 182 and list(daily) == sorted(daily)
    assert max(daily) == fx.TODAY and min(daily) == "2026-05-31"
    assert len(load(next((SRC / "snapshots").glob("*.json")))["daily"]) == 200


def test_export_is_deterministic(published, tmp_path):
    run_export(published, tmp_path / "a")
    run_export(published, tmp_path / "b")
    names = sorted(p.relative_to(tmp_path / "a").as_posix() for p in (tmp_path / "a").rglob("*") if p.is_file())
    assert names == sorted(p.relative_to(tmp_path / "b").as_posix() for p in (tmp_path / "b").rglob("*") if p.is_file())
    assert all((tmp_path / "a" / n).read_bytes() == (tmp_path / "b" / n).read_bytes() for n in names)
    assert all((DATA / n).read_bytes() == (tmp_path / "a" / n).read_bytes() for n in names)


def test_a_private_term_in_a_written_file_fails_the_export_and_is_never_printed(published, tmp_path, monkeypatch):
    import trellis.export as ex
    term = "Zorblax"
    monkeypatch.setattr(ex, "load_private_pattern", lambda: re.compile(r"(?<![A-Za-z0-9_])(" + term + r")(?![A-Za-z0-9_])"))
    pub, config = published
    pub = copy.deepcopy(pub)
    pub["alpha"].skeleton.by_id["basics.one"].title = f"第一课 {term}"
    with pytest.raises(PrivateTermError) as err:
        export(pub, [], tmp_path / "o", site=config.site)          # the default scans with the guard's pattern
    assert term not in str(err.value) and "d/alpha.json" in str(err.value)


def test_the_default_scan_reads_the_private_terms_file(published, tmp_path, monkeypatch):
    """No monkeypatch of the loader: the term list on disk is what the default export scans with."""
    import trellis.private_terms as terms
    pub, config = published
    pub = copy.deepcopy(pub)
    pub["alpha"].skeleton.by_id["basics.one"].title = "第一课 Zorblax"
    listing = tmp_path / "terms.txt"
    listing.write_text("# comment\nZorblax\n", encoding="utf-8")
    monkeypatch.setattr(terms, "TERMS", listing)
    with pytest.raises(PrivateTermError, match="d/alpha.json"):
        export(pub, [], tmp_path / "o", site=config.site)
    monkeypatch.setattr(terms, "TERMS", tmp_path / "missing.txt")
    export(pub, [], tmp_path / "o", site=config.site)                      # no list: nothing to scan with, not an error ...
    with pytest.raises(PrivateTermError, match="no private term list"):
        export(pub, [], tmp_path / "o2", site=config.site, require_scan=True)   # ... unless the scan is required


def test_the_default_scan_passes_a_clean_export(published, tmp_path, monkeypatch):
    import trellis.export as ex
    monkeypatch.setattr(ex, "load_private_pattern", lambda: re.compile("Zorblax"))
    pub, config = published
    export(pub, [], tmp_path / "o", site=config.site)


def test_a_branch_whose_leaves_have_holds_has_a_hold_even_when_ids_share_no_prefix(tmp_path):
    """The merged sysdesign skeleton nests `sd.*` leaves under `s01`: roll-ups follow the tree, not the id prefix."""
    import yaml
    from trellis.cards import parse_card
    from trellis.skeleton import load_skeleton
    from trellis.hold import bearing
    sk = {"domain": "m", "title": "M", "include": ["other"], "nodes": [{"id": "s01", "title": "S", "children": [
        {"id": "sd.a", "title": "A"}, {"id": "sd.b", "title": "B", "requires": ["sd.a"]}]}]}
    (tmp_path / "m.yaml").write_text(yaml.safe_dump(sk), encoding="utf-8")
    skeleton = load_skeleton(tmp_path / "m.yaml")
    cards, traces = [], {}
    for n in range(3):
        p = tmp_path / f"c{n}.md"
        p.write_text(f"---\nid: c{n}\nnode: sd.a\n---\n## Q\nq\n## A\na\n", encoding="utf-8")
        cards.append(parse_card(p))
        traces[f"c{n}"] = Trace(card_id=f"c{n}", reps=6, lapses=0, interval=40, type=2)
    a = assess(skeleton, cards, traces)
    assert a.node_hold["sd.a"] == 1.0 and a.node_hold["s01"] == 1.0
    assert bearing(skeleton)["s01"] == 0 and bearing(skeleton)["sd.a"] == 1


# -- the scan, the output folder, words in content -----------------------------------------------

TERM = re.compile(r"(?<![A-Za-z0-9_])(Zorblax)(?![A-Za-z0-9_])")


def with_term(published):
    pub, config = published
    pub = copy.deepcopy(pub)
    pub["alpha"].skeleton.by_id["basics.one"].title = "第一课 Zorblax"
    return pub, config


def test_a_hit_leaves_no_tainted_output_and_keeps_the_earlier_export(published, tmp_path):
    pub, config = with_term(published)
    with pytest.raises(PrivateTermError):
        export(pub, [], tmp_path / "new", site=config.site, private=TERM)
    assert not (tmp_path / "new").exists()                                     # scanned in memory, nothing written
    run_export(published, tmp_path / "old")
    before = (tmp_path / "old/index.json").read_bytes()
    with pytest.raises(PrivateTermError):
        export(pub, [], tmp_path / "old", site=config.site, private=TERM)
    assert (tmp_path / "old/index.json").read_bytes() == before                # the earlier export is not emptied


def test_require_scan_fails_without_a_term_list_and_writes_nothing(published, tmp_path, monkeypatch):
    import trellis.export as ex
    pub, config = published
    monkeypatch.setattr(ex, "load_private_pattern", lambda: None)
    export(pub, [], tmp_path / "ok", site=config.site)                       # without the flag a missing list is allowed
    with pytest.raises(PrivateTermError, match="no private term list"):
        export(pub, [], tmp_path / "o", site=config.site, require_scan=True)
    with pytest.raises(PrivateTermError):
        export(pub, [], tmp_path / "o", site=config.site, private=None, require_scan=True)
    assert not (tmp_path / "o").exists()


def test_the_cli_has_require_scan_and_refuses_the_repository_as_out(tmp_path, monkeypatch, capsys):
    from trellis import cli
    import shutil
    shutil.copytree(SRC, tmp_path / "repo")
    monkeypatch.chdir(tmp_path / "repo")
    import subprocess
    subprocess.run(["git", "init", "-q"], cwd=tmp_path / "repo", check=True)
    subprocess.run(["git", "add", "-A"], cwd=tmp_path / "repo", check=True)
    keep = (tmp_path / "repo/atlas.yaml").read_bytes()
    with pytest.raises(SystemExit):
        cli.main(["--root", str(tmp_path / "repo"), "export", "--out", "."])
    assert "refusing to empty" in capsys.readouterr().err
    assert (tmp_path / "repo/atlas.yaml").read_bytes() == keep and (tmp_path / "repo/skeleton").is_dir()
    import trellis.export as ex
    monkeypatch.setattr(ex, "load_private_pattern", lambda: None)
    with pytest.raises(SystemExit):
        cli.main(["--root", str(tmp_path / "repo"), "export", "--out", "../o", "--require-scan"])
    assert "private term list" in capsys.readouterr().err and not (tmp_path / "o").exists()
    assert cli.main(["--root", str(tmp_path / "repo"), "export", "--out", "../o"]) == 0
    assert (tmp_path / "o/site.json").is_file()


def test_export_refuses_an_out_that_is_or_holds_the_repository(published, tmp_path, monkeypatch):
    pub, config = published
    repo = tmp_path / "work" / "repo"
    repo.mkdir(parents=True)
    (repo / "keep.txt").write_text("x")
    monkeypatch.chdir(repo)
    for out in (repo, ".", tmp_path / "work", tmp_path / "work" / "repo" / ".." / "repo", Path.home(), Path("/")):
        with pytest.raises(ValueError, match="refusing"):
            export(pub, [], out, site=config.site, private=None, root=repo)
    assert (repo / "keep.txt").read_text() == "x"


def test_export_empties_only_an_earlier_export(published, tmp_path):
    pub, config = published
    stray = tmp_path / "stray"
    stray.mkdir()
    (stray / "notes.txt").write_text("mine")
    with pytest.raises(ValueError, match="no site.json"):
        export(pub, [], stray, site=config.site, private=None)
    assert (stray / "notes.txt").read_text() == "mine"
    (tmp_path / "git").mkdir()
    (tmp_path / "git" / ".git").mkdir()
    with pytest.raises(ValueError, match=".git"):
        export(pub, [], tmp_path / "git", site=config.site, private=None)
    empty = tmp_path / "empty"
    empty.mkdir()
    export(pub, [], empty, site=config.site, private=None)                       # an empty folder is fine
    (empty / "old.txt").write_text("gone")
    export(pub, [], empty, site=config.site, private=None)                       # a previous export is replaced
    assert not (empty / "old.txt").exists() and (empty / "site.json").is_file()


def test_company_words_in_content_are_reported_not_failed(published):
    from trellis.atlas import check_report
    pub, _ = published
    pub = copy.deepcopy(pub)
    pub["alpha"].skeleton.by_id["basics.one"].summary = "Like Snowflake internals, and jane-street style"
    cards = {c.id: c for c in pub["alpha"].cards}
    cards["alpha-one-1"].question = "How does [[snowflake-note|Snowflake]] store it? Not snowflakes."
    words = {("snowflake",), ("jane", "street")}
    lines = check_report(pub, [], words=words)
    alpha = [l for l in lines if "company word in content" in l]
    assert any(l.strip().startswith("~ company word in content: snowflake x2 (first: basics.one, alpha-one-1)") for l in alpha), alpha
    assert any("jane-street x1 (first: basics.one)" in l for l in alpha)
    assert not any("DENIED" in l for l in lines)


def test_published_text_is_what_is_scanned_for_words(published):
    """`[[tt-x]]` is published as the text `tt-x`, so that is where the word is found (the raw card hides it behind
    the link markup in the report of ids)."""
    from trellis.atlas import find_words
    pub, _ = published
    pub = copy.deepcopy(pub)
    {c.id: c for c in pub["alpha"].cards}["alpha-one-1"].question = "see [[snowflake-per-merchant-limiter]]"
    assert find_words(pub["alpha"], {("snowflake",)}) == {"snowflake": {"count": 1, "ids": ["alpha-one-1"]}}
    {c.id: c for c in pub["alpha"].cards}["alpha-one-1"].question = "see [[a-note|the limiter]]"
    assert find_words(pub["alpha"], {("snowflake",)}) == {}


def test_deny_words_fail_the_export_and_write_nothing(published, tmp_path):
    from trellis.export import DeniedWordError
    pub, config = published
    with pytest.raises(DeniedWordError) as err:
        export(pub, [], tmp_path / "o", site=config.site, private=None, deny_words=["client"])      # in the mermaid card
    assert "alpha: client x1 (first: alpha-mermaid-1)" in str(err.value) and not (tmp_path / "o").exists()
    export(pub, [], tmp_path / "o", site=config.site, private=None, deny_words=["clients", "Zzz"])


def test_atlas_yaml_lists_deny_words(tmp_path):
    (tmp_path / "atlas.yaml").write_text("domains: [a]\ndeny_words: [Foo, bar baz, '']\n", encoding="utf-8")
    assert load_config(tmp_path).deny_words == ["Foo", "bar baz"]


def test_site_glossary_is_optional_checked_and_sorted():
    from trellis.export import site_block
    assert "glossary" not in site_block({}, None, "")
    g = site_block({"glossary": {"限流": "rate limiting", " 副本 ": "replica"}}, None, "")["glossary"]
    assert list(g.items()) == [("副本", "replica"), ("限流", "rate limiting")]
    import pytest
    with pytest.raises(ValueError):
        site_block({"glossary": {"副本": ""}}, None, "")


def test_site_profile_is_optional_and_checked(published, tmp_path):
    pub, _ = published
    export(pub, [], tmp_path / "none", site=None, private=None)
    assert not {"author", "about", "links"} & set(load(tmp_path / "none" / "site.json"))
    good = {"author": {"name": " someone ", "url": "https://example.com/a"}, "about": {"zh": " 说明 ", "en": "About"},
            "links": [{"kind": "source", "label": {"en": "Source"}, "url": "https://example.com/src"}]}
    export(pub, [], tmp_path / "a", site=good, private=None)
    site = load(tmp_path / "a" / "site.json")
    assert site["author"] == {"name": "someone", "url": "https://example.com/a"}
    assert site["about"] == {"zh": "说明", "en": "About"} and site["links"] == good["links"]
    jsonschema = pytest.importorskip("jsonschema")
    jsonschema.Draft202012Validator(json.loads(schema_text("site"))).validate(site)
    link = {"label": {"en": "x"}, "url": "https://example.com"}
    for bad in ({"author": {"url": "https://example.com"}}, {"author": {"name": "a", "url": "javascript:alert(1)"}},
                {"about": "plain"}, {"about": {"fr": "x"}}, {"links": [{**link, "url": "data:text/html,x"}]},
                {"links": [{**link, "url": "//example.com"}]}, {"links": [{"url": "https://example.com"}]},
                {"links": [{**link, "kind": "other"}]}):
        with pytest.raises(ValueError):
            export(pub, [], tmp_path / "bad", site=bad, private=None)


def test_a_drawing_keeps_the_colours_its_style_names():
    out = clean_markdown('<svg viewBox="0 0 9 9"><rect x="1" fill="red" style="fill:var(--chip,rgba(59,111,212,0.12)); stroke: var(--accent,#3b6fd4)"/></svg>')
    assert 'fill="var(--chip,rgba(59,111,212,0.12))"' in out and 'stroke="var(--accent,#3b6fd4)"' in out
    assert "red" not in out and "style" not in out          # a style outranks its attribute, and never passes itself


@pytest.mark.parametrize("style", [
    "fill:url(https://x/y.svg#a)", "position:fixed;inset:0", "fill:expression(alert(1))", "fill:var(--a,url(//x))",
    "background:red", 'fill:red&quot; onload=&quot;alert(1)', "marker-end:url(//x#a)",
])
def test_only_plain_values_leave_an_svg_style(style):
    out = clean_markdown(f'<svg viewBox="0 0 9 9"><rect x="1" style="{style}"/></svg>')
    assert out == '<svg viewBox="0 0 9 9"><rect x="1"></rect></svg>'


def test_a_style_outside_a_drawing_is_dropped_whole():
    assert clean_markdown('<span style="color:red">a</span>') == "<span>a</span>"
