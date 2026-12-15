"""Validate leaves: card ids exist, homes exist, requires are earlier. Run: uv run --with pyyaml python skillmap_check.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from skillmap_nodes import all_nodes
import leaves
LEAVES = leaves.LEAVES
cards = json.load(open(os.environ.get("CARDS_JSON", "/private/tmp/claude-501/s/929215286062/scratchpad/cards.json")))
ids = {f"{c['d']}:{c['id']}" for c in cards}
nodes = {}
def has_node(dom, nid):
    if dom not in nodes:
        try: nodes[dom] = {n[0] for n in all_nodes(dom)}
        except Exception: nodes[dom] = None
    return nodes[dom] is not None and nid in nodes[dom]
seen = set(); bad = 0
for l in LEAVES:
    if l.id in seen: print("DUP", l.id); bad += 1
    for r in l.req:
        if r not in seen: print(f"{l.id}: requires {r} not earlier"); bad += 1
    seen.add(l.id)
    for c in l.cards:
        if c not in ids: print(f"{l.id}: card missing {c}"); bad += 1
    if l.status == "covered" and len(l.cards) < 2: print(f"{l.id}: covered with <2 cards"); bad += 1
    if l.status == "thin" and not l.cards: print(f"{l.id}: thin with no cards"); bad += 1
    # after VERIFY_TASK a missing leaf may cite neighbouring cards that only mention its points
    if l.status == "missing" and l.cards and not getattr(l, "gaps", None): print(f"{l.id}: missing but has cards {l.cards}"); 
    if l.home != "—":
        dom, _, nid = l.home.partition(":")
        if dom != "vercel" and not has_node(dom, nid): print(f"{l.id}: home node not found {l.home}"); bad += 1
    elif l.status != "covered": print(f"{l.id}: not covered but no home"); bad += 1
print(len(LEAVES), "leaves,", bad, "problems")
