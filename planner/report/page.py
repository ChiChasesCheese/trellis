"""The report: the card's text, the page that shows it, the history line of the day, and the files a run writes.

Everything is made from a finished `Day`; nothing is asked of Anki (the one number the report needs from it, how many cards are due,
is an argument).
"""
from __future__ import annotations

import functools
import html
import http.server
import json
import re
import threading
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime

from trellis import exam_points

from ..decide.today import Day
from ..inputs import config
from ..model import exam
from ..model.day import setting
from ..model import log as review_log
from ..model import sprint as sprint_model
from . import dashboard, svg

STYLE = '<style>body{font-family:-apple-system,sans-serif;background:#111;color:#ddd;max-width:420px;margin:auto;padding:12px}</style>'
GROUP = re.compile(r"[（(].*")


@dataclass
class Report:
    head: str
    body: str
    summary: dict         # the day's line in history.jsonl
    history: list[dict]   # every day's line, today's last
    brief: dict           # the same facts, structured, for the dashboard
    activity: list[dict]  # reviews, forgets and new cards per study day
    metrics: dict


def reasons(s, edges_in, edges_out, rank) -> str:
    out = [f"权重第 {rank}"]
    if edges_in:
        out.append(f"{len(edges_in)} 道题依赖它")
    if s.readiness < 0.8 and edges_out:
        out.append("先修未稳")
    out.append(f"掌握 {s.mastery * 100:.0f}%")
    return " · ".join(out)


def _bars(day: Day) -> list[tuple[str, float, float]]:
    """Per top-level group: how much is held (weight-averaged mastery) and how much has been seen."""
    tree = day.inputs.tree
    by_top = defaultdict(list)
    for t, s in day.plan.topics.items():
        by_top[tree.top(t)].append(s)
    rows = []
    for top in tree.sk.roots:
        ss = by_top.get(top.id, [])
        w = sum(s.weight for s in ss) or 1e-9
        rows.append((GROUP.sub("", top.title), sum(s.weight * s.mastery for s in ss) / w, sum(s.seen for s in ss) / max(1,
                sum(s.cards for s in ss))))
    return rows


def _weak_topics(day: Day, logs: dict, now_ms: int) -> list[tuple[str, int, int]]:
    """Weak = what the reviews say, not what is still unseen: a topic's forget rate over the last 14 days."""
    since = now_ms - 14 * review_log.DAY_MS
    by_topic = defaultdict(lambda: [0, 0])
    topic_of = {c.id: c.topic for c in day.inputs.cards}
    for cid, log in logs.items():
        for r in log:
            if r["id"] >= since and cid in topic_of:
                by_topic[topic_of[cid]][0] += 1
                by_topic[topic_of[cid]][1] += r["ease"] == 1
    return sorted(((t, n, a) for t, (n, a) in by_topic.items() if n >= 3 and a / n >= 0.15), key=lambda x: -x[2] / x[1])[:5]


def _lead(day: Day, cfg: dict, logs: dict, now: datetime, due: int) -> tuple[str, str, dict, dict]:
    """The head, the body and the day's summary of the report card, and the structured brief."""
    inputs, p = day.inputs, day.plan
    tree, cards, titles, edges = inputs.tree, inputs.cards, inputs.titles, inputs.edges
    now_ms = int(now.timestamp() * 1000)
    a1, a7 = review_log.activity(logs, now_ms, 1), review_log.activity(logs, now_ms, 7)
    st = review_log.streak(logs, now)
    ranked = sorted(p.topics.values(), key=lambda s: -s.weight)
    rank = {s.topic: i + 1 for i, s in enumerate(ranked)}
    ins, outs = defaultdict(list), defaultdict(list)
    for e in edges:
        ins[e.dst].append(e.src)
        outs[e.src].append(e.dst)
    nxt = sorted(p.topics.values(), key=lambda s: -s.value)[:6]
    weak_cards = a7["again_cards"][:8]
    weak_topics = _weak_topics(day, logs, now_ms)
    stage_counts = {k: len(v) for k, v in day.stages.items()}
    recognising = a7["reviews"] >= 100 and a7["again"] / max(1, a7["reviews"]) < 0.03
    head = f"<b>今日计划 · {now:%m-%d}</b><br>考点覆盖 <b>{p.held * 100:.1f}%</b> · 已见 {len(day.seen)}/{len(cards)} 张 · 连续 {st} 天"
    body = [f"<p><b>昨天：</b>复习 {a1['reviews']} 次，新学 {a1['new']} 张，按「忘记」{a1['again']} 次，约 {a1['minutes']} 分钟。"
            f"近 7 天复习 {a7['reviews']} 次，忘记率 {a7['again'] / max(1, a7['reviews']) * 100:.0f}%。</p>",
            f"<p><b>今天：</b>到期复习约 {due} 张；新卡每天 {setting(cfg, "daily_new")} 张，按这个顺序发："
            + "、".join(f"{k[2:]} {v}" for k, v in sorted(stage_counts.items())) + "。</p>",
            "<p><b>各部分掌握度</b>（深色已掌握，浅色已见过）</p>", svg.bars(_bars(day)),
            "<p><b>二八曲线</b>：按重要度排卡片，前多少张卡覆盖多少面试权重</p>", svg.pareto(p.pareto, p.held),
            "<p><b>现在最值得学的主题</b></p><ul>"]
    for s in nxt:
        body.append(f"<li><b>{html.escape(tree.title(s.topic))}</b>：{reasons(s, ins[s.topic], outs[s.topic], rank[s.topic])}</li>")
    body.append("</ul><p><b>薄弱</b></p><ul>")
    for cid in weak_cards:
        body.append(f"<li>最近忘过：{html.escape(titles.get(cid, cid))}</li>")
    for t, n, a in weak_topics:
        body.append(f"<li>忘记率偏高：{html.escape(tree.title(t))}（近 14 天 {a}/{n}）</li>")
    if not weak_cards and not weak_topics:
        body.append("<li>近 7 天没有按过「忘记」。</li>")
    if recognising:
        body.append("<li>复习了很多次却几乎不忘，更可能是在认答案而不是在回忆：先出声说出答案再翻面，说不完整就按「忘记」。</li>")
    body.append("</ul>")
    summary = {"date": now.strftime("%Y-%m-%d"), "held": round(p.held, 4), "seen": len(day.seen), "cards": len(cards),
               "reviews_1d": a1["reviews"], "again_1d": a1["again"], "new_1d": a1["new"], "minutes_1d": a1["minutes"],
               "streak": st, "picked": sum(stage_counts.values())}
    first = day.dealt_today[:1]
    lead = p.topics.get(next((c.topic for c in cards if first and c.id == first[0]), nxt[0].topic if nxt else None))
    brief = {
        "lead": {"id": lead.topic, "title": tree.title(lead.topic), "rank": rank[lead.topic], "users": len(set(ins[lead.topic])),
                 "mastery": lead.mastery, "boosted": tree.top(lead.topic) == "s00"} if lead else None,
        "next": [{"id": s.topic, "title": tree.title(s.topic), "group": GROUP.sub("", tree.title(tree.top(s.topic))),
                  "rank": rank[s.topic], "users": len(set(ins[s.topic])), "mastery": s.mastery, "readiness": s.readiness,
                  "boosted": tree.top(s.topic) == "s00"} for s in nxt],
        "stages": {k[2:]: v for k, v in sorted(stage_counts.items())},
        "weak": [{"kind": "forgot", "title": titles.get(cid, cid)} for cid in weak_cards]
                + [{"kind": "rate", "title": tree.title(t), "n": n, "a": a} for t, n, a in weak_topics],
        "recognising": recognising,
        "yesterday": a1, "week": {k: a7[k] for k in ("reviews", "again", "new", "minutes")}, "streak": st, "due": due,
        "daily_new": setting(cfg, "daily_new"),
    }
    return head, "".join(body), summary, brief


def sprint_block(v: dict) -> str:
    """The sprint block at the top of the report card."""
    d, esc = v["today"], html.escape
    q = d["question"]
    out = [f"<p><b>第 {v['n']}/{v['days']} 天</b>：{esc('、'.join(d['theme']))}。</p>"]
    if v["behind"]:
        out.append(f"<p>前几天还剩 {v['behind']} 张没学，今天先发这些。</p>")
    out.append("<p><b>今天的考点</b></p><ul>" + "".join(f"<li>{esc(p)}</li>" for p in d["points"][:6]) + "</ul>")
    if q and q["mock"]:
        out.append(f"<p><b>今天整题模拟：</b>{esc(q['title'])}。计时 60 分钟，不看卡，白板写完再对答案。</p>")
    elif q:
        out.append(f"<p><b>今天练这道题：</b>{esc(q['title'])}。学完今天的卡，先计时 35 分钟自己讲一遍，再翻这道题的卡对答案。</p>")
    return "".join(out)


def points_block(day: Day) -> str:
    """The exam points today's new cards teach, heaviest first, with how interviews use them."""
    ex = day.inputs.exam
    pts, w = ex.points, ex.weight
    req = exam.required_by(pts)
    picked = set(day.plan.picked)
    points = sorted({c.point for c in day.inputs.cards if c.id in picked and c.point and c.point in w and c.point not in exam_points.META},
                    key=lambda k: -w[k])
    if not points:
        return ""
    out = ["<p><b>今天学的考点</b></p><ul>"]
    for k in points[:8]:
        how = "，".join(f"{v} 题{role}" for role, v in Counter(r[1] for r in req.get(k, [])).most_common(2))
        out.append(f"<li>{html.escape(pts.meta[k]['title'])}{'（' + how + '）' if how else ''}</li>")
    out.append("</ul>")
    return "".join(out)


def reviews_block(day: Day) -> str:
    """The reviews the plan would take. The empty 算法 heading above them is how the report has always begun."""
    r = day.reviews
    out = ["<p><b>算法</b></p><ul></ul><p><b>到期复习</b></p><ul>",
           f"<li>今天拿进来 {len(r.taken)} 张：" + "，".join(f"{k} {v}" for k, v in r.by_deck.items()) + "。</li>"]
    if r.backlog:
        out.append(f"<li>还有 {r.backlog} 张价值较低的到期卡留在原牌组排队，不用管，计划会按价值一批批拿进来。</li>")
    out.append("</ul>")
    return "".join(out)


def dive_block(dd) -> str:
    return (f"<p><b>系统设计高频题</b>：{html.escape(dd.title)}，{len(dd.cards)} 张卡，另有 {len(dd.reviews)} 张之前的题到期复习；"
            f"学完考点覆盖 {dd.coverage:.1%}（+{dd.gain:.1%}），之后还有 {dd.left} 道。</p>")


def build(day: Day, cfg: dict, logs: dict, now: datetime, due: int, history: list[dict], quick_line: str = "",
        challenge_line: str = "") -> Report:
    """The report of the day. `history`: the lines of the days before; `quick_line`, `challenge_line`: what the quick deck and the
    challenge gate say, if anything."""
    head, body, summary, brief = _lead(day, cfg, logs, now, due)
    metrics = dashboard.coverage_metrics(day, cfg)
    summary["ready"] = round(metrics["ready"], 4)
    history = [h for h in history if h["date"] != summary["date"]] + [summary]
    view = sprint_model.view(day.sprint, day.sprint_day, history, day.seen, now.date()) if day.sprint and day.sprint_day >= 0 else None
    brief["sprint"] = view
    if view and day.sprint_day >= 1:
        head = f"<b>第 {day.sprint_day}/{view['days']} 天</b> · " + head
        body = sprint_block(view) + body
    if day.dive:
        body += dive_block(day.dive)
    body += points_block(day) + reviews_block(day)
    if quick_line:
        body += f"<p>{html.escape(quick_line)}" + (f" · 其中 {len(day.quick_deep)} 个考点的完整卡排进了今天" if day.quick_deep else "") + "</p>"
    if challenge_line:
        body += f"<p>{html.escape(challenge_line)}</p>"
    # the retired decks' counts stay in each day's line so that the history keeps one shape
    summary["extra"] = {"lc_new": 0, "lc_similar": 0, "lld_new": 0, "work_new": 0, "reviews": len(day.reviews.taken),
            "backlog": day.reviews.backlog}
    return Report(head, body, summary, history, brief, review_log.per_day(logs, now), metrics)


def write(day: Day, cfg: dict, report: Report) -> None:
    """The history, the state, the report page and the dashboard, in sources/local/plan."""
    config.PLAN.mkdir(parents=True, exist_ok=True)
    config.HISTORY.write_text("".join(json.dumps(h, ensure_ascii=False) + "\n" for h in report.history), encoding="utf-8")
    p = day.plan
    state = {"date": report.summary["date"], "held": p.held, "picked": p.picked, "topics": {t: vars(s) for t, s in p.topics.items()}}
    config.STATE.write_text(json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    config.REPORT.write_text(f"<meta charset='utf-8'>{STYLE}<p>{report.head}</p><hr>{report.body}", encoding="utf-8")
    config.DASHBOARD.write_text(dashboard.render(day, report.history, report.activity, report.brief, report.metrics), encoding="utf-8")


def serve(host: str, minutes: int) -> None:
    """The dashboard, live, for a while."""
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(config.PLAN))
    srv = http.server.ThreadingHTTPServer((host, 8798), handler)
    threading.Timer(minutes * 60, srv.shutdown).start()
    print(f"http://{host}:8798/index.html for {minutes} minutes")
    srv.serve_forever()


def summary_lines(day: Day, report: Report) -> list[str]:
    """What the run prints once the report is written."""
    p, stages = day.plan, day.stages
    out = [f"held {p.held * 100:.1f}% · seen {report.summary['seen']}/{len(day.inputs.cards)} · picked {len(p.picked)} "
           f"({', '.join(f'{k} {len(v)}' for k, v in sorted(stages.items()))}) · topics {len(p.topics)} · edges {len(day.inputs.edges)}"]
    if day.dive:
        d = day.dive
        out.append(f"系统设计高频题: {d.title} · {len(d.cards)} cards + {len(d.reviews)} reviews · coverage {d.coverage:.1%} (+{d.gain:.1%})")
    r = day.reviews
    out.append(f"reviews {len(r.taken)} taken, {r.backlog} waiting · {r.by_deck}")
    return out
