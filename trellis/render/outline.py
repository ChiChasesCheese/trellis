"""Long answers as folding outlines: each labelled section folds to its label and gist, each bullet to its head."""

from __future__ import annotations

import re

from .examples import RELATED_LABELS
from .markdown import FENCE_LINE, inline

_SECTION = re.compile(r"^\*\*([^*\n]{1,14})。\*\*\s*(.*)$")


PHRASE_MAX = 24  # a bullet's head is a phrase to recite from; longer than this and it needs writing, never cutting
_TAG = re.compile(r"<[^>]+>")
_OPEN = {"（": "）", "(": ")", "「": "」", "《": "》", "`": "`", "<": ">", "“": "”"}


def _width(text: str) -> int:
    # a priority tag is not part of the phrase
    return len(re.sub(r"【[^】]*】", "", _TAG.sub("", text)).replace("*", "").replace("`", ""))


def _split_at(text: str, seps: str) -> tuple[str, str] | None:
    """The first separator that sits outside brackets, code and tags, as (before, after)."""
    closer = None
    span = 0
    bold = False
    i = 0
    while i < len(text):
        c = text[i]
        if not closer and text.startswith("**", i):  # never split inside bold: its markers would come apart
            bold = not bold
            i += 2
            continue
        if text.startswith(("<span", "<a "), i):
            span += 1
        elif text.startswith(("</span>", "</a>"), i):
            span -= 1
        if closer:
            if c == closer:
                closer = None
        elif c in _OPEN:
            closer = _OPEN[c]
        elif not span and not bold and c in seps:
            return text[:i], text[i + 1:]
        i += 1
    return None


def bullet_head(text: str) -> tuple[str, str]:
    """Split one bullet into (phrase, rest). Nothing is cut and nothing is repeated: a bullet with no phrase stays whole."""
    text = text.strip()
    whole = re.fullmatch(r"\*\*([^*\n]+?)[：:。，,]?\*\*", text)
    if whole:  # a bullet that is all bold is itself the phrase; what folds under it is its sub-list
        return whole.group(1), ""
    m = re.match(r"^\*\*(.+?)\*\*\s*[：:。，,]?\s*(.*)$", text, re.S)
    if m and m.group(2) and _width(m.group(1)) <= PHRASE_MAX + 12:  # an author's own bold cue may run a little long
        return m.group(1).rstrip("：:。，, "), m.group(2)
    if "→" in text:
        before, after = text.split("→", 1)
        before = before.strip()
        if _width(before) <= PHRASE_MAX + 6 or (before.endswith(("？", "?")) and _width(before) <= 44):  # a question is a fine phrase
            return before.strip(), after.strip()
    for seps in ("：:", "，,；;。"):
        parts = _split_at(text, seps)
        question = parts and parts[0].rstrip().endswith(("？", "?"))  # a question is a fine phrase, even a longer one
        if parts and parts[1].strip() and 2 <= _width(parts[0]) <= (44 if question else PHRASE_MAX):
            return parts[0].strip(), parts[1].strip()
    return text, ""


def outline(text: str) -> str:
    """Long answers as an outline (skeleton `fold: true`): every labelled section folds to its label and gist, and
    every top-level bullet inside folds to its head. The reader sees the structure first and opens what to recall."""
    lines, fence, sections, cur = text.split("\n"), False, [], None
    pre: list[str] = []
    for line in lines:
        if FENCE_LINE.match(line):
            fence = not fence
        m = None if fence else _SECTION.match(line)
        if m:
            cur = [m.group(1), m.group(2), []]
            sections.append(cur)
        elif cur is None:
            pre.append(line)
        else:
            cur[2].append(line)
    if len(sections) < 3:  # a short card has no outline to fold, but its bullets are still phrases to recite from
        return fold_bullets(text)
    out = ["\n".join(pre)]
    for label, first, body in sections:
        if label in RELATED_LABELS:  # expands into the problems it names, so it must stay one paragraph
            out.append(f"**{label}。** {first}")
            continue
        body_md = fold_bullets("\n".join(body).strip("\n"))
        gist, rest = (first, "") if _width(first) <= PHRASE_MAX else bullet_head(first)
        if _width(gist) > PHRASE_MAX:  # no phrase to lead with: the label stands alone and the prose goes inside
            gist, rest = "", first
        body_md = "\n\n".join(x for x in (rest, body_md) if x.strip())
        if not body_md.strip():
            out.append(f'<p><span class="label">{label}</span>{inline(gist)}</p>')
            continue
        # Chi (2026-11-04): recite from the phrases, so sections stay open and the details behind each phrase stay closed
        opened = "" if "```" in body_md else " open"
        out.append(f'<details class="sec"{opened} markdown="1"><summary><span class="label">{label}</span>{inline(gist)}</summary>'
                   f"\n\n{body_md}\n\n</details>")
    return "\n\n".join(out)


def fold_bullets(md: str) -> str:
    """Each top-level bullet with more than a line of content becomes a foldable item: its head, then the rest."""
    lines, fence, items, buf = md.split("\n"), False, [], []
    for line in lines:
        if FENCE_LINE.match(line) and not line.startswith(" "):
            fence = not fence
        if not fence and re.match(r"^(?:[-*+]|\d+\.)\s", line):
            items.append(buf)
            buf = [line]
        elif not fence and buf and buf[0] and re.match(r"^(?:[-*+]|\d+\.)\s", buf[0]) and line and not line.startswith(" ") \
                and not FENCE_LINE.match(line):
            items.append(buf)  # a paragraph after the list ends the item
            buf = [line]
        else:
            buf.append(line)
    items.append(buf)
    out = []
    for item in items:
        if not item:
            continue
        m = re.match(r"^((?:[-*+]|\d+\.)\s+)(.*)$", item[0])
        cont, in_code, base = [], False, 0
        for l in item[1:]:  # undo the list indent, but never eat a code block's own indentation
            if FENCE_LINE.match(l):
                if not in_code:
                    base = min(len(l) - len(l.lstrip()), 4)
                in_code = not in_code
                cont.append(l[base:])
            else:
                cont.append(l[base:] if in_code else re.sub(r"^ {1,4}", "", l))
        if not m:
            out.append("\n".join(item))
            continue
        text = m.group(2)
        head, rest = bullet_head(text)
        if not rest and not any(c.strip() for c in cont):
            out.append(item[0])
            continue
        num = m.group(1).strip() if m.group(1)[0].isdigit() else ""
        body = "\n".join([rest] + cont if rest else cont).strip("\n")
        out.append(f'<details class="pt" markdown="1"><summary>{num + " " if num else ""}{inline(head)}</summary>\n\n{body}\n\n</details>')
    return "\n\n".join(o.strip("\n") for o in out if o.strip())

