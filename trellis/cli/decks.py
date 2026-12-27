"""Commands that turn the vault into decks and put them in Anki: build, import, anki-push, anki-align."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from ..anki import DEFAULT_URL
from ..build import build_package
from ..obsidian import vault_name
from ..project import Project
from ..scaffold import import_cards
from ..sequence import sequence
from . import common
from .common import checked, corpus_named, fail


def _build_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("-o", "--output", type=Path)
    p.add_argument(
        "--force", action="store_true",
        help="build a language even though some translations look rewritten")
    p.add_argument(
        "--lang", default="",
        help="render cards in this language where a translation exists "
             "(e.g. zh); card ids are unchanged, so re-importing swaps the "
             "text in place and keeps review history",
    )
    p.add_argument(
        "--corpus", default="",
        help="only the cards written from this corpus — the same cards with "
             "the same identities, as dist/<domain>.<corpus>.apkg",
    )
    p.add_argument(
        "--vault-name",
        help="Obsidian vault name used in obsidian:// links "
             "(default: the vault directory's name)",
    )


def _build_guard(args) -> None:
    if args.all and args.output:
        fail("build --all uses dist/<domain>.apkg; drop -o")


def cmd_build(args, project: Project) -> int:
    checked(project, "building")
    cards = project.cards
    suffix = ""
    if args.corpus:
        corpus = corpus_named(args.root, args.corpus)
        cards = [c for c in cards if c.source == corpus.id]
        suffix = "." + corpus.id
        if not cards:
            if getattr(args, "all", False):
                print(f"{project.skeleton.domain}: no cards from {corpus.id}")
                return 0
            fail(f"{project.skeleton.domain}: no cards carry source: {corpus.id}")
    if not cards:
        # A skeleton with no cards yet is the normal early state of a new
        # domain, not an error: the map and its sources are authored first
        # and cards are grown branch by branch.
        if getattr(args, "all", False):
            print(f"{project.skeleton.domain}: skeleton only, no cards to build yet")
            return 0
        fail(f"{project.skeleton.domain}: no cards to build")
    if args.lang == project.skeleton.lang:
        fail(f"{project.skeleton.domain} is written in {args.lang} — build it "
              "without --lang; a translation is something appended to another language")
    if args.lang:
        from ..cards import suspect_translations
        suspect = [c for c in cards if args.lang in suspect_translations(c)]
        if suspect and not args.force:
            for card in suspect[:5]:
                print(f"  {card.path.name}", file=sys.stderr)
            more = f" (and {len(suspect) - 5} more)" if len(suspect) > 5 else ""
            fail(
                f"{len(suspect)} card(s){more} have a {args.lang} translation that "
                "looks rewritten rather than translated — repair them, or pass "
                "--force to ship the deck anyway"
            )
    out = args.output or args.root / "dist" / f"{project.skeleton.domain}{suffix}.apkg"
    result = build_package(
        project.skeleton, cards, out, project.readings,
        vault=args.vault_name or vault_name(args.root / "vault"),
        clippings=project.clippings,
        cases=project.cases,
        lang=args.lang or project.skeleton.show,
        order=project.skeleton.study.order,
    )
    print(f"wrote {result['path']}: {result['notes']} notes in {result['decks']} decks")
    return 0


def _import_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("file", type=Path)


def cmd_import(args, project: Project) -> int:
    if project.card_errors:
        for e in project.card_errors:
            print(f"error: {e}", file=sys.stderr)
        fail("fix existing card errors before importing")
    written, errors = import_cards(
        project.skeleton, project.cards, args.file,
        project.content_dir(args.root) / "cards",
    )
    if errors:
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        fail("nothing imported")
    for path in written:
        print(f"wrote {path}")
    print(f"imported {len(written)} card(s); run `trellis sync` to refresh map notes")
    return 0


def _anki_push_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--lang", default="", help="publish this language's build")
    p.add_argument("--apkg", type=Path, help="override the package path")
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_anki_push(args, project: Project) -> int:
    """Build is a file; push is that file reaching the phone."""
    from ..anki import AnkiConnectError, push

    if project.skeleton.anki_via:
        fail(f"{project.skeleton.domain} reaches Anki through {project.skeleton.anki_via}; push or align that domain instead")

    if args.apkg:
        apkg = args.apkg
        if not Path(apkg).exists():
            fail(f"{apkg} does not exist")
    else:
        # Build here rather than trusting dist/. Anki updates a note only
        # when the incoming one is newer, so re-importing a package built
        # before the collection last changed silently leaves those notes
        # stale — which is exactly what happens when you switch languages
        # and push again.
        checked(project, "publishing")
        apkg = args.root / "dist" / (
            f"{project.skeleton.domain}"
            f"{'.' + args.lang if args.lang else ''}.apkg")
        result = build_package(
            project.skeleton, project.cards, apkg, project.readings,
            vault=vault_name(args.root / "vault"),
            clippings=project.clippings, cases=project.cases, lang=args.lang,
            order=project.skeleton.study.order,
        )
        print(f"  built {result['notes']} notes in {result['decks']} decks")
    ordered = [c.id for c in sequence(project.skeleton, project.cards, project.skeleton.study.order)]
    try:
        result = push(project.skeleton, Path(apkg), call=common.anki_client(args.anki_url),
                      ordered=ordered)
    except AnkiConnectError as exc:
        fail(str(exc))
    for step in result["steps"]:
        print(f"  {step}")
    for name in result["deleted"]:
        print(f"  deleted stale deck: {name}")
    print(f"{project.skeleton.domain}: published")
    return 0


def _anki_align_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_anki_align(args, project: Project) -> int:
    """Converge the collection on the vault without importing anything:
    decks, then the Sequence, then the options that deal by it."""
    from ..anki import (
        AnkiConnectError,
        PositionsLocked,
        align,
        apply_study,
        sequence_new,
    )
    if project.skeleton.anki_via:
        fail(f"{project.skeleton.domain} reaches Anki through {project.skeleton.anki_via}; push or align that domain instead")
    call = common.anki_client(args.anki_url)
    study = project.skeleton.study
    try:
        result = align(project.skeleton, call=call)
        try:
            moved = sequence_new(project.skeleton,
                                 [c.id for c in sequence(project.skeleton, project.cards, study.order)],
                                 call=call)
        except PositionsLocked as exc:
            moved = f"0 ({exc})"
        options = apply_study(project.skeleton, study, call=call)
    except AnkiConnectError as exc:
        fail(str(exc))
    print(f"{project.skeleton.domain}: moved {result['moved']} card(s), "
          f"deleted {len(result['deleted'])} stale deck(s)")
    for name in result["deleted"]:
        print(f"  deleted: {name}")
    print(f"  sequenced {moved} new card(s)")
    print(f"  {options}")
    return 0


# --------------------------------------------------------------------------
# Cross-domain commands: a corpus or a codebase names its own domain.


def register(add) -> None:
    add("build", cmd_build,
        help="compile vault into an Anki .apkg",
        order=2,
        domain="each",
        options=_build_options,
        guard=_build_guard)
    add("import", cmd_import,
        help="import LLM-generated JSON as cards",
        order=16,
        domain="one",
        options=_import_options)
    add("anki-push", cmd_anki_push,
        help=("publish a built deck into the running Anki and out to "
              "AnkiWeb: sync, import, align to the skeleton, sync again"),
        order=17,
        domain="each",
        options=_anki_push_options)
    add("anki-align", cmd_anki_align,
        help=("move cards in a live Anki collection to the decks the current "
              "skeleton defines, and delete stale empty decks (run after "
              "importing the new .apkg; needs desktop Anki + AnkiConnect)"),
        order=22,
        domain="each",
        options=_anki_align_options)
