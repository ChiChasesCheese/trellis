"""How a card's mermaid diagram is pre-rendered for Anki: the cache key and the SVG clean-up (no mermaid-cli run)."""
import hashlib

from trellis.render import diagrams


def test_flowchart_key_is_the_plain_source_hash():
    # flowcharts keep their cached SVGs: changing the sequence layout must not redraw them
    src = 'flowchart TB\n  A["a"] --> B["b"]\n'
    assert diagrams.sequence_layout(src) is None
    assert diagrams.mermaid_key(src) == hashlib.sha1(src.encode("utf-8")).hexdigest()[:16]


def test_sequence_key_includes_the_layout():
    src = "sequenceDiagram\n  A->>B: hi\n"
    layout = diagrams.sequence_layout(src)
    assert layout is not None and layout["wrap"] is True  # the Atlas's layout file is read
    assert diagrams.mermaid_key(src) != hashlib.sha1(src.encode("utf-8")).hexdigest()[:16]
    assert diagrams.mermaid_key("  " + src) != diagrams.mermaid_key(src)  # still keyed by the source itself


def test_sequence_after_a_directive_or_comment_gets_the_layout_too():
    # the Atlas lays out every sequence diagram the same way; a directive in the source still overrides the layout
    for src in ("%%{init: {'sequence': {'wrap': false}}}%%\nsequenceDiagram\n  A->>B: hi\n",
                "%% the handshake\n\nsequenceDiagram\n  A->>B: hi\n"):
        assert diagrams.sequence_layout(src) is not None
    assert diagrams.sequence_layout("%%{init: {}}%%\nflowchart TB\n  A --> B\n") is None
    assert diagrams.sequence_layout("flowchart TB\n  A -->|sequenceDiagram| B\n") is None


def test_library_hyphen_after_chinese_is_dropped_and_a_real_one_kept():
    svg = ('<text>重放并继续执-</text><text>行</text><text><tspan>验身份、</tspan></text>'
           '<text>pre-</text><text>记录，-</text><text>a-b</text>')
    out = diagrams.CJK_BREAK_HYPHEN.sub(r"\1", svg)
    assert "<text>重放并继续执</text>" in out
    assert "<text>记录，</text>" in out
    assert "<text>pre-</text>" in out and "<text>a-b</text>" in out
