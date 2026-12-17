"""Match a job description against Chi's evidence cards, line by line, and list the gaps.

    uv run python scripts/jd_match.py <url | file | ->            # one JD: requirement → skills → evidence cards
    uv run python scripts/jd_match.py --corpus DIR [DIR …] [--top 30]   # many JDs: skills most asked for, and which lack evidence

Skills and the words that signal them are in `research/agents/jd_skills.yaml` (public, generic). Evidence comes from the
cards of the private domain `private-job-search` (`vault/private/job-search/cards/evidence/`): each card's `skill::<name>`
tags say which skills it proves. Without the private folder the script still runs, and every skill shows as a gap.

A Greenhouse URL (job-boards.greenhouse.io/<board>/jobs/<id>, or a company page with gh_jid=<id>) is read from the public
board API; anything else is fetched and stripped of tags.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SKILLS = ROOT / "research/agents/jd_skills.yaml"
EVIDENCE = ROOT / "vault/private/job-search/cards/evidence"


def load_skills() -> dict[str, re.Pattern]:
    raw = yaml.safe_load(SKILLS.read_text(encoding="utf-8"))
    return {k: re.compile(r"(?<![A-Za-z])(?:" + "|".join(v) + r")(?![A-Za-z])", re.I) for k, v in raw.items()}


def load_evidence() -> dict[str, list[tuple[str, str]]]:
    """skill -> [(card id, question)]"""
    out: dict[str, list[tuple[str, str]]] = defaultdict(list)
    for f in sorted(EVIDENCE.glob("*.md")) if EVIDENCE.exists() else []:
        text = f.read_text(encoding="utf-8")
        meta = yaml.safe_load(text.split("---")[1])
        q = text.split("## Q", 1)[1].split("## A", 1)[0].strip()
        for t in meta.get("tags") or []:
            if t.startswith("skill::"):
                out[t[7:]].append((meta["id"], q))
    return out


def fetch(src: str) -> str:
    if src == "-":
        return sys.stdin.read()
    if not re.match(r"https?://", src):
        return Path(src).read_text(encoding="utf-8", errors="replace")
    m = re.search(r"greenhouse\.io/([\w-]+)/jobs/(\d+)", src)
    gh = re.search(r"gh_jid=(\d+)", src)
    if m:
        src = f"https://boards-api.greenhouse.io/v1/boards/{m[1]}/jobs/{m[2]}"
    elif gh:
        board = re.search(r"board=([\w-]+)", src)
        if board:
            src = f"https://boards-api.greenhouse.io/v1/boards/{board[1]}/jobs/{gh[1]}"
    req = urllib.request.Request(src, headers={"User-Agent": "jd-match/1.0"})
    body = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    if "boards-api.greenhouse.io" in src:
        j = json.loads(body)
        body = f"{j.get('title', '')}\n{html.unescape(j.get('content', ''))}"
    return body


def to_lines(text: str) -> list[str]:
    text = re.sub(r"<li[^>]*>", "\n- ", text)
    text = re.sub(r"<(br|/p|/h\d|/div)[^>]*>", "\n", text)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    lines = [re.sub(r"\s+", " ", x).strip(" -•*\t") for x in text.splitlines()]
    return [x for x in lines if len(x) > 25]


def skills_in(line: str, pats: dict[str, re.Pattern]) -> list[str]:
    return [k for k, p in pats.items() if p.search(line)]


def one(src: str) -> int:
    pats, ev = load_skills(), load_evidence()
    lines = to_lines(fetch(src))
    seen: Counter = Counter()
    print("| JD 原句 | 能力 | 证据卡 |\n|---|---|---|")
    for line in lines:
        ks = skills_in(line, pats)
        if not ks:
            continue
        seen.update(ks)
        cards = sorted({c for k in ks for c, _ in ev.get(k, [])})
        short = line if len(line) <= 110 else line[:107] + "…"
        print(f"| {short} | {', '.join(ks)} | {', '.join(cards) or '**缺口**'} |")
    have = [k for k in seen if ev.get(k)]
    gaps = [k for k in seen if not ev.get(k)]
    print(f"\n能力 {len(seen)} 项，有证据 {len(have)} 项（{len(have) * 100 // max(len(seen), 1)}%）")
    print("缺口：" + ("、".join(sorted(gaps)) or "无"))
    return 0


def corpus(dirs: list[str], top: int) -> int:
    pats, ev = load_skills(), load_evidence()
    files = [f for d in dirs for f in Path(d).expanduser().rglob("*") if f.suffix in {".txt", ".md"}]
    df: Counter = Counter()
    for f in files:
        text = f.read_text(encoding="utf-8", errors="replace")
        df.update({k for k, p in pats.items() if p.search(text)})
    n = len(files)
    print(f"{n} 份 JD\n\n| 能力 | 出现在几成 JD | 证据卡 |\n|---|---|---|")
    for k, c in df.most_common(top):
        cards = len(ev.get(k, []))
        print(f"| {k} | {c * 100 // max(n, 1)}% | {cards or '**缺口**'} |")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src", nargs="?", help="URL, file, or - for stdin")
    ap.add_argument("--corpus", nargs="+", metavar="DIR")
    ap.add_argument("--top", type=int, default=30)
    a = ap.parse_args()
    if a.corpus:
        return corpus(a.corpus, a.top)
    if not a.src:
        ap.error("give a JD source or --corpus")
    return one(a.src)


if __name__ == "__main__":
    raise SystemExit(main())
