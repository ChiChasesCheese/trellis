"""`import_cards`: every message, in order, and the exact files it writes (invented skeleton)."""

import json

from trellis.scaffold import import_cards
from trellis.skeleton import load_skeleton

SKELETON = """
domain: demo
title: Demo
nodes:
  - id: alpha
    title: Alpha
    children:
      - {id: alpha.one, title: One}
  - id: beta
    title: Beta
"""


def setup(tmp_path, answer):
    (tmp_path / "s.yaml").write_text(SKELETON, encoding="utf-8")
    path = tmp_path / "a.json"
    path.write_text(answer if isinstance(answer, str) else json.dumps(answer, ensure_ascii=False), encoding="utf-8")
    return load_skeleton(tmp_path / "s.yaml"), path


def test_CO_6_import_reports_every_kind_of_problem_in_order(tmp_path):
    items = [
        "not an object",
        {"id": "Bad Id", "node": "alpha.one"},
        {"id": "dup", "node": "alpha.one"},
        {"id": "dup", "node": "alpha.one"},
        {"id": "ghost-node", "node": "nope"},
        {"id": "no-a", "node": "alpha.one", "q": "Q?"},
        {"id": "weird", "node": "alpha.one", "type": "essay"},
        {"id": "cl", "node": "alpha.one", "type": "cloze", "text": "no hole here"},
        {"id": "ok", "node": "alpha.one", "q": "Q?", "a": "A."},
    ]
    skeleton, path = setup(tmp_path, items)
    written, errors = import_cards(skeleton, [], path, tmp_path / "cards")
    assert written == [] and not (tmp_path / "cards").exists()
    assert errors == [f"{path}[{i}]: {m}" for i, m in [
        (0, "not an object"), (1, "invalid id 'Bad Id'"), (2, "qa card missing q or a"), (3, "id 'dup' already exists"), (4, "unknown node 'nope'"),
        (5, "qa card missing q or a"), (6, "bad type 'essay'"), (7, "cloze card missing text or {{c1::...}}")]]
    for text, message in [("{", "invalid JSON: Expecting property name"), ("{}", "expected a JSON array of cards")]:
        skeleton, path = setup(tmp_path, text)
        assert message in import_cards(skeleton, [], path, tmp_path / "cards")[1][0]


def test_CO_6_import_writes_each_card_under_its_branch(tmp_path):
    items = [
        {"id": "qa-one", "node": "alpha.one", "q": "Q?", "a": "A.", "tags": ["x", 2], "source": "book",
         "q_zh": "问？", "a_zh": "答。"},
        {"id": "cloze-one", "node": "beta", "type": "cloze", "text": "The {{c1::sky}} is blue.  \n", "text_zh": "天空。 "},
        {"id": "plain", "node": "beta", "q": "Q2?", "a": "A2.", "q_zh": "only one"},
    ]
    skeleton, path = setup(tmp_path, "```json\n" + json.dumps(items, ensure_ascii=False) + "\n```")
    written, errors = import_cards(skeleton, [], path, tmp_path / "cards")
    assert errors == []
    assert [p.relative_to(tmp_path / "cards").as_posix() for p in written] == ["alpha/qa-one.md", "beta/cloze-one.md", "beta/plain.md"]
    assert [p.read_text(encoding="utf-8") for p in written] == [
        "---\nid: qa-one\nnode: alpha.one\ntype: qa\ntags: [x, 2]\nsource: book\n---\n## Q\nQ?\n\n## A\nA.\n\n## Q zh\n问？\n\n## A zh\n答。\n",
        "---\nid: cloze-one\nnode: beta\ntype: cloze\n---\nThe {{c1::sky}} is blue.\n\n## zh\n天空。\n",
        "---\nid: plain\nnode: beta\ntype: qa\n---\n## Q\nQ2?\n\n## A\nA2.\n",
    ]
