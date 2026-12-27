"""The whole `Plan` of a small invented interview, with and without exam points: every field is pinned."""

from trellis.plan import CardInfo, Edge, PointModel, plan
from trellis.traces import Trace

DAY = 86_400_000


def inputs():
    cards = [CardInfo("q1", "q.leaf", "q", 1, "必会", rank=0, point="p1", length=300, difficulty=0.5),
             CardInfo("q2", "q.leaf", "q", 2, "追问", rank=1, point="p2", length=900),
             CardInfo("c1", "c.leaf", "c", 1, "必会", core=True, length=100),
             CardInfo("c2", "c.leaf", "c", 2, "加分", rank=1, length=100),
             CardInfo("d1", "d.leaf", "d", 1, "", length=100)]
    traces = {"c1": Trace("c1", reps=5, interval=20, type=2, last_review=90 * DAY, delayed=2)}
    return cards, traces, {"q": 2.0, "c": 1.0}, [Edge("q", "c", 1.0), Edge("q", "d", 0.5, kind="mentions")], {"q": 1.5}


def snapshot(p):
    return {"topics": {t: {k: round(v, 6) if isinstance(v, float) else v for k, v in vars(s).items()}
                       for t, s in sorted(p.topics.items())},
            "value": {k: round(v, 6) for k, v in sorted(p.card_value.items())},
            "mastery": {k: round(v, 6) for k, v in sorted(p.card_mastery.items())},
            "picked": p.picked, "held": round(p.held, 6), "pareto": [(round(a, 6), round(b, 6)) for a, b in p.pareto]}


def test_CO_6_the_plan_by_topics():
    cards, traces, base, edges, boost = inputs()
    assert snapshot(plan(cards, traces, base, edges, boost, now_ms=100 * DAY, budget=3)) == TOPICS


def test_CO_6_the_plan_by_exam_points():
    cards, traces, base, edges, boost = inputs()
    points = PointModel({"p1": 3.0, "p2": 1.0, "k": 2.0}, {"q1": ["p1", "k"], "q2": ["p2"], "c1": ["k"], "c2": ["k", "p1"]},
                        prereq={"p1": ["k"]})
    assert snapshot(plan(cards, traces, base, edges, boost, now_ms=100 * DAY, budget=3, exclude={"d1"}, points=points)) == POINTS


TOPICS = {'topics': {'c': {'topic': 'c',
                  'weight': 0.46813,
                  'mastery': 0.813996,
                  'progress': 0.5,
                  'readiness': 1.0,
                  'cards': 2,
                  'seen': 1,
                  'value': 0.087074,
                  'reasons': []},
            'd': {'topic': 'd',
                  'weight': 0.127482,
                  'mastery': 0.0,
                  'progress': 0.0,
                  'readiness': 1.0,
                  'cards': 1,
                  'seen': 0,
                  'value': 0.127482,
                  'reasons': []},
            'q': {'topic': 'q',
                  'weight': 0.404389,
                  'mastery': 0.0,
                  'progress': 0.0,
                  'readiness': 1.0,
                  'cards': 2,
                  'seen': 0,
                  'value': 0.404389,
                  'reasons': []}},
 'value': {'c1': 0.004934, 'c2': 0.068857, 'd1': 0.108035, 'q1': 0.201202, 'q2': 0.121039},
 'mastery': {'c1': 0.98495, 'c2': 0.0, 'd1': 0.0, 'q1': 0.0, 'q2': 0.0},
 'picked': ['d1', 'q1', 'q2'],
 'held': 0.381056,
 'pareto': [(0.4, 0.46813), (0.8, 0.872518), (1.0, 1.0)]}

POINTS = {'topics': {'c': {'topic': 'c',
                  'weight': 0.337662,
                  'mastery': 0.202041,
                  'progress': 0.5,
                  'readiness': 1.0,
                  'cards': 2,
                  'seen': 1,
                  'value': 0.269441,
                  'reasons': []},
            'd': {'topic': 'd',
                  'weight': 0.0,
                  'mastery': 0.0,
                  'progress': 0.0,
                  'readiness': 1.0,
                  'cards': 1,
                  'seen': 0,
                  'value': 0.0,
                  'reasons': []},
            'q': {'topic': 'q',
                  'weight': 0.662338,
                  'mastery': 0.038625,
                  'progress': 0.0,
                  'readiness': 0.678317,
                  'cards': 2,
                  'seen': 0,
                  'value': 0.431921,
                  'reasons': []}},
 'value': {'c1': 0.006853, 'c2': 1.302836, 'd1': 1.525424, 'q1': 1.77563, 'q2': 0.862267},
 'mastery': {'c1': 0.98495, 'c2': 0.0, 'd1': 0.0, 'q1': 0.0, 'q2': 0.0},
 'picked': ['c2', 'q1', 'q2'],
 'held': 0.109439,
 'pareto': [(0.3, 0.5), (0.5, 0.666667), (1.0, 1.0)]}
