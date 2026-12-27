"""CO-5 (what each reader of front matter accepts, written down before they share `trellis/frontmatter.py`).

The same six texts go through every reader. A row says what the reader gives for it; a difference between two readers is on purpose
(a card must have a block, a clipping without one is just a note) and stays.
"""
from __future__ import annotations

import subprocess

import pytest

from trellis import adopt, codebases, digest, ingest, restructure, steps
from trellis.cards import CardError, parse_card
from trellis.clippings import load_clippings
from trellis.ledger import scan
from trellis.readings import ReadingError, parse_reading

CARD = "---\nid: c\nnode: n.one\ntype: qa\n---\n## Q\nq?\n\n## A\na.\n"


def put(tmp_path, name, text):
    path = tmp_path / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(text.encode("utf-8"))
    return path


# --- strict readers: a card and a reading must have a block ---------------------------------------------------------------

def test_a_card_needs_a_block(tmp_path):
    assert parse_card(put(tmp_path, "c.md", CARD)).node == "n.one"
    with pytest.raises(CardError, match="missing YAML frontmatter"):
        parse_card(put(tmp_path, "c.md", "## Q\nq?\n\n## A\na.\n"))
    assert parse_card(put(tmp_path, "c.md", CARD.replace("\n", "\r\n"))).node == "n.one"      # read_text turns CRLF into LF
    with pytest.raises(CardError, match="c.md: unterminated frontmatter"):
        parse_card(put(tmp_path, "c.md", "---\nid: c\nnode: n.one\ntype: qa\n"))
    with pytest.raises(CardError, match="c.md: frontmatter must be a mapping"):
        parse_card(put(tmp_path, "c.md", "---\n- a\n---\n## Q\nq?\n\n## A\na.\n"))
    with pytest.raises(CardError, match="c.md"):
        parse_card(put(tmp_path, "c.md", "---\nid: [\n---\n## Q\nq?\n\n## A\na.\n"))      # a broken block names the file


def test_a_card_body_may_hold_a_rule_line(tmp_path):
    card = parse_card(put(tmp_path, "c.md", CARD.replace("a.\n", "a.\n\n---\n\nmore.\n")))
    assert "more." in card.answer


def test_a_reading_needs_a_block(tmp_path):
    good = "---\nnodes: [n.one]\ntitle: T\n---\nbody\n"
    assert parse_reading(put(tmp_path, "r.md", good)).nodes == ["n.one"]
    with pytest.raises(ReadingError, match="missing YAML frontmatter"):
        parse_reading(put(tmp_path, "r.md", "body\n"))
    with pytest.raises(ReadingError, match="r.md: unterminated frontmatter"):
        parse_reading(put(tmp_path, "r.md", "---\nnodes: [n.one]\ntitle: T\n"))
    with pytest.raises(ReadingError, match="r.md: frontmatter must be a mapping"):
        parse_reading(put(tmp_path, "r.md", "---\n- a\n---\nbody\n"))
    with pytest.raises(ReadingError, match="'nodes' must be"):
        parse_reading(put(tmp_path, "r.md", "---\n---\nbody\n"))               # an empty block has no nodes
    with pytest.raises(ReadingError, match="r.md"):
        parse_reading(put(tmp_path, "r.md", "---\nnodes: [\n---\nbody\n"))


# --- readers that tolerate what they find ---------------------------------------------------------------------------------

@pytest.mark.parametrize("text, found", [
    ("---\nnode: a.b\n---\nbody\n", ["a.b"]),
    ("---\nnode: a.b\n---", ["a.b"]),                      # the closing line is the last line of the file
    ("---\nnode: a.b\n---\nx\n\n---\n\ny\n", ["a.b"]),     # a rule line in the body
    ("---\n---\nbody\n", []),                              # an empty block
    ("---\r\nnode: a.b\r\n---\r\nbody\r\n", ["a.b"]),      # read_text turns CRLF into LF
    ("node: a.b\n", []),                                   # no block
    ("---\nnode: [\n---\nbody\n", []),                     # broken YAML
])
def test_adoption_takes_the_nodes_a_file_claims(tmp_path, text, found):
    assert adopt._frontmatter_nodes(put(tmp_path, "f.md", text)) == found


@pytest.mark.parametrize("text, found", [
    ("---\nsource: https://e.com/a\ntitle: T\n---\nbody\n", True),
    ("---\nsource: https://e.com/a\n---", True),
    ("---\nsource: https://e.com/a\n---\nx\n\n---\n\ny\n", True),
    ("---\n---\nbody\n", False),
    ("---\r\nsource: https://e.com/a\r\n---\r\nbody\r\n", True),
    ("source: https://e.com/a\n", False),
    ("---\nsource: [\n---\nbody\n", False),
])
def test_a_clipping_is_a_file_with_a_source_property(tmp_path, text, found):
    put(tmp_path, "c.md", text)
    assert bool(load_clippings(tmp_path)) is found


def test_the_ledger_scan_skips_cards_without_a_readable_block(tmp_path):
    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True)
    texts = {"ok": CARD, "eof": "---\nid: eof\nnode: n.one\n---", "empty": "---\n---\nbody\n", "crlf": CARD.replace("\n", "\r\n"),
             "none": "## Q\nq?\n", "broken": "---\nid: [\n---\nbody\n", "rule": CARD + "\n---\nx\n"}
    tracked = set()
    for name, text in texts.items():
        put(tmp_path, f"vault/d/cards/{name}.md", text)
        tracked.add(f"vault/d/cards/{name}.md")
    assert sorted(c.id for c in scan(tmp_path, tracked)) == ["c", "c", "c", "eof"]


def test_the_move_scan_reads_the_nodes_of_a_reading(tmp_path):
    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True)
    texts = {"ok": "---\nnodes: [a.b, a.c]\n---\nbody\n", "one": "---\nnodes: a.b\n---\nbody\n", "eof": "---\nnodes: [a.b]\n---",
             "empty": "---\n---\nbody\n", "none": "body\n", "crlf": "---\r\nnodes: [a.b]\r\n---\r\n"}
    tracked = set()
    for name, text in texts.items():
        put(tmp_path, f"vault/d/readings/{name}.md", text)
        tracked.add(f"vault/d/readings/{name}.md")
    got = {i.id: i.nodes for i in restructure.items_of(tmp_path, "reading", tracked)}
    assert got == {"ok": ["a.b", "a.c"], "one": ["a.b"], "eof": ["a.b"], "empty": [], "none": [], "crlf": ["a.b"]}


def test_a_reading_whose_block_never_closes_is_named_by_the_move_scan_and_the_section_reader(tmp_path):
    """Before CO-5 these two treated such a file as having no block; now it is named, like in a card or a reading.
    The move scan keeps the file in its list with the error, so that only a move that selects it fails."""
    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True)
    path = put(tmp_path, "vault/d/readings/open.md", "---\nnodes: [a.b]\nbody\n")
    (item,) = restructure.items_of(tmp_path, "reading", {"vault/d/readings/open.md"})
    assert item.id == "open" and "open.md: unterminated frontmatter" in str(item.error)
    with pytest.raises(ingest.IngestError, match="open.md: unterminated frontmatter"):
        ingest._read_section_file(path)


# --- readers that only want the body --------------------------------------------------------------------------------------

@pytest.mark.parametrize("text, body", [
    ("---\ntitle: T\n---\nbody\n", "body"),
    ("---\ntitle: T\n---\nx\n\n---\n\ny\n", "x\n\n---\n\ny"),          # only the first block is cut
    ("---\ntitle: T\n---", ""),
    ("---\n---\nbody\n", "body"),
    ("---\r\ntitle: T\r\n---\r\nbody\r\n", "body"),
    ("body\n", "body"),
    ("---\ntitle: T\nbody\n", "---\ntitle: T\nbody"),                 # never closed: kept whole
])
def test_the_readers_of_a_body_cut_the_block_off(tmp_path, text, body):
    path = put(tmp_path, "f.md", text)
    assert digest._body_text(path) == body
    sections = ingest.extract_markdown(path, "k")[0].sections
    assert sections[0].text == body or body == ""      # no headings: the whole body is one section
    assert codebases.excerpt_of(path, 1000) == " ".join(body.split())


def test_a_section_file_gives_its_title_and_body(tmp_path):
    assert ingest._read_section_file(put(tmp_path, "s.md", "---\ntitle: Named\n---\nbody\n")) == ("Named", "body")
    assert ingest._read_section_file(put(tmp_path, "s.md", "---\n---\nbody\n")) == ("s", "body")
    assert ingest._read_section_file(put(tmp_path, "s.md", "body\n")) == ("s", "body")
    assert ingest._read_section_file(put(tmp_path, "s.md", "---\ntitle: T\n---")) == ("T", "")


# --- writers of one line, byte for byte -----------------------------------------------------------------------------------

def test_a_step_line_is_set_and_the_rest_is_kept(tmp_path):
    path = put(tmp_path, "c.md", "---\nid: c\n# keep\nnode: n\ntype: qa\n---\n## Q\n\n---\nrule\n")
    assert steps.write_step(path, 2)
    assert path.read_text() == "---\nid: c\n# keep\nnode: n\ntype: qa\nstep: 2\n---\n## Q\n\n---\nrule\n"
    assert not steps.write_step(path, 2)


def test_the_nodes_of_a_file_are_rewritten_and_the_rest_is_kept(tmp_path):
    text = "---\nnodes: [a.b]\n# keep\n---\nbody\n\n---\nrule\n"
    assert restructure.rewrite_nodes(text, "reading", ["x.y"]) == text.replace("[a.b]", "[x.y]")
    assert restructure.rewrite_nodes("---\nnode: a.b\n---", "card", ["x.y"]) == "---\nnode: x.y\n---"
    with pytest.raises(restructure.RestructureError, match="no frontmatter"):
        restructure.rewrite_nodes("body\n", "card", ["x.y"])
