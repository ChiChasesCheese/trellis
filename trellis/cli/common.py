"""What every command shares: failing, loading a project, choosing domains, and the Anki client (the one seam tests replace)."""

from __future__ import annotations

import argparse
import sys
from functools import partial
from typing import NoReturn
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


def fail(msg: str) -> NoReturn:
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


def add_anki_url(p: argparse.ArgumentParser) -> None:
    """`--anki-url`. Unset it means trellis.anki.DEFAULT_URL, read when Anki is reached, so that `--help` does not load the client."""
    p.add_argument("--anki-url")


def anki_call(url: str | None):
    """The one AnkiConnect client the CLI hands to modules; tests replace it."""
    from ..anki import DEFAULT_URL, invoke
    return partial(invoke, url=url or DEFAULT_URL)


def anki_client(url: str | None):
    """The same client for `pull`, `push` and `align`, which pass the url
    along positionally; it is already bound here, so theirs is dropped."""
    call = anki_call(url)
    return lambda action, _url=None, **params: call(action, **params)
