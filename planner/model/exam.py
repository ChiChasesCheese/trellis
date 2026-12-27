"""Exam points (考点): what each one is worth, what the learner holds of it, and which questions stand for the rest.

The points themselves are read by trellis/exam_points.py; this module only does arithmetic on them.

Weight of a point. Each question q, asked with frequency w_q, splits its weight:
- `spread` of it goes to the catalog points it needs, in proportion to role: 必讲 1.0, 追问 0.6, 加分 0.3;
- the rest stays with its own points (its core trick, its data model), split the same way.
A concept topic's directly reported frequency (reports that name the topic) is shared among its points, core points
counting double. Every point keeps a small floor so an unasked point is ranked, not erased.

Points asked only in oral fundamentals rounds have no question behind them, so `kp/oral.json` (real Nowcoder question lists, counted per
point) adds `ORAL_SHARE` of the question mass among the points those lists ask.

Value of a card: the sum, over the points it teaches, of the point's weight divided by how many cards teach it (a
card's primary point counts fully, the others half), capped at the three cards a point needs. Mastery of a point: the
mean of its three best-held cards.
"""
from __future__ import annotations

import math
from collections import defaultdict
from dataclasses import dataclass, replace
from typing import Callable

from trellis.exam_points import META, ROLE, SECONDARY, Points
from trellis.plan import CardInfo, Edge, PointModel

ORAL_SHARE = 0.05  # the weight of points asked in oral rounds, against the question mass (which sums to about 1)
LLD_FOUNDATIONS = {"t.lld-delivery", "t.lld-concurrency", "t.lld-cross"}
UNIVERSAL = {"t.sd-delivery", "t.numbers", "t.lld-delivery"}  # every question uses these; they say nothing about which to practise
NOT_A_QUESTION = {"q.in-the-wild"}  # a collection of real-system case studies, not one question
QUESTION_GROUPS = ("s05", "s08")  # the groups whose topics are whole questions (s08: TikTok's, one per question)


def is_question(top: str, topic: str) -> bool:
    """Whether a topic is a whole question to answer, given the group (top-level node) it sits in."""
    return top in QUESTION_GROUPS or (top == "s07" and topic not in LLD_FOUNDATIONS)


def weights(pts: Points, question_freq: dict[str, float], concept_direct: dict[str, float], spread: float) -> dict[str, float]:
    """Point -> weight; sums to about the total question frequency plus the direct concept mass."""
    w = defaultdict(float)
    for q, f in question_freq.items():
        needs, own = pts.needs.get(q, []), pts.own.get(q, [])
        rn = sum(ROLE.get(n["role"], 0.6) for n in needs)
        ro = sum(ROLE.get(o.get("role"), 0.6) for o in own)
        share_needs = spread if rn else 0.0
        share_own = (1 - share_needs) if ro else 0.0
        for n in needs:
            w[n["kp"]] += f * share_needs * ROLE.get(n["role"], 0.6) / rn
        for o in own:
            w[o["id"]] += f * share_own * ROLE.get(o.get("role"), 0.6) / ro
    by_topic = defaultdict(list)
    for k, m in pts.meta.items():
        by_topic[m["topic"]].append(k)
    for t, f in concept_direct.items():
        ks = by_topic.get(t, [])
        z = sum(2.0 if pts.meta[k].get("core") else 1.0 for k in ks)
        for k in ks:
            w[k] += f * (2.0 if pts.meta[k].get("core") else 1.0) / z
    mass = sum(pts.oral.values())
    for k, n in pts.oral.items():  # a fundamentals round asks points no design question needs; counted from real oral question lists
        w[k] += ORAL_SHARE * sum(question_freq.values()) * n / mass
    total = sum(w.values()) or 1.0
    floor = 0.05 * total / max(len(pts.meta), 1)
    return {k: w.get(k, 0.0) + floor for k in pts.meta}


def card_values(pts: Points, kp_w: dict[str, float]) -> dict[str, float]:
    model = PointModel(kp_w, pts.card)
    return {cid: model.card_value(cid) for cid in pts.card}


def mastery(pts: Points, card_mastery: dict[str, float]) -> dict[str, float]:
    return PointModel({}, pts.card).mastery(card_mastery)


def required_by(pts: Points) -> dict[str, list[tuple[str, str, str]]]:
    """Point -> [(question, role, why)]."""
    out = defaultdict(list)
    for q, ns in pts.needs.items():
        for n in ns:
            out[n["kp"]].append((q, n["role"], n.get("why", "")))
    return out


@dataclass
class Exam:
    """The exam-point side of one planning run: the points, what each is worth, which topics teach it, the model over it."""
    points: Points
    weight: dict[str, float]                 # point -> weight
    teach: dict[str, dict[str, float]]       # point -> topic -> how many of its cards teach it
    model: PointModel
    q_freq: dict[str, float]                 # question topic -> how often it is asked
    need: dict[str, dict[str, float]]        # point -> question topic -> frequency x role

    def bits(self, k: str) -> float:
        """The Shannon entropy, in bits, of the questions that need point `k`, weighted by how often each is asked and by role:
        0 when one question needs it, higher the more evenly many frequent questions lean on it."""
        z = sum(self.need[k].values())
        return -sum(v / z * math.log2(v / z) for v in self.need[k].values() if v > 0) if z else 0.0


def only_this_plan(pts: Points, topic_of: dict[str, str], topics: set[str]) -> Points:
    """The points of this plan's cards and questions only: low-level design has moved to its own deck."""
    return replace(pts, card={cid: ks for cid, ks in pts.card.items() if cid in topic_of},
                   needs={q: n for q, n in pts.needs.items() if q in topics}, own={q: o for q, o in pts.own.items() if q in topics})


def teaching(pts: Points, topic_of: dict[str, str]) -> dict[str, dict[str, float]]:
    teach: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    for cid, ks in pts.card.items():
        for i, k in enumerate(ks):
            teach[k][topic_of[cid]] += 1.0 if i == 0 else SECONDARY
    return teach


def lean_on_points(pts: Points, topics: set[str], teach: dict, agg: dict, kinds: dict, question: Callable[[str], bool]) -> None:
    """A question's edges come from the points its answer needs, not from the coarse signals (`agg`, `kinds` are changed)."""
    for q, needs in pts.needs.items():
        if q not in topics:
            continue
        for key in [k for k in agg if k[0] == q and kinds.get(k) != "requires" and k[1] not in UNIVERSAL]:
            del agg[key]
            kinds.pop(key, None)
        for n in needs:
            where = {t: v for t, v in teach[n["kp"]].items() if not question(t)}
            z = sum(where.values())
            for t, v in where.items():
                agg[(q, t)] += ROLE.get(n["role"], 0.6) * v / z
                kinds.setdefault((q, t), "asks")


def grade_cards(pts: Points, vals: dict[str, float], by_topic: dict[str, list[CardInfo]]) -> None:
    """A card's freq is what the points it teaches are worth, against the other cards of its topic."""
    for cs in by_topic.values():
        graded = [c for c in cs if pts.card.get(c.id)]
        if not graded:
            continue
        mean = sum(vals[c.id] for c in graded) / len(graded) or 1.0
        for c in cs:
            if pts.card.get(c.id):
                c.freq, c.graded, c.point = max(0.3, min(3.0, vals[c.id] / mean)), True, pts.card[c.id][0]
            elif c.id in pts.card:  # an intro or navigation card teaches no point
                c.freq, c.graded = 0.3, True


def prerequisites(pts: Points, dag: dict[str, list[str]]) -> dict[str, list[str]]:
    """Which point to learn before which: the catalog's order, and a question's own points rest on the shared points it must cover."""
    prereq = dict(dag)
    for q, ns in pts.needs.items():
        musts = [n["kp"] for n in ns if n["role"] == "必讲"]
        for o in pts.own.get(q, []):
            prereq[o["id"]] = musts
    return prereq


def attach(pts: Points, cards: list[CardInfo], base: dict[str, float], topics: set[str], agg: dict, kinds: dict,
           question: Callable[[str], bool], by_topic: dict[str, list[CardInfo]], spread: float, dag: dict[str, list[str]]) -> Exam | None:
    """Where exam points exist, they replace the coarse signals: a question's edges come from the points its answer
    needs, and a card's freq from what the points it teaches are worth. `agg`, `kinds` and the cards are changed."""
    if not pts.ready:
        return None
    pts = only_this_plan(pts, {c.id: c.topic for c in cards}, topics)
    teach = teaching(pts, {c.id: c.topic for c in cards})
    lean_on_points(pts, topics, teach, agg, kinds, question)
    q_freq = {t: base.get(t, 0.0) for t in topics if question(t)}
    direct = {t: base.get(t, 0.0) for t in topics if not question(t)}
    kp_w = weights(pts, q_freq, direct, spread)
    grade_cards(pts, card_values(pts, kp_w), by_topic)
    model = PointModel({k: v for k, v in kp_w.items() if k not in META}, pts.card, prerequisites(pts, dag))
    need: dict[str, dict[str, float]] = defaultdict(dict)
    for q, f in q_freq.items():
        for x in pts.needs.get(q, []):
            need[x["kp"]][q] = f * ROLE.get(x["role"], 0.6)
    exam = Exam(pts, kp_w, teach, model, q_freq, need)
    for c in cards:  # how evenly frequent questions share what the card teaches, weighted by what its points are worth
        ks = pts.card.get(c.id, [])
        shares = [model.weight.get(k, 0.0) * (1.0 if i == 0 else 0.5) for i, k in enumerate(ks)]
        if sum(shares):
            c.spread = sum(s * exam.bits(k) for s, k in zip(shares, ks)) / sum(shares)
    return exam


def representatives(exam: Exam, qs: dict[str, float], pool: list[str], k: int, title: Callable[[str], str]) -> tuple[list[dict], dict]:
    """The few questions whose answers between them use the most exam-point weight, and what they really cover.

    Measured on points shared by several questions (a question's own tricks transfer to nothing else). `covered` is the
    share of all shared-point weight that the chosen questions' answers use in any role; `must` counts only points they
    must cover. `by_freq` asks it per question: draw a question by how often it is asked; on average what share of the
    shared points its answer needs (by role) do the chosen questions use? Picked greedily from the `pool` most-asked questions by the
    weight each adds times how often it is asked:
    weight alone favours whichever answer was annotated with the most points. Using a point in one answer does not teach
    the topic around it."""
    pts, w = exam.points, exam.weight
    shared = {p: v for p, v in w.items() if pts.meta[p]["topic"] not in pts.needs and p not in META}
    total = sum(shared.values()) or 1.0

    def needs(q, roles=("必讲", "追问", "加分")):
        return {n["kp"] for n in pts.needs.get(q, []) if n["role"] in roles and n["kp"] in shared}

    def share(points):
        return sum(shared[p] for p in points) / total

    asked = [(q, qs[q]) for q in qs if needs(q) and q not in NOT_A_QUESTION]
    role_of = {q: [(n["kp"], ROLE.get(n["role"], 0.6)) for n in pts.needs[q] if n["kp"] in shared] for q, _ in asked}
    asked_total = sum(f for _, f in asked) or 1.0

    def by_freq(points):
        return sum(f * sum(r for p, r in role_of[q] if p in points) / sum(r for _, r in role_of[q]) for q, f in asked) / asked_total

    reps, seen, must = [], set(), set()
    for _ in range(min(k, len(pool))):
        best = max((q for q in pool if q not in {r["id"] for r in reps}), key=lambda q: share(needs(q) - seen) * qs[q])
        top = sorted(needs(best) - seen, key=lambda p: -shared[p])[:5]  # what this question adds, not what every question uses
        seen |= needs(best)
        must |= needs(best, ("必讲",))
        reps.append({"id": best, "title": title(best), "freq": qs[best] / (sum(qs.values()) or 1.0), "covered": share(seen),
                     "by_freq": by_freq(seen), "must": share(must), "points": len(seen), "concepts": [pts.meta[p]["title"] for p in top]})
    every = [q for q in qs if q in pts.needs and q not in NOT_A_QUESTION]
    curve, cur = [], set()
    remaining = list(pool)
    for n in range(1, len(pool) + 1):
        best = max(remaining, key=lambda q: share(needs(q) - cur) * qs[q])
        remaining.remove(best)
        cur |= needs(best)
        if n in (5, 8, 10, 15, 20, 25):
            curve.append({"k": n, "covered": share(cur), "by_freq": by_freq(cur)})
    return reps, {"curve": curve, "all": share(set().union(*(needs(q) for q in every))), "shared": len(shared), "questions": len(every)}


def generality(exam: Exam, base: dict[str, float], edges: list[Edge], top: Callable[[str], str], title: Callable[[str], str],
               k: int = 8, pool: int = 25) -> dict:
    """How much of the answers' knowledge sits in shared concepts, and which few questions practise most of it.

    A question's answer leans on its concepts in proportion to edge strength; a concept's share is that, summed over
    questions weighted by how often each is asked. A question is ready once the learned concepts carry 80% of its edges.
    Representatives are chosen by the exam points their answers use: see representatives()."""
    question = lambda t: is_question(top(t), t)  # noqa: E731
    qs = {t: w for t, w in base.items() if question(t) and w > 0}
    total = sum(qs.values()) or 1.0
    out: dict[str, dict[str, float]] = defaultdict(dict)
    for e in edges:
        if e.src in qs and not question(e.dst):
            out[e.src][e.dst] = out[e.src].get(e.dst, 0.0) + e.strength
    share = defaultdict(float)
    for q, w in qs.items():
        s = sum(out[q].values())
        for c, v in out[q].items():
            share[c] += w / total * v / s
    order = sorted(share, key=lambda c: -share[c])
    acc, n80 = 0.0, len(order)
    for i, c in enumerate(order):
        acc += share[c]
        if acc >= 0.8:
            n80 = i + 1
            break
    curve = []
    for n in (5, 10, 15, 20, 25, 30, 40):
        learned = set(order[:n])
        ready = sum(w for q, w in qs.items() if out[q] and sum(v for c, v in out[q].items() if c in learned) >= 0.8 * sum(out[q].values()))
        curve.append({"k": n, "ready": ready / total, "share": sum(share[c] for c in order[:n])})
    pool_qs = [q for q in sorted(qs, key=lambda q: -qs[q]) if top(q) in QUESTION_GROUPS and q not in NOT_A_QUESTION][:pool]
    reps, coverage = representatives(exam, qs, pool_qs, k, title)
    return {"concepts": [{"id": c, "title": title(c), "share": share[c]} for c in order], "n80": n80,
            "curve": curve, "representatives": reps, "coverage": coverage, "questions": len(qs)}
