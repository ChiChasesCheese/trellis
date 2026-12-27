"""Commands on the content of one domain: validate, sync, clip, stats, path, scaffold, steps, and the interview-kit tools."""

from __future__ import annotations

import argparse
import sys
from collections import Counter
from pathlib import Path

from ..clippings import (
    CLIPPINGS_DIRNAME,
    ClipError,
    canonical_url,
    fetch_page,
    write_clipping,
)
from ..corpus import load_corpora, load_outline
from ..path import study_path
from ..project import Project
from ..scaffold import scaffold_prompt
from ..sync import sync, write_managed
from .common import checked, fail, load_domain, print_report


def cmd_validate(args, project: Project) -> int:
    report = project.report()
    print_report(report)
    s = project.skeleton
    print(f"{s.title}: {len(s.walk())} nodes, {len(project.cards)} cards, "
          f"{len(project.readings)} readings, {len(project.drills)} drills, "
          f"{len(project.cases)} cases, "
          f"{len(report.errors)} error(s), {len(report.warnings)} warning(s)")
    return 0 if report.ok else 1


def cmd_sync(args, project: Project) -> int:
    from ..digest import corpus_note
    checked(project, "syncing")
    result = sync(project.skeleton, project.cards, project.content_dir(args.root),
                  project.readings, project.drills, project.cases,
                  project.clippings)
    print(f"{project.skeleton.domain}: updated {len(result['written'])} note(s)")
    for orphan in result["orphans"]:
        print(f"warning: orphan map note (node no longer in skeleton): {orphan}")
    # One note per corpus that lands on this domain: its outline, annotated.
    for corpus in load_corpora(args.root).values():
        if corpus.domain != project.skeleton.domain or not corpus.outline_path(args.root).exists():
            continue
        note = args.root / "vault" / "Corpora" / f"{corpus.id}.md"
        if write_managed(note, corpus_note(project, corpus, load_outline(corpus.outline_path(args.root)))):
            print(f"  corpus note: {note.relative_to(args.root)}")
    return 0


def cmd_stats(args, project: Project) -> int:
    from ..links import coverage, leaves_without_readable_source
    s = project.skeleton
    per_node = Counter(c.node for c in project.cards)
    linked_all, total_all = coverage(s, project.cards, project.readings)
    pct = f"{linked_all / total_all:.0%}" if total_all else "n/a"
    hunting = leaves_without_readable_source(s, project.readings, project.clippings)
    readable = len(s.leaves()) - len(hunting)
    print(f"{s.title} ({s.lang}) — {len(project.cards)} cards, {len(project.readings)} readings, "
          f"{len(project.drills)} drills, link coverage {pct}, "
          f"readable sources {readable}/{len(s.leaves())} leaves, "
          f"{len(project.card_errors)} unparseable")
    from ..cards import suspect_translations
    flagged = Counter(lang for c in project.cards for lang in suspect_translations(c))
    for lang, n in sorted(flagged.items()):
        print(f"  warning: {n} {lang} translation(s) look rewritten rather than "
              f"translated — `build --lang {lang}` refuses until repaired")
    langs = Counter(lang for c in project.cards for lang in c.tr)
    for lang, n in sorted(langs.items()):
        print(f"  translated into {lang}: {n}/{len(project.cards)} cards "
              f"({n / len(project.cards):.0%})")
    sources = Counter(c.source for c in project.cards if c.source)
    for source, n in sources.most_common():
        print(f"  from {source}: {n} cards")
    for root_node in s.roots:
        subtree = [root_node] + [n for n in s.walk()
                                 if n.id.startswith(root_node.id + ".")]
        branch_cards = [c for c in project.cards
                        if c.node in {n.id for n in subtree}]
        leaves = [n for n in subtree if n.is_leaf]
        covered = sum(1 for n in leaves if per_node.get(n.id))
        linked, total = coverage(s, branch_cards, project.readings)
        link_pct = f"{linked / total:>4.0%}" if total else " n/a"
        print(f"  {root_node.title:<28} {total:>4} cards   "
              f"{covered:>2}/{len(leaves):<2} leaves   links {link_pct}")
    return 0


def _path_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--weeks", type=int)


def cmd_path(args, project: Project) -> int:
    checked(project, "generating the path")
    body = study_path(project.skeleton, project.cards, weeks=args.weeks)
    out = project.content_dir(args.root) / "Study Path.md"
    changed = write_managed(out, body)
    print(f"{'updated' if changed else 'unchanged'}: {out}")
    return 0


def _scaffold_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("node")
    p.add_argument("-n", "--count", type=int, default=8)
    p.add_argument("-o", "--output", type=Path)


def cmd_scaffold(args, project: Project) -> int:
    if args.node not in project.skeleton.by_id:
        fail(f"unknown node {args.node!r}")
    prompt = scaffold_prompt(project.skeleton, args.node, project.cards,
                             count=args.count)
    if args.output:
        Path(args.output).write_text(prompt, encoding="utf-8")
        print(f"wrote {args.output}")
    else:
        print(prompt)
    return 0


def _steps_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("-o", "--output", help="write the ordering prompt here")
    p.add_argument("--branch", help="only leaves under this node id")
    p.add_argument("--pending", action="store_true",
                   help="only leaves that have no order yet")
    p.add_argument("--check", action="store_true",
                   help="with --import: validate the answer and write nothing")
    p.add_argument("--import", dest="import_file", metavar="FILE",
                   help="JSON {leaf id: [card ids in order]} to write into the cards")


def cmd_steps(args, project: Project) -> int:
    """Give the cards of each leaf their order: status, a prompt, or an
    answer to land."""
    from ..steps import import_steps, status_lines, steps_prompt
    if args.import_file:
        if project.card_errors:
            for e in project.card_errors:
                print(f"error: {e}", file=sys.stderr)
            fail("fix existing card errors before ordering cards")
        changed, errors = import_steps(project, args.import_file, write=not args.check)
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        if errors:
            fail("nothing written")
        if args.check:
            import json as _json
            leaves = len(_json.loads(Path(args.import_file).read_text(encoding="utf-8")))
            print(f"ok: {leaves} {'leaf' if leaves == 1 else 'leaves'}, {changed} card(s)")
            return 0
        print(f"{changed} card file(s) updated")
        project = load_domain(args.root, project.skeleton.domain)
    elif args.output:
        prompt = steps_prompt(project, branch=args.branch, only_pending=args.pending)
        Path(args.output).write_text(prompt, encoding="utf-8")
        print(f"wrote {args.output}")
        return 0
    for line in status_lines(project):
        print(line)
    return 0


def _kit_options(p: argparse.ArgumentParser) -> None:
    from ..kit import cli as kit_cli
    kit_cli.add_tools(p)


def cmd_kit(args) -> int:
    """`trellis kit <tool> --co <name>`: the shared interview-kit tools (trellis/kit/)."""
    from ..kit import cli as kit_cli
    return kit_cli.run(args)


NO_ARCHIVE_TAG = "no-archive"


def _clip_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--node", help="only readings under this node id")


def cmd_clip(args, project: Project) -> int:
    """Archive readings' pages into the vault so they can be read in
    Obsidian offline. Already-clipped readings are skipped, so this is
    safe to re-run; pages the Web Clipper saved are recognised too."""
    from datetime import date

    dest = project.content_dir(args.root) / CLIPPINGS_DIRNAME
    today = date.today().isoformat()
    todo = [
        r for r in project.readings
        if r.url and canonical_url(r.url) not in project.clippings
    ]
    if args.node:
        todo = [r for r in todo if any(n.startswith(args.node) for n in r.nodes)]
    # The repository is public: a page we may link to is not thereby a page
    # we may republish. A reading says so with the `no-archive` tag, and keeps
    # its link without ever being copied here.
    link_only = [r for r in todo if NO_ARCHIVE_TAG in r.tags]
    todo = [r for r in todo if NO_ARCHIVE_TAG not in r.tags]
    if link_only:
        print(f"{project.skeleton.domain}: {len(link_only)} kept as a link only ({NO_ARCHIVE_TAG})")
    if not todo:
        print(f"{project.skeleton.domain}: every reading is already clipped")
        return 0

    clipped, failed = 0, []
    for reading in todo:
        try:
            page = fetch_page(reading.url)
        except ClipError as exc:
            failed.append((reading.path.stem, str(exc)))
            continue
        if not page.title:
            page.title = reading.title
        path = write_clipping(dest, reading.path.stem, reading.url, page, today)
        print(f"clipped {path.name}  <- {reading.url}")
        clipped += 1
    print(f"{project.skeleton.domain}: {clipped} clipped, {len(failed)} skipped")
    for slug, why in failed:
        print(f"  skipped {slug}: {why}")
    return 0


def register(add) -> None:
    add("validate", cmd_validate,
        help="check skeleton, cards, readings, drills",
        order=0,
        domain="each")
    add("sync", cmd_sync,
        help="regenerate Obsidian map notes and corpus notes",
        order=1,
        domain="each")
    add("clip", cmd_clip,
        help=("archive readings' pages as markdown in the vault, so cards can "
              "open them in Obsidian instead of a browser"),
        order=3,
        domain="each",
        options=_clip_options)
    add("stats", cmd_stats,
        help="card counts and leaf coverage per branch",
        order=4,
        domain="each")
    add("path", cmd_path,
        help="write the linear study path into the vault",
        order=6,
        domain="each",
        options=_path_options)
    add("scaffold", cmd_scaffold,
        help="emit an LLM prompt for a node",
        order=7,
        domain="one",
        options=_scaffold_options)
    add("steps", cmd_steps,
        help=("give the cards of each leaf their order: with no option, which "
              "leaves have none; -o FILE for a prompt; --import FILE to land the "
              "answer as `step:` lines"),
        order=5,
        domain="one",
        options=_steps_options)
    add("kit", cmd_kit,
        help=("shared interview-kit tools: trellis kit <tool> --co <name> (pareto, summary, contents, coverage, "
              "verify_suites, harvest, mirror, refresh_check, ...)"),
        order=28,
        options=_kit_options)
