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
           site=config.site, private=kw.pop("private", None), **kw)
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
    assert site["schemas"] == {k: 1 for k in ("index", "domain", "card", "daily", "history", "site")}


def test_site_defaults_apply_without_a_site_block(published, tmp_path):
    pub, _ = published
    export(pub, [], tmp_path / "o", site=None, private=None)
    site = load(tmp_path / "o" / "site.json")
    assert (site["title"], site["expand_depth"], site["sort"], site["show_next"]) == ("Trellis", 2, "studied", True)
    assert site["snapshot_date"] is None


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


def test_sealed_by_uses_the_published_hold_of_each_prerequisite():
    n = nodes_of("gamma")
    holds = {i: v["hold"] for i, v in n.items()}
    for node in n.values():
        assert node["sealed_by"] == [r for r in node["requires"] if holds[r] is not None and holds[r] < SEALS_AT]


def test_sealed_counts_agree_with_the_nodes():
    for domain in ("alpha", "gamma"):
        d = load(DATA / "d" / f"{domain}.json")
        sealed = [n for n in d["nodes"] if n["leaf"] and n["sealed_by"]]
        assert d["sealed_count"] == d["next"]["sealed"] == len(sealed)
    index = {r["id"]: r for r in load(DATA / "index.json")["domains"]}
    assert index["alpha"]["uncovered_count"] == 1 and index["alpha"]["weak_count"] == 1 and index["alpha"]["ready_count"] == 4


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
    assert clean_markdown("a < b && c > d\n> quote &amp; &lt;x&gt;") == "a < b && c > d\n> quote &amp; &lt;x&gt;"
    assert "<details><summary>s</summary>t</details>" in clean_markdown("<details><summary>s</summary>t</details>")
    assert "<table><tbody><tr><td>1</td></tr></tbody></table>" in clean_markdown("<table><tr><td>1</td></tr></table>")
    assert clean_markdown("~~~\n<script>x</script>\n~~~") == "~~~\n<script>x</script>\n~~~"     # inert inside a fence


def test_sanitiser_is_idempotent():
    once = clean_markdown(cards_of("alpha")["alpha-hostile-1"]["a"])
    assert clean_markdown(once) == once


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
