"""Code on a card: a phone is about 44 columns wide, and a long block opens on a tap."""

from __future__ import annotations

import re

CODE_COLUMNS = 44  # what fits a phone at the card's code size
_COMMENT_MARK = {"python": "#", "py": "#", "bash": "#", "sh": "#", "shell": "#", "yaml": "#", "ruby": "#",
                 "java": "//", "go": "//", "cpp": "//", "c": "//", "js": "//", "ts": "//", "javascript": "//",
                 "typescript": "//", "rust": "//", "kotlin": "//", "sql": "--", "lua": "--"}
_CODE_FENCE = re.compile(r"^(```)([A-Za-z0-9+]+)[ \t]*\n(.*?)^```[ \t]*$", re.S | re.M)


def _columns(text: str) -> int:
    return sum(2 if ord(c) > 0x2E7F else 1 for c in text)


def _comment_at(line: str, mark: str) -> int:
    """Where a trailing comment starts, skipping strings. -1 if the line has none, or is only a comment."""
    quote = None
    i = 0
    while i < len(line):
        c = line[i]
        if quote:
            if c == "\\":
                i += 1
            elif c == quote:
                quote = None
        elif c in "\"'`":
            quote = c
        elif line.startswith(mark, i):
            return i if line[:i].strip() else -1
        i += 1
    return -1


def lift_comments(code: str, mark: str) -> str:
    """A trailing comment that would run off a phone moves to its own line above; aligned padding collapses."""
    out = []
    for line in code.split("\n"):
        at = _comment_at(line, mark)
        if at < 0:
            out.append(line)
            continue
        body, comment = line[:at].rstrip(), line[at:].rstrip()
        if _columns(body) + 2 + _columns(comment) <= CODE_COLUMNS:
            out.append(f"{body}  {comment}")
        else:
            out.append(" " * (len(body) - len(body.lstrip())) + comment)
            out.append(body)
    return "\n".join(out)


def fit_code(text: str) -> str:
    def fit(m: re.Match) -> str:
        mark = _COMMENT_MARK.get(m.group(2).lower())
        return f"```{m.group(2)}\n{lift_comments(m.group(3), mark) if mark else m.group(3)}```"
    return _CODE_FENCE.sub(fit, text)


_CODE_BLOCK = re.compile(r'<div class="hl"><pre>.*?</pre></div>', re.S)


def fold_long_code(html: str, limit: int) -> str:
    """A code block longer than `limit` lines (skeleton `fold_code`) opens on a tap, so a phone card stays readable."""
    def wrap(m: re.Match) -> str:
        n = m.group(0).count("\n")
        return m.group(0) if n <= limit else f'<details class="inline-example"><summary>代码（{n} 行）</summary>{m.group(0)}</details>'
    return _CODE_BLOCK.sub(wrap, html)

