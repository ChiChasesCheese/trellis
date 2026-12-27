"""plain_style.py: the one exception to the diagram rules, the tree of an overview card."""
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location("plain_style", Path(__file__).resolve().parents[1] / "scripts/plain_style.py")
ps = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ps)


def card(tags: str, nodes: int, said: str = "") -> str:
    tree = "\n".join(f'    N0 --> N{i}["第 {i} 支"]' for i in range(1, nodes))
    return f'---\nid: x\ntags: [{tags}]\n---\n## A\n{said}\n```mermaid\nflowchart LR\n    N0["根"]\n{tree}\n```\n'


def test_only_an_overview_card_may_draw_a_sideways_tree():
    assert ps.problems(card("通览", 14)) == []
    assert len(ps.problems(card("core", 14))) == 2          # sideways, and more than 12 nodes
    assert ps.problems(card("core", 5, "这是通览卡"))        # the word in the text is not the tag


def test_an_overview_card_keeps_every_other_rule():
    assert ps.problems(card("通览", 17)) == ["flowchart has 17 nodes > 16: split it"]
    assert ps.problems(card("通览", 5, "本文说明"))
