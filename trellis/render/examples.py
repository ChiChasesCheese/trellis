"""Worked examples and related problems: the LeetCode problems a card names fold out in place."""

from __future__ import annotations

import json
import re
from pathlib import Path

import markdown

from .markdown import CODE_SPANS

ROOT = Path(__file__).resolve().parents[2]

# **例题：** opens a worked problem at the end of an answer; it is folded so the card stays short.
_EXAMPLE_LEAD = '<p><span class="label">例题</span>'


_LI = re.compile(r"<li>(.*?)</li>", re.S)
LC_NUM = re.compile(r"LC\s*(\d+)")


def _example_key(title: str) -> str:
    m = LC_NUM.search(title)
    return f"LC {m.group(1)}" if m else re.sub(r"<[^>]+>", "", title).split("（")[0].strip()


def fold_examples(html: str) -> str:
    """Each **例题：** paragraph opens a folded block that runs to the next 例题 or the end of the card.

    When a list item on the same card names the problem (its LC number, or the title of a problem without one), the
    block opens right there: the item itself becomes the summary. Blocks no item names stay folded at the end.
    """
    head, *examples = html.split(_EXAMPLE_LEAD)
    blocks = []
    for ex in examples:
        title, _, body = ex.partition("</p>")
        blocks.append([_example_key(title), title, body, False])

    def mentions(item: str) -> list:
        text = re.sub(r"<[^>]+>", "", item)
        nums = {f"LC {n}" for n in LC_NUM.findall(text)}
        return [b for b in blocks if not b[3] and (b[0] in nums or (not b[0].startswith("LC ") and b[0] and b[0] in text))]

    def inline(m: re.Match) -> str:
        item = m.group(1)
        if "<details" in item or "<ul" in item or "<ol" in item:
            return m.group(0)
        found = mentions(item)
        for b in found:
            b[3] = True
        if len(found) == 1:
            return f'<li><details class="inline-example"><summary>{item}</summary>{found[0][2]}</details></li>'
        if found:
            extra = "".join(f'<details class="inline-example"><summary>{b[1]}</summary>{b[2]}</details>' for b in found)
            return f"<li>{item}{extra}</li>"
        return m.group(0)

    head = _LI.sub(inline, head)
    rest = [f'<details class="example"><summary><span class="label">例题</span>{t}</summary>{body}</details>'
            for _, t, body, used in blocks if not used]
    return head + "".join(rest)


RELATED_LABELS = ("同模式的题", "同模式", "同类", "对应 LeetCode", "相关题", "核心题", "对应题目")
_RELATED_P = re.compile(r'<p>(?:<span class="label">(%s)</span>|<strong>(%s)</strong>[：:])\s*(.*?)</p>'
                        % ("|".join(RELATED_LABELS), "|".join(RELATED_LABELS)), re.S)
_LI_LEAD_LC = re.compile(r"<li>((?:<strong>)?LC\s*(\d+)(?![\d]).*?)</li>", re.S)


def load_related(folder: Path) -> dict[int, tuple[str, str]]:
    """LC number -> (title, html with a one-line statement and the main solution) from whole-answer cards."""
    md = markdown.Markdown(extensions=["fenced_code", "tables", "sane_lists", "codehilite"],
                           extension_configs={"codehilite": {"css_class": "hl", "guess_lang": False}})
    out: dict[int, tuple[str, str]] = {}
    for f in sorted(folder.glob("**/*.md")):  # whole-answer cards, or the shared problem files they point to
        text = f.read_text(encoding="utf-8")
        q, _, a = text.partition("## A")
        head = re.search(r"^\*\*(LC (\d+) [^*\n]+)\*\*｜", q, re.M)
        # the main solution: the first block after the 「最优解：」 lead when a card opens with a 简单解法
        main = a.split("最优解：", 1)[1] if "最优解：" in a else a
        code = re.search(r"```python\n.*?```", main, re.S)
        # DP bodies teach in stages, memoised search → table → compressed, and all of them fold out
        # (Chi, 2026-12-16: 「朴素写法先行 dfscache 然后二维 最后再降维」).
        staged = re.search(r"(?:\*\*共用预处理。\*\*.*?```python\n.*?```\s*)?"
                           r"\*\*① .*?```python\n.*?```(?:\s*\*\*[②③] .*?```python\n.*?```)*", main, re.S)
        if staged:
            code = staged
        if not head or not code or int(head.group(2)) in out:
            continue
        body = q[head.end():].split("\n\n")
        stmt = next((b.strip() for b in body[1:] if b.strip()), "")
        stmt = stmt[:320]  # the whole statement (one or two lines): its first sentence is often only the setup
        # A 「对比解法」 after the main block (the same problem without the special algorithm, e.g. KMP) folds out with it
        # (Chi, 2026-12-09: 「kmp 的能不能也加上非 kmp 解答做对比」).
        alt = re.search(r"(\*\*对比解法。\*\*.*?```python\n.*?```)", main[code.end():], re.S)
        md.reset()
        out[int(head.group(2))] = (head.group(1), md.convert(stmt + "\n\n" + code.group(0)
                                                            + ("\n\n" + alt.group(1) if alt else "")))
    return out


def expand_related(html: str, related: dict[int, tuple[str, str]], own: set[int]) -> str:
    def fold(summary: str, n: int) -> str:
        return f'<details class="inline-example"><summary>{summary}</summary>{related[n][1]}</details>'

    def para(m: re.Match) -> str:
        label, content = m.group(1) or m.group(2), m.group(3)
        items = [i.strip() for i in re.split(r"[、，,；;]\s*", content.rstrip("。. ")) if i.strip()]
        hits = [int(x) for i in items for x in LC_NUM.findall(re.sub(r"<[^>]+>", "", i))]
        if not any(n in related and n not in own for n in hits):
            return m.group(0)
        lis = []
        for item in items:
            nums = [int(x) for x in LC_NUM.findall(re.sub(r"<[^>]+>", "", item))]
            n = next((x for x in nums if x in related and x not in own), None)
            lis.append(f"<li>{fold(item, n)}</li>" if n is not None else f"<li>{item}</li>")
        return f'<p><span class="label">{label}</span></p><ul class="related">{"".join(lis)}</ul>'

    def item(m: re.Match) -> str:
        n = int(m.group(2))
        if "<details" in m.group(1) or n not in related or n in own:
            return m.group(0)
        return f"<li>{fold(m.group(1), n)}</li>"

    return _LI_LEAD_LC.sub(item, _RELATED_P.sub(para, html))


# Extra problems folded onto a card by configuration, not by its text (Chi, 2026-12-03: a badge that names LC 768
# must show 768 on the card). `research/decks/lc-extra-related.json`: {card id: [[label, [LC numbers]], ...]}, written
# by a company's plan (`build_plan.py --mark`) and emptied when the sprint is over.
# A company's branch of a deck keeps its groups in a local file of the same shape; both are shown.
EXTRA_RELATED = ROOT / "research" / "decks" / "lc-extra-related.json"
EXTRA_RELATED_LOCAL = ROOT / "sources" / "local" / "plan" / "branches" / "extra-related.json"


def load_extra_related() -> dict[str, list]:
    out: dict[str, list] = {}
    for path in (EXTRA_RELATED, EXTRA_RELATED_LOCAL):
        try:
            for card, groups in json.loads(path.read_text(encoding="utf-8")).items():
                out.setdefault(card, []).extend(groups)
        except (OSError, ValueError):
            continue
    return out


def extra_related_html(groups: list, related: dict[int, tuple[str, str]], own: set[int]) -> str:
    out = []
    for label, nums in groups:
        lis = [f'<li><details class="inline-example"><summary>{related[n][0]}</summary>{related[n][1]}</details></li>'
               for n in nums if n in related and n not in own]
        if lis:
            out.append(f'<p><span class="label">{label}</span></p><ul class="related">{"".join(lis)}</ul>')
    return "".join(out)


LC_TITLES: dict[str, str] = {}
_LC_MENTION = re.compile(r"LC\s*(\d+)((?:[、,，/]\s*(?:LC\s*)?\d+)*)")


def _lc_titles() -> dict[str, str]:
    if not LC_TITLES:
        folder = ROOT / "vault/interviews/core/leetcode/problems"
        for f in folder.glob("*.md"):
            m = re.search(r"^\*\*LC (\d+) ([^*\n｜]+)\*\*", f.read_text(encoding="utf-8"), re.M)
            if m:
                LC_TITLES.setdefault(m.group(1), m.group(2).strip())
    return LC_TITLES


def name_problems(text: str) -> str:
    """`LC 787、743` says nothing on a phone: give each number its title, unless the title already follows."""
    titles = _lc_titles()

    def name(m: re.Match) -> str:
        nums = re.findall(r"\d+", m.group(0))
        after = text_part[m.end():m.end() + 40].lstrip()
        if len(nums) == 1 and titles.get(nums[0]) and after.startswith(titles[nums[0]][:3]):
            return m.group(0)
        if len(nums) == 1 and re.match(r"[\u4e00-\u9fffA-Za-z]", after) and after[0] not in "的和与或里中是就也用这那等及":
            return m.group(0)  # followed by the author's own name for it
        return "、".join(f"LC {n} {titles[n]}" if n in titles else f"LC {n}" for n in nums)

    parts = CODE_SPANS.split(text)
    for i in range(0, len(parts), 2):
        text_part = parts[i]
        parts[i] = _LC_MENTION.sub(name, text_part)
    return "".join(parts)

