"""The quick deck's plan as text: one line for the daily report, a page for `quick_plan.py`."""
from __future__ import annotations

from planner.inputs import quick as read
from planner.model.quick import KIND


def line(r: dict) -> str:
    """One line for the daily report."""
    dial = "正合适" if abs(r["tilt"]) < 0.25 else ("偏易，调难" if r["tilt"] > 0 else "偏难，调易")
    recent = "样本不足" if r["recent"] is None else f"{r['recent']:.2f}（{dial}）"
    return f"碎片速刷：明日新卡 {r['per_day']} 张（{r['reason']}）· 近期初见得分 {recent} · 未解决的错题考点 {len(r['missed'])} 个 · 剩 {r['unseen']} 张未见"


def show(r: dict) -> None:
    points = {p["kp"]: p for p in read.points()}
    print(line(r))
    print(f"已见 {r['seen']} 张，整体水平 {r['level']:.2f}，难度旋钮 {r['tilt']:+.2f}")
    print("格式偏差（正 = 你答得比平均好）：" + "  ".join(f"{KIND[k]} {v:+.2f}" for k, v in r["format"].items()))
    topics = list(r["topic"].items())
    title = {p["topic"]: p["topic_title"] for p in points.values()}
    if topics:
        print("最弱专题：" + "；".join(f"{title.get(t, t)} {v:+.2f}" for t, v in topics[:5] if v < 0))
        print("最强专题：" + "；".join(f"{title.get(t, t)} {v:+.2f}" for t, v in topics[::-1][:5] if v > 0))
    if r["missed"]:
        print("未解决的错题考点：" + "；".join(points[k]["title"] for k in r["missed"][:10]))
    print("接下来 15 张：")
    for k in r["first"][:15]:
        w = r["why"][k]
        p = points[k]
        print(f"  {p['title'][:28]}  [{title.get(p['topic'], '')[:10]}] "
              f"p={w['p']} need={w['need']} fit={w['fit']} related={w['related']} hold={w['hold']}")
    if "moved" in r:
        print(f"Anki：换牌堆 {r['moved']} 张，每日新卡 {r['per_day']}")
