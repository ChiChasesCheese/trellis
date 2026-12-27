"""The YAML block at the top of a Markdown file: cut it off, parse it, write one.

The block starts on the first line with `---` and ends at the next line that is exactly `---`; that line may be the last of the file.
Text is read with `Path.read_text`, which turns CRLF into LF, so every reader sees the same lines.
"""
from __future__ import annotations

import re
from pathlib import Path

import yaml

_BLOCK = re.compile(r"\A---\n(?:(.*?\n))?---(?:\n|\Z)", re.S)


class FrontMatterError(ValueError):
    """A block that cannot be read; the message starts with the file when it is known."""


def cut(text: str) -> tuple[str, str] | None:
    """(the block's own lines, everything after its closing line), or None when the text has no closed block."""
    block = _BLOCK.match(text)
    return (block.group(1) or "", text[block.end():]) if block else None


def body(text: str) -> str:
    """The text without its block; a text that has none, or whose block never closes, comes back whole."""
    found = cut(text)
    return found[1] if found else text


def split(text: str, path: str | Path | None = None, loader: type = yaml.SafeLoader) -> tuple[dict | None, str]:
    """(the block as a mapping, the body); (None, text) when the text has no block. An unclosed block, broken YAML and a block that
    is not a mapping raise FrontMatterError naming `path`. An empty block is an empty mapping."""
    where = f"{path}: " if path else ""
    found = cut(text)
    if found is None:
        if text.startswith("---\n"):
            raise FrontMatterError(f"{where}unterminated frontmatter")
        return None, text
    front, rest = found
    try:
        meta = yaml.load(front, Loader=loader)
    except yaml.YAMLError as error:
        raise FrontMatterError(f"{where}frontmatter is not valid YAML: {error}") from None
    if meta is None:
        meta = {}
    if not isinstance(meta, dict):
        raise FrontMatterError(f"{where}frontmatter must be a mapping")
    return meta, rest


def join(meta: dict, body: str) -> str:
    """A file's text: the mapping as a block (keys in order, no escaping of non-ASCII), then `body` as it is."""
    return "---\n" + yaml.safe_dump(meta, allow_unicode=True, sort_keys=False) + "---\n" + body
