"""The test decks (planner/questions) and the sprint decks (planner/apply/sprint_decks), with invented data and a small fake of Anki."""
import json

from planner.apply import sprint_decks
from planner.inputs import config, files
from planner.model.backs import lc_number, plain
from planner.questions import backs, bank, chunks, lint, settle
from planner.questions.bank import AlgorithmTree, Leaf


def question(**over) -> dict:
    q = {"topic": "t", "point": "p", "title": "LC 1 Two", "statement": "find two", "question": "Which idea?", "why": "a map keeps the seen",
         "options": ["a hash map of seen values", "sort and bisect always", "nested loops only", "a trie of digits"], "correct": 0}
    return {**q, **over}


def test_the_one_table_holds_all_three_sets():
    assert list(bank.SETS) == ["recog", "lld", "ai"]
    assert bank.SETS["lld"].questions == "lld.jsonl" and bank.SETS["ai"].results == "ai-results.jsonl"


def test_a_good_question_passes_and_each_fault_is_named():
    assert lint.lint(question()) == []
    assert any("needs 3 or 4 options" in e for e in lint.lint(question(options=["a", "b"])))
    assert any("duplicate" in e for e in lint.lint(question(options=["same one", "same one", "other one"], correct=0)))
    assert any("statement" in e for e in lint.lint(question(topic="leetcode-tree::x", statement="")))


def test_a_question_written_from_a_card_names_its_card_once():
    bad = lint.lint_from_sources("lld", [question(source="c1"), question(source="c1", title="t2")], {"c1"})
    assert (-1, "two questions for one source card") in bad
    assert (0, "missing source (the id of the card the question is written from)") in lint.lint_from_sources("lld", [question()])
    assert any("not a card of this set" in e for _, e in lint.lint_from_sources("lld", [question(source="zz")], {"c1"}))


def test_the_options_are_shuffled_the_same_way_for_one_seed():
    q = question()
    one, again = bank.choices(q, "recog-abc"), bank.choices(q, "recog-abc")
    assert one == again
    letter = one["Correct"]
    assert one["Answer"].startswith(f"{letter}. a hash map")
    assert one["Opts"].count('class="opt tappable"') == 4
    several = bank.choices(question(correct=[0, 1]), "x")
    assert len(several["Correct"]) == 2 and "；" in several["Answer"]


def test_plain_and_the_lc_number():
    assert plain('<p>LC 15 <b>3Sum</b></p><svg><g/></svg> 1 << 20', 60) == "LC 15 3Sum [图] 1 << 20"
    assert lc_number("LC 15 3Sum") == "15" and lc_number("no number") == ""


def tree() -> AlgorithmTree:
    return AlgorithmTree({"a", "c"}, [[Leaf("x.1", "lct-learn-x-1", ("List", "Hash"), ["a", "b"]), Leaf("x.2", "lct-learn-x-2", ("List",
            "Stack"), ["c"])]])


def test_the_plan_order_deals_the_core_problems_first():
    assert [s for s, _ in chunks.plan_order(tree())] == ["a", "c", "b"]


def test_each_tree_card_learns_its_pattern_and_its_neighbours():
    cards = {"1": {"slug": "a", "front": "<p>LC 1 A</p>", "back": "x"}, "2": {"slug": "b", "front": "<p>LC 2 B</p>", "back": "y"}}
    got = backs.with_graph(cards, tree())
    assert got["1"]["graph"][0] == ("套路", ["List › Hash"]) and "LC 2 B" in got["1"]["graph"][1][1][0]
    assert backs.tree_back(got["1"]).endswith("<p>LC 1 A</p><hr>x")


class Anki:
    """Answers what settle asks, and notes what it is told."""
    def __init__(self, cards, reviews):
        self.cards, self.reviews, self.told = cards, reviews, []

    def __call__(self, action, **params):
        if action == "findCards":
            return [c["cardId"] for c in self.cards]
        if action == "cardsInfo":
            return self.cards
        if action == "getReviewsOfCards":
            return self.reviews
        self.told.append(action)


def test_a_question_is_settled_by_its_first_answer(tmp_path, monkeypatch):
    monkeypatch.setattr(bank, "HOME", tmp_path)
    monkeypatch.setattr(config, "DECKS", tmp_path)
    (tmp_path / "recog").mkdir()
    (tmp_path / "recog/recog.jsonl").write_text(json.dumps({"id": "recog-1", "note": 7, "topic": "t", "point": "p",
            "title": "LC 1"}) + "\n")
    monkeypatch.setattr(settle, "HOME", tmp_path)
    anki = Anki([{"cardId": 5, "note": 7}], {"5": [{"id": 2000, "ease": 3}, {"id": 1000, "ease": 1}]})
    assert settle.settle(anki) == 0 and anki.told == ["sync"]
    row = json.loads((tmp_path / "recog-results.jsonl").read_text())
    assert (row["id"], row["ease"], row["correct"]) == ("recog-1", 1, False)   # the earlier answer counts, and Again is a miss
    assert settle.settle(anki) == 0   # the same card is not settled twice
    assert len((tmp_path / "recog-results.jsonl").read_text().splitlines()) == 1


def test_a_sprint_deck_is_found_by_name_else_the_first():
    cfg = {"company": [{"deck": "6 A"}, {"deck": "7 B"}]}
    assert sprint_decks.names(cfg) == ["6 A", "7 B"]
    assert sprint_decks.pick(cfg, "7 B")["deck"] == "7 B" and sprint_decks.pick(cfg, "none")["deck"] == "6 A"
    assert sprint_decks.sprints({"company": {"deck": "6 A"}}) == [{"deck": "6 A"}] and sprint_decks.sprints({}) == []


def test_read_jsonl_skips_blank_lines_and_a_missing_file(tmp_path):
    f = tmp_path / "a.jsonl"
    f.write_text('{"a": 1}\n\n{"a": 2}\n')
    assert files.read_jsonl(f) == [{"a": 1}, {"a": 2}] and files.read_jsonl(tmp_path / "none.jsonl") == []
