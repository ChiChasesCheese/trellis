"""Diagrams: a fenced svg or mermaid block, or a bare <svg>, goes into the card as inline SVG."""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# A fenced ```svg block is a diagram: it goes into the card as inline SVG, so it can use the theme's colours.
_SVG_FENCE = re.compile(r"^```svg[ \t]*\n(.*?)^```[ \t]*$", re.S | re.M)
_MERMAID_FENCE = re.compile(r"^```mermaid[ \t]*\n(.*?)^```[ \t]*$", re.S | re.M)
# A bare <svg>…</svg> block (not fenced) is a diagram too: Obsidian draws it as it stands, so a card reads the same there.
_SVG_BLOCK = re.compile(r"^(<svg\b.*?</svg>)[ \t]*$", re.S | re.M)
_MERMAID_CACHE = ROOT / "sources/local/mermaid-cache"
# Sequence diagrams are drawn with the Atlas's phone layout. A card's SVG is scaled to the card's width, and with
# mermaid's defaults (150-px actors, 50-px margins) a four-participant diagram is ~850 px wide, so a phone shows its
# text at 0.4x (about 6 px); with this layout it is ~440 px, shown at 0.8x. Flowcharts keep mermaid-cli's defaults:
# they mostly fit already, and the CLI's mermaid ignores the flowchart spacing keys.
_DIAGRAM_LAYOUT = ROOT / "atlas/app/src/diagram-layout.json"
# mermaid breaks a wrapped label inside a "word" with a hyphen; Chinese has no words, so a hyphen that ends a line
# right after a Chinese character or mark is the library's, never the card's (the Atlas drops it the same way)
CJK_BREAK_HYPHEN = re.compile(r"([　-鿿＀-￯])-(?=</tspan>|</text>)")


# lines a diagram may open with before its type: a `%%{init: …}%%` directive (it overrides the layout, as in the Atlas)
# or a `%%` comment
_MERMAID_PREAMBLE = re.compile(r"\A(?:[ \t]*(?:%%[^\n]*)?\n)*[ \t]*")


def sequence_layout(src: str) -> dict | None:
    """The layout a sequence diagram is drawn with; None for any other diagram, or when the layout file is missing."""
    if not _MERMAID_PREAMBLE.sub("", src, count=1).startswith("sequenceDiagram"):
        return None
    try:
        return json.loads(_DIAGRAM_LAYOUT.read_text(encoding="utf-8"))["sequence"]
    except (OSError, ValueError, KeyError):
        return None


def mermaid_key(src: str) -> str:
    """Cache key: the source, plus the layout it is drawn with (so a layout change redraws only what it affects)."""
    layout = sequence_layout(src)
    keyed = src if layout is None else src + "\n%% sequence layout " + json.dumps(layout, sort_keys=True)
    return hashlib.sha1(keyed.encode("utf-8")).hexdigest()[:16]


def mermaid_svg(src: str) -> str | None:
    """Anki cannot run mermaid: render the diagram to SVG once (cached by content hash) with mermaid-cli. None when
    rendering is unavailable, so the block stays as code rather than failing the build."""
    import subprocess
    import tempfile
    cached = _MERMAID_CACHE / f"{mermaid_key(src)}.svg"
    if cached.exists():
        return cached.read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        mmd, svg, cfg = Path(tmp) / "d.mmd", Path(tmp) / "d.svg", Path(tmp) / "p.json"
        mmd.write_text(src, encoding="utf-8")
        cfg.write_text(json.dumps({"args": ["--no-sandbox"]}), encoding="utf-8")
        layout = []
        if (seq := sequence_layout(src)) is not None:
            conf = Path(tmp) / "c.json"
            conf.write_text(json.dumps({"sequence": seq}), encoding="utf-8")
            layout = ["-c", str(conf)]
        try:
            subprocess.run(["npx", "-y", "@mermaid-js/mermaid-cli@12.0.0", "-q", "-p", str(cfg), *layout, "-t", "neutral",
                            "-b", "transparent", "-i", str(mmd), "-o", str(svg)], capture_output=True, timeout=120)
        except (OSError, subprocess.TimeoutExpired):
            return None
        if not svg.is_file():
            return None
        out = re.sub(r"<\?xml[^>]*>", "", svg.read_text(encoding="utf-8"))
        out = re.sub(r'(<svg[^>]*?) style="max-width:[^"]*"',
                     r'\1 style="max-width:100%;height:auto;background:#fff;border-radius:8px;padding:6px"', out, count=1)
        out = CJK_BREAK_HYPHEN.sub(r"\1", out)
    _MERMAID_CACHE.mkdir(parents=True, exist_ok=True)
    cached.write_text(out, encoding="utf-8")
    return out


def stash(text: str) -> tuple[str, list[str]]:
    """Take every diagram out of the text, leaving a marker paragraph for each; `place` puts them back after Markdown ran."""
    svgs: list[str] = []

    def keep(m: re.Match) -> str:
        svgs.append(m.group(1).strip())
        return f"\n\nTRELLISSVG{len(svgs) - 1}\n\n"
    text = _SVG_FENCE.sub(keep, text)
    text = _SVG_BLOCK.sub(keep, text)

    def mermaid(m: re.Match) -> str:
        svg = mermaid_svg(m.group(1))
        if svg is None:
            return m.group(0)
        svgs.append(svg)
        return f"\n\nTRELLISSVG{len(svgs) - 1}\n\n"
    return _MERMAID_FENCE.sub(mermaid, text), svgs


def place(html: str, svgs: list[str]) -> str:
    for i, svg in enumerate(svgs):
        html = html.replace(f"<p>TRELLISSVG{i}</p>", f'<div class="fig">{svg}</div>')
    return html
