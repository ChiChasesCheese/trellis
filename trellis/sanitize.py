"""What a published card may contain: the one place that says which HTML and which tags survive the export.

Cards are Markdown with some raw HTML (tables, `<details>`, inline SVG). The Atlas publishes them to a static site, so
every `q` and `a` goes through `clean_markdown`, and every tag through `clean_tags`. The policy below is data: change
the sets, not the code. Code fences and inline code are left alone (a renderer shows them as text), which is what keeps
`Map<K, V>` and mermaid sources intact.
"""

from __future__ import annotations

import re

import nh3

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

_FENCE = re.compile(r"^(?P<ind> {0,3})(?P<f>`{3,}|~{3,})[^\n]*\n.*?(?:^ {0,3}(?P=f)[`~]*[ \t]*$|\Z)", re.S | re.M)
_INLINE = re.compile(r"(?<!\\)(?P<t>`+)(?!`)(?P<c>.+?)(?<!`)(?P=t)(?!`)", re.S)
_OPEN, _CLOSE = chr(0xE000), chr(0xE001)      # private-use marks that stand in for protected code
_AMP = chr(0xE002)
_HOLE = _OPEN + "{}" + _CLOSE
_HOLE_RE = re.compile(_OPEN + r"(\d+)" + _CLOSE)


def _protect(text: str) -> tuple[str, list[str]]:
    held: list[str] = []

    def hold(m: re.Match) -> str:
        held.append(m.group(0))
        return _HOLE.format(len(held) - 1)

    text = _FENCE.sub(hold, text)
    return _INLINE.sub(hold, text), held


def _nh3(html: str) -> str:
    return nh3.clean(html, tags=set(ALLOWED_TAGS), attributes={k: set(v) for k, v in ALLOWED_ATTRIBUTES.items()},
                     url_schemes=set(URL_SCHEMES), clean_content_tags=set(DROP_WITH_CONTENT), strip_comments=True)


def clean_markdown(text: str) -> str:
    """Markdown with its raw HTML reduced to the allowlist. Text characters (`<`, `>`, `&`) come back as written."""
    text = text.replace(_OPEN, "").replace(_CLOSE, "").replace(_AMP, "")
    shielded, held = _protect(text)
    # `&` is shielded so nh3 does not decode entities the author wrote; what it then escapes is only `<` and `>`.
    safe = _nh3(shielded.replace("&", _AMP))
    # Put those back, but only when the result is a fixed point of the sanitiser, so plain characters cannot turn
    # into markup on a second parse. Otherwise keep the escaped form.
    plain = safe.replace("&lt;", "<").replace("&gt;", ">")
    if _nh3(plain) == safe:
        safe = plain
    return _HOLE_RE.sub(lambda m: held[int(m.group(1))], safe.replace(_AMP, "&"))


def clean_tags(tags: list[str]) -> list[str]:
    return [t for t in tags if t.startswith(TAG_PREFIXES)]
