"""Every problem of a bad skeleton is reported, in a fixed order (the order the settings are read in)."""

import pytest

from trellis.skeleton import SkeletonError, load_skeleton

BAD = """\
domain: Bad Domain
title: "  "
lang: english
vault: "../x"
deck: "A::"
examples_from: "Not Ok"
include: [1]
deck_depth: -1
deck_moves: [x]
deck_move_depth: -5
own_decks: {ghost: "A::B"}
anki_via: 3
nodes:
  - id: a
    title: A
    order: 1
    requires: [b, a, zzz]
    children:
      - {id: a.x, title: X}
  - id: b
    title: B
    requires: [a]
"""


def test_CO_6_a_bad_skeleton_reports_every_problem_in_order(tmp_path):
    path = tmp_path / "bad.yaml"
    path.write_text(BAD, encoding="utf-8")
    with pytest.raises(SkeletonError) as err:
        load_skeleton(path)
    assert str(err.value).split("\n  ")[1:] == EXPECTED


EXPECTED = [
    "invalid domain: 'Bad Domain' (want a lowercase slug)",
    'missing title',
    'either every top-level node has an order or none do',
    "invalid lang: 'english' (want a language code such as en or zh)",
    "invalid vault folder: '../x' (want a relative path inside vault/, e.g. domains/kafka)",
    "invalid deck: 'A::' (want an Anki deck path such as 'Parent::Child')",
    "invalid examples_from: 'Not Ok' (want relative paths inside vault/, comma-separated)",
    'invalid include: [1] (want a list of folders inside vault/)',
    'invalid deck_depth: -1 (want a non-negative integer)',
    "invalid deck_moves: ['x'] (want node id -> deck path)",
    'invalid deck_move_depth: -5 (want -1 or a non-negative integer)',
    'invalid anki_via: 3',
    "node 'a': requires itself",
    "node 'a': requires unknown node 'zzz'",
    "own_decks: unknown node 'ghost'",
    'requires cycle: a -> b -> a',
    "node 'a' is ordered before its prerequisite 'b' — move it later in the tree",
]


def test_a_skeleton_title_loses_its_outer_spaces_and_top_level_orders_are_distinct(tmp_path):
    def write(order_b: int) -> object:
        path = tmp_path / "s.yaml"
        path.write_text(f"domain: demo\ntitle: ' Demo '\nnodes:\n  - {{id: a, title: ' A ', order: 1}}\n"
                        f"  - {{id: b, title: B, order: {order_b}}}\n", encoding="utf-8")
        return path

    skeleton = load_skeleton(write(2))
    assert (skeleton.title, skeleton.by_id["a"].title) == ("Demo", "A")
    with pytest.raises(SkeletonError, match="duplicate top-level order values"):
        load_skeleton(write(1))
