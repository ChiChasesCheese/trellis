"""Daily study plan: score every topic and leaf, summarise yesterday, deal the deep-dive question, draw the dashboard.

    uv run python scripts/study_plan.py report          # compute and write the report + dashboard, change nothing in Anki
    uv run python scripts/study_plan.py daily           # report, then deal the deep dive, set the presets, run the jobs that follow
    uv run python scripts/study_plan.py deep            # deal 系统设计高频题 again, nothing else
    uv run python scripts/study_plan.py serve --host <tailnet ip> [--minutes 30]   # the dashboard, live, then stop

The work is in planner/ (decide the day, write the report, apply it to Anki); this file holds the order of the steps and the command
line. Outputs stay local: sources/local/plan/{state.json, history.jsonl, report.html, index.html}.
"""
from __future__ import annotations

import fcntl
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
import challenge  # noqa: E402
import lc_analysis  # noqa: E402
import lc_tree  # noqa: E402
from planner.apply import decks, presets, saved, sprint_decks  # noqa: E402
from planner.apply import quick as dealing  # noqa: E402
from planner.decide.quick_day import for_the_day  # noqa: E402
from planner.decide.today import decide  # noqa: E402
from planner.inputs import config, files, system_design, today  # noqa: E402
from planner.model import sprint  # noqa: E402
from planner.report import page  # noqa: E402
from planner.questions import backs, learning  # noqa: E402
from planner.questions.bank import SETS, source_cards  # noqa: E402
from planner.report.quick import line  # noqa: E402
from trellis.anki import invoke as call  # noqa: E402


def morning(apply: bool, deep_only: bool = False) -> None:
    """The daily plan. With `deep_only`, only the deck 系统设计高频题 is dealt again; every other deck, the report and the
    history stay as they were (after a mock adds cards to today's question, or a question is switched by hand)."""
    now = datetime.now()
    sprint_day, cfg = sprint.apply(config.load(), now.date())
    inputs = system_design.build(cfg)
    call("sync")  # always: reviews done on the phone are only here after a sync
    quick = for_the_day(inputs.exam.model, now, call)
    if apply and not deep_only:
        lc_analysis.main()  # today's LeetCode analysis: the reviews are picked from fresh numbers
    state = today.read(inputs, sprint_decks.names(cfg), sprint_decks.reserved(cfg), None if deep_only else lc_tree.reviews_view(),
            not deep_only)
    day = decide(inputs, state, cfg, now, sprint_day, quick.result)
    if apply and not deep_only:  # the quick deck is dealt only now: a failure in the plan above leaves it as it was
        dealing.write_day(call, quick)
    saved.sprint(day.sprint_built)
    report = page.build(day, cfg, state.logs, now, state.due_count, files.history(), line(quick.result) if quick.result else "",
                        challenge.line_for_report(dry=not apply))  # challenge cards wait until their leaf is learnt
    if deep_only:  # the deep dive alone: the rest of today's plan stays as dealt
        n = decks.redeal_dive(day.dive)
        presets.deep_dive()
        saved.deep_dive(day.dive)
        call("sync")
        print(f"系统设计高频题 dealt again: {n} cards")
        return
    page.write(day, cfg, report)
    print("\n".join(page.summary_lines(day, report)))
    if apply:
        decks.send_home({x["card"] for x in day.dive.items} if day.dive else set())
        decks.deal_dive(day.dive)
        presets.owned_decks(cfg)
        presets.deep_dive()
        saved.deep_dive(day.dive)
        subprocess.run([sys.executable, str(ROOT / "scripts/study_map.py")], cwd=ROOT, check=False)  # the map site follows the plan
        call("sync")
        print("Anki: daily decks rebuilt")


def caps_and_learning() -> None:
    """Last word on new-card limits: the day's budget (config `caps`), after every planner has set its own preset."""
    presets.set_caps(config.load(), apply=True)


def algorithm_deck() -> None:
    """算法模式识别: the learning cards behind today's problems, counted against the limit just set; their backs follow the tree cards."""
    algorithm = lc_tree.for_questions()
    learning.deal_learn(algorithm)
    backs.refresh_recog(algorithm)


def test_deck_backs() -> None:
    """低层设计测验 and AI 测验: the backs follow their source cards when those are edited."""
    for kind in [k for k in SETS if k != "recog"]:
        backs.refresh_sources(kind, source_cards(kind))


def atlas() -> None:
    import atlas_daily  # the public Atlas: today's Snapshot, committed by path (ADR 0014)
    print(atlas_daily.continuity())  # reviewed cards must never vanish (ADR 0016)
    print(atlas_daily.publish_projection())
    print(atlas_daily.publish())


def after_the_plan(deep_only: bool) -> int:
    """The jobs that follow the plan, in this order, each on its own: a failure in one must not fail the plan that was just built nor
    the jobs behind it. Returns how many failed. `deep` re-deals one deck, and mock_fix.py reads its last line:
    it runs only the first two."""
    steps = [("daily_cap", caps_and_learning), ("algorithm deck", algorithm_deck)]
    if not deep_only:
        steps += [("card_tests", test_deck_backs), ("atlas", atlas)]
    failed = 0
    for name, step in steps:
        try:
            step()
        except (Exception, SystemExit) as exc:  # noqa: BLE001  (lc_tree and built end with SystemExit and a message)
            print(f"{name}: {exc}")
            failed += 1
    return failed


def main() -> int:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "report"
    if cmd == "serve":
        args = sys.argv[2:]
        page.serve(args[args.index("--host") + 1], int(args[args.index("--minutes") + 1]) if "--minutes" in args else 30)
        return 0
    if cmd not in ("daily", "deep"):
        morning(apply=False)
        return 0
    with open(config.LOCK, "w") as lock:  # one rebuild at a time: two runs would move the same cards between decks together
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("another daily run holds the lock; nothing done")
            return 1
        morning(apply=True, deep_only=cmd == "deep")
        return 1 if after_the_plan(deep_only=cmd == "deep") else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
