"""Links on a card: wikilinks, the cards a 深挖 line folds out, the related cards at the end of an answer, and the sources."""

from __future__ import annotations

import re
from collections.abc import Callable
from pathlib import Path
from urllib.parse import quote

from ..cards import Card
from ..links import go_deeper
from ..readings import Reading
from ..skeleton import Skeleton

ROOT = Path(__file__).resolve().parents[2]

WIKILINK_RE = re.compile(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]")

_BASIC_ANSWER = re.compile(r"\*\*基本回答。\*\*(.*?)(?=\n\*\*[^*\n]{1,8}。\*\*|\Z)", re.S)


def link_index(skeleton: Skeleton, cards: list[Card], readings: list, lang: str | None) -> dict[str, dict]:
    """Everything a wikilink can name in this domain -> where it opens: the Anki tag, and a short answer to show in place."""
    first: dict[str, Card] = {}
    for card in sorted(cards, key=lambda c: (c.step or 0)):
        first.setdefault(card.node, card)
    index: dict[str, dict] = {}

    def add(name: str, node_id: str) -> None:
        card = first.get(node_id) or next((c for n, c in first.items() if n.startswith(node_id + ".")), None)
        if card is None:
            return
        m = _BASIC_ANSWER.search(card.render(lang)[1])
        index.setdefault(name, {"node": node_id, "tag": f"{skeleton.domain}::{node_id.replace('.', '::')}",
                                "answer": m.group(1).strip() if m else ""})

    for node_id in skeleton.by_id:
        add(node_id, node_id)
        add(node_id.rsplit(".", 1)[-1], node_id)  # a design question is linked by its slug
    for r in readings:  # a course page is linked by its reading note; open the page, not one of its parts
        nodes = list(getattr(r, "nodes", []) or [])
        course = next((n.rsplit(".", 1)[0] for n in nodes if n.endswith(".notes")), nodes[0] if nodes else None)
        if course:
            add(Path(r.path).stem, course)
    return index


def _anchor(tag: str, text: str) -> str:
    return f'<a class="ref" href="anki://x-callback-url/search?query={quote("tag:" + tag, safe="")}">{text}</a>'


def link_references(parts: list[str], links: dict | None, node: str) -> tuple[str, dict[str, tuple[str, str]]]:
    """Wikilinks outside code (`parts` is the text split by CODE_SPANS) become references; the cards they open are `used`.
    Obsidian wikilinks have nowhere to point inside Anki: a link to a known card opens it, any other shows its text."""
    used: dict[str, tuple[str, str]] = {}

    def ref(m: re.Match) -> str:
        name, label = m.group(1).rstrip("\\"), m.group(2) or m.group(1)
        target = (links or {}).get(name)
        if not target:
            return f'<span class="ref">{label}</span>'
        if target["node"] != node and not node.startswith(target["node"] + "."):
            used.setdefault(target["node"], (label, name))
        return _anchor(target["tag"], label)
    return "".join(p if i % 2 else WIKILINK_RE.sub(ref, p) for i, p in enumerate(parts)), used


DEEP_LINE = re.compile(r"^\*\*深挖。\*\*[ \t]*((?:\[\[[^\]\n]+\]\](?:[ \t]*·[ \t]*)?)+)$", re.M)  # a line of links only
CARD_FILES: dict[str, Path] = {}


def take_deep_dive(text: str) -> tuple[str, list[tuple[str, str]]]:
    m = DEEP_LINE.search(text)
    if not m:
        return text, []
    found = [(x.group(1).rstrip("\\"), x.group(2) or x.group(1)) for x in WIKILINK_RE.finditer(m.group(1))]
    return text[:m.start()] + "\n\nTRELLISDEEP\n\n" + text[m.end():], found


def deep_dive(cards: list[tuple[str, str]], render: Callable[[str], str]) -> str:
    if not CARD_FILES:
        root = ROOT / "vault/domains"
        CARD_FILES.update({f.stem: f for f in root.glob("*/cards/**/*.md")})
    rows = []
    for name, label in cards:
        source = CARD_FILES.get(name)
        answer = source.read_text(encoding="utf-8").partition("\n## A\n")[2] if source else ""
        if not answer:
            raise ValueError(f"深挖 names a card that does not exist or has no answer: {name}")
        rows.append(f'<details class="inline-example"><summary>{label}</summary>{render(DEEP_LINE.sub("", answer))}</details>')
    return f'<div class="deep"><p><span class="label">深挖</span></p>{"".join(rows)}</div>'


def related_notes(used: dict[str, tuple[str, str]], links: dict, render: Callable[[str], str]) -> str:
    """The cards this answer points at, at its end: open in place on any device, or jump where Anki allows it."""
    if not used:
        return ""
    rows = []
    for label, name in used.values():
        target = links[name]
        jump = _anchor(target["tag"], "跳转")
        if target["answer"]:
            body = render(target["answer"])
            rows.append(f'<details class="pt"><summary>{label} · {jump}</summary>{body}</details>')
        else:
            rows.append(f'<p class="linked">{label} · {jump}</p>')
    return f'<details class="sec related-notes"><summary><span class="label">相关知识点</span></summary>{"".join(rows)}</details>'


# Every note type ends with these two fields: Chi writes what he does not understand into Note (on the phone), and


def sources_html(
    skeleton: Skeleton,
    readings: list[Reading],
    node_id: str,
    vault: str | None = None,
    clippings: dict | None = None,
    cases: list | None = None,
) -> str:
    """Clickable further-reading footer from the node's (and ancestors')
    readings — the card's road onward, tappable in Anki. Clipped readings
    open inside Obsidian; the web original stays available as ↗."""
    links = go_deeper(skeleton, readings, node_id, vault, clippings, cases)
    if not links:
        return ""
    rendered = []
    for link in links:
        marker = "▶ " if link.is_video else ""
        html = f'<a href="{link.href}">{marker}{link.title}</a>'
        if link.web_href:
            html += f' <a href="{link.web_href}" class="web" title="open the original online">↗</a>'
        rendered.append(html)
    label = "延伸阅读：" if (skeleton.show or skeleton.lang) == "zh" else "Go deeper: "
    return '<div class="sources">' + label + " · ".join(rendered) + "</div>"
