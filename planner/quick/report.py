"""What the reviews say about the quick deck: pace, pass rates against the main deck, the points missed."""
from __future__ import annotations

import json
import time
from collections import defaultdict
from statistics import median

from trellis.anki import invoke as call

from planner.inputs.config import QUICK_HOME as HOME, QUICK_SRC as SRC, QUICK_TAG as TAG


def review_stats(call, query: str, since_ms: int) -> dict:
    cids = call("findCards", query=query)
    logs = {}
    for i in range(0, len(cids), 300):
        logs.update(call("getReviewsOfCards", cards=cids[i:i + 300]))
    first, later, secs, per_card = [], [], [], defaultdict(list)
    for cid, rows in logs.items():
        rows = sorted(rows, key=lambda r: r["id"])
        for n, r in enumerate(rows):
            if r["id"] < since_ms or r["type"] == 4:  # 4: rescheduled by hand, not an answer
                continue
            secs.append(r["time"] / 1000)
            per_card[cid].append(r)
            if n == 0:
                first.append(r["ease"] > 1)
            elif r["id"] - rows[n - 1]["id"] >= 3600_000:  # seen again after an hour or more: was it still there?
                later.append(r["ease"] > 1)
    studied = [c for c, rows in per_card.items() if rows]
    return {"cards": len(studied), "answers": len(secs), "minutes": sum(secs) / 60,
            "median_s": median(secs) if secs else 0.0,
            "first_ok": sum(first) / len(first) if first else None, "first_n": len(first),
            "later_ok": sum(later) / len(later) if later else None, "later_n": len(later),
            "missed": [int(c) for c, rows in per_card.items() if any(r["ease"] == 1 for r in rows)]}


def report(days: int) -> int:
    call("sync")
    since = int((time.time() - days * 86400) * 1000)
    rows = [("碎片速刷", review_stats(call, f"tag:{TAG}", since)), ("系统设计", review_stats(call, "tag:sysdesign::* -tag:quick", since))]
    pct = lambda v, n: f"{v:.0%} ({n})" if v is not None else "无数据"  # noqa: E731
    print(f"最近 {days} 天")
    for name, s in rows:
        per = s["minutes"] * 60 / s["cards"] if s["cards"] else 0
        print(f"{name}: 学过 {s['cards']} 张，作答 {s['answers']} 次，共 {s['minutes']:.0f} 分钟；每次中位 {s['median_s']:.0f} 秒，每张合计 {per:.0f} 秒；"
              f"初见答对 {pct(s['first_ok'], s['first_n'])}，隔 1 小时以上再见答对 {pct(s['later_ok'], s['later_n'])}")
    missed = rows[0][1]["missed"]
    if missed:
        info = call("cardsInfo", cards=missed)
        points = {p["kp"]: p for p in json.loads((SRC / "points.json").read_text(encoding="utf-8"))}
        by_topic = defaultdict(list)
        tags = {n["noteId"]: n["tags"] for n in call("notesInfo", notes=sorted({c["note"] for c in info}))}
        for c in info:
            kp = next((t[4:] for t in tags[c["note"]] if t.startswith("kp::")), None)
            if kp in points:
                by_topic[points[kp]["topic_title"]].append((points[kp]["share"], points[kp]["title"], kp))
        print(f"答错过的考点 {sum(len(v) for v in by_topic.values())} 个（按专题，重的在前）：")
        for topic, ks in sorted(by_topic.items(), key=lambda kv: -sum(x[0] for x in kv[1])):
            print(f"  {topic}: " + "；".join(t for _, t, _ in sorted(ks, reverse=True)))
        (HOME / "missed.json").write_text(json.dumps(sorted({k for ks in by_topic.values() for _, _, k in ks})), encoding="utf-8")
    return 0
