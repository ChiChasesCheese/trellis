"""Snapshot: where every published node stands on one date (ADR 0014).

The only thing that leaves the machine of what Anki knows. It holds per-node aggregates, per-day review counts and,
per node, the ids of its own cards studied by that day (`seen`, ADR 0017), never a time finer than a day, never a
review's interval, ease or answer. The Traces it is computed from stay local.

Reach counts a card as studied when its own Anki card has been reviewed, or when a derived note built on it has:
a test question's back is the card itself (CONTEXT.md, "Reach"). A derived note (a test question, a quick card, a
recognition question, an LC Project quick card) carries one tag `from::<card id>` per vault card it is built on; the
older LLD and AI test notes are also found by the sha1 rule below.
"""

from __future__ import annotations

import hashlib
import json
from collections.abc import Iterable
from datetime import date as _date, datetime as _datetime
from pathlib import Path
from typing import Callable

from .anki import DEFAULT_URL, _weakest, trace_from_row
from .atlas import PublishedDomain
from .hold import SLIPPED, TAKEN, assess, verdict
from .traces import Trace, card_id_from_tags

SCHEMA = "trellis.snapshot/1"
SNAPSHOTS_DIRNAME = "snapshots"

# The test sets (scripts/card_tests.py SETS): a question per source card, tagged `<tag>::id::<tag>-<sha1[:10]>` with
# the sha1 of the source card's id. scripts/daily_quiz.py's `recog` set has no such id (its question id hashes the
# question text); it, the quick deck and the LC Project quick cards are found by their `from::` tags instead.
TEST_SETS: dict[str, dict] = {
    "lld": {"tag": "tlld"},
    "ai": {"tag": "tai"},
}
# Derived notes of every deck name their source cards directly: tag `from::<card id>`, one per card.
FROM_TAG = "from::"
FROM_SET = "from"
OWN_SET = "own"

BATCH = 500


def question_id(tag: str, source_id: str) -> str:
    return f"{tag}-" + hashlib.sha1(source_id.encode()).hexdigest()[:10]


def level(studied: int | None, cards: int) -> int | None:
    """The shade: -1 no cards, 0 none studied, 1 under 25%, 2 under 50%, 3 under 75%, 4 under 100%, 5 all."""
    if cards == 0:
        return -1
    if studied is None:
        return None
    if studied <= 0:
        return 0
    if studied >= cards:
        return 5
    for step, shade in ((75, 4), (50, 3), (25, 2)):
        if studied * 100 >= step * cards:
            return shade
    return 1


def from_ids(tags: list[str]) -> list[str]:
    """The vault card ids a derived note is built on."""
    return [t[len(FROM_TAG):] for t in tags if t.startswith(FROM_TAG) and len(t) > len(FROM_TAG)]


def _traces(call: Callable, url: str, query: str, key_of: Callable[[list[str]], str | list[str] | None],
            due_cards: set[int] | None = None) -> tuple[dict[str, Trace], set[str], dict[str, list[int]]]:
    """(Trace per key, keys with a card due, Anki card ids per key) for the notes a query finds; a note's cards fold
    into one, as `anki.pull` does. `due_cards` are the Anki card ids that are due today or overdue."""
    note_ids = call("findNotes", url, query=query)
    owners: dict[int, list[str]] = {}
    for i in range(0, len(note_ids), BATCH):
        for note in call("notesInfo", url, notes=note_ids[i:i + BATCH]):
            key = key_of(note.get("tags") or [])
            keys = [key] if isinstance(key, str) else list(key or [])
            if not keys:
                continue
            for cid in note.get("cards") or []:
                owners[cid] = keys
    traces: dict[str, Trace] = {}
    due = {owner for cid, keys in owners.items() if due_cards and cid in due_cards for owner in keys}
    cards_of: dict[str, list[int]] = {}
    for cid, keys in owners.items():
        for owner in keys:
            cards_of.setdefault(owner, []).append(cid)
    ids = list(owners)
    for i in range(0, len(ids), BATCH):
        for row in call("cardsInfo", url, cards=ids[i:i + BATCH]):
            for owner in owners.get(row.get("cardId")) or []:
                trace = trace_from_row(owner, row)
                traces[owner] = trace if owner not in traces else _weakest(traces[owner], trace)
    return traces, due, cards_of


def read_anki(call: Callable, url: str = DEFAULT_URL) -> tuple[dict[str, Trace], dict[str, dict[str, Trace]],
                                                              set[str], dict[str, dict[str, list[int]]]]:
    """(own traces by card id, test-question traces by set name then question id, the card ids with a card due
    today or overdue, Anki card ids by the same two keys). Due: a source card's own, or the test question built on
    it is."""
    due_cards = set(call("findCards", url, query="is:due") or [])
    own, own_due, own_cards = _traces(call, url, "tag:id::*", card_id_from_tags, due_cards)
    tests, ids = {}, {OWN_SET: own_cards}
    due = set(own_due)
    for name, cfg in TEST_SETS.items():
        prefix = f"{cfg['tag']}::id::"
        tests[name], test_due, ids[name] = _traces(
            call, url, f"tag:{prefix}*", lambda tags, p=prefix: next((t[len(p):] for t in tags if t.startswith(p)), None),
            due_cards)
        due |= {f"{name}:{q}" for q in test_due}
    tests[FROM_SET], from_due, ids[FROM_SET] = _traces(call, url, f"tag:{FROM_TAG}*", from_ids, due_cards)
    due |= {f"{FROM_SET}:{c}" for c in from_due}
    return own, tests, due, ids


def anki_cards_of(cards, ids: dict[str, dict[str, list[int]]]) -> set[int]:
    """The Anki card ids behind the published cards: their own notes, the notes built on them (the `from::` tags and
    the sha1 test questions), and the same for the cards they replace."""
    out: set[int] = set()
    for card in cards:
        for cid in [card.id, *(getattr(card, "replaces", None) or [])]:
            out.update(ids.get(OWN_SET, {}).get(cid, ()))
            out.update(ids.get(FROM_SET, {}).get(cid, ()))
            for name, cfg in TEST_SETS.items():
                out.update(ids.get(name, {}).get(question_id(cfg["tag"], cid), ()))
    return out


ROLLOVER_HOURS = 4          # Anki's day starts at 4 a.m.
REVIEW_TYPES = (0, 1, 2, 3)  # learn, review, relearn, cram; 4 and 5 are manual and rescheduled, not reviews


def review_log(call: Callable, url: str, anki_cards: Iterable[int]) -> tuple[dict[str, int], set[int]]:
    """(reviews per day, the cards reviewed at least once) of exactly these Anki cards (AnkiConnect
    `getReviewsOfCards`: reads the review log, writes nothing). A count per day and nothing finer leaves the machine.
    The log keeps the reviews of a card that was reset to new, whose own counter is back at 0."""
    ids = sorted(anki_cards)
    days: dict[str, int] = {}
    reviewed: set[int] = set()
    for i in range(0, len(ids), BATCH):
        got = call("getReviewsOfCards", url, cards=ids[i:i + BATCH]) or {}
        for cid, entries in got.items():
            for e in entries:
                if e.get("type") not in REVIEW_TYPES:
                    continue
                day = _datetime.fromtimestamp(e["id"] / 1000 - ROLLOVER_HOURS * 3600).date().isoformat()
                days[day] = days.get(day, 0) + 1
                reviewed.add(int(cid))
    return dict(sorted(days.items())), reviewed


def card_traces(cards, own: dict[str, Trace], tests: dict[str, dict[str, Trace]]) -> dict[str, Trace]:
    """One Trace per published card: its own when it has been reviewed, else its test question's."""
    out: dict[str, Trace] = {}
    for card in cards:
        mine = own.get(card.id)
        if mine is not None and mine.reps > 0:
            out[card.id] = mine
            continue
        for name, cfg in TEST_SETS.items():
            t = tests.get(name, {}).get(question_id(cfg["tag"], card.id))
            if t is not None and t.reps > 0:
                out[card.id] = Trace(card_id=card.id, reps=t.reps, lapses=t.lapses, interval=t.interval,
                                     ease=t.ease, type=t.type, due=t.due)
                break
        else:
            t = tests.get(FROM_SET, {}).get(card.id)
            if t is not None and t.reps > 0:
                out[card.id] = Trace(card_id=card.id, reps=t.reps, lapses=t.lapses, interval=t.interval,
                                     ease=t.ease, type=t.type, due=t.due)
            elif mine is not None:
                out[card.id] = mine
    # a restructured card inherits the reviews of the cards it replaces: their own notes and the notes built on them
    for card in cards:
        got = out.get(card.id)
        for old in getattr(card, "replaces", None) or []:
            olds = [own.get(old), tests.get(FROM_SET, {}).get(old)]
            olds += [tests.get(name, {}).get(question_id(cfg["tag"], old)) for name, cfg in TEST_SETS.items()]
            for t in olds:
                if t is None or t.reps <= 0:
                    continue
                t = Trace(card_id=card.id, reps=t.reps, lapses=t.lapses, interval=t.interval, ease=t.ease,
                          type=t.type, due=t.due, last_review=t.last_review)
                got = t if got is None or got.reps <= 0 else _weakest(got, t)
        if got is not None:
            out[card.id] = got
    return out


def due_card_ids(cards, due: set[str]) -> set[str]:
    """The published cards with a due Anki card: their own, or the test question built on them."""
    out = set()
    for card in cards:
        ids = [card.id, *(getattr(card, "replaces", None) or [])]
        if (any(i in due or f"{FROM_SET}:{i}" in due for i in ids)
                or any(f"{name}:{question_id(cfg['tag'], i)}" in due for i in ids for name, cfg in TEST_SETS.items())):
            out.add(card.id)
    return out


def domain_standing(pub: PublishedDomain, traces: dict[str, Trace], due: set[str] = frozenset(),
                    reviewed: set[str] = frozenset()) -> dict:
    """One domain's block of a Snapshot. `due`: ids of the cards due today or overdue. `reviewed`: ids of the cards the
    review log knows, so that a card reset to new keeps its Reach (CONTEXT.md: Reach only grows)."""
    sk = pub.skeleton
    a = assess(sk, pub.cards, traces)
    leaf = {s.node.id: s for s in a.leaves}
    cards: dict[str, int] = {}
    studied: dict[str, int] = {}
    judged: dict[str, int] = {}
    due_n: dict[str, int] = {}
    seen: dict[str, list[str]] = {}          # a node's own cards studied at least once (ADR 0017)
    for card in pub.cards:
        reached = card.id in reviewed or (card.id in traces and traces[card.id].reps > 0)
        if reached:
            seen.setdefault(card.node, []).append(card.id)
        has_verdict = verdict(traces.get(card.id)) in (TAKEN, SLIPPED)
        for n in sk.by_id[card.node].path():
            cards[n.id] = cards.get(n.id, 0) + 1
            if reached:
                studied[n.id] = studied.get(n.id, 0) + 1
            if has_verdict:
                judged[n.id] = judged.get(n.id, 0) + 1
            if card.id in due:
                due_n[n.id] = due_n.get(n.id, 0) + 1
    nodes: dict[str, dict] = {}
    for node in sk.walk():
        if node.id not in pub.nodes:
            continue
        entry: dict = {}
        if cards.get(node.id):
            entry["cards"] = cards[node.id]
        if studied.get(node.id):
            entry["studied"] = studied[node.id]
        if judged.get(node.id):
            entry["judged"] = judged[node.id]
        if due_n.get(node.id):
            entry["due"] = due_n[node.id]
        if seen.get(node.id):
            entry["seen"] = sorted(seen[node.id])
        s = leaf.get(node.id)
        hold = s.hold if s is not None else a.node_hold.get(node.id)
        if hold is not None:
            entry["hold"] = round(hold, 3)
        if s is not None:
            flags = [f for f, on in (("weak", s.weak), ("uncovered", s.uncovered),
                                     ("settling", s.settling)) if on]
            if flags:
                entry["flags"] = flags
        if entry:
            nodes[node.id] = entry
    block: dict = {"cards": len(pub.cards)}
    done = sum(map(len, seen.values()))
    if done:
        block["studied"] = done
    if a.hold is not None:
        block["hold"] = round(a.hold, 3)
    block["nodes"] = nodes
    return block


def build_snapshot(published: dict[str, PublishedDomain], call: Callable, date: str | None = None,
                   url: str = DEFAULT_URL) -> dict:
    own, tests, due, ids = read_anki(call, url)
    # reviews per day of the published cards only: what is studied outside the Atlas does not show on it
    daily, logged = review_log(call, url, anki_cards_of([c for pub in published.values() for c in pub.cards], ids))
    domains = {}
    for domain, pub in published.items():
        reviewed = {c.id for c in pub.cards if not logged.isdisjoint(anki_cards_of([c], ids))}
        domains[domain] = domain_standing(pub, card_traces(pub.cards, own, tests), due_card_ids(pub.cards, due), reviewed)
    return {"schema": SCHEMA, "date": date or _date.today().isoformat(), "per_card": True,
            "domains": domains, "daily": daily}


def dumps(snapshot: dict) -> str:
    """JSON with one line per node, so a day's diff in git reads node by node."""
    def j(x) -> str:
        return json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    lines = ["{", f'"schema":{j(snapshot["schema"])},', f'"date":{j(snapshot["date"])},']
    if snapshot.get("per_card"):          # nodes carry `seen` (ADR 0017); older Snapshots do not say which cards
        lines.append('"per_card":true,')
    lines.append('"domains":{')
    blocks = []
    for domain, block in snapshot["domains"].items():
        head = {k: v for k, v in block.items() if k != "nodes"}
        rows = ",\n".join(f"{j(nid)}:{j(entry)}" for nid, entry in block["nodes"].items())
        blocks.append(f'{j(domain)}:{j(head)[:-1]},"nodes":{{\n{rows}\n}}}}')
    lines.append(",\n".join(blocks))
    lines.append("},")
    lines.append(f'"daily":{j(snapshot["daily"])}')
    lines.append("}")
    return "\n".join(lines) + "\n"


def write_snapshot(root: str | Path, snapshot: dict) -> Path:
    path = Path(root) / SNAPSHOTS_DIRNAME / f"{snapshot['date']}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(dumps(snapshot), encoding="utf-8")
    return path


def load_snapshots(root: str | Path) -> list[dict]:
    """Every snapshot file, oldest first."""
    folder = Path(root) / SNAPSHOTS_DIRNAME
    out = []
    for path in sorted(folder.glob("*.json")) if folder.exists() else []:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            continue
        if data.get("schema") == SCHEMA:
            out.append(data)
    return sorted(out, key=lambda s: s["date"])
