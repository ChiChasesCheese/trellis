"""Commands of the Atlas: export, snapshot, atlas-serve."""

from __future__ import annotations

import argparse
from pathlib import Path

from ..anki import DEFAULT_URL
from . import common
from .common import fail


def published_files(args, count_untracked: bool = False):
    """What the Atlas may publish: atlas.yaml's scope over the files git tracks."""
    from ..atlas import (
        AtlasError,
        Scope,
        company_words,
        load_config,
        load_published,
        tracked_files,
    )
    try:
        config = load_config(args.root)
        tracked = tracked_files(args.root)
    except (AtlasError, OSError, __import__("subprocess").CalledProcessError) as exc:
        fail(str(exc))
    scope = Scope(config, company_words(config, tracked))
    published, notes = load_published(args.root, scope, tracked, count_untracked=count_untracked)
    return published, notes


def _export_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--out", type=Path, default=Path("atlas-data"))
    p.add_argument("--check", action="store_true",
                   help="print every subtree and card left out, per domain, and the company words found in "
                        "published titles, summaries, cards and reading titles; write nothing "
                        "(exit 1 when an atlas.yaml `deny_words` entry is found)")
    p.add_argument("--require-scan", action="store_true",
                   help="fail when there is no private term list to scan the export with "
                        "(~/.config/trellis/private_terms.txt); CI and scripts/atlas_daily.py use it")


def cmd_export(args) -> int:
    """Write the Atlas data contract from tracked files and the Snapshots."""
    import subprocess

    from ..atlas import (
        AtlasError,
        check_report,
        company_words,
        denied_words,
        load_config,
        tracked_files,
    )
    from ..export import DeniedWordError, PrivateTermError, export
    from ..snapshot import load_snapshots
    published, notes = published_files(args, count_untracked=args.check)
    try:
        config = load_config(args.root)
    except AtlasError as exc:
        fail(str(exc))
    if args.check:
        words = company_words(config, tracked_files(args.root))
        for line in check_report(published, notes, words=words, deny=config.deny_words):
            print(line)
        return 1 if denied_words(published, config.deny_words) else 0
    for line in notes:
        print(f"note: {line}")
    snapshots = load_snapshots(args.root)
    head = subprocess.run(["git", "log", "-1", "--format=%cI"], cwd=args.root, capture_output=True, text=True)
    generated = head.stdout.strip() if head.returncode == 0 else ""
    out = args.out if args.out.is_absolute() else args.root / args.out
    try:
        counts = export(published, snapshots, out, generated_at=generated, site=config.site,
                        require_scan=args.require_scan, deny_words=config.deny_words, root=args.root)
    except (PrivateTermError, DeniedWordError, ValueError) as exc:
        fail(str(exc))
    print(f"{counts['domains']} domain(s), {counts['nodes']} node(s), {counts['cards']} card(s) -> {out} "
          f"(snapshot: {snapshots[-1]['date'] if snapshots else 'none yet'})")
    return 0


def _snapshot_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--date", help="YYYY-MM-DD (default: today)")
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_snapshot(args) -> int:
    """Read Anki once and write snapshots/<date>.json: per-node aggregates, nothing finer than a day."""
    from ..anki import AnkiConnectError
    from ..snapshot import build_snapshot, write_snapshot
    published, notes = published_files(args)
    for line in notes:
        print(f"note: {line}")
    try:
        snap = build_snapshot(published, common.anki_client(args.anki_url), date=args.date)
    except AnkiConnectError as exc:
        fail(str(exc))
    path = write_snapshot(args.root, snap)
    print(f"{len(snap['domains'])} domain(s), {sum(len(d['nodes']) for d in snap['domains'].values())} node(s), "
          f"{len(snap['daily'])} day(s) of reviews -> {path}")
    return 0


def _atlas_serve_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--port", type=int, default=4300)
    p.add_argument("--dist", type=Path, help="the built site (default: atlas/app/dist)")
    p.add_argument("--anki-url", default=DEFAULT_URL)


def cmd_atlas_serve(args) -> int:
    """The built Atlas on this machine, with the way to Anki."""
    from functools import partial

    from ..anki import invoke
    from ..atlas_serve import serve
    server = serve(args.dist or args.root / "atlas/app/dist", port=args.port, call=partial(invoke, url=args.anki_url))
    print(f"Atlas → http://127.0.0.1:{server.server_address[1]}/lab.html   (Ctrl-C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


def register(add) -> None:
    add("export", cmd_export,
        help=("write the Atlas data contract (atlas-data/) from atlas.yaml, the tracked skeletons and cards, "
              "and snapshots/ — no Anki needed"),
        order=23,
        options=_export_options)
    add("snapshot", cmd_snapshot,
        help=("read Reach, Hold and daily review counts out of Anki into snapshots/<date>.json "
              "(the only step of the Atlas that needs Anki)"),
        order=24,
        options=_snapshot_options)
    add("atlas-serve", cmd_atlas_serve,
        help="serve the built Atlas on this machine; what is marked there can be written into the running Anki",
        order=15,
        options=_atlas_serve_options)
