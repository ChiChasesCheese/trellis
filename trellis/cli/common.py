"""What every command shares: failing, loading a project, choosing domains, the Anki client (the one seam tests replace),
and how a command is declared and run."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Callable
from dataclasses import dataclass
from functools import partial
from pathlib import Path

from ..corpus import (
    CORPORA_DIRNAME,
    Corpus,
    CorpusError,
    load_corpora,
    load_corpus,
    load_outline,
)
from ..project import Project, domains, load_project
from ..skeleton import SkeletonError


def fail(msg: str) -> "sys.NoReturn":
    print(f"error: {msg}", file=sys.stderr)
    raise SystemExit(1)


def resolve_domains(root: Path, args) -> list[str]:
    available = domains(root)
    if not available:
        fail(f"no skeleton files in {root / 'skeleton'}")
    if getattr(args, "all", False):
        return available
    if args.domain:
        if args.domain not in available:
            fail(f"no skeleton/{args.domain}.yaml")
        return [args.domain]
    if len(available) > 1:
        fail("multiple domains found, pass --domain or --all: "
              + ", ".join(available))
    return available


def load_domain(root: Path, domain: str) -> Project:
    try:
        return load_project(root, domain)
    except SkeletonError as exc:
        fail(str(exc))


def print_report(report) -> None:
    for w in report.warnings:
        print(f"warning: {w}")
    for e in report.errors:
        print(f"error: {e}", file=sys.stderr)


def checked(project: Project, action: str) -> None:
    report = project.report()
    if not report.ok:
        print_report(report)
        fail(f"fix validation errors before {action}")


def corpus_named(root: Path, name: str) -> Corpus:
    path = root / CORPORA_DIRNAME / f"{name}.yaml"
    if not path.exists():
        known = ", ".join(load_corpora(root)) or "none"
        fail(f"no {path.relative_to(root)} (declared corpora: {known})")
    try:
        return load_corpus(path)
    except CorpusError as exc:
        fail(str(exc))


def outline_of(root: Path, corpus: Corpus):
    path = corpus.outline_path(root)
    if not path.exists():
        fail(f"{corpus.id} has no outline yet — run `trellis ingest {corpus.id}`")
    return load_outline(path)


def anki_call(url: str):
    """The one AnkiConnect client the CLI hands to modules; tests replace it."""
    from ..anki import invoke
    return partial(invoke, url=url)


def anki_client(url: str):
    """The same client for `pull`, `push` and `align`, which pass the url
    along positionally; it is already bound here, so theirs is dropped."""
    call = anki_call(url)
    return lambda action, _url=None, **params: call(action, **params)


@dataclass(frozen=True)
class Command:
    """One command, declared by the module that holds its handler.

    `domain`: "each" runs `handler(args, project)` over every chosen domain, "one" does the same but refuses --all,
    None runs `handler(args)` once. `order` is the place in `trellis --help`. `guard` refuses a combination of
    options before any domain is loaded."""

    name: str
    handler: Callable
    help: str
    order: int
    domain: str | None = None
    options: Callable[[argparse.ArgumentParser], None] | None = None
    guard: Callable | None = None


def collect(modules) -> list[Command]:
    """The commands every module declares in its `register(add)`, in the order of `--help`."""
    found: list[Command] = []
    for module in modules:
        module.register(lambda name, handler, **kwargs: found.append(Command(name, handler, **kwargs)))
    return sorted(found, key=lambda c: c.order)


def add_command(sub, after_command: argparse.ArgumentParser, command: Command) -> None:
    parser = sub.add_parser(command.name, parents=[after_command], help=command.help)
    if command.options:
        command.options(parser)
    parser.set_defaults(command_spec=command)


def run(args) -> int:
    command = args.command_spec
    if args.all and command.domain == "one":
        fail(f"{command.name} needs a single domain")
    if command.guard:
        command.guard(args)
    if command.domain is None:
        return command.handler(args)
    exit_code = 0
    for domain in resolve_domains(args.root, args):
        exit_code = max(exit_code, command.handler(args, load_domain(args.root, domain)))
    return exit_code
