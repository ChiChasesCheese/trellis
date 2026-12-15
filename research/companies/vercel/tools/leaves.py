"""Load all leaves and apply the patches."""
import data1, data2, data3, data4, data6
LEAVES = data1.LEAVES + data2.LEAVES + data3.LEAVES + data4.LEAVES
_by = {l.id: l for l in LEAVES}
for k, p in data6.P.items():
    l = _by[k]
    for c in p.get("drop", []):
        if c in l.cards: l.cards.remove(c)
    for c in p.get("add", []):
        if c not in l.cards: l.cards.append(c)
    if "status" in p: l.status = p["status"]
    if "why" in p: l.why = p["why"]
    if "home" in p: l.home = p["home"]

# Verification (VERIFY_TASK.md, 2026-12-15): every cited card read in full, point by point. Its verdict replaces the
# status; cards found by search are added; a card reported as off-topic for this leaf, and backing no point, is dropped;
# the points no card teaches are kept as `gaps` (what the card writers fill).
import json as _json, pathlib as _pl
for _f in sorted((_pl.Path(__file__).resolve().parent.parent / "verify").glob("group*.json")):
    for _v in _json.loads(_f.read_text()):
        l = _by[_v["leaf"]]
        backing = {c for p in _v["points"] for c in p.get("cards", [])}
        for _p in _v.get("card_problems", []):
            if _p["card"] in l.cards and _p["card"] not in backing:
                l.cards.remove(_p["card"])
        for c in _v.get("cards_added", []):
            c = c.replace("rounds:", "code-core:", 1)   # the verifier named code-core by its folder
            if c not in l.cards: l.cards.append(c)
        l.status = _v["new_status"]
        l.why = _v["reason"] + " (verified by reading the cards in full)"
        l.gaps = [(p["verdict"], p["point"]) for p in _v["points"] if p["verdict"] != "taught"]
        l.problems = _v.get("card_problems", [])

# Homes decided after verification (data7.py): every leaf still to fill gets the node its cards are written to.
import data7 as _d7
for _k, _home in _d7.HOMES.items():
    _by[_k].home = _home
