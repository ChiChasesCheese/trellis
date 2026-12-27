"""Retire and move: the two ways to restructure without losing a card's history (ADR 0016).

`retire`: archive the card's notes in Anki (suspend, move to 📦 其他::归档, tag `trellis::retired`; nothing is
deleted), move the card file out of the vault to `research/retired/<domain>/`, and mark the ledger line `retired`.

`move`: move card files (or readings, drills) between leaves and domains. The id never changes. With `--anki` the
notes are re-tagged `<domain>::<node path>` and their cards moved to the deck the target skeleton gives, through
AnkiConnect `addTags` / `removeTags` / `changeDeck` only.

Both take the AnkiConnect client in the convention of `trellis/anki.py`: `call(action, url, **params)`.
"""

from __future__ import annotations

import fnmatch
import json
import re
import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from . import frontmatter, ledger
from .anki import ARCHIVE_DECK, DEFAULT_URL, RETIRED_TAG, batches, cards_info, invoke, notes_info
from .atlas import tracked_files
from .project import via_nodes
from .skeleton import Skeleton, SkeletonError, load_skeleton

RETIRED_DIR = "research/retired"
RECORD = "sources/local/audit/archive/trellis-retire.json"   # anki_archive.py --restore trellis-retire
RESERVED_TAGS = ("id", "from", "src", "trellis")


class RestructureError(ValueError):
    pass


def _match(pattern: str, ident: str) -> bool:
    return fnmatch.fnmatchcase(ident, pattern)


def select_cards(cards: list[ledger.CardFile], patterns: list[str]) -> list[ledger.CardFile]:
    """The cards named by ids or globs, each pattern must match something; a duplicated id is refused."""
    out: list[ledger.CardFile] = []
    seen: set[str] = set()
    for pattern in patterns:
        hits = [c for c in cards if _match(pattern, c.id)]
        if not hits:
            raise RestructureError(f"no card matches {pattern!r}")
        for c in hits:
            if c.id not in seen:
                seen.add(c.id)
                out.append(c)
    ids = [c.id for c in out]
    for cid in ids:
        if sum(1 for c in cards if c.id == cid) > 1:
            raise RestructureError(f"{cid} is a duplicate id; resolve it first (trellis ids --check)")
    return out


# -- Anki helpers ---------------------------------------------------------------------------------

def notes_of(card_id: str, call: Callable, url: str = DEFAULT_URL) -> list[dict]:
    """The notes carrying `id::<card id>`, with their tags and card ids."""
    ids = call("findNotes", url, query=f"tag:id::{card_id}")
    return notes_info(ids, call, url)


# -- retire ---------------------------------------------------------------------------------------

@dataclass
class RetirePlan:
    card: ledger.CardFile
    dest: str
    notes: list[int]
    cards: list[int]
    moved: bool = False        # the file is already under research/retired/ (a resumed retire)


def plan_retire(root: Path, cards: list[ledger.CardFile], call: Callable | None, url: str = DEFAULT_URL
                ) -> list[RetirePlan]:
    plans = []
    for card in cards:
        moved = card.path.startswith(RETIRED_DIR + "/")
        dest = card.path if moved else f"{RETIRED_DIR}/{card.domain}/{Path(card.path).name}"
        if not moved and (root / dest).exists():
            raise RestructureError(f"{dest} already exists; {card.id} cannot be retired there")
        notes: list[int] = []
        cids: list[int] = []
        if call is not None:
            for note in notes_of(card.id, call, url):
                notes.append(note["noteId"])
                cids += note.get("cards") or []
        plans.append(RetirePlan(card, dest, notes, cids, moved))
    if len({p.dest for p in plans}) != len(plans):
        raise RestructureError("two cards share a file name inside one domain; retire them in separate runs")
    return plans


def archive_notes(root: Path, plans: list[RetirePlan], call: Callable, url: str = DEFAULT_URL) -> int:
    """Suspend, tag and move the notes' cards to the archive deck. Records where each card came from, so
    `scripts/anki_archive.py --restore trellis-retire` can put them back. A card already in the archive deck (a
    resumed retire) adds nothing to the record: its own suspension is not "was suspended". Returns the number of notes."""
    cids = [c for p in plans for c in p.cards]
    notes = sorted({n for p in plans for n in p.notes})
    if not cids:
        return 0
    info = cards_info(cids, call, url)
    record_path = root / RECORD
    record = json.loads(record_path.read_text(encoding="utf-8")) if record_path.exists() else \
        {"query": "trellis retire", "decks": {}, "notes": [], "was_suspended": []}
    for row in info:
        if row["deckName"] == ARCHIVE_DECK or row["deckName"].startswith(ARCHIVE_DECK + "::"):
            continue                          # archived by an earlier run: its record is already there
        record["decks"].setdefault(str(row["cardId"]), row["deckName"])
        if row.get("queue") == -1 and row["cardId"] not in record["was_suspended"]:
            record["was_suspended"].append(row["cardId"])
    record["notes"] = sorted(set(record["notes"]) | set(notes))
    record_path.parent.mkdir(parents=True, exist_ok=True)
    record_path.write_text(json.dumps(record, ensure_ascii=False), encoding="utf-8")
    call("createDeck", url, deck=ARCHIVE_DECK)
    for chunk in batches(cids):
        call("changeDeck", url, cards=chunk, deck=ARCHIVE_DECK)
        call("suspend", url, cards=chunk)
    for chunk in batches(notes):
        call("addTags", url, notes=chunk, tags=RETIRED_TAG)
    return len(notes)


def retire(root: str | Path, patterns: list[str], reason: str, call: Callable | None = invoke,
           url: str = DEFAULT_URL, *, dry_run: bool = False, say: Callable[[str], None] = print) -> list[str]:
    """Retire the cards, one at a time: its notes in Anki (archive, never delete), then its file, then its ledger
    line, so a crash leaves finished cards finished and the rest untouched. Running it again resumes: a card whose
    file is already under research/retired/ is accepted. The Anki sync comes last and is best-effort (a busy
    collection only costs a warning). `call=None` skips Anki (a card that was never pushed). Returns the ids."""
    root = Path(root)
    reason = ledger._clean(reason)
    if not reason:
        raise RestructureError("--reason is required")
    cards = ledger.scan(root)
    seen = {c.id for c in cards}
    cards += [c for c in ledger.scan_retired_files(root) if c.id not in seen]
    plans = plan_retire(root, select_cards(cards, patterns), call, url)
    for p in plans:
        say(f"{'would retire' if dry_run else 'retire'} {p.card.id} ({p.card.domain}): {p.card.path} -> {p.dest}"
            f"{' (already moved)' if p.moved else ''}; {len(p.notes)} note(s) in Anki")
    if dry_run:
        return [p.card.id for p in plans]
    for p in plans:
        if call is not None:
            archive_notes(root, [p], call, url)
        if not p.moved:
            dest = root / p.dest
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(root / p.card.path), str(dest))
        ledger.mark(root, p.card.id, status=ledger.RETIRED, note=reason, default_domain=p.card.domain)
    if call is not None:
        try:
            call("sync", url)
        except Exception as exc:                 # the cards are archived and the files moved; sync can wait
            say(f"warning: Anki sync failed ({exc}); the retire is done, sync Anki yourself")
    return [p.card.id for p in plans]


# -- move -----------------------------------------------------------------------------------------

KINDS = ("card", "reading", "drill")
_FILE_PATH = {"reading": re.compile(r"^vault/(.+?)/readings/(.+\.md)$"),
              "drill": re.compile(r"^vault/(.+?)/drills/(.+\.md)$")}
_NODE_LINE = re.compile(r"^node:[^\n]*$", re.M)
_NODES_KEY = re.compile(r"^nodes:[^\n]*(?:\n(?:[ \t]+[^\n]*|-[ \t][^\n]*))*", re.M)


@dataclass
class Item:
    id: str
    path: str
    domain: str
    nodes: list[str]
    rel: str          # the path below `<kind>s/`
    error: frontmatter.FrontMatterError | None = None  # the file's block cannot be read: only a move that selects it fails


@dataclass
class MovePlan:
    item: Item
    dest: str
    to_domain: str
    to_nodes: list[str]


def _load_target(root: Path, domain: str) -> tuple[Skeleton, Skeleton, frozenset[str]]:
    """(the target skeleton, the skeleton Anki sees it through, node ids a card may hang on)."""
    path = root / "skeleton" / f"{domain}.yaml"
    if not path.exists():
        raise RestructureError(f"no skeleton/{domain}.yaml")
    try:
        target = load_skeleton(path)
    except SkeletonError as exc:
        raise RestructureError(str(exc)) from None
    eff = target
    via = target.anki_via
    if via and via != "none":
        for p in (root / "skeleton" / f"{via}.yaml", root / "atlas" / "skeletons" / f"{via}.yaml"):
            if p.exists():
                eff = load_skeleton(p)
                break
    return target, eff, frozenset(target.by_id) | via_nodes(root, target)


def items_of(root: Path, kind: str, tracked: set[str] | None = None) -> list[Item]:
    tracked = tracked_files(root) if tracked is None else tracked
    if kind == "card":
        return [Item(c.id, c.path, c.domain, [c.node], re.sub(r"^vault/.+?/cards/", "", c.path))
                for c in ledger.scan(root, tracked)]
    import yaml
    mapping = ledger.folder_domains(root)
    out = []
    for rel in sorted(tracked):
        m = _FILE_PATH[kind].match(rel)
        if not m or not (root / rel).is_file():
            continue
        domain = ledger.domain_of(m.group(1), mapping)
        try:
            meta, _ = frontmatter.split((root / rel).read_text(encoding="utf-8"), rel)
        except frontmatter.FrontMatterError as error:
            out.append(Item(Path(rel).stem, rel, domain, [], m.group(2), error))
            continue
        nodes = (meta or {}).get("nodes")
        nodes = [nodes] if isinstance(nodes, str) else [n for n in nodes or [] if isinstance(n, str)]
        out.append(Item(Path(rel).stem, rel, domain, nodes, m.group(2)))
    return out


def plan_move(root: Path, kind: str, patterns: list[str], to: str) -> tuple[list[MovePlan], Skeleton, Skeleton]:
    if kind not in KINDS:
        raise RestructureError(f"--kind must be one of {KINDS}")
    domain, _, node = to.partition(":")
    target, eff, valid = _load_target(root, domain)
    if node and node not in valid:
        raise RestructureError(f"node {node!r} is not in {domain}'s skeleton (nor in its Anki view)")
    folder = f"vault/{target.folder}/{kind}s/"
    # a rerun after a crash: the files already moved sit untracked at their destination (git sees them as new)
    out = subprocess.run(["git", "ls-files", "-z", "--others", "--exclude-standard", "--", folder], cwd=root,
                         capture_output=True, check=True).stdout
    items = items_of(root, kind, tracked_files(root) | {x for x in out.decode("utf-8").split("\0") if x})
    picked: list[Item] = []
    for pattern in patterns:
        hits = [i for i in items if _match(pattern, i.id)]
        if not hits:
            raise RestructureError(f"no {kind} matches {pattern!r}")
        picked += [h for h in hits if h not in picked]
    plans = []
    for item in picked:
        if item.error:
            raise item.error
        if sum(1 for i in items if i.id == item.id) > 1:
            raise RestructureError(f"{item.id} is not unique; resolve it first")
        nodes = [node] if node else item.nodes
        unknown = [n for n in nodes if n not in valid]
        if unknown:
            raise RestructureError(f"{item.id}: node {unknown[0]!r} is not in {domain}'s skeleton; "
                                   f"say where it goes with --to {domain}:<node>")
        dest = folder + item.rel
        if dest != item.path and (root / dest).exists():
            raise RestructureError(f"{dest} already exists; {item.id} cannot move there")
        plans.append(MovePlan(item, dest, target.domain, nodes))
    if len({p.dest for p in plans}) != len(plans):
        raise RestructureError("two files would land on the same path")
    return plans, target, eff


def rewrite_nodes(text: str, kind: str, nodes: list[str]) -> str:
    """The file's frontmatter with its node(s) replaced; everything else byte for byte."""
    found = frontmatter.cut(text)
    if not found:
        raise RestructureError("no frontmatter")
    head = found[0].removesuffix("\n")
    if kind == "card":
        new = _NODE_LINE.sub(lambda _: f"node: {nodes[0]}", head, count=1)
    else:
        new = _NODES_KEY.sub(lambda _: "nodes: [" + ", ".join(nodes) + "]", head, count=1)
    if new == head and not _same(kind, head, nodes):
        raise RestructureError("could not find the node line to rewrite")
    start = len("---\n")
    return text[:start] + new + text[start + len(head):]


def _same(kind: str, head: str, nodes: list[str]) -> bool:
    return (f"node: {nodes[0]}" in head) if kind == "card" else ("nodes: [" + ", ".join(nodes) + "]" in head)


def _node_tag(domain: str, node: str) -> str:
    return domain + "::" + node.replace(".", "::")


@dataclass
class NoteMove:
    item_id: str
    note_id: int
    new_tag: str
    stale: list[str]
    deck: str
    cards: list[int]          # the cards to move to `deck`; the others keep their deck and only the tags change
    kept: list[int]
    unknown: int = 0          # cards whose old deck could not be determined (they are only re-tagged)


def check_anki_targets(plans: list[MovePlan], eff: Skeleton) -> None:
    """Pure: every plan's target node must exist in the skeleton Anki sees the domain through."""
    for plan in plans:
        node_id = plan.to_nodes[0]
        if node_id not in eff.by_id:
            raise RestructureError(f"{plan.item.id}: node {node_id!r} is not in {eff.domain}, the skeleton Anki sees it through")


def _old_deck(root: Path, plan: MovePlan, cache: dict) -> str | None:
    """The deck the build put this card in: its old node's deck under the old domain's skeleton (None if unknowable)."""
    domain = plan.item.domain
    if domain not in cache:
        try:
            cache[domain] = _load_target(root, domain)[1]
        except (RestructureError, SkeletonError, OSError):
            cache[domain] = None
    old = cache[domain]
    node = plan.item.nodes[0] if plan.item.nodes else ""
    if old is None or node not in old.by_id:
        return None
    return old.deck_name(old.by_id[node])


def plan_anki_moves(root: Path, plans: list[MovePlan], eff: Skeleton, call: Callable, url: str = DEFAULT_URL
                    ) -> list[NoteMove]:
    """Read-only against Anki: what to re-tag and which cards to re-deck. A card changes deck only when it sits in
    the deck its old node gave it under the old skeleton (where the build put it, `Skeleton.deck_name`, own decks and
    deck moves included); a card a daily script or a test deck took elsewhere keeps that deck and is only re-tagged."""
    check_anki_targets(plans, eff)
    cache: dict = {}
    out: list[NoteMove] = []
    for plan in plans:
        node_id = plan.to_nodes[0]
        new_tag = _node_tag(eff.domain, node_id)
        deck = eff.deck_name(eff.by_id[node_id])
        old_deck = _old_deck(root, plan, cache)
        old_suffix = plan.item.nodes[0].replace(".", "::") if plan.item.nodes else ""
        for note in notes_of(plan.item.id, call, url):
            tags = note.get("tags") or []
            stale = [t for t in tags if t != new_tag and "::" in t and t.split("::")[0] not in RESERVED_TAGS
                     and old_suffix and t.split("::", 1)[1] == old_suffix]
            cids = note.get("cards") or []
            rows = {r["cardId"]: r["deckName"] for r in call("cardsInfo", url, cards=cids)} if cids else {}
            # a rerun after a crash finds the notes already done: no tag or deck call for what is already right
            go = [c for c in cids if old_deck is not None and rows.get(c) == old_deck and rows.get(c) != deck]
            kept = [c for c in cids if c not in go]
            unknown = len(cids) if old_deck is None else 0
            out.append(NoteMove(plan.item.id, note["noteId"], new_tag if new_tag not in tags else "", stale, deck, go,
                                [c for c in kept if old_deck is not None], unknown))
    return out


def apply_anki_moves(moves: list[NoteMove], call: Callable, url: str = DEFAULT_URL) -> None:
    for m in moves:
        if m.new_tag:
            call("addTags", url, notes=[m.note_id], tags=m.new_tag)
        if m.stale:
            call("removeTags", url, notes=[m.note_id], tags=" ".join(m.stale))
        if m.cards:
            call("createDeck", url, deck=m.deck)
            call("changeDeck", url, cards=m.cards, deck=m.deck)


def move(root: str | Path, patterns: list[str], to: str, *, kind: str = "card", anki: bool = False,
         call: Callable | None = invoke, url: str = DEFAULT_URL, dry_run: bool = False,
         say: Callable[[str], None] = print) -> list[str]:
    """Move files (ids unchanged) and, for cards with `anki`, their notes. Everything is computed and checked first
    (the new file texts, each plan's node and deck, Anki's current state by read-only queries); then Anki changes,
    then the files, then the ledger, then a best-effort sync. The file and ledger stage goes card by card and can be
    rerun with the same arguments after a crash: a card already at its destination skips the move and Anki calls
    that are already done are not repeated. `trellis anki-align` respects the cards kept in a numbered planner deck
    (see `anki.planner_owned`), so "keep their deck" holds after the next anki-push too."""
    root = Path(root)
    if anki and kind != "card":
        raise RestructureError("--anki applies to cards; readings and drills are not in Anki")
    plans, target, eff = plan_move(root, kind, patterns, to)
    texts = {p.item.id: rewrite_nodes((root / p.item.path).read_text(encoding="utf-8"), kind, p.to_nodes)
             for p in plans}
    moves: list[NoteMove] = []
    if anki:
        if call is None:
            raise RestructureError("--anki needs a client")
        moves = plan_anki_moves(root, plans, eff, call, url)
    for p in plans:
        say(f"{'would move' if dry_run else 'move'} {kind} {p.item.id}: {p.item.path} -> {p.dest}"
            f"  (node {', '.join(p.to_nodes)})")
    for m in moves:
        say(f"{'would re-tag' if dry_run else 're-tag'} note {m.note_id} ({m.item_id}): "
            f"-{' -'.join(m.stale) or 'nothing'} +{m.new_tag or '(already tagged)'}; {len(m.cards)} card(s) -> {m.deck}"
            + (f", {len(m.kept)} keep their deck" if m.kept else "")
            + (f", old deck unknown: {m.unknown}, re-tagged only" if m.unknown else ""))
    if dry_run:
        return [p.item.id for p in plans]
    if moves:
        apply_anki_moves(moves, call, url)
    for p in plans:                   # one card at a time, so a crash leaves finished cards finished
        dest = root / p.dest
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest != root / p.item.path:    # a file already at its destination (a rerun) skips the move
            shutil.move(str(root / p.item.path), str(dest))
        dest.write_text(texts[p.item.id], encoding="utf-8")
        if kind == "card":
            ledger.mark(root, p.item.id, domain=p.to_domain, default_domain=p.to_domain)
    if anki and call is not None:
        try:
            call("sync", url)
        except Exception as exc:
            say(f"warning: Anki sync failed ({exc}); the move is done, sync Anki yourself")
    return [p.item.id for p in plans]
