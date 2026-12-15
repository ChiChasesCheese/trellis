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
