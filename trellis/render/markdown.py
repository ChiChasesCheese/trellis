"""Markdown to HTML: the list and indent repairs cards need, and the small passes over the result."""

from __future__ import annotations

import re

import markdown

MD = markdown.Markdown(
    extensions=["fenced_code", "tables", "sane_lists", "codehilite", "md_in_html"],
    extension_configs={"codehilite": {"css_class": "hl", "guess_lang": False}},
)

LIST_ITEM = re.compile(r"^\s*(?:[-*+]|\d+\.)\s")
TITLE = re.compile(r"^<p><strong>(.+?)</strong>[｜|]\s*(.+?)</p>", re.S)
# A short bold lead such as **思路。** opens a section: render it as a label chip.
LABEL = re.compile(r"<p><strong>([^<]{1,12}?)[。:：]</strong>\s*")
CODE_OR_TAG = re.compile(r"(<pre>.*?</pre>|<code>.*?</code>|<svg.*?</svg>|<[^>]+>)", re.S)
CODE_SPANS = re.compile(r"(^```.*?^```[ \t]*$|``.+?``|`[^`\n]+`)", re.S | re.M)
FENCE_LINE = re.compile(r"^\s*```")
_MARKER = re.compile(r"^( *)((?:[-*+]|\d+\.)\s)")


def blank_before_lists(text: str) -> str:
    """Markdown needs a blank line before a list; cards often put one right under a bold lead line."""
    out: list[str] = []
    fenced = False
    for line in text.split("\n"):
        if line.lstrip().startswith("```"):
            fenced = not fenced
        if (not fenced and LIST_ITEM.match(line) and out and out[-1].strip()
                and not LIST_ITEM.match(out[-1]) and not out[-1].startswith((" ", "\t"))):
            out.append("")
        out.append(line)
    return "\n".join(out)


def nested_indent(text: str) -> str:
    """Python-Markdown nests a list only under 4 spaces; cards often indent sub-bullets by 2. Double such indents
    (outside code fences) so a sub-bullet renders as a nested list instead of running into its parent's text."""
    out, fence = [], False
    for line in text.split("\n"):
        if FENCE_LINE.match(line):
            fence = not fence
        m = None if fence else _MARKER.match(line)
        if m and m.group(1) and len(m.group(1)) % 4:
            line = " " * (len(m.group(1)) * 2) + line[len(m.group(1)):]
        out.append(line)
    return "\n".join(out)


def inline(s: str) -> str:
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    s = re.sub(r'&lt;(/?)span( class="ref")?&gt;', r"<\1span\2>", s)  # wikilinks already rendered as references
    s = re.sub(r'&lt;a class="ref" href="([^"]*)"&gt;', r'<a class="ref" href="\1">', s).replace("&lt;/a&gt;", "</a>")
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)


def convert(text: str) -> str:
    MD.reset()
    return MD.convert(blank_before_lists(text))


def title_and_labels(html: str) -> str:
    """The first line `**title**｜meta` becomes the title bar; each short bold lead becomes a label chip."""
    html = TITLE.sub(lambda m: f'<p class="title">{m.group(1)}<span class="meta">{m.group(2)}</span></p>', html, count=1)
    return LABEL.sub(lambda m: f'<p><span class="label">{m.group(1)}</span>', html)


def break_semicolons(html: str) -> str:
    """A full-width semicolon separates clauses that read better one per line; code is left alone."""
    parts = CODE_OR_TAG.split(html)
    return "".join(p if i % 2 else p.replace("；", "；<br>") for i, p in enumerate(parts))
