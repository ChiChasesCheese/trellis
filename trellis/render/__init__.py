"""Markdown of a card -> the HTML Anki shows. `card_html` is the one entry; each step lives in its own module."""

from __future__ import annotations

from . import diagrams
from .code import fit_code, fold_long_code
from .examples import expand_related, fold_examples, name_problems
from .links import deep_dive, link_references, related_notes, take_deep_dive
from .markdown import CODE_SPANS, break_semicolons, convert, nested_indent, title_and_labels
from .media import embed_media
from .outline import fold_bullets, outline


def card_html(text: str, related: dict | None = None, own: set[int] | None = None, fold: bool | str = False, fold_code: int = 0,
              links: dict | None = None, node: str = "") -> str:
    # (code is left alone: `[[0]] * 3` in a code span is Python, not a link)
    text = fit_code(text)
    if links is not None:  # answers only: a title in a question's header is already named
        text = name_problems(text)
    text, deep = take_deep_dive(text)
    parts = [p if i % 2 else embed_media(p) for i, p in enumerate(CODE_SPANS.split(text))]
    text, used = link_references(parts, links, node)
    text, svgs = diagrams.stash(text)
    text = nested_indent(text)
    if fold == "bullets":  # recite-a-pattern cards: paragraphs and code stay open, each bullet shows its head only
        text = fold_bullets(text)
    elif fold:
        text = outline(text)
    html = title_and_labels(diagrams.place(convert(text), svgs))
    html = fold_examples(html)
    if fold_code:
        html = fold_long_code(html, fold_code)
    if related:
        html = expand_related(html, related, own or set())
    html = break_semicolons(html)
    if deep:
        html = html.replace("<p>TRELLISDEEP</p>", deep_dive(deep, card_html))
    return html + related_notes(used, links or {}, card_html)
