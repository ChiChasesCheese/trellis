"""Export: the Atlas data contract, written from tracked skeletons, tracked cards and the Snapshots.

The Atlas site and agents read `atlas-data/` and nothing else. The output is a pure function of the commit: no wall
clock, no machine paths (`generated_at` is the commit's date, or the Snapshot's date outside git).
"""

from __future__ import annotations

import copy
import json
import re
import shutil
import sys
from datetime import date as _date, timedelta
from importlib import resources
from pathlib import Path

from .atlas import PublishedDomain
from .hold import MATURE_DAYS, MIN_SEEN, SEALS_AT, WEAK_BELOW, LeafStanding, bearing
from .sanitize import clean_markdown, clean_tags
from .skeleton import Skeleton
from .snapshot import level

REACH_DEFINITION = ("学过（Reach）：一个节点下被学过至少一次的卡片占全部卡片的比例；"
                    "卡片自己复习过，或者以它为答案的测试题复习过，都算学过。")
SUMMARY = ("Trellis is a skeleton-constrained knowledge base: one mind map per subject, and every study card hangs "
           "off a node of that map. Reach is the share of a node's cards that have been studied at least once "
           "(a card counts once it, or the test question built on it, has been reviewed); Hold measures whether "
           "what was studied is retained. This site publishes the maps, the cards and a dated Snapshot of Reach and Hold per node.")
SCHEMA_KINDS = ("index", "domain", "card", "snapshot", "history", "daily", "site")

DAILY_DAYS = 182            # daily.json keeps the last 26 weeks, ending at the snapshot date
NEXT_TOP = 5                # how many weak and ready leaves a domain's `next` names
SITE_DEFAULTS = {"title": "Trellis", "expand_depth": 2, "sort": "studied", "show_next": True}
SITE_SORTS = ("studied", "skeleton")
DEFINITIONS = {
    "reach": "学过（Reach）：一个节点下被学过至少一次的卡片占全部卡片的比例；卡片自己或以它为答案的测试题复习过，都算学过。",
    "hold": "记得牢（Hold）：由复习间隔推算的代理指标，间隔越接近 21 天越高，近期遗忘会扣分；它不是实测的回忆率。",
    "weak": "薄弱：至少 3 张卡有了结论、其中有卡没记住、且 Hold 低于 0.55 的叶子；按「差多少 × 多少节点依赖它」排序。",
    "ready": "可以开始：有卡、一张都还没学、前置节点的 Hold 都不低于 0.45 的叶子；没有 Hold 的前置不算学牢。",
    "sealed": "封住：至少有一个前置节点已有结论、但 Hold 低于 0.45 的叶子，先补前置再学它。",
}

_EMBED = re.compile(r"!\[\[[^\]]*\]\]")
_WIKI_ALIAS = re.compile(r"\[\[[^\]|]*\|([^\]]*)\]\]")
_WIKI = re.compile(r"\[\[([^\]]*)\]\]")
_OBS_LINK = re.compile(r"\[([^\]]*)\]\(obsidian://[^)]*\)")
_OBS_BARE = re.compile(r"<?obsidian://[^\s)>]*>?")


def plain_markdown(text: str) -> str:
    """Obsidian links out, everything else (mermaid fences, HTML) kept: `[[x|y]]` -> `y`, `[[x]]` -> `x`."""
    text = _EMBED.sub("", text)
    text = _WIKI_ALIAS.sub(r"\1", text)
    text = _WIKI.sub(r"\1", text)
    text = _OBS_LINK.sub(r"\1", text)
    return _OBS_BARE.sub("", text)


def schema_text(kind: str) -> str:
    return (resources.files("trellis") / "atlas_schema" / f"{kind}.schema.json").read_text(encoding="utf-8")


def _write(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def _round(x):
    return None if x is None else round(x, 3)


def published_skeleton(pub: PublishedDomain) -> Skeleton:
    """The skeleton as the Atlas shows it: left-out subtrees gone and `requires` into them removed, so bearing and
    sealing count only what a reader can see."""
    sk = copy.deepcopy(pub.skeleton)
    by_id = {}

    def prune(node):
        node.children = [c for c in node.children if c.id in pub.nodes]
        node.requires = [r for r in node.requires if r in pub.nodes]
        by_id[node.id] = node
        for c in node.children:
            prune(c)

    sk.roots = [r for r in sk.roots if r.id in pub.nodes]
    for r in sk.roots:
        prune(r)
    sk.by_id = by_id
    return sk


def site_block(site: dict | None, snapshot_date: str | None, generated_at: str, lang: str = "zh") -> dict:
    cfg = {**SITE_DEFAULTS, **{k: v for k, v in (site or {}).items() if k in SITE_DEFAULTS}}
    if cfg["sort"] not in SITE_SORTS:
        raise ValueError(f"site.sort must be one of {SITE_SORTS}, not {cfg['sort']!r}")
    return {"schema": "trellis.site/1", "title": str(cfg["title"]), "lang": lang,
            "expand_depth": int(cfg["expand_depth"]), "sort": cfg["sort"], "show_next": bool(cfg["show_next"]),
            "generated_at": generated_at or snapshot_date or "", "snapshot_date": snapshot_date,
            "thresholds": {"mature_days": MATURE_DAYS, "weak_below": WEAK_BELOW, "seals_at": SEALS_AT,
                           "min_seen": MIN_SEEN},
            "definitions": dict(DEFINITIONS),
            "schemas": {k: 1 for k in SCHEMA_KINDS if k != "snapshot"}}


def last_days(daily: dict[str, int], end: str | None, days: int = DAILY_DAYS) -> dict[str, int]:
    """The review counts of the `days` days ending at `end` (inclusive), in date order."""
    if not end:
        return {}
    last = _date.fromisoformat(end)
    first = (last - timedelta(days=days - 1)).isoformat()
    return {d: n for d, n in sorted(daily.items()) if first <= d <= end}


def load_private_pattern():
    """The private-term pattern of scripts/private_guard.py, or None when there is no term list (or no script)."""
    scripts = str(Path(__file__).resolve().parent.parent / "scripts")
    if not Path(scripts, "private_guard.py").exists():
        return None
    added = scripts not in sys.path
    if added:
        sys.path.insert(0, scripts)
    try:
        import private_guard
        return private_guard.pattern(private_guard.terms())
    finally:
        if added:
            sys.path.remove(scripts)


class PrivateTermError(RuntimeError):
    pass


def scan_private(out: Path, pattern) -> None:
    """Fail when a private term appears in any written file. Names the files, never the term."""
    if pattern is None:
        return
    bad = [p.relative_to(out).as_posix() for p in sorted(out.rglob("*"))
           if p.is_file() and pattern.search(p.read_text(encoding="utf-8", errors="replace"))]
    if bad:
        raise PrivateTermError(f"a private term is in {len(bad)} exported file(s), nothing to publish: "
                               + ", ".join(bad[:10]) + (" ..." if len(bad) > 10 else ""))


_AUTO = object()


def export(published: dict[str, PublishedDomain], snapshots: list[dict], out: str | Path,
           generated_at: str = "", site: dict | None = None, private=_AUTO) -> dict:
    """Write the contract into `out` (emptied first). Returns {file kind: count} for the caller to print.
    `private`: a compiled pattern to scan the written files with; by default the one from scripts/private_guard.py."""
    out = Path(out)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    latest = snapshots[-1] if snapshots else None
    snap_date = latest["date"] if latest else None
    when = generated_at or snap_date or ""

    index_rows = []
    counts = {"domains": 0, "nodes": 0, "cards": 0}
    for domain, pub in published.items():
        sk = pub.skeleton
        pruned = published_skeleton(pub)
        bear = bearing(pruned)
        snap = (latest or {}).get("domains", {}).get(domain)
        snap_nodes = (snap or {}).get("nodes", {})
        subtree: dict[str, int] = {}
        for card in pub.cards:
            for n in sk.by_id[card.node].path():
                subtree[n.id] = subtree.get(n.id, 0) + 1
        readings: dict[str, list[dict]] = {}
        for r in pub.readings:
            row = {"title": r.title, **({"url": r.url} if r.url else {})}
            for nid in r.nodes:
                readings.setdefault(nid, []).append(row)
        required_by: dict[str, list[str]] = {}
        walk = [n for n in sk.walk() if n.id in pub.nodes]
        for node in walk:
            for req in node.requires:
                if req in pub.nodes:
                    required_by.setdefault(req, []).append(node.id)

        nodes = []
        holds: dict[str, float | None] = {}
        for node in walk:
            holds[node.id] = (snap_nodes.get(node.id, {}).get("hold")) if snap is not None else None
        for order, node in enumerate(walk):
            cards = subtree.get(node.id, 0)
            entry = snap_nodes.get(node.id, {})
            studied = reach = hold = judged = due = None
            flags: list[str] = []
            requires = [r for r in node.requires if r in pub.nodes]
            sealed_by = ready = None
            if snap is not None:
                studied = min(entry.get("studied", 0), cards)
                reach = round(studied / cards, 3) if cards else None
                hold = entry.get("hold")
                flags = list(entry.get("flags", []))
                judged = entry.get("judged", 0)
                due = entry.get("due", 0)
                sealed_by = [r for r in requires if holds.get(r) is not None and holds[r] < SEALS_AT]
                ready = (node.is_leaf and cards > 0 and studied == 0 and not sealed_by
                         and all(holds.get(r) is not None and holds[r] >= SEALS_AT for r in requires))
            lvl = level(studied, cards)
            nodes.append({
                "id": node.id, "parent": node.parent.id if node.parent else None, "title": node.title,
                "summary": node.summary, "core": node.core,
                "requires": requires, "required_by": required_by.get(node.id, []),
                "depth": len(node.path()) - 1, "order": order, "leaf": node.is_leaf,
                "cards": cards, "studied": studied, "reach": reach, "level": lvl, "hold": hold,
                "judged": judged, "due": due, "bearing": bear.get(node.id, 0), "ready": ready,
                "sealed_by": sealed_by, "flags": flags, "readings": readings.get(node.id, []),
            })
        leaves = [n for n in nodes if n["leaf"]]
        weak = [n["id"] for n in leaves if "weak" in n["flags"]]
        uncovered = [n["id"] for n in leaves if n["cards"] == 0]
        total = len(pub.cards)
        done = None if snap is None else min((snap or {}).get("studied", 0), total)
        row = {"id": domain, "title": sk.title, "lang": sk.lang, "nodes": len(nodes), "leaves": len(leaves),
               "cards": total, "studied": done,
               "reach": round(done / total, 3) if done is not None and total else None,
               "level": level(done, total), "hold": (snap or {}).get("hold"),
               "weak": weak, "uncovered": uncovered, "uncovered_count": len(uncovered),
               "due": None, "weak_count": None, "ready_count": None, "sealed_count": None}
        nxt = None
        if snap is not None:
            nxt = _next(sk, pruned, nodes, bear)
            row.update(due=sum(n["due"] for n in nodes if n["depth"] == 0), weak_count=len(weak),
                       ready_count=nxt.pop("_ready_count"), sealed_count=nxt["sealed"])
        index_rows.append(row)
        _write(out / "d" / f"{domain}.json", {"schema": "trellis.domain/1", **{**row, "nodes": nodes},
                                              "next": nxt, "snapshot_date": snap_date})
        _write_md(out / "d" / f"{domain}.md", row, nodes)
        _write_cards(out / "d" / domain / "cards.jsonl", pub)
        counts["domains"] += 1
        counts["nodes"] += len(nodes)
        counts["cards"] += total

    history: dict[str, list[dict]] = {d: [] for d in published}
    for s in snapshots:
        for d, block in s["domains"].items():
            if d in history:
                history[d].append({"date": s["date"], **{k: block[k] for k in ("cards", "studied", "hold") if k in block}})
    _write(out / "site.json", site_block(site, snap_date, when))
    _write(out / "index.json", {"schema": "trellis.index/1", "generated_at": when,
                                "snapshot_date": snap_date, "reach_definition": REACH_DEFINITION,
                                "domains": index_rows})
    _write(out / "history.json", {"schema": "trellis.history/1", "domains": history})
    _write(out / "daily.json", {"schema": "trellis.daily/1", "date": snap_date,
                                "daily": last_days((latest or {}).get("daily", {}), snap_date)})
    for kind in SCHEMA_KINDS:
        (out / "schema").mkdir(exist_ok=True)
        (out / "schema" / f"{kind}.schema.json").write_text(schema_text(kind), encoding="utf-8")
    (out / "llms.txt").write_text(_llms(index_rows), encoding="utf-8")
    scan_private(out, load_private_pattern() if private is _AUTO else private)
    return counts


def _next(sk: Skeleton, pruned: Skeleton, nodes: list[dict], bear: dict[str, int]) -> dict:
    """What to do next in one domain, from the exported nodes. The weak order is `Assessment.weaknesses()`'s: most
    urgent first, ties in skeleton order."""
    by_id = {n["id"]: n for n in nodes}
    standings = []
    for leaf in pruned.leaves():
        n = by_id[leaf.id]
        if "weak" in n["flags"] and n["hold"] is not None:
            standings.append(LeafStanding(node=leaf, cards=n["cards"], judged=n["judged"], hold=n["hold"],
                                          bearing=bear[leaf.id]))
    standings.sort(key=lambda s: -s.urgency)
    weak = [{"id": s.node.id, "hold": s.hold, "judged": s.judged, "bearing": s.bearing,
             "urgency": round(s.urgency, 3)} for s in standings[:NEXT_TOP]]

    def effective_core(node) -> bool:
        return any(a.core for a in node.path())

    ready = [(not effective_core(pruned.by_id[n["id"]]), n["order"], n["id"]) for n in nodes if n["ready"]]
    ready.sort()
    return {"weak": weak,
            "ready": [{"id": i, "core": not not_core} for not_core, _, i in ready[:NEXT_TOP]],
            "sealed": sum(1 for n in nodes if n["leaf"] and n["sealed_by"]),
            "uncovered": sum(1 for n in nodes if n["leaf"] and n["cards"] == 0),
            "_ready_count": len(ready)}


def _write_md(path: Path, row: dict, nodes: list[dict]) -> None:
    lines = [f"# {row['title']} (`{row['id']}`)", "",
             f"{row['cards']} cards, {row['leaves']} leaves"
             + (f", {row['studied']} studied" if row["studied"] is not None else "") + ". "
             "Each line: title `id` studied/cards, then flags.", ""]
    for n in nodes:
        studied = "?" if n["studied"] is None else n["studied"]
        flags = f" [{', '.join(n['flags'])}]" if n["flags"] else ""
        lines.append(f"{'  ' * n['depth']}- {n['title']} `{n['id']}` {studied}/{n['cards']}{flags}")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def _write_cards(path: Path, pub: PublishedDomain) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    show = pub.skeleton.show or ""
    with path.open("w", encoding="utf-8") as fh:
        for card in pub.cards:
            q, a = card.render(show)
            line = {"schema": "trellis.card/1", "id": card.id, "node": card.node, "type": card.type,
                    "step": card.step, "q": clean_markdown(plain_markdown(q)), "a": clean_markdown(plain_markdown(a)),
                    "tags": clean_tags(card.tags)}
            fh.write(json.dumps(line, ensure_ascii=False) + "\n")


def _llms(rows: list[dict]) -> str:
    lines = ["# Trellis Atlas", "", f"> {SUMMARY}", "", "## Data", "",
             "- [index.json](index.json): every domain, its Reach and Hold",
             "- [history.json](history.json): Reach and Hold per domain over the dated Snapshots",
             "- [daily.json](daily.json): cards reviewed per day, the last 26 weeks",
             "- [site.json](site.json): title, display settings, thresholds and the definitions of reach, hold, weak, ready, sealed", "",
             "## Domains", ""]
    for r in rows:
        lines.append(f"- [{r['title']}](d/{r['id']}.md): outline with studied/cards per node; "
                     f"[cards](d/{r['id']}/cards.jsonl) ({r['cards']}); [tree](d/{r['id']}.json)")
    lines += ["", "## Schemas", ""] + [f"- [{k}](schema/{k}.schema.json)" for k in SCHEMA_KINDS]
    return "\n".join(lines) + "\n"
