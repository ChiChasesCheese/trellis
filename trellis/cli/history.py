"""Commands that keep the card ledger and move cards: ids, retire, move."""

from __future__ import annotations

import argparse

from ..anki import DEFAULT_URL
from . import common
from .common import fail


def _ids_options(p: argparse.ArgumentParser) -> None:
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument("--update", action="store_true")
    mode.add_argument("--check", action="store_true")
    p.add_argument("--against", metavar="REF",
                   help="with --check: every id in cards.lock at this git ref must still be in the working "
                        "ledger (CI passes the push's parent; all zeros skips it)")


def cmd_ids(args) -> int:
    """The card ledger (cards.lock): --update adds and re-marks lines, --check fails on a lost or duplicate id
    (--against REF: also on a ledger line deleted since REF)."""
    from .. import ledger
    try:
        entries = ledger.read_ledger(args.root)
        tracked = ledger.tracked_files(args.root)
        cards = ledger.scan(args.root, tracked) + ledger.scan_extra(args.root, tracked)
        retired = ledger.scan_retired(args.root)
    except (ledger.LedgerError, OSError, __import__("subprocess").CalledProcessError) as exc:
        fail(str(exc))
    if args.update:
        entries, changes = ledger.update(entries, cards, retired, ledger.scan_local(args.root))
        for line in changes:
            print(line)
        path = ledger.write_ledger(args.root, entries)
        print(f"{len(entries)} line(s) in {path.name}, {len(changes)} change(s)")
        return 0
    problems = ledger.check(entries, cards, retired)
    if args.against:
        if set(args.against) == {"0"}:           # github.event.before on a new branch
            print(f"--against {args.against}: no previous tip, history check skipped")
        else:
            try:
                problems += ledger.check_history(args.root, args.against, entries)
            except ledger.LedgerError as exc:
                fail(str(exc))
    for line in problems:
        print(line)
    print(f"{len(entries)} id(s) in the ledger, {len(cards)} live card file(s), {len(problems)} offence(s)")
    return 1 if problems else 0


def _retire_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("cards", nargs="+", metavar="ID_OR_GLOB")
    p.add_argument("--reason", required=True)
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--no-anki", action="store_true", help="the cards were never pushed: skip Anki")
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_retire(args) -> int:
    """Archive cards' Anki notes, move the files to research/retired/<domain>/, mark the ledger."""
    from ..anki import AnkiConnectError
    from ..restructure import RestructureError, retire
    try:
        done = retire(args.root, args.cards, args.reason, call=None if args.no_anki else common.anki_client(args.anki_url),
                      dry_run=args.dry_run)
    except (RestructureError, AnkiConnectError, ValueError) as exc:
        fail(str(exc))
    print(f"{len(done)} card(s) {'would be ' if args.dry_run else ''}retired")
    return 0


def _move_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("items", nargs="+", metavar="ID_OR_GLOB")
    p.add_argument("--to", required=True, metavar="DOMAIN[:NODE]")
    p.add_argument("--kind", choices=("card", "reading", "drill"), default="card")
    p.add_argument("--anki", action="store_true")
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_move(args) -> int:
    """Move cards (or readings, drills) between leaves and domains; ids never change."""
    from ..anki import AnkiConnectError
    from ..restructure import RestructureError, move
    try:
        done = move(args.root, args.items, args.to, kind=args.kind, anki=args.anki,
                    call=common.anki_client(args.anki_url), dry_run=args.dry_run)
    except (RestructureError, AnkiConnectError, ValueError) as exc:
        fail(str(exc))
    print(f"{len(done)} {args.kind}(s) {'would be ' if args.dry_run else ''}moved")
    return 0


def register(add) -> None:
    add("ids", cmd_ids,
        help=("the card ledger cards.lock: --update records every live card id, --check (CI) fails when a card "
              "vanished without being retired or replaced, or two live cards share an id (ADR 0016)"),
        order=25,
        options=_ids_options)
    add("retire", cmd_retire,
        help=("retire cards without losing their history: archive their Anki notes (suspend, move to "
              "📦 其他::归档, tag trellis::retired), move the file to research/retired/<domain>/, mark the ledger"),
        order=26,
        options=_retire_options)
    add("move", cmd_move,
        help=("move cards (or --kind reading|drill) to another leaf or domain, ids unchanged; --anki re-tags "
              "their notes and moves them to the target's deck"),
        order=27,
        options=_move_options)
