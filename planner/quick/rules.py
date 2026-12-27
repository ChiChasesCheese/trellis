"""What a written card must satisfy: the reading budget of each format and the checks the gate runs.

One unit is a Chinese character; an ASCII letter or digit is half. A ten-second card keeps its front, its back and the whole inside
the budgets below; `read` cards are the exception (one reading, graded understood or not).
"""
from __future__ import annotations

import re

from planner.model.quick import FORMATS

# reading units: a Chinese character 1, an ASCII letter or digit 1/2
FRONT, TAP_FRONT, BACK, TOTAL, OPT, LINE, SIDE, BLANK = 55, 62, 42, 90, 16, 14, 10, 14
MORE = 45  # the extension line under the answer: read only with a few seconds to spare, so outside the ten-second budget
TAPPED = ("mc", "order", "match", "multi", "bug", "judge")
# multi: 4-6 options, every right one must be picked; bug: a short code excerpt, tap the one wrong line (LeetCode Project, 2026-11-16)
MULTI_FRONT, CODE_LINE, CODE_LINES = 80, 44, (4, 10)
SNIP_LINES = 8
JUDGE_ROW = 22  # a judge statement: read and judged in about two seconds
# read: a reading card for the material a project rests on (one workspace file, or one part of it). Not a ten-second
# card: read once to understand, graded "understood or not" (Chi, 2026-11-16: "我对这些题没有概念，不知道前因后果")
READ_BODY, READ_CODE_LINES = 900, 40  # code_q (with the question) and snippet (on the back): scanned, not read, so outside the units


def units(s: str) -> float:
    s = re.sub(r"\{\{c1::(.*?)\}\}", r"\1", s)
    s = re.sub(r"<[^>]+>|\*\*|`", "", s)
    return len(re.findall(r"[㐀-鿿]", s)) + len(re.findall(r"[A-Za-z0-9%$]", s)) / 2


def sides(c: dict) -> tuple[list[str], list[str]]:
    """What is read before the answer shows, and after."""
    f = c.get("fmt")
    if f == "cloze":
        return [c.get("text", "")], [c.get("why", "")]
    if f in ("mc", "multi"):
        return [c.get("q", ""), *c.get("opts", [])], [c.get("why", "")]
    if f == "judge":
        return [c.get("q", ""), *[r[0] for r in c.get("rows", []) if isinstance(r, list) and r]], [c.get("why", "")]
    if f == "read":
        return [c.get("title", "")], [c.get("key", "")]
    if f == "order":
        return [c.get("q", ""), *c.get("lines", []), *c.get("decoys", [])], [c.get("why", "")]
    if f == "bug":
        return [c.get("q", "")], [c.get("fix", ""), c.get("why", "")]  # code is scanned, not read: outside the units
    if f == "match":
        return [c.get("q", ""), *[x for p in c.get("pairs", []) for x in p]], [c.get("why", "")]
    return [c.get("q", "")], [c.get("a", ""), c.get("why", "")]


def check(c: dict, known: dict[str, dict]) -> list[str]:
    """What is wrong with a written card (empty when it passes)."""
    f, kp = c.get("fmt"), c.get("kp")
    if kp not in known:
        return [f"unknown point {kp}"]
    if f not in FORMATS:
        return [f"unknown format {f}"]
    bad = []
    ids = {x["id"] for x in known[kp]["cards"]}
    if not c.get("based_on") or not set(c["based_on"]) <= ids:
        bad.append("based_on must name the point's source cards")
    front, back = sides(c)
    if any(not isinstance(x, str) or not x.strip() for x in front) or (f in ("qa", "flaw") and not c.get("a", "").strip()):
        return [*bad, "an empty field"]
    if f not in ("qa", "flaw", "read") and not c.get("why", "").strip():
        bad.append("why is empty")
    if f == "read":
        return bad + _read(c)
    bad += _budget(f, front, back)
    for fmt, rule in FORMAT_RULES:
        if f == fmt:
            bad += rule(c)
    bad += _code_fields(c)
    if re.search(r"见上|如上|本卡|原文|上文|来源卡", " ".join(front + back)):
        bad.append("leans on something outside the card")
    return bad


def _read(c: dict) -> list[str]:
    bad = []
    body = c.get("body", "")
    prose = re.sub(r"```.*?```", "", body, flags=re.S)
    code = [line for b in re.findall(r"```[^\n]*\n(.*?)```", body, flags=re.S) for line in b.splitlines()]
    if not c.get("title", "").strip() or not body.strip() or not c.get("key", "").strip():
        bad.append("read needs title, body and key")
    if units(prose) > READ_BODY:
        bad.append(f"read body prose {units(prose):.0f} > {READ_BODY}")
    if len(code) > READ_CODE_LINES:
        bad.append(f"read code {len(code)} lines > {READ_CODE_LINES}")
    if units(c.get("key", "")) > 60:
        bad.append("read key over 60")
    return bad


def _budget(f: str, front: list[str], back: list[str]) -> list[str]:
    bad = []
    uf, ub = sum(units(x) for x in front), sum(units(x) for x in back)
    limit = MULTI_FRONT if f in ("multi", "judge") else TAP_FRONT if f in TAPPED else FRONT
    if uf > limit:
        bad.append(f"front {uf:.0f} > {limit}")
    if ub > BACK:
        bad.append(f"back {ub:.0f} > {BACK}")
    if uf + ub > TOTAL:
        bad.append(f"whole card {uf + ub:.0f} > {TOTAL}")
    return bad


def _cloze(c: dict) -> list[str]:
    blanks = re.findall(r"\{\{c1::(.*?)\}\}", c["text"])
    if len(blanks) != 1 or "{{c2" in c["text"]:
        return ["exactly one {{c1::…}}"]
    if not blanks[0].strip() or units(blanks[0]) > BLANK or "::" in blanks[0]:
        return [f"blank must be 1..{BLANK} units, no hint"]
    if units(c["text"]) - units(blanks[0]) < 8:
        return ["too little context around the blank"]
    return []


def _options(o: list[str]) -> list[str]:
    bad = []
    if any(units(x) > OPT for x in o):
        bad.append(f"an option over {OPT}")
    if any(re.search(r"以上|都对|都不|皆", x) for x in o):
        bad.append("no all-of-the-above option")
    return bad


def _mc(c: dict) -> list[str]:
    o = c["opts"]
    bad = []
    if not 2 <= len(o) <= 3 or len(set(o)) != len(o):
        bad.append("2 or 3 distinct options, the right one first")
    bad += _options(o)
    if o and max(units(x) for x in o) > 0 and units(o[0]) > 1.6 * max(units(x) for x in o[1:]) + 2:
        bad.append("the right option is much longer than the others")
    return bad


def _multi(c: dict) -> list[str]:
    o, ok = c["opts"], c.get("ok", [])
    bad = []
    if not 4 <= len(o) <= 6 or len(set(o)) != len(o):
        bad.append("4 to 6 distinct options")
    if not ok or len(set(ok)) != len(ok) or not all(isinstance(i, int) and 0 <= i < len(o) for i in ok) or len(ok) == len(o):
        bad.append("ok lists the right options' indices: at least one, not all")
    return bad + _options(o)


def _judge(c: dict) -> list[str]:
    r = c.get("rows", [])
    if not 3 <= len(r) <= 5 or any(not (isinstance(x, list) and len(x) in (2, 3) and isinstance(x[0], str) and isinstance(x[1],
            bool)) for x in r):
        return ["3 to 5 rows [statement, true/false, optional reason]"]
    if any(units(x[0]) > JUDGE_ROW for x in r) or len({x[0] for x in r}) != len(r):
        return [f"distinct statements of at most {JUDGE_ROW}"]
    if all(x[1] for x in r) or not any(x[1] for x in r):
        return ["mix true and false rows"]
    if any(not x[1] and (len(x) < 3 or not x[2].strip()) for x in r):
        return ["every false row carries its one-line reason"]
    return []


def _decoys(c: dict) -> list[str]:
    d = c.get("decoys")
    if not d:
        return []
    if not isinstance(d, list) or not 1 <= len(d) <= 2 or any(units(x) > LINE for x in d) or set(d) & set(c.get("lines", [])):
        return [f"1 or 2 decoys of at most {LINE}, none equal to a line"]
    return []


def _bug(c: dict) -> list[str]:
    bad = []
    code, i = c.get("code", []), c.get("bad")
    if not CODE_LINES[0] <= len(code) <= CODE_LINES[1] or any(not isinstance(x, str) or len(x) > CODE_LINE for x in code):
        bad.append(f"{CODE_LINES[0]}..{CODE_LINES[1]} code lines of at most {CODE_LINE} characters")
    elif not isinstance(i, int) or not 0 <= i < len(code) or not code[i].strip():
        bad.append("bad is the index of the one wrong, non-empty line")
    if not c.get("fix", "").strip():
        bad.append("fix (the corrected line) is empty")
    return bad


def _order(c: dict) -> list[str]:
    n = c["lines"]
    if not 3 <= len(n) <= 4 or len(set(n)) != len(n) or any(units(x) > LINE for x in n):
        return [f"3 or 4 distinct lines of at most {LINE}"]
    return []


def _match(c: dict) -> list[str]:
    p = c["pairs"]
    if len(p) != 3 or any(len(x) != 2 for x in p) or len({x[0] for x in p}) != 3 or len({x[1] for x in p}) != 3:
        return ["3 pairs, all sides distinct"]
    if any(units(x) > SIDE for pair in p for x in pair):
        return [f"a side over {SIDE}"]
    return []


def _code_fields(c: dict) -> list[str]:
    bad = []
    for name in ("code_q", "snippet"):
        if name in c:
            code = c[name]
            if not isinstance(code, list) or not 1 <= len(code) <= SNIP_LINES or any(not isinstance(x,
                    str) or len(x) > CODE_LINE for x in code):
                bad.append(f"{name}: 1..{SNIP_LINES} code lines of at most {CODE_LINE} characters")
    if "code_q" in c and c.get("fmt") not in ("mc", "multi", "qa", "flaw"):
        bad.append("code_q only on mc, multi, qa or flaw")
    return bad


FORMAT_RULES = ("cloze", _cloze), ("mc", _mc), ("multi", _multi), ("judge", _judge), ("order", _decoys), ("bug", _bug), ("order",
        _order), ("match", _match)


def check_more(more, c: dict) -> list[str]:
    if not isinstance(more, str) or not more.strip():
        return ["more is empty"]
    bad = []
    if units(more) > MORE:
        bad.append(f"more {units(more):.0f} > {MORE}")
    if "\n" in more.strip() or re.search(r"见上|如上|本卡|原文|上文|来源卡", more):
        bad.append("more is one self-contained sentence")
    if more.strip() in (c.get("why", "").strip(), c.get("a", "").strip()):
        bad.append("more repeats the answer")
    return bad
