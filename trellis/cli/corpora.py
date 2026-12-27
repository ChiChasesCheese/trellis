"""Commands on sources: ingest a corpus, seed, triage, accept a proposal, digest."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from ..codebases import CodebaseError, artefacts, fetch, load_codebase
from ..corpus import Corpus
from ..project import all_skeletons, domains, vault_note_names
from ..sync import write_managed
from ..triage import (
    accept,
    accept_corpus,
    codebase_index,
    corpus_triage_prompt,
    section_artefacts,
    triage_prompt,
)
from .common import corpus_named, fail, load_domain, outline_of


def _ingest_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("corpus")
    p.add_argument("--retry", action="store_true",
                   help="re-attempt chapters that failed to fetch")


def cmd_ingest(args) -> int:
    from ..ingest import IngestError, ingest
    corpus = corpus_named(args.root, args.corpus)
    try:
        result = ingest(corpus, args.root, retry=args.retry)
    except IngestError as exc:
        fail(str(exc))
    outline = result.outline
    where = corpus.text_dir(args.root).relative_to(args.root)
    kept = "committed" if corpus.is_free else "gitignored — a book you own stays on this machine"
    print(f"{corpus.id}: {len(outline.sections)} section(s) -> {where}/ ({kept})")
    print(f"  outline: {corpus.outline_path(args.root).relative_to(args.root)}")
    for note in result.notes:
        print(f"  note: {note}")
    return 0


def _seed_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("corpus")
    p.add_argument("-o", "--output", type=Path)


def cmd_seed(args) -> int:
    from ..seed import seed_prompt
    corpus = corpus_named(args.root, args.corpus)
    if (args.root / "skeleton" / f"{corpus.domain}.yaml").exists():
        fail(f"skeleton/{corpus.domain}.yaml exists — triage the corpus onto it; "
              "seeding is for a subject with no skeleton yet")
    outline = outline_of(args.root, corpus)
    prompt = seed_prompt(corpus, outline)
    out = args.output or args.root / "proposals" / f"{corpus.id}.seed.prompt.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(prompt, encoding="utf-8")
    print(f"{corpus.id}: {len(outline.sections)} section(s) -> {out}")
    print(f"  answer with JSON, then: trellis accept proposals/{corpus.id}.seed.json")
    return 0


def _triage_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("name")
    p.add_argument("--kinds", help="codebases: only these harvest kinds, comma separated")
    p.add_argument("--lens", help="codebases: only offer these lenses, comma separated")
    p.add_argument("--prefix", default="", help="slug prefix for proposals")
    p.add_argument("-o", "--output", type=Path)


def cmd_triage(args) -> int:
    root = args.root
    if (root / "codebases" / f"{args.name}.yaml").exists():
        return triage_codebase(args)
    corpus = corpus_named(root, args.name)
    outline = outline_of(root, corpus)
    if corpus.domain not in domains(root):
        fail(f"no skeleton/{corpus.domain}.yaml — run `trellis seed {corpus.id}` first")
    skeleton = load_domain(root, corpus.domain).skeleton
    found = section_artefacts(corpus, outline, root)
    prompt = corpus_triage_prompt(corpus, outline, found, skeleton, root, prefix=args.prefix)
    out = args.output or root / "proposals" / f"{corpus.id}.prompt.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(prompt, encoding="utf-8")
    print(f"{len(found)} section(s) beside {len(skeleton.leaves())} leaves -> {out}")
    return 0


def triage_codebase(args) -> int:
    try:
        codebase = load_codebase(args.root / "codebases" / f"{args.name}.yaml")
    except CodebaseError as exc:
        fail(str(exc))
    print(f"fetching {codebase.repo}@{codebase.ref} ...", file=sys.stderr)
    try:
        sha = fetch(codebase, args.root)
    except CodebaseError as exc:
        fail(str(exc))
    found = artefacts(codebase, args.root)
    if args.kinds:
        wanted = set(args.kinds.split(","))
        found = [a for a in found if a.kind in wanted]
    if not found:
        fail("no artefacts matched")
    skeletons = all_skeletons(args.root)
    if args.lens:
        skeletons = {k: v for k, v in skeletons.items() if k in args.lens.split(",")}
    prompt = triage_prompt(codebase, sha, found, skeletons, prefix=args.prefix)
    out = args.output or args.root / "proposals" / f"{codebase.name}.prompt.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(prompt, encoding="utf-8")
    print(f"{len(found)} artefact(s) at {sha[:12]} -> {out}")
    return 0


def _accept_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("file", type=Path)


def cmd_accept(args) -> int:
    """One command for every proposal shape: a seeded skeleton, a corpus's
    readings, or a codebase's cases — told apart by the keys they carry."""
    import re
    root = args.root
    raw = re.sub(r"^\s*```(?:json)?\s*|\s*```\s*$", "",
                 Path(args.file).read_text(encoding="utf-8"))
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        fail(f"{args.file}: invalid JSON: {exc}")
    if not isinstance(data, dict):
        fail(f"{args.file}: a proposal is a JSON object")
    if "skeleton" in data:
        from ..seed import accept_seed
        if "deck" in data:
            # A skeleton drafted from an Anki deck's inventory: the deck
            # stands where a corpus would, and there is nothing to ingest.
            domain = str(data["skeleton"].get("domain", "")) if isinstance(data["skeleton"], dict) else ""
            corpus = Corpus(id=f"anki:{data['deck']}", title=str(data["deck"]),
                            license="commercial", domain=domain,
                            lang=str(data["skeleton"].get("lang", "zh")) if isinstance(data["skeleton"], dict) else "zh")
        else:
            corpus = corpus_named(root, str(data.get("corpus", "")))
        path, errors, uncovered = accept_seed(args.file, root, corpus)
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        if errors:
            fail("skeleton not written")
        print(f"wrote {path}")
        for leaf in uncovered:
            print(f"uncovered: {leaf}")
        following = (f"trellis adopt {corpus.domain} --anki \"{corpus.title}\""
                     if corpus.id.startswith("anki:") else f"trellis triage {corpus.id}")
        print(f"seeded skeleton/{corpus.domain}.yaml with {len(uncovered)} leaf/leaves the "
              f"source does not cover; next: {following}")
        return 0
    if "corpus" in data:
        corpus = corpus_named(root, str(data["corpus"]))
        outline = outline_of(root, corpus)
        skeleton = load_domain(root, corpus.domain).skeleton
        written, errors, gaps = accept_corpus(
            args.file, root, corpus, outline, skeleton, vault_note_names(root))
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        if errors:
            fail("nothing accepted")
        for path in written:
            print(f"wrote {path.relative_to(root)}")
        for gap in gaps:
            print(f"gap: {corpus.domain} needs {gap.get('proposed_leaf')!r} "
                  f"— {gap.get('why', '')}")
        print(f"accepted {len(written)} file(s), {len(gaps)} skeleton gap(s) proposed; "
              f"next: trellis digest {corpus.id} --status")
        return 0
    skeletons = all_skeletons(root)
    written, errors, gaps = accept(args.file, root, skeletons, vault_note_names(root))
    if errors:
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        fail("nothing accepted")
    for path in written:
        print(f"wrote {path}")
    for gap in gaps:
        print(f"gap: {gap.get('lens')} needs {gap.get('proposed_leaf')!r} "
              f"— {gap.get('why', '')}")
    if written:
        name = data["codebase"]
        index = root / "vault" / "Codebases" / f"{name}.md"
        index.parent.mkdir(parents=True, exist_ok=True)
        write_managed(index, codebase_index(root, name, domains(root)))
        print(f"index: {index}")
    print(f"accepted {len(written)} case(s), {len(gaps)} skeleton gap(s) proposed")
    return 0


def _digest_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("corpus")
    p.add_argument("--status", action="store_true", help="which leaves are done (default)")
    p.add_argument("--next", action="store_true", help="prompt for the next undigested leaf")
    p.add_argument("--leaf", help="the leaf to prompt for or import into")
    p.add_argument("--import", dest="import_file", type=Path,
                   help="a JSON answer to validate and write as cards")
    p.add_argument("-n", "--count", type=int, default=5, help="cards to ask for")
    p.add_argument("--budget", type=int, default=24000,
                   help="max characters of source text embedded in a prompt")
    p.add_argument("-o", "--output", type=Path)


def cmd_digest(args) -> int:
    from ..digest import digest_prompt, import_digest, plan, status_lines
    root = args.root
    corpus = corpus_named(root, args.corpus)
    outline = outline_of(root, corpus)
    project = load_domain(root, corpus.domain)
    if project.card_errors:
        for e in project.card_errors:
            print(f"error: {e}", file=sys.stderr)
        fail("fix existing card errors before digesting")
    plans = plan(project, corpus, outline)
    if not plans:
        fail(f"{corpus.id}: no readings carry it yet — triage and accept first")
    by_leaf = {lp.leaf.id: lp for lp in plans}

    if args.import_file:
        if not args.leaf:
            fail("--import needs --leaf <id>")
        if args.leaf not in by_leaf:
            fail(f"{args.leaf!r} is not a leaf this corpus reaches")
        written, errors = import_digest(project, corpus, args.leaf, args.import_file,
                                        project.content_dir(root) / "cards")
        for e in errors:
            print(f"error: {e}", file=sys.stderr)
        if errors:
            fail("nothing imported")
        for path in written:
            print(f"wrote {path.relative_to(root)}")
        print(f"{args.leaf}: {len(written)} card(s) from {corpus.id}")
        return 0

    if args.next or args.leaf:
        if args.leaf:
            lp = by_leaf.get(args.leaf)
            if lp is None:
                fail(f"{args.leaf!r} is not a leaf this corpus reaches")
        else:
            lp = next((lp for lp in plans if not lp.done), None)
            if lp is None:
                print(f"{corpus.id}: every leaf is digested")
                return 0
        prompt = digest_prompt(project, corpus, lp, root, count=args.count, budget=args.budget)
        if args.output:
            Path(args.output).write_text(prompt, encoding="utf-8")
            print(f"{lp.leaf.id}: wrote {args.output}")
        else:
            print(prompt)
        return 0

    for line in status_lines(plans):
        print(line)
    return 0


def register(add) -> None:
    add("ingest", cmd_ingest,
        help=("turn a declared corpus (corpora/<id>.yaml: epub, pdf, markdown, "
              "or chapter URLs) into archived sections and an outline"),
        order=8,
        options=_ingest_options)
    add("seed", cmd_seed,
        help=("prepare a prompt that drafts a skeleton for a corpus whose "
              "subject has none yet (ADR 0006)"),
        order=9,
        options=_seed_options)
    add("triage", cmd_triage,
        help=("prepare a triage prompt for a declared codebase "
              "(codebases/<name>.yaml) or an ingested corpus (corpora/<id>.yaml)"),
        order=10,
        options=_triage_options)
    add("accept", cmd_accept,
        help="validate a proposal (seed, corpus, or codebase) and write what it accepts",
        order=11,
        options=_accept_options)
    add("digest", cmd_digest,
        help=("write cards from a corpus leaf by leaf: --status, --next (or "
              "--leaf ID) for a grounded prompt, --import FILE --leaf ID to land "
              "the answer"),
        order=12,
        options=_digest_options)
