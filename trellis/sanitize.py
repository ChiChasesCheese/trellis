"""What a published card may contain: the one place that says which HTML and which tags survive the export.

Cards are Markdown with some raw HTML (tables, `<details>`, inline SVG). The Atlas publishes them to a static site, so
every `q` and `a` goes through `clean_markdown`, and every tag through `clean_tags`. The policy below is data: change
the sets, not the code. Code is found with a Markdown tokeniser (markdown-it-py), not with patterns: what a renderer shows as code is left
as written, which keeps `Map<K, V>` and mermaid sources intact, and what it parses as HTML is sanitised.
"""

from __future__ import annotations

import html
import re

import nh3
from markdown_it import MarkdownIt

TEXT_TAGS = frozenset("""p br hr div span b i em strong u s del ins sub sup small mark blockquote ul ol li dl dt dd
h1 h2 h3 h4 h5 h6 a kbd samp var abbr cite q pre code details summary img figure figcaption
table thead tbody tfoot tr th td caption colgroup col""".split())
SVG_TAGS = frozenset("svg g path rect circle ellipse line polyline polygon text tspan defs marker title desc".split())
ALLOWED_TAGS = TEXT_TAGS | SVG_TAGS

# Presentational SVG attributes only: no style, no href, no event handlers.
SVG_PRESENTATION = frozenset("""fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset
opacity fill-opacity stroke-opacity fill-rule clip-rule transform font-size font-family font-weight font-style
text-anchor dominant-baseline letter-spacing marker-start marker-mid marker-end""".split())
SVG_GEOMETRY = frozenset("""d points x y x1 y1 x2 y2 cx cy r rx ry dx dy width height viewBox preserveAspectRatio xmlns
markerWidth markerHeight markerUnits refX refY orient""".split())
ALLOWED_ATTRIBUTES: dict[str, set[str]] = {
    "*": {"class", "title", "lang", "dir", "role", "aria-label"},
    "a": {"href"},
    "img": {"src", "alt", "width", "height"},
    "th": {"colspan", "rowspan", "align"}, "td": {"colspan", "rowspan", "align"},
    "col": {"span"}, "colgroup": {"span"},
    "details": {"open"},
    "ol": {"start", "type"},
    "marker": {"id"},
}
for _tag in SVG_TAGS:
    ALLOWED_ATTRIBUTES.setdefault(_tag, set()).update(SVG_PRESENTATION | SVG_GEOMETRY)
URL_SCHEMES = {"http", "https", "mailto"}       # relative URLs pass; `javascript:` and `data:` do not
# Removed together with their content, not just unwrapped.
DROP_WITH_CONTENT = {"script", "style", "foreignobject", "foreignObject", "iframe", "object", "embed",
                     "noscript", "template", "textarea"}

# Card tags that survive: topic and list tags. Everything else (deck bookkeeping, ids, sources) is dropped.
TAG_PREFIXES = ("榜单::", "必读", "trellis::core")

_OPEN, _CLOSE = chr(0xE000), chr(0xE001)      # private-use marks that stand in for protected code
_HOLE = _OPEN + "{}" + _CLOSE
_HOLE_RE = re.compile(_OPEN + r"(\d+)" + _CLOSE)
_MD = MarkdownIt("commonmark", {"html": True}).enable(["table", "strikethrough"])


def _escaped(text: str, pos: int) -> bool:
    n = 0
    while pos - n - 1 >= 0 and text[pos - n - 1] == "\\":
        n += 1
    return n % 2 == 1


def code_spans(text: str) -> list[tuple[int, int]]:
    """Character ranges of `text` that a Markdown renderer shows as code: fenced and indented blocks (whole lines) and
    code spans. The tokeniser decides, so a fence inside an HTML block, which is HTML and not code, is not a range."""
    lines = text.split("\n")
    starts = [0]
    for line in lines[:-1]:
        starts.append(starts[-1] + len(line) + 1)
    spans: list[tuple[int, int]] = []
    cursor: dict[tuple[int, int], int] = {}      # table cells of one row share a line range
    for tok in _MD.parse(text):
        if tok.type in ("fence", "code_block") and tok.map:
            first, last = tok.map[0], min(tok.map[1], len(lines)) - 1
            spans.append((starts[first], starts[last] + len(lines[last])))
        elif tok.type == "inline" and tok.map and any(c.type == "code_inline" for c in tok.children or []):
            key = (tok.map[0], tok.map[1])
            base = starts[tok.map[0]]
            last = min(tok.map[1], len(lines)) - 1
            end = starts[last] + len(lines[last])
            pos = cursor.get(key, base)
            for child in tok.children:
                if child.type != "code_inline":
                    continue
                run = re.compile("(?<!`)" + re.escape(child.markup) + "(?!`)")
                found = None
                for m in run.finditer(text, pos, end):
                    if _escaped(text, m.start()):
                        continue
                    close = run.search(text, m.end(), end)
                    if close:
                        found = (m.start(), close.end())
                    break
                if found is None:
                    break           # cannot place it: what is left of this block is sanitised as HTML (the safe way)
                spans.append(found)
                pos = found[1]
            cursor[key] = pos
    return sorted(spans)


def protect(text: str) -> tuple[str, list[str]]:
    """`text` with every code range replaced by a private-use placeholder, and the ranges themselves."""
    text = text.replace("\r\n", "\n").replace(_OPEN, "").replace(_CLOSE, "")
    held: list[str] = []
    out, last = [], 0
    for a, b in code_spans(text):
        if a < last:
            continue
        out.append(text[last:a])
        out.append(_HOLE.format(len(held)))
        held.append(text[a:b])
        last = b
    out.append(text[last:])
    return "".join(out), held


def restore(text: str, held: list[str]) -> str:
    return _HOLE_RE.sub(lambda m: held[int(m.group(1))], text)


def outside_code(text: str, fn) -> str:
    """`fn(text)` applied to everything that is not code."""
    shielded, held = protect(text)
    return restore(fn(shielded), held)


# A card's drawings colour themselves with `style="fill:var(--chip,…)"`, which works in Anki. `style` never passes, so on
# an SVG tag the declarations that name a presentation attribute and hold a plain value become that attribute.
_SVG_STYLED = re.compile(r"<(" + "|".join(sorted(SVG_TAGS)) + r""")\b((?:[^<>"']|"[^"]*"|'[^']*')*)>""", re.I)
_STYLE_ATTR = re.compile(r"""\sstyle\s*=\s*("[^"]*"|'[^']*')""", re.I)
_COLOR = r"(?:[a-z]+|#[0-9a-f]{3,8}|rgba?\([\d., %]+\))"
_SVG_VALUE = re.compile(rf"(?:{_COLOR}|[\d.]+(?:px|em|%)?(?:[ ,]+[\d.]+(?:px)?)*|var\(--[a-z-]+(?:, ?{_COLOR})?\))", re.I)


def _svg_styles(text: str) -> str:
    def fix(m: re.Match) -> str:
        tag, attrs = m.group(1), m.group(2)
        style = _STYLE_ATTR.search(attrs)
        if not style:
            return m.group(0)
        attrs = attrs[:style.start()] + attrs[style.end():]
        add = ""
        for name, colon, value in (d.partition(":") for d in style.group(1)[1:-1].split(";")):
            name, value = name.strip().lower(), value.strip()
            if colon and name in SVG_PRESENTATION and _SVG_VALUE.fullmatch(value):
                attrs = re.sub(rf"""\s{name}\s*=\s*("[^"]*"|'[^']*')""", "", attrs)      # a style outranks its attribute
                add += f' {name}="{value}"'
        return f"<{tag}{add}{attrs}>"
    return _SVG_STYLED.sub(fix, text)


def _nh3(html: str) -> str:
    html = _svg_styles(html)
    return nh3.clean(html, tags=set(ALLOWED_TAGS), attributes={k: set(v) for k, v in ALLOWED_ATTRIBUTES.items()},
                     url_schemes=set(URL_SCHEMES), clean_content_tags=set(DROP_WITH_CONTENT), strip_comments=True)


_TAG = re.compile(r"(<[^<>]*>)")
_AMP = re.compile(r"&amp;(?![A-Za-z0-9#])")
_LT = re.compile(r"&lt;(?![A-Za-z/!?])")


def _plain_text(safe: str) -> str:
    """nh3 escapes `&`, `<` and `>` in text; Markdown needs `>` (quotes) and reads `a < b` and `a && b` as written.
    Put back only the ones that cannot start a tag or an entity, and only outside the tags nh3 kept."""
    parts = _TAG.split(safe)
    for i in range(0, len(parts), 2):
        parts[i] = _AMP.sub("&", _LT.sub("<", parts[i].replace("&gt;", ">")))
    return "".join(parts)


_MD_DEST = re.compile(r"(\]\(\s*<?)([^)\s>]*)")
_MD_DEF = re.compile(r"^( {0,3}\[[^\]\n]+\]:\s*<?)([^\s>]+)", re.M)
_SCHEME = re.compile(r"^[a-z][a-z0-9+.\-]*:")


def unsafe_url(url: str) -> bool:
    """True when the URL, once a browser has decoded entities and dropped tabs, newlines and spaces, has a scheme that
    is not allowed (`javascript:`, `data:`, `vbscript:` ...)."""
    plain = re.sub(r"[\x00-\x20\x7f]+", "", html.unescape(html.unescape(url))).lower()
    m = _SCHEME.match(plain)
    return bool(m) and m.group(0)[:-1] not in URL_SCHEMES


def _markdown_links(text: str) -> str:
    """Link destinations written in Markdown (`[x](url)`, `[x]: url`) never meet the HTML sanitiser, and the page's
    renderer decodes entities in them: a destination with a bad scheme becomes `#`."""
    def fix(m: re.Match) -> str:
        return m.group(1) + ("#" if unsafe_url(m.group(2)) else m.group(2))
    return _MD_DEF.sub(fix, _MD_DEST.sub(fix, text))


def clean_markdown(text: str) -> str:
    """Markdown with its raw HTML reduced to the allowlist. Code (fences, indented blocks, code spans) is left as
    written; entities are decoded by the sanitiser, so `java&#115;cript:` is the scheme it spells."""
    shielded, held = protect(text)
    return restore(_plain_text(_nh3(_markdown_links(shielded))), held)


def clean_tags(tags: list[str]) -> list[str]:
    return [t for t in tags if t.startswith(TAG_PREFIXES)]


# -- Obsidian's own syntax ------------------------------------------------------------------------

_EMBED = re.compile(r"!\[\[[^\]]*\]\]")
_WIKI_ALIAS = re.compile(r"\[\[[^\]|]*\|([^\]]*)\]\]")
_WIKI = re.compile(r"\[\[([^\]]*)\]\]")
_OBS_LINK = re.compile(r"\[([^\]]*)\]\(obsidian://[^)]*\)")
_OBS_BARE = re.compile(r"<?obsidian://[^\s)>]*>?")


def _obsidian_out(text: str) -> str:
    text = _EMBED.sub("", text)
    text = _WIKI_ALIAS.sub(r"\1", text)
    text = _WIKI.sub(r"\1", text)
    text = _OBS_LINK.sub(r"\1", text)
    return _OBS_BARE.sub("", text)


def plain_markdown(text: str) -> str:
    """Obsidian links out, everything else (mermaid fences, HTML) kept: `[[x|y]]` -> `y`, `[[x]]` -> `x`. Code is
    left alone: `[[nodiscard]]`, `[[ -f x ]]` and `a[[0, 1]]` in a code span or fence are not links."""
    return outside_code(text, _obsidian_out)
