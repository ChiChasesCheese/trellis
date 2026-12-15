import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from leaves import LEAVES
for l in LEAVES:
    if l.status != "covered":
        n = len(getattr(l, "gaps", []) or [])
        print(f"{l.id:4} W{l.w} {l.status:7} gaps={n} home={l.home:55} | {l.q[:70]}")
