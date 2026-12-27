"""A company's coding round as a branch of a sprint deck (planner/model/branch.py, planner/apply/branches.py), with invented data."""
import json

import pytest

from planner.apply import branches, sprint_decks
from planner.inputs import config
from planner.model import branch
from planner.model.branch import Problem
from tests.planner.script import Script

SPEC = {"host": "7 Sprint", "label": "03 X coding", "mark": "X", "own": {"patterns": ["own-hour"], "asked": ["own-task"], "guess": ["own-idea"]}}


def prob(lc, kind="asked", pattern="lct-learn-a", recog=True, tree=True, note=""):
    return Problem(lc=lc, slug=f"p{lc}", kind=kind, note=note, in_tree=tree, leaf=pattern, pattern=pattern,
                   recog=f"recog-{lc}" if recog else None, recog_note=1000 + lc if recog else None)


def test_problems_live_in_their_pattern_cards_and_only_the_rest_keep_a_card():
    plan = branch.plan_of(SPEC, [prob(20), prob(1249), prob(5, pattern="lct-learn-b", recog=False), prob(9, pattern=None),
                                 prob(7, pattern=None, recog=False), prob(208, kind="guess", pattern="lct-learn-c")])
    assert plan == [
        {"label": "03 X coding::1 模式卡", "ids": ["own-hour", "lct-learn-a", "lct-learn-b", "lct-learn-c"]},
        {"label": "03 X coding::2 单独的题", "ids": ["recog-9", "lct-p7", "own-task", "own-idea"]},
    ]


def test_the_first_problems_mark_their_pattern_cards():
    tags = branch.badges(SPEC | {"first": 1}, [prob(20), prob(5, pattern="lct-learn-b")])
    assert "标记::X_先做" in tags['"tag:id::lct-learn-a"']
    assert "标记::X_先做" not in tags['"tag:id::lct-learn-b"']


def test_reported_and_inferred_problems_get_different_badges():
    tags = branch.badges(SPEC, [prob(20, note="全栈 2025-01"), prob(208, kind="guess")])
    assert tags["nid:1020"] == tags['"tag:id::lct-p20"'] == {"标记::X_真题（全栈_2025-01）"}
    assert tags["nid:1208"] == {"标记::X_推测"}
    assert tags['"tag:id::lct-learn-a"'] == {"标记::X_真题：LC_20", "标记::X_推测：LC_208"}
    assert tags['"tag:id::own-task"'] == {"标记::X_真题"} and tags['"tag:id::own-idea"'] == {"标记::X_推测"}


def test_only_problems_the_pattern_card_lacks_are_folded():
    text = "**对应题目。** LC 20 有效的括号、LC 22 括号生成\n"
    shown = branch.listed(text)
    assert shown == {20, 22} and branch.listed("no such line") == set()
    assert branch.folded(SPEC, [prob(20), prob(1249), prob(301, kind="guess"), prob(9, pattern=None)], {"lct-learn-a": shown}) == {
        "lct-learn-a": [["X 真题", [1249]], ["X 推测", [301]]]}


def test_the_spec_becomes_problems_in_its_order_and_a_number_listed_twice_stops_it():
    spec = {"asked": [{"lc": 5, "note": "n"}, {"lc": 7}], "guess": [{"lc": 9}]}
    known = branch.Known(slugs={5: "five", 7: "seven"}, in_tree={"five"}, leaf={"five": "lct-learn-a", "seven": "lct-learn-none"},
                         learning={"lct-learn-a"}, questions={5: ("recog-5", 77)})
    five, seven, nine = branch.problems(spec, known)
    assert five == Problem(5, "five", "asked", "n", True, "lct-learn-a", "lct-learn-a", "recog-5", 77)
    assert (seven.pattern, seven.leaf, seven.in_tree) == (None, "lct-learn-none", False)
    assert (nine.slug, nine.kind) == (None, "guess")
    assert [branch.gaps(p) for p in (five, seven, nine)] == [
        [], ["no pattern card (leaf lct-learn-none): stays a card of its own"],
        ["no body", "no pattern card (leaf None): stays a card of its own"]]
    with pytest.raises(ValueError, match="LC 5 is listed twice"):
        branch.problems({"asked": [{"lc": 5}], "guess": [{"lc": 5}]}, known)


def test_a_branch_comes_before_its_deck_so_it_wins_shared_cards(monkeypatch, tmp_path):
    (tmp_path / "base.json").write_text(json.dumps([{"label": "00", "ids": ["a", "b"]}]))
    (tmp_path / "branch.json").write_text(json.dumps([{"label": "03", "ids": ["b"]}]))
    monkeypatch.setattr(config, "ROOT", tmp_path)
    assert [p["label"] for p in sprint_decks.load_plan({"plan": "base.json", "branches": ["branch.json"]})] == ["03", "00"]
    assert [p["label"] for p in sprint_decks.load_plan({"plan": "base.json"})] == ["00"]


@pytest.fixture
def local(tmp_path, monkeypatch):
    """A project in a folder: the config with one sprint deck, and the branch's folder."""
    monkeypatch.setattr(config, "ROOT", tmp_path)
    monkeypatch.setattr(config, "CONFIG", tmp_path / "config.json")
    monkeypatch.setattr(config, "BRANCHES", tmp_path / "branches")
    monkeypatch.setattr(branches, "EXTRA", tmp_path / "branches/extra-related.json")
    (tmp_path / "branches").mkdir()
    config.CONFIG.write_text(json.dumps({"company": [{"deck": "7 Sprint", "plan": "base.json"}]}), encoding="utf-8")
    return tmp_path


def test_a_deal_registers_the_branch_folds_its_problems_and_changes_only_its_own_badges(local, monkeypatch):
    dealt = []
    monkeypatch.setattr(sprint_decks, "deal", lambda cfg, name, call: dealt.append((cfg["company"][0]["branches"], name)))
    branches.EXTRA.write_text(json.dumps({"lct-learn-a": [["X 真题", [1]], ["Y 真题", [2]]], "lct-learn-z": [["X 推测", [3]]]}))
    script = Script(findNotes=lambda query: {'"tag:标记::X_*"': [50], '"tag:id::lct-learn-a"': [60, 61]}.get(query, []),
                    notesInfo=lambda notes: [{"noteId": n, "tags": ["标记::X_真题", "标记::Y_真题", "other"]} for n in notes])
    probs = [prob(20, recog=False, tree=False), prob(9, pattern=None), prob(21, pattern="lct-learn-b")]
    for _ in range(2):   # safe to repeat: registered once, folded once
        marked = branches.deal("x", {**SPEC, "own": {}}, probs, {"lct-learn-a": [["X 真题", [20]]]}, script)
    assert dealt == [(["branches/x.plan.json"], "7 Sprint")] * 2
    assert json.loads(config.CONFIG.read_text())["company"][0]["branches"] == ["branches/x.plan.json"]
    assert json.loads(branches.EXTRA.read_text()) == {"lct-learn-a": [["Y 真题", [2]], ["X 真题", [20]]]}
    assert script.written("removeTags")[0] == {"notes": [50], "tags": "标记::X_真题"}
    # a recognition question that stays a card of its own is given the id:: tag a sprint deck finds it by
    assert script.written("addTags")[:2] == [{"notes": [1009], "tags": "id::recog-9"}, {"notes": [60, 61], "tags": "标记::X_真题：LC_20"}]
    assert [t["notes"] for t in script.written("addTags") if t["tags"].startswith("id::")] == [[1009]] * 2  # not LC 21: it has a pattern card
    assert marked == 2  # the two notes of the one pattern card the fake finds: notes are counted, not queries


def test_a_release_takes_the_branch_out_of_the_config_and_its_badges_off(local, monkeypatch):
    dealt = []
    monkeypatch.setattr(sprint_decks, "deal", lambda cfg, name, call: dealt.append(cfg["company"][0]["branches"]))
    config.CONFIG.write_text(json.dumps({"company": [{"deck": "7 Sprint", "plan": "b", "branches": ["branches/x.plan.json", "other"]}]}))
    script = Script(findNotes=[50], notesInfo=[{"noteId": 50, "tags": ["标记::X_先做", "keep"]}])
    assert branches.release("x", SPEC, script) == 1
    assert dealt == [["other"]] and script.written("removeTags") == [{"notes": [50], "tags": "标记::X_先做"}]
