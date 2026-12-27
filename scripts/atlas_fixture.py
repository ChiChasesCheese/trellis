"""Write the Atlas test fixture: a synthetic 3-domain repo, a synthetic Snapshot, and the export of both.

    uv run python scripts/atlas_fixture.py            # rewrite tests/fixtures/atlas/
    uv run python scripts/atlas_fixture.py --out DIR  # write somewhere else (tests/test_atlas_contract.py diffs this)

tests/fixtures/atlas/src/   the synthetic repo: atlas.yaml, skeleton/, vault/domains/<d>/cards/, snapshots/
tests/fixtures/atlas/data/  what `trellis export` writes from it (the files the app reads; see research/atlas/CONTRACT.md)

Nothing here is real: the domains, cards and review numbers are made up. alpha holds a weak leaf, a sealed leaf, ready
leaves, an uncovered leaf, an inline-SVG card, a mermaid card and a card with hostile HTML; beta has no Snapshot entry;
gamma has more weak and ready leaves than a `next` list shows.
"""
from __future__ import annotations

import argparse
import shutil
import sys
from datetime import date, timedelta
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from trellis import translations  # noqa: E402
from trellis.atlas import Scope, company_words, load_config, load_published  # noqa: E402
from trellis.export import export  # noqa: E402
from trellis.snapshot import domain_standing, dumps, load_snapshots  # noqa: E402
from trellis.traces import Trace  # noqa: E402

DEFAULT_OUT = ROOT / "tests" / "fixtures" / "atlas"
TODAY = "2026-11-28"
GENERATED_AT = "2026-11-28T00:00:00+00:00"

SVG = ('<svg viewBox="0 0 120 40" width="120" height="40"><defs><marker id="arr" markerWidth="6" markerHeight="6" '
       'refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6z" fill="#444"/></marker></defs>'
       '<rect x="2" y="8" width="40" height="24" rx="4" style="fill:var(--chip,#dde);stroke:var(--accent,#36c)"/>'
       '<text x="12" y="25" font-size="12" style="fill:var(--dim,#666)">A</text><line x1="42" y1="20" x2="100" y2="20" stroke="#444" marker-end="url(#arr)"/>'
       '<circle cx="108" cy="20" r="8" fill="#9bd"/></svg>')
HOSTILE = ('<script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">link</a>'
           '<iframe src="https://evil.example"></iframe><style>body{display:none}</style>'
           '<svg><foreignObject><div onclick="x()">fo</div></foreignObject></svg>'
           '<img src="data:image/png;base64,AAAA"> Fine text, a < b, and <b>bold</b>.')
MERMAID = "```mermaid\ngraph TD\n  A[client] --> B{cache}\n  B -->|miss| C[(db)]\n```"

# state of a leaf's cards: taken, slipped, young (reviewed once), unseen
TAKEN = Trace(card_id="", reps=6, lapses=0, interval=40, type=2)
SLIPPED = Trace(card_id="", reps=6, lapses=3, interval=2, type=2)
YOUNG = Trace(card_id="", reps=1, lapses=0, interval=1, type=2)


PROFILE = {
    "author": {"name": "sample-author", "url": "https://example.com/sample-author"},
    "about": {"zh": "一份编造的样例数据，只用于测试。", "en": "Made-up sample data, used only by tests."},
    "links": [{"kind": "source", "label": {"zh": "源码", "en": "Source"}, "url": "https://example.com/source"},
              {"label": {"zh": "设计决定", "en": "Decisions"}, "url": "https://example.com/decisions"}],
}


def node(i, title, **kw):
    return {"id": i, "title": title, **kw}


def alpha():
    sk = {"domain": "alpha", "title": "甲 Alpha", "vault": "domains/alpha", "nodes": [
        node("basics", "基础", core=True, children=[
            node("basics.one", "第一课", summary="先学这个"),
            node("basics.two", "第二课", requires=["basics.one"]),
            node("basics.three", "第三课", requires=["basics.one"])]),
        node("hard", "难点", children=[
            node("hard.weak", "总是忘"),
            node("hard.sealed", "依赖总是忘的", requires=["hard.weak"]),
            node("hard.svg", "带图的一课")]),
        node("gap", "空缺", children=[node("gap.empty", "还没有卡")]),
        node("media", "富文本", children=[node("media.mermaid", "流程图"), node("media.hostile", "含恶意 HTML")]),
    ]}
    cards = {  # id -> (node, state, tags, q, a)
        **{f"alpha-one-{n}": ("basics.one", "taken", [], f"第一课问题 {n}", f"答案 {n}") for n in range(1, 5)},
        "alpha-two-1": ("basics.two", "unseen", ["榜单::高频", "必读", "trellis::core", "公司::x", "id::two", "deck::d"],
                        "第二课问题 1", "答案"),
        "alpha-two-2": ("basics.two", "unseen", [], "第二课问题 2", "答案"),
        "alpha-three-1": ("basics.three", "young", [], "第三课问题", "答案"),
        **{f"alpha-weak-{n}": ("hard.weak", "slipped", [], f"总是忘 {n}", "答案") for n in range(1, 4)},
        "alpha-sealed-1": ("hard.sealed", "unseen", [], "封住的问题", "答案"),
        "alpha-svg-1": ("hard.svg", "unseen", [], "看图", f"{SVG}\n\n它说明了什么。"),
        "alpha-mermaid-1": ("media.mermaid", "unseen", [], "流程", f"{MERMAID}\n\n`Map<K, V>` 里的 `<K, V>` 保持原样。"),
        "alpha-hostile-1": ("media.hostile", "unseen", [], "恶意内容", HOSTILE),
    }
    return sk, cards, {"alpha-one-1"}


def beta():
    sk = {"domain": "beta", "title": "乙 Beta", "vault": "domains/beta", "nodes": [
        node("part", "部分", children=[node("part.a", "甲"), node("part.b", "乙"), node("part.c", "没有卡")])]}
    cards = {"beta-a-1": ("part.a", "unseen", [], "问", "答"), "beta-b-1": ("part.b", "unseen", [], "问", "答")}
    return sk, cards, set()


def gamma():
    weak, start, dep = [], [], []
    cards: dict = {}
    for i in range(6):
        weak.append(node(f"weak.w{i}", f"薄弱 {i}"))
        for n in range(3):
            cards[f"gamma-w{i}-{n}"] = (f"weak.w{i}", f"slipped{i}", [], f"薄弱 {i} 题 {n}", "答")
        for j in range(i % 3):
            dep.append(node(f"dep.d{i}{j}", f"依赖 {i}-{j}", requires=[f"weak.w{i}"]))
            cards[f"gamma-d{i}{j}-0"] = (f"dep.d{i}{j}", "unseen", [], "问", "答")
    for i in range(7):
        start.append(node(f"start.s{i}", f"起点 {i}", core=i >= 5))
        cards[f"gamma-s{i}-0"] = (f"start.s{i}", "unseen", [], "问", "答")
    sk = {"domain": "gamma", "title": "丙 Gamma", "vault": "domains/gamma", "nodes": [
        node("weak", "一批薄弱", children=weak), node("dep", "依赖它们", children=dep),
        node("start", "可以开始", children=start)]}
    return sk, cards, {"gamma-w0-0", "gamma-w3-1"}


def write_card(path: Path, cid: str, nid: str, tags, q: str, a: str) -> None:
    tag_line = "tags: [" + ", ".join(f'"{t}"' for t in tags) + "]\n" if tags else ""
    path.write_text(f"---\nid: {cid}\nnode: {nid}\n{tag_line}---\n## Q\n{q}\n## A\n{a}\n", encoding="utf-8")


def trace_for(state: str) -> Trace | None:
    if state in ("taken", "slipped", "young"):
        return {"taken": TAKEN, "slipped": SLIPPED, "young": YOUNG}[state]
    if state.startswith("slipped"):     # slipped0..slipped5: a spread of holds, so the weak order is not a tie
        k = int(state[len("slipped"):])
        return Trace(card_id="", reps=6, lapses=3, interval=1 + k, type=2)
    return None


def build(out: Path) -> None:
    """Write the whole fixture into `out` (emptied first)."""
    if out.exists():
        shutil.rmtree(out)
    src, data = out / "src", out / "data"
    (src / "skeleton").mkdir(parents=True)
    domains = {"alpha": alpha(), "beta": beta(), "gamma": gamma()}
    (src / "atlas.yaml").write_text(yaml.safe_dump({
        "companies_from": "vault/interviews/companies", "domains": list(domains), "strip_tags": ["公司::"],
        "site": {"title": "Trellis 样例", "expand_depth": 2, "sort": "studied", "show_next": True, **PROFILE}},
        allow_unicode=True, sort_keys=False), encoding="utf-8")
    states: dict[str, dict] = {}
    for name, (sk, cards, due) in domains.items():
        (src / "skeleton" / f"{name}.yaml").write_text(yaml.safe_dump(sk, allow_unicode=True, sort_keys=False),
                                                      encoding="utf-8")
        folder = src / "vault" / "domains" / name / "cards"
        folder.mkdir(parents=True)
        for cid, (nid, state, tags, q, a) in cards.items():
            write_card(folder / f"{cid}.md", cid, nid, tags, q, a)
        states[name] = {cid: (trace_for(state), cid in due) for cid, (_, state, *_rest) in cards.items()}

    config = load_config(src)
    tracked = {p.relative_to(src).as_posix() for p in src.rglob("*") if p.is_file()}
    published, _ = load_published(src, Scope(config, company_words(config, tracked)), tracked)
    snap_domains = {}
    for name in ("alpha", "gamma"):         # beta has no entry: a domain the Snapshot has not seen
        traces = {cid: Trace(**{**t.__dict__, "card_id": cid}) for cid, (t, _) in states[name].items() if t}
        due = {cid for cid, (_, d) in states[name].items() if d}
        snap_domains[name] = domain_standing(published[name], traces, due)
    last = date.fromisoformat(TODAY)
    daily = {(last - timedelta(days=n)).isoformat(): (n * 7) % 31 + 1 for n in range(200)}     # 200 days: export keeps 182
    snap = {"schema": "trellis.snapshot/1", "date": TODAY, "per_card": True, "domains": snap_domains,
            "daily": dict(sorted(daily.items()))}
    (src / "snapshots").mkdir()
    (src / "snapshots" / f"{TODAY}.json").write_text(dumps(snap), encoding="utf-8")
    def write():
        export(published, load_snapshots(src), data, generated_at=GENERATED_AT, site=config.site, private=None, root=src)
    write()
    (src / "translations/en").mkdir(parents=True)
    (src / "translations/en/language.json").write_text('{"name": "English"}\n', encoding="utf-8")
    # alpha is in English too: all its names, and the cards of its first leaf but the last
    words = translations.sources({p.relative_to(data).as_posix(): p.read_text(encoding="utf-8") for p in data.rglob("*.json*")}, "alpha")
    rows = {"#": {"t": "Alpha"}, "@basics": {"t": "Basics", "s": ""}, "@basics.one": {"t": "Lesson one", "s": "Start here"},
            **{f"alpha-one-{n}": {"q": f"Lesson one, question {n}", "a": f"Answer {n}"} for n in (1, 2, 3)}}
    rows |= {k: {"t": k.rsplit(".", 1)[-1].capitalize(), "s": "In short" if s["s"] else ""} for k, s in words.items() if k[0] == "@" and k not in rows}
    translations.save(src, "alpha", "en", {k: {"id": k, "h": translations.digest(words[k]), **v} for k, v in rows.items()})
    write()


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = ap.parse_args()
    build(args.out)
    print(f"fixture written to {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
