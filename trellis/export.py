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
from collections.abc import Iterable
from datetime import date as _date, timedelta
from importlib import resources
from pathlib import Path

from .translations import languages, overlay
from .atlas import PublishedDomain, denied_words
from .hold import MATURE_DAYS, MIN_SEEN, SEALS_AT, WEAK_BELOW, LeafStanding, bearing
from .sanitize import clean_markdown, clean_tags, outside_code
from .skeleton import Skeleton
from .snapshot import level

REACH_DEFINITION = ("学过（Reach）：一个节点下被学过至少一次的卡片占全部卡片的比例；"
                    "卡片自己复习过，或者以它为答案的测试题复习过，都算学过。")
SUMMARY = ("Trellis is a skeleton-constrained knowledge base: one mind map per subject, and every study card hangs "
           "off a node of that map. Reach is the share of a node's cards that have been studied at least once "
           "(a card counts once it, or the test question built on it, has been reviewed); Hold measures whether "
           "what was studied is retained. This site publishes the maps, the cards and a dated Snapshot of Reach and Hold per node, "
           "with the cards studied so far.")
SCHEMA_KINDS = ("index", "domain", "card", "card-where", "card-find", "snapshot", "history", "daily", "site")

DAILY_DAYS = 182            # daily.json keeps the last 26 weeks, ending at the snapshot date
NEXT_TOP = 5                # how many weak and ready leaves a domain's `next` names
SITE_DEFAULTS = {"title": "Trellis", "expand_depth": 2, "sort": "studied", "show_next": True, "tagline": "", "glossary": {},
                 "author": None, "about": None, "links": None}
SITE_SORTS = ("studied", "skeleton")
DEFINITIONS = {      # the numbers come from hold.py, so a changed threshold changes the sentence; the key names the
                     # term (a page prints its own label above the text, so the text does not repeat the name)
    "reach": "一个节点下被学过至少一次的卡片占全部卡片的比例；卡片自己或以它为答案的测试题复习过，都算学过。",
    "hold": f"由复习间隔推算的代理指标，间隔越接近 {MATURE_DAYS} 天越高，近期遗忘会扣分；它不是实测的回忆率。",
    "weak": f"至少 {MIN_SEEN} 张卡有了结论、其中有卡没记住、且 Hold 低于 {WEAK_BELOW:g} 的叶子；按「差多少 × 多少节点依赖它」排序。",
    "ready": f"有卡、一张都还没学、前置节点的 Hold 都不低于 {SEALS_AT:g} 的叶子；没有 Hold 的前置不算学牢。",
    "sealed": f"至少有一个前置节点已有结论、但 Hold 低于 {SEALS_AT:g} 的叶子，先补前置再学它。",
}
FLAG_ORDER = ("weak", "uncovered", "sealed", "settling")

_EMBED = re.compile(r"!\[\[[^\]]*\]\]")
_WIKI_ALIAS = re.compile(r"\[\[[^\]|]*\|([^\]]*)\]\]")
_WIKI = re.compile(r"\[\[([^\]]*)\]\]")
_OBS_LINK = re.compile(r"\[([^\]]*)\]\(obsidian://[^)]*\)")
_OBS_BARE = re.compile(r"<?obsidian://[^\s)>]*>?")


def _obsidian_out(text: str) -> str:
    text = _EMBED.sub("", text)
    text = _WIKI_ALIAS.sub(r"\1", text)
    text = _WIKI.sub(r"\1", text)
    text = _OBS_LINK.sub(r"\1", text)
    return _OBS_BARE.sub("", text)


def plain_markdown(text: str) -> str:
    """Obsidian links out, everything else (mermaid fences, HTML) kept: `[[x|y]]` -> `y`, `[[x]]` -> `x`. Code is
    left alone: `[[nodiscard]]`, `[[ -f x ]]` and `a[[0, 1]]` in a code span or fence are not links."""
    return outside_code(text, _obsidian_out)


def schema_text(kind: str) -> str:
    return (resources.files("trellis") / "atlas_schema" / f"{kind}.schema.json").read_text(encoding="utf-8")


class Files(dict):
    """The export in memory: published path -> text. Nothing reaches the disk before every file has been scanned."""

    def put_json(self, rel: str, data) -> None:
        self[rel] = json.dumps(data, ensure_ascii=False, indent=1) + "\n"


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


def _localized(value, where: str) -> dict[str, str]:
    """A sentence per interface language: `{zh: ..., en: ...}`, at least one of the two."""
    if not (isinstance(value, dict) and value and set(value) <= {"zh", "en"}
            and all(isinstance(v, str) and v.strip() for v in value.values())):
        raise ValueError(f"site.{where} must be {{zh: ..., en: ...}} with non-empty text")
    return {k: value[k].strip() for k in ("zh", "en") if k in value}


def _web_url(value, where: str) -> str:
    url = str(value or "").strip()
    if not re.fullmatch(r"https?://[^\s]+", url):
        raise ValueError(f"site.{where} must be an http(s) address, not {url!r}")
    return url


def _profile(cfg: dict) -> dict:
    """Who made the site and where to look further; every part is optional and absent unless written."""
    out: dict = {}
    if author := cfg["author"]:
        name = str(author.get("name") or "").strip() if isinstance(author, dict) else ""
        if not name:
            raise ValueError("site.author needs a name")
        out["author"] = {"name": name}
        if author.get("url"):
            out["author"]["url"] = _web_url(author["url"], "author.url")
    if cfg["about"]:
        out["about"] = _localized(cfg["about"], "about")
    if links := cfg["links"]:
        if not (isinstance(links, list) and all(isinstance(x, dict) for x in links)):
            raise ValueError("site.links must be a list of {label, url}")
        out["links"] = []
        for i, x in enumerate(links):
            if x.get("kind") not in (None, "source"):
                raise ValueError(f"site.links[{i}].kind can only be 'source'")
            out["links"].append({**({"kind": "source"} if x.get("kind") else {}),
                                 "label": _localized(x.get("label"), f"links[{i}].label"),
                                 "url": _web_url(x.get("url"), f"links[{i}].url")})
    return out


def site_block(site: dict | None, snapshot_date: str | None, generated_at: str, lang: str = "zh") -> dict:
    cfg = {**SITE_DEFAULTS, **{k: v for k, v in (site or {}).items() if k in SITE_DEFAULTS}}
    if cfg["sort"] not in SITE_SORTS:
        raise ValueError(f"site.sort must be one of {SITE_SORTS}, not {cfg['sort']!r}")
    block = {"schema": "trellis.site/1", "title": str(cfg["title"]), "lang": lang,
             "expand_depth": int(cfg["expand_depth"]), "sort": cfg["sort"], "show_next": bool(cfg["show_next"]),
             "generated_at": generated_at or snapshot_date or "", "snapshot_date": snapshot_date,
             "thresholds": {"mature_days": MATURE_DAYS, "weak_below": WEAK_BELOW, "seals_at": SEALS_AT,
                            "min_seen": MIN_SEEN},
             "definitions": dict(DEFINITIONS),
             "schemas": {k: 1 for k in SCHEMA_KINDS if k != "snapshot"}}
    tagline = str(cfg["tagline"] or "").strip()
    if tagline:                                  # optional: absent unless the owner wrote one
        block["tagline"] = tagline
    block.update(_profile(cfg))
    glossary = cfg["glossary"] or {}
    if not isinstance(glossary, dict) or not all(isinstance(k, str) and isinstance(v, str) and k.strip() and v.strip()
                                                 for k, v in glossary.items()):
        raise ValueError("site.glossary must map source terms to their English, both non-empty strings")
    if glossary:  # terms a machine translation gets wrong here; the app hands them over translated (atlas/app translate.ts)
        block["glossary"] = {k.strip(): v.strip() for k, v in sorted(glossary.items())}
    return block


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


class DeniedWordError(ValueError):
    pass


def scan_private(files: dict[str, str], pattern, require: bool = False) -> None:
    """Fail when a private term appears in any file about to be written. Names the files, never the term. With
    `require`, a missing term list is itself a failure (CI and the daily job must not publish unscanned)."""
    if pattern is None:
        if require:
            raise PrivateTermError("no private term list to scan with (~/.config/trellis/private_terms.txt): "
                                   "nothing is written")
        return
    bad = [rel for rel, text in sorted(files.items()) if pattern.search(text)]
    if bad:
        raise PrivateTermError(f"a private term is in {len(bad)} exported file(s), nothing written: "
                               + ", ".join(bad[:10]) + (" ..." if len(bad) > 10 else ""))


def prepare_out(out: Path, root: Path | None = None, dry: bool = False) -> None:
    """Empty `out` for a new export, but only when that is safe: `out` is never the repository, a folder that holds
    it, the home folder or `/`, and a folder that already has files must be a previous export (it has a site.json)."""
    out = out.resolve()
    guarded = {Path(p).resolve() for p in (root, Path.cwd(), Path(__file__).resolve().parent.parent, Path.home(), "/")
               if p is not None}
    for g in guarded:
        if out == g or out in g.parents:
            raise ValueError(f"refusing to empty {out}: it is, or holds, {g}")
    if (out / ".git").exists():
        raise ValueError(f"refusing to empty {out}: it holds a .git")
    if out.exists():
        if not out.is_dir():
            raise ValueError(f"{out} is not a folder")
        if any(out.iterdir()) and not (out / "site.json").is_file():
            raise ValueError(f"refusing to empty {out}: it has files and no site.json, so it is not an earlier export")
    if dry:
        return
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)


_AUTO = object()


def sealed_by(requires: list[str], holds: dict[str, float | None]) -> list[str]:
    """The prerequisites that have a Hold below `SEALS_AT`: the one place sealing is decided (a prerequisite with no
    Hold does not seal)."""
    return [r for r in requires if holds.get(r) is not None and holds[r] < SEALS_AT]


def export(published: dict[str, PublishedDomain], snapshots: list[dict], out: str | Path,
           generated_at: str = "", site: dict | None = None, private=_AUTO, require_scan: bool = False,
           deny_words: Iterable[str] = (), root: str | Path | None = None) -> dict:
    """Write the contract into `out` (emptied first, see `prepare_out`). Returns {file kind: count}.
    Everything is built in memory, scanned (`private`: a compiled pattern, by default the one from
    scripts/private_guard.py; `require_scan`: fail when there is none; `deny_words`: fail on these words in published
    content) and only then written, so a hit leaves no tainted output behind."""
    out = Path(out)
    denied = denied_words(published, deny_words)
    if denied:
        raise DeniedWordError("deny_words found in published content: " + "; ".join(denied))
    prepare_out(out, Path(root) if root else None, dry=True)      # a bad `out` fails before the work, not after it
    files = Files()
    latest = snapshots[-1] if snapshots else None
    snap_date = latest["date"] if latest else None
    per_card = bool((latest or {}).get("per_card"))   # a Snapshot that names its studied cards (ADR 0017)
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
        own: dict[str, set[str]] = {}
        for card in pub.cards:
            own.setdefault(card.node, set()).add(card.id)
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
            sealed = ready = None
            if snap is not None:
                studied = min(entry.get("studied", 0), cards)
                reach = round(studied / cards, 3) if cards else None
                hold = entry.get("hold")
                judged = entry.get("judged", 0)
                due = entry.get("due", 0)
                sealed = sealed_by(requires, holds)
                ready = (node.is_leaf and cards > 0 and studied == 0 and not sealed
                         and all(holds.get(r) is not None and holds[r] >= SEALS_AT for r in requires))
                # `sealed` is decided here, from the exported holds; a flag the Snapshot carries is not read
                on = set(entry.get("flags", [])) - {"sealed"}
                if node.is_leaf and sealed:
                    on.add("sealed")
                flags = [f for f in FLAG_ORDER if f in on] + sorted(on - set(FLAG_ORDER))
            lvl = level(studied, cards)
            # the node's own cards studied by the Snapshot's date; null when the Snapshot does not say (ADR 0017)
            seen = (sorted(i for i in entry.get("seen", []) if i in own.get(node.id, ()))
                    if snap is not None and per_card else None)
            nodes.append({
                "id": node.id, "parent": node.parent.id if node.parent else None, "title": node.title,
                "summary": node.summary, "core": node.core,
                "requires": requires, "required_by": required_by.get(node.id, []),
                "depth": len(node.path()) - 1, "order": order, "leaf": node.is_leaf,
                "cards": cards, "studied": studied, "reach": reach, "level": lvl, "hold": hold,
                "judged": judged, "due": due, "bearing": bear.get(node.id, 0), "ready": ready,
                "sealed_by": sealed, "flags": flags, "readings": readings.get(node.id, []), "seen": seen,
            })
        for n in nodes:
            if n["ready"] and ("sealed" in n["flags"] or n["sealed_by"]):
                raise AssertionError(f"{domain}:{n['id']} would be both ready and sealed")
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
        card_files, card_where, card_find = _write_cards(files, domain, pub)
        files.put_json(f"d/{domain}.json", {"schema": "trellis.domain/1", **{**row, "nodes": nodes},
                                            "next": nxt, "snapshot_date": snap_date if snap is not None else None,
                                            "card_files": card_files, "card_where": card_where,
                                            "card_find": card_find})
        files[f"d/{domain}.md"] = _md_text(row, nodes)
        counts["domains"] += 1
        counts["nodes"] += len(nodes)
        counts["cards"] += total

    history: dict[str, list[dict]] = {d: [] for d in published}
    for s in snapshots:
        for d, block in s["domains"].items():
            if d in history:
                history[d].append({"date": s["date"], **{k: block[k] for k in ("cards", "studied", "hold") if k in block}})
    files.put_json("site.json", site_block(site, snap_date, when))
    files.put_json("index.json", {"schema": "trellis.index/1", "generated_at": when,
                                  "snapshot_date": snap_date, "reach_definition": REACH_DEFINITION,
                                  "domains": index_rows})
    files.put_json("history.json", {"schema": "trellis.history/1", "domains": history})
    files.put_json("daily.json", {"schema": "trellis.daily/1", "date": snap_date,
                                  "daily": last_days((latest or {}).get("daily", {}), snap_date)})
    for kind in SCHEMA_KINDS:
        files[f"schema/{kind}.schema.json"] = schema_text(kind)
    files["llms.txt"] = _llms(index_rows)
    if root:                                     # what has been translated (ADR 0021, 0022); scanned with everything else
        done = {x: overlay(files, Path(root), x, lambda t: clean_markdown(plain_markdown(t))) for x in languages(Path(root))}
        for extra in done.values():
            files.update(extra)
        if any(done.values()):
            files.put_json("site.json", {**json.loads(files["site.json"]), "translations": [x for x in done if done[x]]})
    scan_private(files, load_private_pattern() if private is _AUTO else private, require=require_scan)
    prepare_out(out, Path(root) if root else None)
    for rel, text in sorted(files.items()):
        path = out / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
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


def _md_text(row: dict, nodes: list[dict]) -> str:
    lines = [f"# {row['title']} (`{row['id']}`)", "",
             f"{row['cards']} cards, {row['leaves']} leaves"
             + (f", {row['studied']} studied" if row["studied"] is not None else "") + ". "
             "Each line: title `id` studied/cards, then flags.", ""]
    for n in nodes:
        studied = "?" if n["studied"] is None else n["studied"]
        flags = f" [{', '.join(n['flags'])}]" if n["flags"] else ""
        lines.append(f"{'  ' * n['depth']}- {n['title']} `{n['id']}` {studied}/{n['cards']}{flags}")
    return "\n".join(lines) + "\n"


LABEL_MAX = 36  # characters in a card's label: the map, the table and search show a card by it


def _plain_text(s: str) -> str:
    s = re.sub(r"\{\{c\d+::(.*?)(?:::.*?)?\}\}", r"\1", s)  # cloze: the answer text in place
    s = re.sub(r"<[^>]+>", " ", s)
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"[#*`>_|~]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def card_label(q: str, card_id: str, most: int = 0) -> str:
    """A card's short name: the bold title it opens with, else its first line of text, at most LABEL_MAX characters (or `most`,
    for a language that needs more of them).
    Written into the export so the app and search use one definition."""
    m = re.match(r"\s*(?:\*\*(.+?)\*\*|__(.+?)__|<(?:b|strong)>(.+?)</(?:b|strong)>)", q, re.S)
    first = next((t for t in (_plain_text(line) for line in q.split("\n")) if t), "")
    text = (_plain_text(next(g for g in m.groups() if g is not None)) if m else first) or first
    if most and len(text) > most:            # words with spaces between them: cut there
        return text[:most].rsplit(" ", 1)[0].rstrip(",;:") + "…"
    return text[:LABEL_MAX - 1] + "…" if not most and len(text) > LABEL_MAX else (text or card_id)


def _write_cards(files: Files, domain: str, pub: PublishedDomain) -> tuple[dict[str, str], str | None, str | None]:
    """`d/<domain>/cards.jsonl` (every card, for agents), `d/<domain>/cards/<top-level branch id>.jsonl` (one file per
    top-level branch, for the app) and `d/<domain>/cards/where.json` (card id -> branch, so a link to one card reads one
    branch file, not the whole domain) and `d/<domain>/cards/find.json` (id, node and label of every card: what search
    reads before any card file). Returns ({branch id: path}, the where.json path, the find.json path)."""
    show = pub.skeleton.show or ""
    every: list[str] = []
    per_branch: dict[str, list[str]] = {}
    where: dict[str, str] = {}
    find: list[list[str]] = []
    for card in pub.cards:
        q, a = card.render(show)
        q_clean = clean_markdown(plain_markdown(q))
        label = card_label(q_clean, card.id)
        line = {"schema": "trellis.card/1", "id": card.id, "node": card.node, "type": card.type,
                "step": card.step, "label": label, "q": q_clean, "a": clean_markdown(plain_markdown(a)),
                "tags": clean_tags(card.tags)}
        find.append([card.id, card.node, label])
        text = json.dumps(line, ensure_ascii=False) + "\n"
        every.append(text)
        branch = pub.skeleton.by_id[card.node].path()[0].id
        per_branch.setdefault(branch, []).append(text)
        where[card.id] = branch
    files[f"d/{domain}/cards.jsonl"] = "".join(every)
    paths = {}
    for branch, lines in per_branch.items():
        if not re.fullmatch(r"[\w.\-]+", branch):
            raise ValueError(f"{domain}: branch id {branch!r} cannot be a file name")
        paths[branch] = f"d/{domain}/cards/{branch}.jsonl"
        files[paths[branch]] = "".join(lines)
    # in study order within each node (step, cards without one last, else file order): the order the app shows rows in,
    # so rows read from this list do not move when a card's text arrives later
    steps = {c.id: c.step for c in pub.cards}
    find.sort(key=lambda f: (steps.get(f[0]) is None, steps.get(f[0]) or 0))
    find_path = f"d/{domain}/cards/find.json" if find else None
    if find_path:
        files[find_path] = json.dumps({"schema": "trellis.card-find/1", "cards": find}, ensure_ascii=False,
                                      separators=(",", ":")) + "\n"
    if not paths:
        return paths, None, find_path
    where_path = f"d/{domain}/cards/where.json"
    files[where_path] = json.dumps({"schema": "trellis.card-where/1", "cards": dict(sorted(where.items()))},
                                   ensure_ascii=False, separators=(",", ":")) + "\n"  # compact: ~4k ids in the largest
    return paths, where_path, find_path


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
