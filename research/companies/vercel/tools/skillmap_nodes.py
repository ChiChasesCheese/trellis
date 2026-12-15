"""Find skeleton node ids. python3 skillmap_nodes.py <domain> [keyword|keyword]   (run with: uv run --with pyyaml python ...)"""
import sys, os, yaml
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../.."))

def all_nodes(domain):
    s = yaml.safe_load(open(f"{ROOT}/skeleton/{domain}.yaml"))
    out = []
    def w(n, dep=0):
        out.append((n["id"], n.get("title", ""), dep))
        for c in n.get("children") or []:
            w(c, dep + 1)
    for n in s["nodes"]:
        w(n)
    return out

if __name__ == "__main__":
    d = sys.argv[1]
    kws = [k.lower() for k in sys.argv[2].split("|")] if len(sys.argv) > 2 else None
    for i, t, dep in all_nodes(d):
        if kws is None or any(k in (i + t).lower() for k in kws):
            print(f"{i} | {t[:80]}")
