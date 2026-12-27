"""The dashboard: the numbers it leads with, written to one page. Every number is measured on exam points."""
from __future__ import annotations

import json
import math
from collections import Counter, defaultdict

from trellis import exam_points
from trellis.plan import FIRST_PASS_MAX, HELD_CARDS, READ_UNIT, Plan

from ..decide.today import Day
from ..inputs import config
from ..model import exam

LEARNED = 0.58  # mastery of a card just learned and past its first few-day interval


def coverage_metrics(day: Day, cfg: dict) -> dict | None:
    """The numbers the dashboard leads with, all measured on exam points."""
    inputs, p, gen = day.inputs, day.plan, day.gen
    if not inputs.exam:
        return None
    tree = inputs.tree
    pts, model, q_freq = inputs.exam.points, inputs.exam.model, inputs.exam.q_freq
    m = p.card_mastery
    held = model.mastery(m)
    total = sum(model.weight.get(k, 0.0) for k in held) or 1.0
    touched = {k for cid, ks in pts.card.items() if m.get(cid, 0.0) > 0 for k in ks}
    after = dict(m)
    for cid in day.dealt_today[:int(cfg.get("daily_new", 35))]:
        after[cid] = max(after.get(cid, 0.0), LEARNED)
    n = model.teaching_cached()
    # the cheapest way to 80%: points by what they would add per card still to learn
    rest = []
    for k, v in held.items():
        w = model.weight.get(k, 0.0)
        cost = max(1, round((1 - v) * min(HELD_CARDS, n[k])))
        rest.append((w * (1 - v) / cost, w * (1 - v), cost))
    rest.sort(key=lambda r: -r[0])
    cov, need = p.held, 0
    for _, gain, cost in rest:
        if cov >= 0.8:
            break
        cov += gain / total
        need += cost
    rows = []
    for q, f in q_freq.items():
        needs, own = pts.needs.get(q, []), pts.own.get(q, [])
        items = [(n_["kp"], exam_points.ROLE.get(n_["role"], 0.6), n_["role"]) for n_ in needs] + \
                [(o["id"], exam_points.ROLE.get(o.get("role"), 0.6), o.get("role")) for o in own]
        z = sum(r for _, r, _ in items)
        if not z or not f or q in exam.NOT_A_QUESTION:
            continue
        ready = sum(r * held.get(k, 0.0) for k, r, _ in items) / z
        missing = sorted((k for k, _, role in items if role == "必讲" and held.get(k, 0.0) < 0.5 and k in pts.meta and k not in exam_points.META),
                         key=lambda k: -model.weight.get(k, 0.0))
        rows.append({"id": q, "title": tree.title(q), "f": f, "ready": ready, "miss": [pts.meta[k]["title"] for k in missing[:3]],
                     "n_miss": len(missing), "n_must": sum(1 for _, _, role in items if role == "必讲")})
    rows.sort(key=lambda r: -r["f"])
    fz = sum(r["f"] for r in rows) or 1.0
    daily = int(cfg.get("daily_new", 35))
    return {"covered": p.held, "touched": sum(model.weight.get(k, 0.0) for k in touched) / total,
            "after_today": model.coverage(after), "to80_cards": need, "to80_days": math.ceil(need / max(1, daily)), "daily_new": daily,
            "ready": sum(r["f"] * r["ready"] for r in rows) / fz, "ready_n": sum(1 for r in rows if r["ready"] >= 0.6), "ready_total": len(rows),
            "representatives": (gen["representatives"][-1] if gen and gen.get("representatives") else None), "questions": rows[:30]}


def card_worth(day: Day, n: int = 40) -> list[dict] | None:
    """The cards worth most to learn next, in information terms.

    A point's spread is the Shannon entropy, in bits, of the questions that need it, weighted by how often each is asked: 0 when
    one question needs it, higher the more evenly many frequent questions lean on it. A card's spread is the weighted mean over
    its points. Worth = coverage added per unit of reading x (1 + spread): a card that teaches something many questions share,
    briefly, comes first."""
    inputs, p = day.inputs, day.plan
    if not inputs.exam:
        return None
    cards, titles = inputs.cards, inputs.titles
    pts, model = inputs.exam.points, inputs.exam.model
    held = model.mastery(p.card_mastery)
    teaching = model.teaching_cached()
    spread, need = inputs.exam.bits, inputs.exam.need
    rows, total = [], sum(model.weight.values()) or 1.0
    for c in cards:
        ks = [k for k in pts.card.get(c.id, []) if k not in exam_points.META]
        if not ks or p.card_mastery.get(c.id, 0.0) > 0 or c.length > FIRST_PASS_MAX or c.id not in day.pool:
            continue
        share = [1.0 if i == 0 else 0.5 for i in range(len(ks))]
        parts = [model.weight.get(k, 0.0) * s / max(1.0, min(HELD_CARDS, teaching[k])) * (1 - held.get(k, 0.0)) for k, s in zip(ks, share)]
        gain = sum(parts) / total
        if gain <= 0:
            continue
        bits = sum(g * spread(k) for g, k in zip(parts, ks)) / sum(parts)
        cost = 1 + c.length / READ_UNIT
        rows.append({"id": c.id, "title": titles.get(c.id, c.id), "point": pts.meta[ks[0]]["title"], "topic": c.topic, "gain": gain, "chars": c.length, "bits": bits,
                     "questions": len(need[ks[0]]), "score": gain / cost * (1 + bits), "today": False})  # no card sits in a plan deck now; the key keeps the page's data as it was
    rows.sort(key=lambda r: -r["score"])
    seen_points, best = set(), []  # one card per primary point: the same point again adds little, so a list of twenty QPS cards says nothing
    for r in rows:
        if r["point"] not in seen_points:
            seen_points.add(r["point"])
            best.append(r)
    return best[:n]


def exam_point_rows(day: Day) -> dict | None:
    """Per point: its weight, the learner's mastery, which questions need it and in what role."""
    inputs, p = day.inputs, day.plan
    if not inputs.exam:
        return None
    tree = inputs.tree
    pts, w, teach = inputs.exam.points, inputs.exam.weight, inputs.exam.teach
    held = exam.mastery(pts, p.card_mastery)
    req = exam.required_by(pts)
    total = sum(w.values()) or 1.0
    q_weight = lambda q: p.topics[q].weight if q in p.topics else 0.0
    rows = {}
    for k, meta in pts.meta.items():
        if k not in held or k not in teach:
            continue
        qs = sorted(req.get(k, []), key=lambda r: -q_weight(r[0]))
        n = Counter(r[1] for r in qs)
        share = w[k] / total
        rows[k] = {"id": k, "title": meta["title"], "kind": meta.get("kind", ""), "core": bool(meta.get("core")), "own": meta["topic"] in pts.needs,
                   "w": share, "m": held[k], "p": share * (1 - held[k]), "n": [n["必讲"], n["追问"], n["加分"]],
                   "q": [[q, tree.title(q) if q in tree.node else q, role, why] for q, role, why in qs[:6]],
                   "cards": round(sum(teach[k].values()))}
    by_topic = defaultdict(list)
    for k in rows:
        for t in teach[k]:
            by_topic[t].append(k)
    for ks in by_topic.values():
        ks.sort(key=lambda k: -rows[k]["w"])
    order = sorted((k for k in rows if not rows[k]["own"]), key=lambda k: -rows[k]["w"])  # points that several questions share
    acc, n80 = 0.0, len(order)
    z = sum(rows[k]["w"] for k in order) or 1.0
    for i, k in enumerate(order):
        acc += rows[k]["w"] / z
        if acc >= 0.8:
            n80 = i + 1
            break
    top = sorted((k for k in rows if not rows[k]["own"] and k not in exam_points.META), key=lambda k: -rows[k]["p"])[:40]
    return {"rows": rows, "byTopic": dict(by_topic), "top": top, "n80": n80, "n": len(order),
            "questions": len(pts.needs), "cards": sum(1 for ks in pts.card.values() if ks)}


def _topic_rows(day: Day) -> list[dict]:
    inputs, p = day.inputs, day.plan
    tree, ev = inputs.tree, inputs.evidence or {}
    ev_q = {k: {"freq": v["freq"], "reports": v["reports"], "bytedance": v["bytedance"], "last": v["last"]}
            for k, v in ev.get("questions", {}).items()}
    for k, v in ev.get("concepts", {}).items():
        ev_q.setdefault(k, {})["named"] = v
    leaves = defaultdict(list)
    for c in inputs.cards:
        leaves[c.topic].append(c)
    topics = []
    for t, s in p.topics.items():
        ls = defaultdict(list)
        for c in leaves[t]:
            ls[c.leaf].append(c)
        topics.append({
            "id": t, "title": tree.title(t), "top": tree.top(t), "topTitle": tree.title(tree.top(t)),
            "weight": s.weight, "mastery": s.mastery, "progress": s.progress, "readiness": s.readiness, "value": s.value,
            "cards": s.cards, "seen": s.seen,
            "leaves": [{"id": l, "title": tree.title(l), "cards": len(cs),
                        "mastery": sum(p.card_mastery[c.id] for c in cs) / len(cs),
                        "value": sum(p.card_value[c.id] for c in cs),
                        "freq": sum(c.freq for c in cs) / len(cs), "difficulty": sum(c.difficulty for c in cs) / len(cs)}
                       for l, cs in ls.items()],
            "evidence": (ev_q.get(t) or {}),
        })
    return topics


def render(day: Day, history: list[dict], activity: list[dict], brief: dict, metrics: dict | None) -> str:
    """The dashboard's page: its template with the day's data in it."""
    inputs, p = day.inputs, day.plan
    ev = inputs.evidence or {}
    picked = set(p.picked)
    data = {"topics": _topic_rows(day), "edges": [{"src": e.src, "dst": e.dst, "s": e.strength, "kind": e.kind} for e in inputs.edges],
            "pareto": p.pareto, "held": p.held, "generality": day.gen, "points": exam_point_rows(day), "worth": card_worth(day),
            "metrics": metrics, "history": history, "activity": activity, "brief": brief,
            "picked": [{"id": cid, "title": inputs.titles.get(cid, cid)} for cid in p.picked],
            "pickedTopics": sorted({c.topic for c in inputs.cards if c.id in picked}),
            "method": {"coverage": ev.get("coverage"), "bank_reports": ev.get("method", {}).get("bank_reports"),
                       "external_reports": ev.get("method", {}).get("external_reports"), "agreement": ev.get("method", {}).get("agreement")}}
    return config.DASHBOARD_TEMPLATE.read_text(encoding="utf-8").replace("/*DATA*/null", json.dumps(data, ensure_ascii=False))
