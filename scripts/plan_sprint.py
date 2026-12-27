"""The sprint's saved curriculum and its block in the report card. The arithmetic is planner/model/sprint.py.

The curriculum is stored in sources/local/plan/sprint.json.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from planner.inputs import config  # noqa: E402


def load() -> dict | None:
    return json.loads(config.SPRINT.read_text(encoding="utf-8")) if config.SPRINT.exists() else None


def save(sprint: dict) -> None:
    config.SPRINT.write_text(json.dumps(sprint, ensure_ascii=False, indent=0), encoding="utf-8")


def report_html(v: dict, esc) -> str:
    """The sprint block at the top of the Anki report card."""
    d = v["today"]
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
