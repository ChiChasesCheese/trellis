"""The `trellis` command. Layout convention (one repo, many domains):

    skeleton/<domain>.yaml      the mind map
    vault/<folder>/             Obsidian content for that domain
    vault/<folder>/cards/       cards (leaves)
    vault/<folder>/readings/    long-form notes, multi-node
    vault/<folder>/drills/      design/coding exercises, multi-node
    corpora/<id>.yaml           a book or series registered for digestion
    codebases/<name>.yaml       a repository studied as a learning target
    dist/<domain>.apkg          build output

Open vault/ itself as the Obsidian vault so wikilinks work across domains.
--domain is optional while the repo has one skeleton; --all runs
validate/sync/build/stats/path over every domain.

Each module below declares its own commands in `register(add)`: the options sit beside the handler (ADR 0022).
"""

from __future__ import annotations

import argparse
from pathlib import Path

from . import atlas, common, content, corpora, decks, history, loop

MODULES = (content, decks, corpora, loop, atlas, history)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="trellis",
        description="Skeleton-constrained knowledge cards: Obsidian in, Anki out.",
    )
    parser.add_argument("--root", type=Path, default=Path.cwd(),
                        help="project root (default: cwd)")
    parser.add_argument("--domain", help="domain slug (default: the only skeleton)")
    parser.add_argument("--all", action="store_true",
                        help="run over every domain in skeleton/")
    sub = parser.add_subparsers(dest="command", required=True)

    # The global options are accepted on either side of the subcommand name:
    # `trellis --all anki-align` and `trellis anki-align --all` both work.
    # The error you get for a multi-domain project tells you to pass --all,
    # so where you type it must not decide whether the command runs.
    # SUPPRESS is what makes this safe: an option left off after the
    # subcommand stays unset instead of overwriting the value given before it.
    after_command = argparse.ArgumentParser(add_help=False)
    after_command.add_argument("--root", type=Path, default=argparse.SUPPRESS)
    after_command.add_argument("--domain", default=argparse.SUPPRESS)
    after_command.add_argument("--all", action="store_true", default=argparse.SUPPRESS)

    for command in common.collect(MODULES):
        common.add_command(sub, after_command, command)
    return parser


def main(argv: list[str] | None = None) -> int:
    return common.run(build_parser().parse_args(argv))
