"""Commands of the study loop: pull, brief, feed, adopt, grow, serve."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from ..project import Project, domains
from ..skeleton import SkeletonError
from ..sync import write_managed
from . import common
from .common import fail


def _pull_options(p: argparse.ArgumentParser) -> None:
    common.add_anki_url(p)


def cmd_pull(args, project: Project) -> int:
    """Read this domain's review history out of Anki into traces/."""
    from ..anki import AnkiConnectError, pull
    from ..traces import save_traces, traces_path
    try:
        file = pull(project.skeleton, call=common.anki_client(args.anki_url))
    except AnkiConnectError as exc:
        fail(str(exc))
    path = save_traces(traces_path(args.root, project.skeleton.domain), file)
    seen = sum(1 for t in file.traces.values() if t.seen)
    print(f"{project.skeleton.title}: {len(file.traces)} card(s) traced, "
          f"{seen} reviewed → {path}")
    if file.unmapped:
        print(f"  warning: {file.unmapped} note(s) carry no id:: tag and were "
              f"skipped — run `trellis --domain {project.skeleton.domain} "
              f"anki-push` to tag them")
    return 0


def read_loop(root: Path, names: list[str]):
    from ..project import load_loop
    try:
        return load_loop(root, names)
    except SkeletonError as exc:
        fail(str(exc))


def assess_all(root: Path, domains: list[str]):
    """The Brief's and the Feed's view: assessments plus what hangs off
    each node to point the reader at."""
    projects, assessments, _, ages = read_loop(root, domains)
    skeletons, drills, readings = {}, {}, {}
    for domain, project in projects.items():
        skeletons[domain] = project.skeleton
        for drill in project.drills:
            for node_id in drill.nodes:
                drills.setdefault(node_id, []).append(drill)
        for reading in project.readings:
            for node_id in reading.nodes:
                readings.setdefault(node_id, []).append(reading)
    return assessments, skeletons, drills, readings, ages


def _brief_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--print", action="store_true",
                   help="also print the Brief to stdout")


def cmd_brief(args) -> int:
    """Write the one note that says what to do next, across every domain."""
    from ..brief import brief_body
    names = domains(args.root)
    if not names:
        fail(f"no skeleton files in {args.root / 'skeleton'}")
    assessments, skeletons, drills, readings, ages = assess_all(args.root, names)
    if not assessments:
        fail("no domain has any cards yet — nothing to brief on")
    body = brief_body(assessments, skeletons, drills, readings, ages)
    out = args.root / "vault" / "Brief.md"
    changed = write_managed(out, body)
    print(f"{'updated' if changed else 'unchanged'}: {out}")
    if args.print:
        print()
        print(body)
    return 0


def _feed_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("-n", "--limit", type=int, default=40)
    p.add_argument("--include-sealed", action="store_true",
                   help="do not withhold leaves whose prerequisites are "
                        "not holding")


def cmd_feed(args) -> int:
    """Print the filtered-deck recipe for one interleaved cross-domain
    stream — the surface for spare minutes."""
    from ..feed import plan
    assessments, _, _, _, _ = assess_all(args.root, domains(args.root))
    feed = plan(assessments, limit=args.limit, include_sealed=args.include_sealed)
    if not feed.search:
        fail("no domain has any cards yet")
    print("Anki → Tools → Create Filtered Deck. Paste this search, set the")
    print("card limit, choose 'Random' order, and untick 'Reschedule cards")
    print("based on my answers in this deck' only if you want a pure browse.")
    print()
    for line in feed.as_lines():
        print(line)
    return 0


def _adopt_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("name", nargs="?",
                   help="the vault/<name> folder to adopt")
    p.add_argument("--title", help="display name (default: from the name)")
    p.add_argument("--force", action="store_true",
                   help="overwrite an existing skeleton")
    p.add_argument("--anki", metavar="DECK",
                   help="adopt a deck that lives only in Anki: first a seed "
                        "prompt for its skeleton, then (once the skeleton "
                        "exists) its notes mirrored onto the leaves as "
                        "adopted cards and tagged in Anki")
    p.add_argument("--prefix", help="card id prefix for --anki (default: the slug)")
    common.add_anki_url(p)


def cmd_adopt(args) -> int:
    """Turn a correctly-shaped folder of content — or a deck that lives
    only in Anki — into a real domain."""
    from ..adopt import AdoptResult, adopt_deck, derive_skeleton, find_adoptable
    if args.anki:
        if not args.name:
            fail("adopt --anki needs the domain slug to adopt the deck as")
        from ..anki import AnkiConnectError
        try:
            outcome = adopt_deck(args.root, args.name, args.anki, call=common.anki_call(args.anki_url),
                                 prefix=args.prefix)
        except AnkiConnectError as exc:
            fail(str(exc))
        if not isinstance(outcome, AdoptResult):
            print(f"no skeleton/{args.name}.yaml yet — wrote the seed prompt: "
                  f"{outcome.relative_to(args.root)}")
            print(f"answer it with JSON, then: trellis accept proposals/{args.name}.seed.json, "
                  f"then run this command again")
            return 0
        for line in outcome.unmapped:
            print(f"unmapped: {line}", file=sys.stderr)
        print(f"{args.name}: {len(outcome.written)} note(s) adopted from '{args.anki}', "
              f"{outcome.tagged} tagged in Anki, {len(outcome.unmapped)} unmapped")
        return 0 if not outcome.unmapped else 1
    found = find_adoptable(args.root)
    if args.name is None:
        if not found:
            print("nothing to adopt: every vault folder with content already "
                  "has a skeleton")
            return 0
        print("content in the vault that no skeleton claims:")
        for item in found:
            print(f"  {item.name:<20} {item.cards:>4} cards, "
                  f"{item.readings:>3} readings, {len(item.node_ids)} node id(s)"
                  f"  →  trellis adopt {item.name}")
        return 0
    match = next((f for f in found if f.name == args.name), None)
    if match is None:
        fail(f"vault/{args.name} has no cards or readings carrying node ids "
              f"(or a skeleton for it already exists)")
    out = args.root / "skeleton" / f"{args.name}.yaml"
    if out.exists() and not args.force:
        fail(f"{out} already exists; pass --force to overwrite")
    yaml_text = derive_skeleton(match.node_ids, args.name, match.path, args.title)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(yaml_text, encoding="utf-8")
    print(f"wrote {out} — {len(match.node_ids)} node id(s) from "
          f"{match.cards} card(s)")
    print(f"next: trellis --domain {args.name} validate, then put the children "
          f"in study order")
    return 0


def _grow_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--next", action="store_true", help="prompt for the top target")
    p.add_argument("--leaf", help="<domain>:<leaf id> to prompt for or import into")
    p.add_argument("--import", dest="import_file", type=Path,
                   help="a JSON answer to validate and write as cards")
    p.add_argument("-n", "--count", type=int, default=5, help="cards to ask for")
    p.add_argument("--budget", type=int, default=24000,
                   help="max characters of source text embedded in a prompt")
    p.add_argument("-o", "--output", type=Path)


def cmd_grow(args) -> int:
    """Write where the loop says it pays: a Weakness gets cards from
    another angle, an uncovered leaf gets its first, each grounded in what
    the vault already holds for it."""
    from ..grow import grow_prompt, plan, shortlist, status_lines
    root = args.root
    names = domains(root)
    if not names:
        fail(f"no skeleton files in {root / 'skeleton'}")
    if args.domain:
        # Grow one domain when asked: the Brief's breadth rule is for
        # deciding what to study, not for someone who has decided.
        if args.domain not in names:
            fail(f"no skeleton/{args.domain}.yaml")
        names = [args.domain]
    projects, assessments, traces, _ = read_loop(root, names)
    targets = plan(root, projects, assessments, traces)
    cap = 8 if args.domain else 3

    target = None
    if args.leaf:
        target = _named_leaf(args.leaf, targets, assessments)
    elif args.import_file:
        fail("--import needs --leaf <domain>:<leaf id>")
    elif args.next:
        target = next(iter(shortlist(targets, cap=cap)), None)
        if target is None:
            print("nothing to grow: every reviewed leaf is holding and every leaf has cards")
            return 0

    if args.import_file:
        return _import_grown(args, projects[target.domain], target)
    if target is not None:
        prompt = grow_prompt(projects[target.domain], target, root, count=args.count, budget=args.budget)
        if args.output:
            Path(args.output).write_text(prompt, encoding="utf-8")
            print(f"{target.key} ({target.kind}, {target.grounding}): wrote {args.output}")
        else:
            print(prompt)
        return 0

    listed = shortlist(targets, cap=cap)
    weak = sum(1 for t in targets if t.kind == "weakness")
    settling = sum(len(a.settling()) for a in assessments.values())
    if settling:
        print(f"{settling} weak {'leaf is' if settling == 1 else 'leaves are'} waiting on "
              "grown cards to be reviewed, and not listed — see the Brief")
    print(f"{weak} weak leaf/leaves and {len(targets) - weak} uncovered across "
          f"{len(names)} domain(s); showing {len(listed)}:")
    for line in status_lines(listed):
        print(line)
    print("next: trellis grow --next -o prompt.md, answer it, then "
          "trellis grow --import answer.json --leaf <domain>:<leaf>")
    return 0


def _named_leaf(leaf: str, targets, assessments):
    """The target of `--leaf <domain>:<leaf id>`; fails when the leaf is not one the loop wants written for, or when
    the cards grown for it last time are not reviewed enough to judge yet."""
    from ..hold import grown_query
    if ":" not in leaf:
        fail("name the leaf as <domain>:<leaf id>, e.g. kafka:producer.acks")
    waiting = next((s for d, a in assessments.items() for s in a.settling() if f"{d}:{s.node.id}" == leaf), None)
    if waiting is not None:
        g = waiting.graft
        fail(f"{leaf} already has {g.grown} grown card(s) and "
              f"{g.unseen + g.young} of them are not yet reviewed enough to judge — "
              "review them before writing more. In Anki: "
              + grown_query(leaf.split(":", 1)[0], waiting.node.id))
    target = next((t for t in targets if t.key == leaf), None)
    if target is None:
        fail(f"{leaf} is not a leaf the loop wants written for — it is "
              "neither weak nor uncovered (use `scaffold` or `digest` to add "
              "cards anywhere)")
    return target


def _import_grown(args, project: Project, target) -> int:
    """`--import`: validate the answer and write it as cards of the target leaf, all or nothing."""
    from ..grow import import_grown
    if project.card_errors:
        for e in project.card_errors:
            print(f"error: {e}", file=sys.stderr)
        fail("fix existing card errors before growing")
    written, errors = import_grown(project, target, args.import_file, project.content_dir(args.root) / "cards")
    for e in errors:
        print(f"error: {e}", file=sys.stderr)
    if errors:
        fail("nothing imported")
    for path in written:
        print(f"wrote {path.relative_to(args.root)}")
    print(f"{target.key}: {len(written)} card(s) grown"
          + (f" from {target.corpus.id}" if target.sections else ""))
    return 0


def _serve_options(p: argparse.ArgumentParser) -> None:
    p.add_argument("--port", type=int, default=8777)
    p.add_argument("--no-open", action="store_true", help="do not open the browser")


def cmd_serve(args) -> int:
    """The Workbench: the loop as a page on this machine."""
    from ..web import serve
    server = serve(args.root, port=args.port, open_browser=not args.no_open)
    port = server.server_address[1]
    print(f"Trellis 工作台 → http://127.0.0.1:{port}/   (Ctrl-C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


def register(add) -> None:
    add("pull", cmd_pull,
        help=("read this domain's review history out of Anki into traces/ — "
              "the only command that asks Anki a question (needs desktop "
              "Anki + AnkiConnect)"),
        order=18,
        domain="each",
        options=_pull_options)
    add("brief", cmd_brief,
        help=("write vault/Brief.md: what to do next, ranked across every "
              "domain, from the Traces `pull` last brought back"),
        order=19,
        options=_brief_options)
    add("feed", cmd_feed,
        help=("print the filtered-deck recipe for one interleaved stream "
              "across every domain — spare-minutes review with no deck to "
              "choose and sealed leaves held back"),
        order=20,
        options=_feed_options)
    add("adopt", cmd_adopt,
        help=("turn a vault folder of correctly-formatted content into a real "
              "domain by deriving its skeleton from the node ids its cards "
              "carry; with no name, lists what is adoptable"),
        order=21,
        options=_adopt_options)
    add("grow", cmd_grow,
        help=("write cards where the loop says it pays: list the weak and "
              "uncovered leaves; --next / --leaf D:ID for a prompt grounded in "
              "what slipped and what the vault holds; --import FILE --leaf D:ID "
              "to land the answer, tagged `grown`"),
        order=13,
        options=_grow_options)
    add("serve", cmd_serve,
        help=("open the Workbench: every domain's Hold, the Brief, grow with "
              "guidance answered by Claude Code, focus in Anki — a local page"),
        order=14,
        options=_serve_options)
