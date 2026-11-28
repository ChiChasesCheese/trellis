"""The card ledger: `cards.lock`, one line per card id ever built (ADR 0016).

    <id>\\t<domain>\\t<status>\\t<note>

status is `live` (a tracked card file carries the id), `retired` (note: the reason) or `replaced` (note: the id of the
card whose `replaces:` names it). A line is never deleted, so a card that vanishes from the vault without being
retired or replaced is a loss `check` can name. Only files git tracks count, like `trellis/atlas.py`.

`scan` reads the frontmatter of every tracked card file; `update` and `check` are pure over its result.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

from .atlas import tracked_files

LEDGER_NAME = "cards.lock"
LIVE, RETIRED, REPLACED = "live", "retired", "replaced"
STATUSES = (LIVE, RETIRED, REPLACED)
CARD_PATH = re.compile(r"^vault/(.+?)/cards/.+\.md$")
_FRONT = re.compile(r"\A---\n(.*?)\n---(?:\n|\Z)", re.S)
_LOADER = getattr(yaml, "CSafeLoader", yaml.SafeLoader)


class LedgerError(ValueError):
    pass


@dataclass
class Entry:
    id: str
    domain: str
    status: str
    note: str = ""

    def line(self) -> str:
        return "\t".join((self.id, self.domain, self.status, self.note))


@dataclass
class CardFile:
    id: str
    path: str                 # posix, relative to the root
    domain: str
    replaces: list[str] = field(default_factory=list)
    node: str = ""


def _clean(text: str) -> str:
    return " ".join(str(text).split())


def read_ledger(root: str | Path) -> dict[str, Entry]:
    path = Path(root) / LEDGER_NAME
    out: dict[str, Entry] = {}
    if not path.exists():
        return out
    for n, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if not raw.strip():
            continue
        parts = raw.split("\t")
        if len(parts) < 3 or parts[2] not in STATUSES:
            raise LedgerError(f"{LEDGER_NAME}:{n}: want <id>\\t<domain>\\t<status>\\t<note>, got {raw!r}")
        entry = Entry(parts[0], parts[1], parts[2], parts[3] if len(parts) > 3 else "")
        if entry.id in out:
            raise LedgerError(f"{LEDGER_NAME}:{n}: id {entry.id} appears twice")
        out[entry.id] = entry
    return out


def write_ledger(root: str | Path, entries: dict[str, Entry]) -> Path:
    path = Path(root) / LEDGER_NAME
    body = "".join(entries[i].line() + "\n" for i in sorted(entries))
    path.write_text(body, encoding="utf-8")
    return path


# -- which domain a folder belongs to -------------------------------------------------------------

def folder_domains(root: str | Path) -> dict[str, str]:
    """vault folder -> domain slug, from the skeletons' `vault:` (and, for a folder only a merged view lists under
    `include:`, from that view). Raw YAML: a skeleton that does not validate still names its folder."""
    root = Path(root)
    own: dict[str, str] = {}
    included: dict[str, str] = {}
    paths = sorted((root / "skeleton").glob("*.yaml"))
    seen = {p.stem for p in paths}
    paths += [p for p in sorted((root / "atlas" / "skeletons").glob("*.yaml")) if p.stem not in seen]
    for path in paths:
        try:
            data = yaml.load(path.read_text(encoding="utf-8"), Loader=_LOADER) or {}
        except yaml.YAMLError:
            continue
        if not isinstance(data, dict):
            continue
        domain = str(data.get("domain") or path.stem)
        own.setdefault(str(data.get("vault") or domain), domain)
        for extra in data.get("include") or []:
            included.setdefault(str(extra), domain)
    return {**included, **own}


def domain_of(folder: str, mapping: dict[str, str]) -> str:
    return mapping.get(folder) or folder.rsplit("/", 1)[-1]


# -- the vault ------------------------------------------------------------------------------------

def scan(root: str | Path, tracked: set[str] | None = None) -> list[CardFile]:
    """Every tracked card file that exists on disk and carries an `id`, in path order."""
    root = Path(root)
    tracked = tracked_files(root) if tracked is None else tracked
    mapping = folder_domains(root)
    out: list[CardFile] = []
    for rel in sorted(tracked):
        m = CARD_PATH.match(rel)
        if not m or not (root / rel).is_file():
            continue
        try:
            head = (root / rel).read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        fm = _FRONT.match(head)
        if not fm:
            continue
        try:
            meta = yaml.load(fm.group(1), Loader=_LOADER)
        except yaml.YAMLError:
            continue
        if not isinstance(meta, dict) or not isinstance(meta.get("id"), str):
            continue
        replaces = meta.get("replaces") or []
        replaces = [r for r in replaces if isinstance(r, str)] if isinstance(replaces, list) else []
        out.append(CardFile(meta["id"], rel, domain_of(m.group(1), mapping), replaces, str(meta.get("node") or "")))
    return out


def _live(cards: list[CardFile]) -> dict[str, CardFile]:
    live: dict[str, CardFile] = {}
    for c in cards:
        live.setdefault(c.id, c)
    return live


def _replacers(cards: list[CardFile]) -> dict[str, list[str]]:
    """replaced id -> the ids of the cards naming it, sorted."""
    out: dict[str, set[str]] = {}
    for c in cards:
        for old in c.replaces:
            out.setdefault(old, set()).add(c.id)
    return {old: sorted(ids) for old, ids in out.items()}


# -- update ---------------------------------------------------------------------------------------

def update(entries: dict[str, Entry], cards: list[CardFile]) -> tuple[dict[str, Entry], list[str]]:
    """The ledger after this scan, and one line per change. Lines are added and re-marked, never removed."""
    out = {i: Entry(e.id, e.domain, e.status, e.note) for i, e in entries.items()}
    changes: list[str] = []
    live = _live(cards)
    for cid, card in live.items():
        old = out.get(cid)
        if old is None:
            out[cid] = Entry(cid, card.domain, LIVE)
            changes.append(f"+ {cid}  live  ({card.domain})")
        elif (old.status, old.domain, old.note) != (LIVE, card.domain, ""):
            what = "back in the vault" if old.status != LIVE else f"domain {old.domain} -> {card.domain}"
            out[cid] = Entry(cid, card.domain, LIVE)
            changes.append(f"~ {cid}  {what}")
    for old_id, by in _replacers(cards).items():
        if old_id in live:
            continue                      # still a live card: nothing to mark (check reports it)
        known = out.get(old_id)
        if known is None:
            out[old_id] = Entry(old_id, live[by[0]].domain, REPLACED, by[0])
            changes.append(f"+ {old_id}  replaced by {by[0]}")
        elif known.status == REPLACED and known.note in by:
            continue
        elif known.status == RETIRED:
            continue                      # a deliberate retirement stays one
        else:
            out[old_id] = Entry(old_id, known.domain, REPLACED, by[0])
            changes.append(f"~ {old_id}  replaced by {by[0]}")
    return out, changes


# -- check ----------------------------------------------------------------------------------------

def check(entries: dict[str, Entry], cards: list[CardFile]) -> list[str]:
    """One line per offence; empty means the history is intact."""
    problems: list[str] = []
    by_id: dict[str, list[str]] = {}
    for c in cards:
        by_id.setdefault(c.id, []).append(c.path)
    for cid, paths in sorted(by_id.items()):
        if len(paths) > 1:
            problems.append(f"duplicate id {cid}: " + ", ".join(paths))
    replacers = _replacers(cards)
    for old, by in sorted(replacers.items()):
        if old in by_id:                   # across every domain, unlike load_cards' same-folder check
            problems.append(f"{by[0]} replaces {old}, which is still a live card ({by_id[old][0]})")
    for cid, entry in sorted(entries.items()):
        if entry.status != LIVE or cid in by_id:
            continue
        if cid in replacers:
            continue
        problems.append(f"lost {cid} ({entry.domain}): in the ledger as live, gone from the vault, "
                        "neither retired nor named by a card's `replaces:`")
    return problems


# -- marking one line (retire, move) --------------------------------------------------------------

def mark(root: str | Path, cid: str, *, domain: str | None = None, status: str | None = None,
         note: str | None = None, default_domain: str = "") -> None:
    entries = read_ledger(root)
    entry = entries.get(cid) or Entry(cid, domain or default_domain, LIVE)
    if domain is not None:
        entry.domain = domain
    if status is not None:
        entry.status = status
    if note is not None:
        entry.note = _clean(note)
    entries[cid] = entry
    write_ledger(root, entries)
