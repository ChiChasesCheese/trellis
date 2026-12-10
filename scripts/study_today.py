"""How much Chi studied: cards, grades, and the distinct LeetCode problems inside those cards.

    uv run python scripts/study_today.py                 # since today's 4:00 rollover
    uv run python scripts/study_today.py --since 15:30   # since a time today (e.g. since he woke up)
    uv run python scripts/study_today.py --day 2026-12-04

Chi (2026-12-05): every study count also gives the deduplicated number of problems inside the cards. A learning card
(lct-learn-*) holds every problem on its 对应题目 line; a problem card (lct-<slug>) is its own problem; a recognition card
counts through its from:: problem. Syncs AnkiConnect first (he studies on his phone).
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import time
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LC = ROOT / "vault/interviews/core/leetcode"
ROLLOVER = 4


def anki(action: str, **params):
    req = urllib.request.Request("http://127.0.0.1:8765",
                                 json.dumps({"action": action, "version": 6, "params": params}).encode())
    for _ in range(20):
        r = json.loads(urllib.request.urlopen(req).read())
        if not r["error"]:
            return r["result"]
        if "lifecycle" not in r["error"]:
            raise SystemExit(r["error"])
        time.sleep(5)
    raise SystemExit("AnkiConnect busy")


def problem_index() -> tuple[dict[str, int], dict[str, list[int]]]:
    """slug -> LC number, and learning-card id -> LC numbers on its 对应题目 line."""
    slug2n = {}
    for f in (LC / "problems").glob("*.md"):
        m = re.search(r"\*\*LC (\d+) ", f.read_text())
        if m:
            slug2n[f.stem] = int(m.group(1))
    learn = {}
    for f in (LC / "tree/cards").rglob("lct-learn-*.md"):
        line = next((l for l in f.read_text().splitlines() if l.startswith("**对应题目。**")), "")
        learn[f.stem] = [int(n) for n in re.findall(r"LC (\d+)", line)]
    return slug2n, learn


def problems_of(tags: list[str], slug2n, learn) -> list[int]:
    ids = [t.split("::", 1)[1] for t in tags if t.startswith(("id::", "from::"))]
    out = []
    for i in ids:
        if i.startswith("lct-learn-"):
            out += learn.get(i, [])
        elif i.startswith("lct-") and i[4:] in slug2n:
            out.append(slug2n[i[4:]])
    for t in tags:
        m = re.match(r"recog::leaf::.*::LC(\d+)$", t)
        if m:
            out.append(int(m.group(1)))
    return sorted(set(out))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--day", help="YYYY-MM-DD (Anki day starting 4:00); default today")
    ap.add_argument("--since", help="HH:MM today: only reviews after this time")
    a = ap.parse_args()
    anki("sync")
    time.sleep(6)
    now = dt.datetime.now()
    day = dt.date.fromisoformat(a.day) if a.day else (now - dt.timedelta(hours=ROLLOVER)).date()
    lo = dt.datetime.combine(day, dt.time(ROLLOVER))
    hi = lo + dt.timedelta(days=1)
    if a.since:
        h, m = map(int, a.since.split(":"))
        lo = max(lo, dt.datetime.combine(now.date(), dt.time(h, m)))
    back = max(1, (now.date() - day).days + 1)
    cids = anki("findCards", query=f"rated:{back + 1}")
    revs = anki("getReviewsOfCards", cards=[str(c) for c in cids])
    rows = sorted((r["id"], int(c), r["ease"], r["type"]) for c, rs in revs.items() for r in rs
                  if lo.timestamp() * 1000 <= r["id"] < hi.timestamp() * 1000)
    if not rows:
        print(f"{lo:%m-%d %H:%M} 起没有复习记录")
        return
    seen = sorted({r[1] for r in rows})
    info = {c["cardId"]: c for c in anki("cardsInfo", cards=seen)}
    tags = {n["noteId"]: n["tags"] for n in anki("notesInfo", notes=list({c["note"] for c in info.values()}))}
    slug2n, learn = problem_index()
    first = {int(c): min(r["id"] for r in rs) for c, rs in revs.items() if rs}
    new = {c for c in seen if first[c] >= lo.timestamp() * 1000}   # first review ever falls in the window
    grades = Counter(r[2] for r in rows)
    probs, new_probs = set(), set()
    by_deck = defaultdict(lambda: [set(), set(), set()])
    print(f"{lo:%m-%d %H:%M} – {dt.datetime.fromtimestamp(rows[-1][0] / 1000):%H:%M}")
    for cid in seen:
        c = info[cid]
        ps = problems_of(tags[c["note"]], slug2n, learn)
        probs |= set(ps)
        if cid in new:
            new_probs |= set(ps)
        d = by_deck[c["deckName"].split("::")[0]]
        d[0].add(cid)
        d[2] |= set(ps)
        if cid in new:
            d[1].add(cid)
        g = " ".join("?AHGE"[r[2]] for r in rows if r[1] == cid)
        crumb = re.sub(r"<[^>]+>", "", c["fields"].get("Crumb", {}).get("value", "") or "")[:40]
        print(f"  {'新' if cid in new else '复'} {g:<8} {len(ps):>2} 题  {crumb}")
    print(f"卡 {len(seen)} 张（新 {len(new)}），打分 {len(rows)} 次："
          f"Again {grades[1]} / Hard {grades[2]} / Good {grades[3]} / Easy {grades[4]}")
    print(f"卡内题目去重 {len(probs)} 道（新卡带来 {len(new_probs)} 道）")
    for name, (cs, ns, ps) in sorted(by_deck.items(), key=lambda x: -len(x[1][0])):
        print(f"  {name}: 卡 {len(cs)}（新 {len(ns)}），题 {len(ps)}")


if __name__ == "__main__":
    main()
