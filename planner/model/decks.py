"""The names of the decks the plan deals into, and of the ones it no longer does."""
from __future__ import annotations

DEEP_DECK = "5 系统设计高频题"  # one system-design question a day
# Retired in November 2026 (ADR 0020): nothing is dealt into these any more. They stay in the list because a card an earlier
# run lent them is still sent home, and is still read as its own deck's card.
RETIRED = ("1 今日计划", "2 今日算法", "3 今日低层设计")
DAILY = (*RETIRED, DEEP_DECK)
CARRIED = "0 昨天没学完"  # what was dealt and not learned comes first the next day
WEAK_PART = "0 弱项补强"  # sorts before 0 昨天没学完 and every sitting
QUICK_PART = "0 速刷错题"  # after those two, before every sitting
WHOLE_QUESTION_TOPS = ("s05", "s07", "s08")  # the groups whose cards are whole questions: the plan gives them their own share
SD_ROOT, LLD_ROOT = "系统设计", "低层设计（LLD）"
TREE_ROOT = "算法知识树（灵神题单）"  # the knowledge tree's own deck: a learning card per leaf, then its problems


def in_daily(deck: str) -> bool:
    return any(deck == d or deck.startswith(d + "::") for d in DAILY)


def daily_query() -> str:
    return "(" + " OR ".join(f'"deck:{d}"' for d in DAILY) + ")"
