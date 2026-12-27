"""The quick deck's planning arithmetic: one order for the cards not yet seen and the day's number of new ones, from the answers so far.

There are no day batches for the learner: every unseen card has one priority, the list is sorted by it and cut at the
day's number. The priority of a card is

    weight of its point x need x fit x related x hold

* need: how likely the point is to be news. How well a point is known is predicted from the first answers so far:
  the overall level, the topic, and how the point's prerequisites went. Small samples are shrunk towards the overall
  level, so one answer moves a topic a little and ten move it a lot.
* fit: the difficulty dial. The recent first answers are scored (Again 0, Hard 0.5, Good 0.8, Easy 1; a slow right
  answer a little less) and compared with a target just under "all Good". Above it, cards predicted harder come
  forward (weaker topics, recall formats); below it, cards predicted easier do (recognition formats).
* related: a miss brings forward the unseen prerequisites of the missed point and the unseen points of its topic.
* hold: a point that builds on a missed one waits until the missed one is answered right again.
* focus: a multiplier per topic from `quick.focus` in the plan config, for what a real mock interview showed weak.

A miss fades: each later right answer after an hour or more halves it, and so do four days. The points still missed
are the ones the main plan deals the full cards of first.

The day's number follows what was actually done: more after a finished day, fewer when cards seen again are being
forgotten or the days stay unfinished, never more than the time budget allows.
"""
from __future__ import annotations

from collections import defaultdict, deque
from dataclasses import dataclass, field
from statistics import median

from .log import ROLLOVER_HOUR, study_day

KIND = {"cloze": "填空", "mc": "选择", "flaw": "找错", "qa": "快问", "order": "排序", "match": "配对", "multi": "多选", "bug": "找错行",
        "judge": "判断组", "read": "阅读"}
FORMATS = tuple(KIND)  # the card formats of the quick deck, in the order its reports list them

SCORE = {1: 0.0, 2: 0.5, 3: 0.8, 4: 1.0}
SLOW, SLOW_FLOOR, SLOW_COST = 2.5, 20.0, 0.15  # a right answer slower than this many medians (and seconds) was not fluent
SPACED_H = 1.0  # an answer this long after the previous one tests memory, not the last minute
HALF_LIFE_DAYS = 4.0
LEVEL, K_LEVEL, K_TOPIC, K_FORMAT = 0.75, 10, 4, 8  # the level assumed before any answer, and how many answers outweigh an assumption
FORMAT_PRIOR = {"mc": 0.05, "match": 0.05, "order": 0.0, "cloze": -0.03, "qa": -0.05, "flaw": -0.05}  # recognising is easier than recalling
PREREQ_CARRY = 0.3  # how much of a prerequisite's result carries to the point built on it
DEFAULTS = {"target": 0.75, "band": 0.15, "tilt": 0.5, "recent": 40, "prereq_boost": 1.5, "topic_boost": 0.6, "hold": 0.5,
            "window": 8, "per_window": 2, "min_new": 30, "max_new": 200, "minutes": 90, "grow": 1.15, "shrink": 0.8,
            "retention_floor": 0.75, "deepen_per_day": 10, "rollover_hour": ROLLOVER_HOUR, "focus": {}}


def settings(quick: dict) -> dict:
    """The planner's settings: its defaults, what the plan config's `quick` says, and the deck's number of new cards a day."""
    return {**DEFAULTS, **{k: v for k, v in quick.items() if k in DEFAULTS}, "per_day": int(quick["per_day"])}


@dataclass
class Sight:
    at: int  # ms
    ease: int
    secs: float


@dataclass
class Card:
    kp: str
    fmt: str
    topic: str
    weight: float
    cid: int = 0
    new: bool = True
    due: int = 0
    deck: str = ""
    sights: list[Sight] = field(default_factory=list)


# ---------------------------------------------------------------- evidence


def first_scores(cards: list[Card]) -> dict[str, float]:
    """Each seen point's first answer as a score."""
    times = [s.secs for c in cards for s in c.sights]
    slow = max(SLOW_FLOOR, SLOW * median(times)) if times else SLOW_FLOOR
    out = {}
    for c in cards:
        if c.sights:
            s = c.sights[0]
            out[c.kp] = max(0.0, SCORE.get(s.ease, 0.8) - (SLOW_COST if s.ease >= 3 and s.secs > slow else 0.0))
    return out


def open_miss(c: Card, now_ms: int) -> float:
    """0..1: how much the point still counts as missed."""
    m, last = 0.0, 0
    for n, s in enumerate(c.sights):
        spaced = n == 0 or (s.at - c.sights[n - 1].at) >= SPACED_H * 3600_000
        if not spaced:
            continue
        if s.ease == 1:
            m, last = 1.0, s.at
        elif s.ease == 2 and n == 0:
            m, last = 0.5, s.at
        elif s.ease >= 3 and n > 0:
            m /= 2
    if not m:
        return 0.0
    return m * 0.5 ** ((now_ms - last) / 86400_000 / HALF_LIFE_DAYS)


def predict(cards: list[Card], prereq: dict[str, list[str]], scores: dict[str, float]) -> tuple[dict[str, float], dict]:
    """The chance of a right first answer for every card, and the parts it was built from."""
    seen = [c for c in cards if c.kp in scores]
    level = (LEVEL * K_LEVEL + sum(scores[c.kp] for c in seen)) / (K_LEVEL + len(seen))
    by_topic, by_fmt = defaultdict(list), defaultdict(list)
    for c in seen:
        by_topic[c.topic].append(scores[c.kp] - level)
        by_fmt[c.fmt].append(scores[c.kp] - level)
    topic = {t: sum(v) / (len(v) + K_TOPIC) for t, v in by_topic.items()}
    fmt = {f: (K_FORMAT * FORMAT_PRIOR.get(f, 0.0) + sum(by_fmt.get(f, []))) / (K_FORMAT + len(by_fmt.get(f, []))) for f in FORMATS}
    p, know = {}, {}
    for c in cards:
        known = [scores[q] - level for q in prereq.get(c.kp, []) if q in scores]
        carry = PREREQ_CARRY * sum(known) / len(known) if known else 0.0
        know[c.kp] = min(0.98, max(0.05, level + topic.get(c.topic, 0.0) + carry))  # the point, whatever the card's format
        p[c.kp] = min(0.98, max(0.05, know[c.kp] + fmt.get(c.fmt, 0.0)))
    return p, {"level": level, "topic": topic, "format": fmt, "n": len(seen), "know": know}


def tilt(cards: list[Card], scores: dict[str, float], cfg: dict) -> tuple[float, float | None]:
    """-1..1: below 0 the recent cards were too hard, above 0 too easy. Needs a real sample first."""
    recent = sorted((c for c in cards if c.kp in scores), key=lambda c: c.sights[0].at)[-int(cfg["recent"]):]
    if len(recent) < 15:
        return 0.0, None
    mean = sum(scores[c.kp] for c in recent) / len(recent)
    return max(-1.0, min(1.0, (mean - cfg["target"]) / cfg["band"])), mean


# ---------------------------------------------------------------- priority and order


def priorities(cards: list[Card], prereq: dict[str, list[str]], now_ms: int, cfg: dict) -> tuple[dict[str, float], dict]:
    scores = first_scores(cards)
    p, parts = predict(cards, prereq, scores)
    t, recent = tilt(cards, scores, cfg)
    unseen = [c for c in cards if c.new and not c.sights]
    mean_p = sum(p[c.kp] for c in unseen) / len(unseen) if unseen else LEVEL
    miss = {c.kp: m for c in cards if (m := open_miss(c, now_ms)) > 0.05}
    topic_miss = defaultdict(float)
    topic_of = {c.kp: c.topic for c in cards}
    for k, m in miss.items():
        topic_miss[topic_of[k]] += m
    wanted_by = defaultdict(float)  # an unseen prerequisite of a missed point -> the strongest such miss
    for k, m in miss.items():
        for q in prereq.get(k, []):
            wanted_by[q] = max(wanted_by[q], m)
    out, why = {}, {}
    for c in unseen:
        need = (1.0 - parts["know"][c.kp]) ** 0.5
        fit = max(0.5, min(1.6, 1.0 + cfg["tilt"] * t * (mean_p - p[c.kp]) / 0.2))
        related = 1.0 + cfg["prereq_boost"] * wanted_by.get(c.kp, 0.0) + cfg["topic_boost"] * min(1.0, topic_miss.get(c.topic, 0.0))
        hold = 1.0 - cfg["hold"] * max((miss.get(q, 0.0) for q in prereq.get(c.kp, [])), default=0.0)
        focus = float(cfg["focus"].get(c.topic, 1.0))  # topics a real mock showed weak (config quick.focus)
        out[c.kp] = c.weight * need * fit * related * hold * focus
        why[c.kp] = {"p": round(p[c.kp], 3), "need": round(need, 3), "fit": round(fit, 3), "related": round(related, 3),
                     "hold": round(hold, 3),
                     "focus": focus}
    return out, {**parts, "tilt": t, "recent": recent, "miss": miss, "why": why, "scores": scores}


def order(cards: list[Card], priority: dict[str, float], prereq: dict[str, list[str]], cfg: dict) -> list[Card]:
    """Highest priority first, a prerequisite before what builds on it, and no run of one topic."""
    unseen = {c.kp: c for c in cards if c.kp in priority}
    pr = dict(priority)
    for k in sorted(unseen, key=lambda k: -priority[k]):  # a prerequisite is at least as urgent as what waits for it
        stack, done = [k], {k}
        while stack:
            cur = stack.pop()
            for q in prereq.get(cur, []):
                if q in unseen and q not in done:
                    done.add(q)
                    pr[q] = max(pr[q], pr[k] * 1.0001)
                    stack.append(q)
    left = sorted(unseen.values(), key=lambda c: -pr[c.kp])
    waiting = set(unseen)
    out, recent = [], deque(maxlen=int(cfg["window"]))
    while left:
        ready = [c for c in left if not any(q in waiting and q != c.kp for q in prereq.get(c.kp, []))] or left  # `or left`: a cycle
        pick = next((c for c in ready if recent.count(c.topic) < int(cfg["per_window"])), ready[0])
        out.append(pick)
        recent.append(pick.topic)
        waiting.discard(pick.kp)
        left.remove(pick)
    return out


# ---------------------------------------------------------------- the day's number


def history(cards: list[Card], rollover: int) -> dict[str, dict]:
    """Per study day: new cards started, their mean first score, and how the cards seen again after an hour went."""
    scores = first_scores(cards)
    days = defaultdict(lambda: {"new": 0, "score": 0.0, "later": 0, "later_ok": 0, "answers": 0, "secs": 0.0})
    for c in cards:
        for n, s in enumerate(c.sights):
            d = days[study_day(s.at, rollover)]
            d["answers"] += 1
            d["secs"] += s.secs
            if n == 0:
                d["new"] += 1
                d["score"] += scores[c.kp]
            elif s.at - c.sights[n - 1].at >= SPACED_H * 3600_000:
                d["later"] += 1
                d["later_ok"] += s.ease > 1
    for d in days.values():
        d["score"] = d["score"] / d["new"] if d["new"] else None
    return dict(sorted(days.items()))


def quota(days: dict[str, dict], limits: dict[str, int], current: int, due_soon: int, unseen: int, cfg: dict) -> tuple[int, str]:
    """Tomorrow's number of new cards and the reason. `days` holds finished study days only; `limits` what each was allowed."""
    done = [(d, v) for d, v in days.items() if v["new"]]
    n, reason = current, "没有新的作答，数量不变"
    if done:
        last_day, last = done[-1]
        limit = limits.get(last_day, current)
        later = sum(v["later"] for _, v in done[-3:])
        later_ok = sum(v["later_ok"] for _, v in done[-3:])
        short = [v["new"] for d, v in done[-2:] if v["new"] < 0.6 * limits.get(d, current)]
        if later >= 15 and later_ok / later < cfg["retention_floor"]:
            n, reason = round(current * cfg["shrink"]), f"隔 1 小时以上再见只答对 {later_ok / later:.0%}，先减量巩固"
        elif last["new"] >= 0.95 * limit and (last["score"] or 0) >= 0.6:
            n, reason = round(current * cfg["grow"]), f"上一天 {last['new']}/{limit} 做完且初见得分 {last['score']:.2f}，加量"
        elif len(short) == 2:
            n, reason = round((current + max(short)) / 2), f"连续两天没做完（{short[0]}、{short[1]}），向实际完成量靠拢"
        else:
            n, reason = current, f"上一天 {last['new']}/{limit}，数量不变"
    # the time budget: a new card costs its first-day answers, a card due costs one
    answers = sum(v["answers"] for _, v in done)
    per_answer = sum(v["secs"] for _, v in done) / answers if answers else 12.0
    per_new = per_answer * (answers / max(1, sum(v["new"] for _, v in done)) if answers else 3.0)
    room = int((cfg["minutes"] * 60 - due_soon * per_answer) / per_new) if per_new else n
    if n > room:
        n, reason = room, reason + f"；时间预算 {cfg['minutes']} 分钟只容得下 {max(room, 0)} 张"
    n = max(int(cfg["min_new"]), min(int(cfg["max_new"]), n))
    return min(n, unseen) if unseen else n, reason


def moves(cards: list[Card], today: set[str], home: str, wait: str, title: dict[str, str] | None = None) -> dict[str, list[int]]:
    """Deck -> the cards to move there: unseen cards outside today's cut wait, everything else is in the deck itself, in
    the sub-deck of its topic when `title` names it (Chi, 2026-11-12: show what is being drilled, as 今日算法 does)."""
    out: dict[str, list[int]] = {home: [], wait: []}
    for c in cards:
        mine = f"{home}::{title[c.topic]}" if title and c.topic in title else home
        want = wait if c.new and not c.sights and c.kp not in today else mine
        if c.deck != want:
            out.setdefault(want, []).append(c.cid)
    return {deck: ids for deck, ids in out.items() if ids}


def full_cards(missed: list[str], card_points: dict[str, list[str]], unseen_rank: dict[str, int], limit: int) -> list[str]:
    """For each missed point, the unseen card of the main deck that teaches it most directly, at most `limit` cards.
    `card_points`: card id -> its points, the one it teaches first; `unseen_rank`: the cards that may be dealt -> deck rank."""
    best: dict[str, tuple[int, int, str]] = {}
    for cid, ks in card_points.items():
        if cid in unseen_rank:
            for i, k in enumerate(ks):
                best[k] = min(best.get(k, (i, unseen_rank[cid], cid)), (i, unseen_rank[cid], cid))
    out: list[str] = []
    for k in missed:
        if k in best and best[k][2] not in out:
            out.append(best[k][2])
    return out[:limit]
