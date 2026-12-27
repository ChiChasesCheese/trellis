"""Exam points (考点): the layer below a topic, and what each one is worth.

The points themselves are read by trellis/exam_points.py.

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

import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from trellis.exam_points import ROLE, Points  # noqa: E402
from trellis.plan import PointModel  # noqa: E402

ORAL_SHARE = 0.05  # the weight of points asked in oral rounds, against the question mass (which sums to about 1)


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
