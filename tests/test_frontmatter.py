"""CO-5: front matter is read in one place. What each reader of it accepts is in test_frontmatter_readers.py."""
from __future__ import annotations

import pytest

from trellis import frontmatter
from trellis.frontmatter import FrontMatterError, split


def test_CO_5_split_gives_the_mapping_and_the_body():
    assert split("---\na: 1\nb: [x, y]\n---\nbody\n") == ({"a": 1, "b": ["x", "y"]}, "body\n")


def test_CO_5_the_closing_line_may_end_the_file():
    assert split("---\na: 1\n---") == ({"a": 1}, "")


def test_CO_5_an_empty_block_is_an_empty_mapping():
    assert split("---\n---\nbody") == ({}, "body")


def test_CO_5_a_rule_line_in_the_body_is_body():
    assert split("---\na: 1\n---\nx\n\n---\n\ny\n") == ({"a": 1}, "x\n\n---\n\ny\n")


def test_CO_5_a_dash_run_is_not_a_closing_line():
    with pytest.raises(FrontMatterError, match="unterminated"):
        split("---\na: 1\n----\nb: 2\n")


def test_CO_5_a_text_without_a_block_comes_back_whole():
    assert split("just text\n") == (None, "just text\n")
    assert split("") == (None, "")


@pytest.mark.parametrize("text, message", [
    ("---\na: 1\n", "unterminated frontmatter"),
    ("---\na: [\n---\nbody", "frontmatter is not valid YAML"),
    ("---\n- a\n---\nbody", "frontmatter must be a mapping"),
])
def test_CO_5_a_broken_block_names_the_file(text, message):
    with pytest.raises(FrontMatterError, match=f"notes/x.md: {message}"):
        split(text, "notes/x.md")
    with pytest.raises(FrontMatterError, match=f"^{message}"):
        split(text)


def test_CO_5_body_cuts_a_closed_block_only():
    assert frontmatter.body("---\na: 1\n---\nx\n") == "x\n"
    assert frontmatter.body("---\na: 1\nx\n") == "---\na: 1\nx\n"


def test_CO_5_join_writes_what_split_reads():
    meta = {"title": "Größe", "nodes": ["a.b", "c"], "n": 3}
    text = frontmatter.join(meta, "\n# T\n")
    assert text.startswith("---\ntitle: Größe\nnodes:\n")
    assert split(text) == (meta, "\n# T\n")
