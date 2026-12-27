"""Exam points (考点): the layer below a topic. Which card teaches which point, and which design question asks for it.

Data (gitignored, written by agents following research/sysdesign/KP_AGENT.md):
- sources/local/plan/kp/topics/<topic>.json      a concept topic's points and which card teaches which point
- sources/local/plan/kp/questions/<topic>.json   a design question's needs (catalog points, with role) and own points
- sources/local/plan/kp/merge.json               {"<point id>": "<canonical id>"}: the same idea under several topics
- sources/local/plan/kp/oral.json                points asked only in oral fundamentals rounds, counted from real lists

What a point is worth is the planner's business (planner/model/exam.py).
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KP = ROOT / "sources/local/plan/kp"
ROLE = {"必讲": 1.0, "追问": 0.6, "加分": 0.3}  # how much a point counts in an answer, by its role there
SECONDARY = 0.5  # what a card teaches besides its primary point counts half
META = {"dlv.level-expectations", "dlv.prep-plan", "dlv.prep-practice", "dlv.problem-catalog", "dlv.variant-recognition",
        "dlv.oral-playbook", "dlv.rubric", "ld.scoring-dimensions"}  # about the interview itself, not something an answer states


@dataclass
class Points:
    meta: dict[str, dict] = field(default_factory=dict)               # point -> {title, kind, core, topic, summary}
    card: dict[str, list[str]] = field(default_factory=dict)          # card id -> points, primary first
    needs: dict[str, list[dict]] = field(default_factory=dict)        # question -> [{kp, role, why}]
    own: dict[str, list[dict]] = field(default_factory=dict)          # question -> own points [{id, title, role}]
    alias: dict[str, str] = field(default_factory=dict)
    oral: dict[str, float] = field(default_factory=dict)              # point -> how many oral-round posts ask it

    def canon(self, k: str) -> str:
        return self.alias.get(k, k)

    @property
    def ready(self) -> bool:
        return bool(self.meta)


def load() -> Points:
    pts = Points()
    merge = KP / "merge.json"
    if merge.exists():
        pts.alias = {k: v for k, v in json.loads(merge.read_text(encoding="utf-8")).items() if not k.startswith("_")}
    for f in sorted((KP / "topics").glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        for k in d["kps"]:
            c = pts.canon(k["id"])
            m = pts.meta.setdefault(c, {"members": [], "core": False})
            m["members"].append(k["id"])
            core = m["core"] or k.get("core", False)
            if k["id"] == c or "id" not in m:  # the canonical point's own title and topic win over a merged member's
                m.update({**k, "id": c, "topic": d["topic"]})
            m["core"] = core
        for cid, ks in d["cards"].items():
            pts.card[cid] = list(dict.fromkeys(pts.canon(k) for k in ks))
    for f in sorted((KP / "questions").glob("*.json")) if (KP / "questions").exists() else []:
        d = json.loads(f.read_text(encoding="utf-8"))
        q = d["topic"]
        pts.needs[q] = [{**n, "kp": pts.canon(n["kp"])} for n in d.get("needs", [])
                        if pts.canon(n["kp"]) in pts.meta and pts.canon(n["kp"]) not in META]
        own: dict[str, dict] = {}  # the same trick under another name of one problem is one point, so its frequency adds up
        for o in d.get("own", []):
            c = pts.canon(o["id"])
            if c not in own or ROLE.get(o.get("role"), 0.6) > ROLE.get(own[c].get("role"), 0.6):
                own[c] = {**o, "id": c}
            if c == o["id"] or c not in pts.meta:  # the canonical point's own title wins over a merged member's
                pts.meta[c] = {**o, "id": c, "topic": q, "kind": "design", "core": o.get("role") == "必讲", "members": [o["id"]]}
        pts.own[q] = list(own.values())
        for cid, ks in d.get("cards", {}).items():
            pts.card[cid] = list(dict.fromkeys(pts.canon(k) for k in ks if pts.canon(k) in pts.meta))
    oral = KP / "oral.json"
    if oral.exists():
        for k, v in json.loads(oral.read_text(encoding="utf-8"))["counts"].items():
            if pts.canon(k) in pts.meta:
                pts.oral[pts.canon(k)] = pts.oral.get(pts.canon(k), 0.0) + v.get("weight", v["posts"])
    return pts
