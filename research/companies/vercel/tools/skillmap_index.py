"""Card index + keyword search for the Vercel skill map.

    python3 skillmap_index.py build            # writes cards.json next to this file
    python3 skillmap_index.py q "kw1|kw2" ...  # rank cards (title x3 + body), print top 8 per query
"""
import json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))
OUT = os.environ.get("CARDS_JSON", "/private/tmp/claude-501/s/929215286062/scratchpad/cards.json")
SKIP = ("private", "companies/headlands", "interviews/core/leetcode", "companies/millennium")

def build():
    cards = []
    for base, _, files in os.walk(os.path.join(ROOT, "vault")):
        rel = os.path.relpath(base, ROOT)
        if "/cards" not in rel + "/" or any(s in rel for s in SKIP):
            continue
        for f in files:
            if not f.endswith(".md"):
                continue
            t = open(os.path.join(base, f), encoding="utf-8").read()
            m = re.match(r"---\n(.*?)\n---\n(.*)", t, re.S)
            if not m:
                continue
            fm, body = m.groups()
            cid = re.search(r"^id:\s*(\S+)", fm, re.M)
            node = re.search(r"^node:\s*(\S+)", fm, re.M)
            if not cid:
                continue
            parts = rel.split("/")
            dom = parts[2] if parts[1] in ("domains",) else (parts[2] if parts[1] in ("rounds", "companies") else parts[1])
            if parts[1] == "interviews" and parts[2] == "core":
                dom = "core-" + parts[3]
            if parts[1] == "interviews" and parts[2] in ("rounds", "companies"):
                dom = parts[3]
            q = re.search(r"## Q\s*\n+(.*?)\n", body)
            title = (q.group(1) if q else body.strip().split("\n")[0]).replace("*", "").strip()
            cards.append({"d": dom, "id": cid.group(1), "node": node.group(1) if node else "", "t": title[:90], "b": body[:1800].lower(), "p": rel})
    json.dump(cards, open(OUT, "w"), ensure_ascii=False)
    print(len(cards), "cards")

def load():
    return json.load(open(OUT))

def search(q, cards, k=8, doms=None):
    terms = [x.strip().lower() for x in q.split("|") if x.strip()]
    res = []
    for c in cards:
        if doms and c["d"] not in doms:
            continue
        tl = c["t"].lower()
        s = 0
        hit = 0
        for t in terms:
            a = tl.count(t) * 3 + min(c["b"].count(t), 3)
            if a:
                hit += 1
            s += a
        if hit:
            res.append((hit * 10 + s, c))
    res.sort(key=lambda x: -x[0])
    return res[:k]

if __name__ == "__main__":
    if sys.argv[1] == "build":
        build()
    else:
        cards = load()
        for q in sys.argv[2:]:
            print("##", q)
            doms = os.environ.get("DOMS")
            doms = doms.split(",") if doms else None
            for s, c in search(q, cards, k=int(os.environ.get("K", "8")), doms=doms):
                body = re.sub(r"\s+", " ", c["b"].split("## a")[-1])[: int(os.environ.get("W", "0"))]
                print(f"  {s:3d} {c['d']}:{c['id']} | {c['t'][:70]}" + (f"\n        {body}" if body else ""))
