"""What the back of a test card shows, and the check that keeps a file of choice questions honest: pieces every test deck shares
(碎片速刷, 算法模式识别, 低层设计测验, AI 测验).

A test card is written from one or two source cards. Its front is answered by tapping, so the grade is not self-reported; its back
is, in this order: the answer, why, an optional 延伸 line, the card's place in the knowledge graph (图谱), then the source cards under
原卡, so a miss is learnt on the spot and Anki's schedule brings it back.
"""
from __future__ import annotations

import html
import re

SOURCE_CSS = """
/* ---- test decks: the source cards under the answer (原卡) ---- */
.src { margin-top: 22px; padding-top: 14px; border-top: 1px solid var(--rule); color: var(--ink); font-size: 18px; font-weight: 400; }
.src-h { font-size: 12px; letter-spacing: 0.04em; color: var(--dim); margin-bottom: 10px; }
.src hr { border: 0; border-top: 1px solid var(--rule); margin: 14px 0; }
.srcd { margin-top: 12px; }
.srcd > summary { color: var(--accent); font-size: 0.9em; margin: 6px 0 10px; }
"""


GRAPH_CSS = """
/* ---- test decks: where the card sits in the knowledge graph (图谱) ---- */
.kg { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--rule); color: var(--ink); font-size: 14.5px; font-weight: 400; line-height: 1.55; }
.kg-h { font-size: 12px; letter-spacing: 0.04em; color: var(--dim); margin-bottom: 6px; }
.kg-r { display: flex; gap: 10px; margin: 4px 0; }
.kg-r > b { flex: 0 0 3.2em; font-size: 12px; font-weight: 600; color: var(--accent); padding-top: 2px; }
.kg-r > div { flex: 1 1 auto; min-width: 0; }
.kg-r span { display: block; }
.kg-r em { font-style: normal; color: var(--dim); font-size: 12px; margin-left: 6px; }
.kg a { color: var(--accent); text-decoration: none; font-size: 12.5px; }
.full .kg { margin: 0 0 18px; padding: 0 0 12px; border-top: 0; border-bottom: 1px solid var(--rule); }  /* inside 原题与解法: above the card */
"""


def plain(field: str, limit: int) -> str:
    """A card field as one line of text: diagrams become [图], the embedded neighbours go, tags go; cut at `limit` characters."""
    field = re.sub(r"<svg.*?</svg>", " [图] ", field, flags=re.S)
    field = re.sub(r'<details class="sec related-notes">.*\Z', " ", field, flags=re.S)
    text = html.unescape(re.sub(r"</?[A-Za-z!][^>]*>", " ", field))   # a real tag only: `1 << 20` in code is text
    return re.sub(r"\s+", " ", text).strip()[:limit]


def lc_number(title: str) -> str:
    m = re.search(r"LC (\d+)", title)
    return m.group(1) if m else ""


def graph_block(rows: list[tuple[str, list[str]]], link: tuple[str, str] | None = None) -> str:
    """The 图谱 block: one row per relation (label, items already escaped), then an optional link (text, url)."""
    rows = [(label, items) for label, items in rows if items]
    if not rows and not link:
        return ""
    body = "".join(f'<div class="kg-r"><b>{label}</b><div>{"".join(f"<span>{x}</span>" for x in items)}</div></div>' for label,
            items in rows)
    if link:
        body += f'<div class="kg-r"><b></b><div><a href="{html.escape(link[1])}">{html.escape(link[0])}</a></div></div>'
    return f'<div class="kg"><div class="kg-h">图谱</div>{body}</div>'


def some(items: list[str], limit: int, unit: str) -> list[str]:
    """The first `limit` items, and how many more there are: a list is never cut without saying so."""
    return items[:limit] + ([f"<em>等共 {len(items)} {unit}</em>"] if len(items) > limit else [])


def _label(front: str) -> str:
    text = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r'<span class="meta">.*?</span>', "", front, flags=re.S)))
    return html.escape(re.sub(r"\s+", " ", text).strip()[:36])


def source_block(cards: list[dict]) -> str:
    """The 原卡 block: the first source card open, any further one folded under its own question."""
    if not cards:
        return ""
    body = f'{cards[0]["front"]}<hr>{cards[0]["back"]}'
    for c in cards[1:]:
        body += f'<details class="srcd"><summary>另一张原卡：{_label(c["front"])}</summary>{c["front"]}<hr>{c["back"]}</details>'
    return f'<div class="src"><div class="src-h">原卡</div>{body}</div>'


def length_tell(options: list[tuple[list[float], int]], ratio: float = 1.25) -> tuple[list[int], int, int]:
    """`options`: per single-answer question, (the length of each option, the index of the right one).
    -> (questions whose right option is more than `ratio` times the longest wrong one,
        how many have the right option strictly longest, how many have it strictly shortest).
    A file passes when the first list is empty and neither count is above 40% of the questions: evening out the
    lengths must not turn "pick the longest" into "pick the shortest"."""
    far, longest, shortest = [], 0, 0
    for i, (lens, right) in enumerate(options):
        wrong = [n for k, n in enumerate(lens) if k != right]
        if lens[right] > ratio * max(wrong):
            far.append(i)
        longest += lens[right] > max(wrong)
        shortest += lens[right] < min(wrong)
    return far, longest, shortest
