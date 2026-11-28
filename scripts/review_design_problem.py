"""What the orchestrator reads before accepting a design problem (research/domains/system-design/BUILD.md §5).

    uv run python scripts/review_design_problem.py <slug> [...]

Prints, per problem: the gate result and every line of the capacity estimate (to re-derive), then the
figures its drill states that the article does not carry — a number nobody checked.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "vault/domains/hello-interview"
NUMBER = re.compile(r"\d[\d,]*\.?\d*\s?(?:%|[KMGTP]i?B|QPS|ms|TB|GB|MB|KB|亿|万|billion|million)?")


def figures(text: str) -> set[str]:
    return {re.sub(r"[\s,]", "", m.group(0)) for m in NUMBER.finditer(text) if len(m.group(0).strip()) > 1}


def main(slugs: list[str]) -> int:
    for slug in slugs:
        article = BASE / f"readings/problems/solution-{slug}.md"
        drill = BASE / f"drills/problems/design-{slug}.md"
        if not drill.exists():
            drill = BASE / f"drills/design-{slug}.md"
        print(f"\n{'=' * 8} {slug}: article {len(article.read_text(encoding='utf-8')) if article.exists() else 0} chars")
        if not article.exists():
            continue
        text = article.read_text(encoding="utf-8")
        est = text.split("## 容量估算", 1)[1].split("\n## ", 1)[0] if "## 容量估算" in text else ""
        print("--- capacity estimate (re-derive these) ---")
        for line in est.strip().splitlines():
            if re.search(r"\d", line):
                print("  " + line.strip()[:260])
        if drill.exists():
            orphan = sorted(f for f in figures(drill.read_text(encoding="utf-8")) - figures(text)
                            if re.search(r"[%A-Za-z亿万]", f) or len(f) >= 3)
            print(f"--- drill {drill.name}: figures not in the article ---\n  {orphan[:12]}")
    leaves = subprocess.run(["uv", "run", "python", "scripts/check_design_problems.py", "--all"],
                            cwd=ROOT, capture_output=True, text=True).stdout.splitlines()
    print("\n--- gate ---")
    for line in leaves:
        if any(line.rstrip().endswith("." + s) or f".{s}\n" in line + "\n" for s in slugs) or "pass" in line:
            print("  " + line)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
