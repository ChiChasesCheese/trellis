"""A card -> the fields of its note, and what the back adds to the card: source cards (原卡) and graph neighbours (图谱)."""
from __future__ import annotations

import html
import json
import random
import re
import textwrap
import zlib
from collections import defaultdict

from planner.inputs import config
from planner.inputs.config import QUICK_SRC as SRC
from planner.inputs.sources import source_notes
from planner.model.backs import graph_block, some, source_block
from planner.model.quick import KIND
from planner.quick.cards import load_inputs
from trellis.render import card_html


def mark(s: str) -> str:
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)


def scrambled(n: int, seed: str, identity_ok: bool) -> list[int]:
    """A fixed shuffle per card, so the front shows the same order on every device and never needs script to hide the answer."""
    rng = random.Random(zlib.crc32(seed.encode()))
    order = list(range(n))
    rng.shuffle(order)
    while not identity_ok and order == list(range(n)):
        rng.shuffle(order)
    return order


def snip(code: list[str]) -> str:
    """A short code block: one line per item, never wrapped, scrolls sideways."""
    return '<pre class="snip"><code>' + "\n".join(html.escape(x) for x in code) + "</code></pre>"



def dedent_code(md: str) -> str:
    """Strip the indent a code excerpt kept from its class or function, so a phone shows code, not margin."""
    return re.sub(r"(```[^\n]*\n)(.*?)(```)", lambda m: m.group(1) + textwrap.dedent(m.group(2)) + m.group(3), md, flags=re.S)

def fields(c: dict, point: dict) -> tuple[str, list[str]]:
    """Model key and field values of a card."""
    f, why, crumb, title = c["fmt"], mark(c.get("why", "")), point["topic_title"], point["title"]
    if c.get("snippet"):  # a minimal working snippet on the back: code instead of prose (Chi, 2026-11-16)
        why += snip(c["snippet"])
    if c.get("code_q"):  # code shown with the question; scanned, so outside the reading units
        c = {**c, "q": c.get("q", ""), "_code_q": snip(c["code_q"])}
    if c.get("more"):  # kept inside the Why field: a new field forces a one-way full sync of the collection
        why += f'<div class="more"><b>延伸</b>{mark(c["more"])}</div>'
    if c.get("_graph") or c.get("_sources"):  # under the answer: the point's place in the graph (图谱), then its source cards (原卡)
        why += graph_block(c.get("_graph", []), c.get("_map")) + source_block(c.get("_sources", []))
    if f in ("qa", "flaw"):
        q = ("这句话错在哪？<br>" if f == "flaw" else "") + mark(c["q"]) + c.get("_code_q", "")
        return "qa", [q, mark(c["a"]), why, crumb, KIND[f], title]
    if f == "cloze":
        return "cloze", [mark(c["text"]), why, crumb, title]
    if f == "mc":
        order = scrambled(len(c["opts"]), c["kp"], identity_ok=True)
        opts = "".join(f'<div class="opt tappable" data-k="{"ABC"[pos]}" onclick="qkTap(this)">'
                       f'<span class="k">{"ABC"[pos]}</span><div class="body">{mark(c["opts"][i])}</div></div>'
                       for pos, i in enumerate(order))
        right = "ABC"[order.index(0)]
        if c.get("_host") == "qa":  # the note is a QA note (the card used to be self-graded): options go inside its Question field
            return "qa", [mark(c["q"]) + c.get("_code_q", "") + f'<div class="opts" id="opts" data-c="{right}">{opts}</div>',
                          f"{right}. {mark(c['opts'][0])}", why, crumb, KIND["mc"], title]
        return "mc", [mark(c["q"]) + c.get("_code_q", ""), opts, right, f"{right}. {mark(c['opts'][0])}", why, crumb, title]
    if f == "multi":
        order = scrambled(len(c["opts"]), c["kp"], identity_ok=True)
        letters = "ABCDEF"
        opts = "".join(f'<div class="opt tappable" data-k="{letters[pos]}" onclick="qkTap(this)">'
                       f'<span class="k">{letters[pos]}</span><div class="body">{mark(c["opts"][i])}</div></div>'
                       for pos, i in enumerate(order))
        right = "".join(letters[pos] for pos, i in enumerate(order) if i in c["ok"])
        answer = "；".join(f"{letters[pos]}. {mark(c['opts'][i])}" for pos, i in enumerate(order) if i in c["ok"])
        return "multi", [mark(c["q"]) + c.get("_code_q", ""), opts, right, answer, why, crumb, title]
    if f == "bug":
        lines = "".join(f'<div class="cl tappable" data-k="{n + 1}" onclick="qkTap(this)">'
                        f'<span class="ln">{n + 1}</span><code>{html.escape(x)}</code></div>'
                        for n, x in enumerate(c["code"]))
        answer = f"第 {c['bad'] + 1} 行 → <code>{html.escape(c['fix'])}</code>"
        return "bug", [mark(c["q"]), lines, str(c["bad"] + 1), answer, why, crumb, title]
    if f == "read":
        return "read", [mark(c["title"]), card_html(dedent_code(c["body"])), mark(c["key"]), crumb, title]
    if f == "judge":
        rows = "".join(f'<div class="jr" data-i="{i}"><div class="body">{mark(r[0])}</div>'
                       '<span class="jb tappable" data-v="T" onclick="qkTap(this)">✓</span>'
                       '<span class="jb tappable" data-v="F" onclick="qkTap(this)">✗</span></div>'
                       for i, r in enumerate(c["rows"]))
        correct = "".join("T" if r[1] else "F" for r in c["rows"])
        why_of = lambda r: f'<span class="jwhy">{mark(r[2])}</span>' if len(r) > 2 and r[2] else ""  # noqa: E731
        items = "".join(f'<li>{"✓" if r[1] else "✗"} {mark(r[0])}' + why_of(r) + "</li>" for r in c["rows"])
        answer = '<ol class="jsol">' + items + "</ol>"
        return "judge", [mark(c["q"]), rows, correct, answer, why, crumb, title]
    if f == "order":
        items = [(str(i), x) for i, x in enumerate(c["lines"])] + [(f"x{i}", x) for i, x in enumerate(c.get("decoys", []))]
        order = scrambled(len(items), c["kp"], identity_ok=False)
        n = len(c["lines"])
        lines = "".join(f'<div class="pl tappable" data-i="{items[i][0]}"' + (f' data-n="{n}"' if pos == 0 else "") +
                        f' onclick="qkTap(this)"><span class="n"></span><div class="body">{mark(items[i][1])}</div></div>' for pos,
                        i in enumerate(order))
        solution = '<ol class="steps">' + "".join(f"<li>{mark(x)}</li>" for x in c["lines"]) + "</ol>"
        if c.get("decoys"):
            solution += '<div class="why">不该出现：' + "；".join(mark(x) for x in c["decoys"]) + "</div>"
        return "order", [mark(c["q"]), lines, solution, why, crumb, title]
    order = scrambled(3, c["kp"], identity_ok=False)
    item = '<div class="mit tappable" data-i="{i}" onclick="qkTap(this)"><span class="badge"></span><div class="body">{t}</div></div>'
    left = "".join(item.format(i=i, t=mark(c["pairs"][i][0])) for i in range(3))
    right = "".join(item.format(i=i, t=mark(c["pairs"][i][1])) for i in order)
    solution = '<table class="sol">' + "".join(f"<tr><td>{mark(a)}</td><td>→</td><td>{mark(b)}</td></tr>" for a,
            b in c["pairs"]) + "</table>"
    return "match", [mark(c["q"]), left, right, solution, why, crumb, title]


def with_sources(cards: list[dict]) -> int:
    """Config `quick.full_back`: every card carries its point's source cards, as they stand in Anki, for its back.
    Returns how many cards got at least one."""
    found = source_notes([i for c in cards for i in c.get("based_on", [])])
    n = 0
    for c in cards:
        src = [found[i] for i in c.get("based_on", []) if i in found]
        if src:
            c["_sources"] = src
            n += 1
    return n


def with_graph(cards: list[dict]) -> int:
    """Every card carries its point's neighbours in the exam-point graph: what to learn first (prereq.json), what
    builds on it, and the interview questions that use it; plus a link to the point on the map."""
    known = {kp: r for day in load_inputs().values() for kp, r in day.items()}
    pre = json.loads((SRC / "prereq.json").read_text(encoding="utf-8")) if (SRC / "prereq.json").exists() else {}
    rank = {c["kp"]: c["_point"]["rank"] for c in cards}
    title = {c["kp"]: mark(c["_point"]["title"]) for c in cards}
    after = defaultdict(list)
    for kp, needs in pre.items():
        for x in needs:
            after[x].append(kp)
    base = (config.load().get("map_url") or "").strip()
    n = 0
    for c in cards:
        kp = c["kp"]
        first = [title[x] for x in sorted(pre.get(kp, []), key=lambda x: rank.get(x, 1e9)) if x in title]
        then = [title[x] for x in sorted(after.get(kp, []), key=lambda x: rank.get(x, 1e9)) if x in title]
        uses = sorted(known.get(kp, {}).get("used_by", []), key=lambda u: u.get("role") != "必讲")
        used = [mark(u["question"]) + (f'<em>{mark(u["role"])}</em>' if u.get("role") else "") for u in uses]
        c["_graph"] = [("先学", some(first, 4, "个")), ("接着学", some(then, 3, "个")), ("用在", some(used, 3, "题"))]
        if base:
            c["_map"] = ("在知识地图里看这个考点", f"{base}#p/{c['_point']['topic']}/{kp}")
        n += any(items for _, items in c["_graph"])
    return n
