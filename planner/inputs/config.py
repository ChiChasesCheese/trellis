"""The one place that knows where the planner's local files are, and the one reader of the plan config.

Everything under sources/local/plan is personal study data, kept out of git (docs/adr/0019). The config is a plain dict that
is passed to whoever needs it; nothing here keeps it.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LOCAL = ROOT / "sources/local"
PLAN = LOCAL / "plan"                                     # state, history, reports, the dashboard
CONFIG = PLAN / "config.json"
KP = PLAN / "kp"                                          # exam points, read by trellis/exam_points.py
DAG = KP / "dag.json"                                     # which exam point to learn before which (research/sysdesign/kp_dag.py)
EVIDENCE = PLAN / "evidence"                              # bank.json and EVIDENCE.md, written by scripts/plan_evidence.py
EXTERNAL_REPORTS = EVIDENCE / "external.jsonl"
REPORT_BANK = LOCAL / "hello-interview/premium/questions.json"
SPRINT = PLAN / "sprint.json"
STATE = PLAN / "state.json"                               # the last plan: date, held share, picks, topic scores
HISTORY = PLAN / "history.jsonl"                          # one summary line per day
REPORT = PLAN / "report.html"
DASHBOARD = PLAN / "index.html"
LOCK = PLAN / "daily.lock"                                # one rebuild at a time
LAST_DEAL = PLAN / "last_deal.txt"                        # the day of the last real rebuild
HOMES = PLAN / "homes.json"                               # a card lent to a daily deck -> the deck it came from
DEEP_DIVE = PLAN / "deepdive.json"                        # the question in progress, its first day, the questions done
PRESETS = PLAN / "presets.json"                           # the daily decks' presets by name
PRESET_BACKUP = PLAN / "preset_backup.json"               # the presets of the owned decks as they were, kept once
CAPS_BACKUP = PLAN / "preset_backup-{day}.json"           # `caps`: the limits before a day's first change
COMPANY_HOMES = PLAN / "company_homes.json"                # a card lent to a sprint deck -> the deck it came from
LC_ANALYSIS = LOCAL / "lc/analysis.json"
DASHBOARD_TEMPLATE = ROOT / "planner/report/dashboard.html"

# The quick deck (碎片速刷): authored data in git, state and logs local; both can be moved for a test or a replay.
QUICK_HOME = Path(os.environ.get("QUICK_HOME") or LOCAL / "quick")
QUICK_SRC = Path(os.environ.get("QUICK_SRC") or ROOT / "research/decks/quick")
QUICK_DECK = "4 碎片速刷"  # the number sorts it with the daily decks
QUICK_PRESET = "碎片速刷"  # its preset kept the old name
QUICK_TAG = "quick"
QUICK_DEFAULTS = {"cards": 1000, "per_day": 100, "topic_cap": 6, "source_cards": 2}

# The test decks: results, state, todo files and unmerged writer parts are local; the authored half (question records, merged chunks)
# is in git under research/decks/<deck>/, and DECKS_HOME moves it.
QUIZ = LOCAL / "quiz"
DECKS = Path(os.environ.get("DECKS_HOME") or ROOT / "research/decks")


def load() -> dict:
    """What config.json says; an empty config when there is no file."""
    return json.loads(CONFIG.read_text(encoding="utf-8")) if CONFIG.exists() else {}


def quick(config: dict) -> dict:
    """The quick deck's own settings, with the plan's family caps beside them."""
    return {**QUICK_DEFAULTS, **config.get("quick", {}), "family_caps": config.get("family_caps", {})}


def save(config: dict) -> None:
    CONFIG.write_text(json.dumps(config, ensure_ascii=False, indent=1), encoding="utf-8")
