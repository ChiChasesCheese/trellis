"""Gaps after verification: per home node, the leaf points no card teaches (absent) or only names (mentioned).

    uv run python research/companies/vercel/tools/gaps.py [group json ...]   (default: verify/group*.json)
"""
import json, sys
from pathlib import Path
from collections import defaultdict
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from leaves import LEAVES  # noqa: E402

by_id = {l.id: l for l in LEAVES}
files = [Path(a) for a in sys.argv[1:]] or sorted((HERE.parent / "verify").glob("group*.json"))
homes = defaultdict(list)
for f in files:
    for v in json.loads(f.read_text()):
        if v["new_status"] == "covered":
            continue
        leaf = by_id[v["leaf"]]
        todo = [p for p in v["points"] if p["verdict"] != "taught"]
        homes[leaf.home].append((leaf, v["new_status"], todo))
for home in sorted(homes):
    print(f"\n## {home}")
    for leaf, st, todo in homes[home]:
        print(f"- {leaf.id} W{leaf.w} {st}: {leaf.q[:90]}")
        for p in todo:
            print(f"    [{p['verdict']}] {p['point'][:150]}")
