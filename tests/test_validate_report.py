"""What `validate` reports for a small invented project: every error and warning, in order."""

from trellis.cards import load_cards
from trellis.skeleton import load_skeleton
from trellis.validate import validate

SKELETON = """
domain: demo
title: Demo
nodes:
  - id: alpha
    title: Alpha
    children:
      - {id: alpha.one, title: One}
      - {id: alpha.two, title: Two}
      - {id: alpha.three, title: Three}
"""


def card(cid: str, node: str, question: str, answer: str = "A short fact.") -> str:
    return f"---\nid: {cid}\nnode: {node}\ntype: qa\n---\n## Q\n{question}\n\n## A\n{answer}\n"


def make(tmp_path, files: dict[str, str]):
    (tmp_path / "s.yaml").write_text(SKELETON, encoding="utf-8")
    folder = tmp_path / "cards"
    folder.mkdir()
    for name, text in files.items():
        (folder / name).write_text(text, encoding="utf-8")
    cards, errors = load_cards(folder)
    return load_skeleton(tmp_path / "s.yaml"), cards, errors


def test_CO_6_validate_reports_errors_then_warnings_in_order(tmp_path):
    skeleton, cards, errors = make(tmp_path, {
        "a.md": card("a", "alpha.one", "What is X, as discussed above?"),
        "b.md": card("b", "alpha.two", "It is slow; why?"),
        "c.md": card("c", "ghost", "What is Z?"),
        "d.md": card("other", "alpha.one", "What is W?"),
    })
    assert errors == []
    report = validate(skeleton, cards, errors, also_nodes={"nowhere"})
    names = [c.path.name for c in cards]
    assert report.errors == [
        f"{cards[names.index('c.md')].path}: node 'ghost' not in skeleton",
        f"{cards[names.index('d.md')].path}: filename must equal card id (other.md) — Obsidian wikilinks depend on it",
    ]
    assert report.warnings == [
        "1 card(s) lean on their source — a reviewer has no book open, so state the advice as a fact: a ('as discussed')",
        "1 leaf node(s) have no cards yet: alpha.three",
        "1 card(s) lean on context they do not carry: a.md — points at another card ('as discussed above') — a card is always read alone",
        "link coverage 0/4 (0%) is below the 70% target — attach readings with URLs to the uncovered nodes",
    ]
    assert not report.ok


def test_CO_6_validate_flags_a_repeated_id(tmp_path):
    skeleton, cards, errors = make(tmp_path, {
        "a.md": card("a", "alpha.one", "What is X?"),
        "b.md": card("a", "alpha.two", "What is Y?"),
    })
    report = validate(skeleton, cards, errors)
    assert [e.split(":")[0] for e in report.errors if e.startswith("duplicate")] == ["duplicate card id 'a'"]


def test_a_reading_drill_or_case_on_a_missing_node_is_an_error_unless_the_merged_view_has_it(tmp_path):
    from pathlib import Path

    from trellis.readings import Reading
    skeleton, cards, errors = make(tmp_path, {})
    lost = [Reading(Path(f"{kind}.md"), kind, ["ghost"]) for kind in ("reading", "drill", "case")]
    fine = Reading(Path("fine.md"), "fine", ["alpha.one"])
    report = validate(skeleton, cards, errors, readings=[lost[0], fine], drills=[lost[1]], cases=[lost[2]])
    assert report.errors == [f"{kind}.md: node 'ghost' not in skeleton" for kind in ("reading", "drill", "case")]
    assert validate(skeleton, cards, errors, readings=[lost[0]], drills=[lost[1]], cases=[lost[2]],
                    also_nodes={"ghost"}).errors == []


def test_link_coverage_exactly_at_the_target_is_not_a_warning(tmp_path):
    # ten cards, seven of them with a link in the answer: 7/10 is the 70% target, so no warning; six of ten is below it
    def project(linked: int) -> list:
        files = {f"c{i}.md": card(f"c{i}", "alpha.one", f"Q{i}?", "See [docs](https://example.org/d)." if i < linked else "Plain.")
                 for i in range(10)}
        return make(tmp_path / f"p{linked}", files)

    for linked, below in ((7, False), (6, True)):
        (tmp_path / f"p{linked}").mkdir()
        skeleton, cards, errors = project(linked)
        warnings = validate(skeleton, cards, errors).warnings
        assert any(w.startswith(f"link coverage {linked}/10") for w in warnings) is below
