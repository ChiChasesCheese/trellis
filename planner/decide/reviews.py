"""Which due cards of which deck the plan takes today, and how many wait.

Every due card of every deck is ranked by
    deck weight x (0.3 + value) x urgency,   urgency = 1 + min(2, days overdue / interval)
where value is the percentile, inside its deck, of the card's planner value (system design) or its problem's importance
(LeetCode); cards with no value measure sit at 0.5. A deck takes its budget; one card per LeetCode problem. The rest wait in their
decks. Nothing is dealt from this: the plan only reports it (the daily review deck went with 今日计划, ADR 0020).
"""
from __future__ import annotations

import bisect
from collections import defaultdict
from dataclasses import dataclass, field

from ..inputs.reviews import Due, LeetCode
from ..model.decks import LLD_ROOT, SD_ROOT, TREE_ROOT, in_daily

REVIEWS = {SD_ROOT: 150, LLD_ROOT: 80, TREE_ROOT: 0}  # LeetCode: its backlog is left alone
URGENCY_CAP = 2.0  # how far overdue-ness can raise a review: urgency is 1 + min(cap, days overdue / interval)
VALUE_FLOOR = 0.3  # a review of the least valuable card in a deck still counts this much
DEFAULT_DECKS = {"系统设计": 1.0, TREE_ROOT: 1.0, "Under the Hood": 0.3, "低层设计（LLD）": 0.6, "Kafka": 0.5, "Python": 0.5,
                 "Code Core": 0.5, "Narrative Round": 0.4, "编程语言原理：Go · Java · Rust · Python · C++": 0.3,
                 "Snowflake 原理": 0.3, "HFT 低延迟交易系统": 0.2, "CDN Content": 0.2, "Stripe": 0.2,
                 "Headlands": 0.1, "Markets & Factors": 0.1, "Quant Infrastructure": 0.1}


@dataclass
class Reviews:
    taken: list[dict] = field(default_factory=list)   # {card, home, score, root}
    backlog: int = 0                                   # due cards left in their decks
    by_deck: dict = field(default_factory=dict)        # root deck -> reviews taken


def budgets(cfg: dict) -> dict[str, int]:
    """Reviews a day per top-level deck; a private work deck, named only in the local config, joins with its own."""
    work = cfg.get("work") or {}
    return {**REVIEWS, **({work["deck"]: int(work.get("reviews", 60))} if work.get("deck") else {}), **cfg.get("reviews", {})}


def _percentile(sorted_values: list[float], v: float) -> float:
    if len(sorted_values) < 2 or sorted_values[0] == sorted_values[-1]:
        return 0.5
    return bisect.bisect_left(sorted_values, v) / (len(sorted_values) - 1)


def _candidates(due: Due, home: dict[str, str], value_of: dict[str, float], lc: LeetCode, skip: set[int]) -> list[tuple]:
    """(card, home deck, root deck, problem slug, value) of every due card that is not dealt elsewhere today."""
    out = []
    for c in due.cards:
        h = home.get(str(c["cardId"]), c["deckName"])
        if in_daily(h) or c["cardId"] in skip:  # dealt by the deep dive today
            continue
        root = h.split("::")[0]
        ident = due.ident.get(c["cardId"], "")
        if root == TREE_ROOT:
            slug = lc.slug_of(ident)
            value = lc.importance.get(slug, 0.0) if slug else 0.0
        else:
            slug, value = None, value_of.get(ident, 0.0)
        out.append((c, h, root, slug, value))
    return out


def choose(cfg: dict, value_of: dict[str, float], due: Due, home: dict[str, str], lc: LeetCode, skip: set[int]) -> Reviews:
    """Today's reviews. `value_of`: system-design card id -> its planner value; `skip`: Anki card ids dealt elsewhere today."""
    weights = {**DEFAULT_DECKS, **cfg.get("decks", {})}
    raw = _candidates(due, home, value_of, lc, skip)
    ranks: dict[str, list[float]] = defaultdict(list)  # value as a percentile inside its deck: decks measure it on different scales
    for _, _, root, _, v in raw:
        ranks[root].append(v)
    for v in ranks.values():
        v.sort()
    scored, one_per_problem = [], {}
    for c, h, root, slug, v in raw:
        if c["queue"] == 2:
            urgency = 1 + min(URGENCY_CAP, max(0, due.today - c["due"]) / max(1, c["interval"]))
        else:
            urgency = 1 + URGENCY_CAP  # in its learning steps: finish it today
        score = weights.get(root, 0.2) * (VALUE_FLOOR + _percentile(ranks[root], v)) * urgency
        item = {"card": c["cardId"], "home": h, "score": score, "root": root}
        if slug:  # copies of one problem: review the strongest-scored copy only
            prev = one_per_problem.get(slug)
            if not (prev and prev["score"] >= score):
                one_per_problem[slug] = item
        else:
            scored.append(item)
    scored += list(one_per_problem.values())
    out, limits = Reviews(), budgets(cfg)
    taken: dict[str, int] = {}
    for s in sorted(scored, key=lambda s: -s["score"]):
        if s["root"] not in limits:
            continue
        if taken.get(s["root"], 0) < limits[s["root"]]:
            taken[s["root"]] = taken.get(s["root"], 0) + 1
            out.taken.append(s)
        else:
            out.backlog += 1
    out.by_deck = dict(sorted(taken.items(), key=lambda kv: -kv[1]))
    return out
