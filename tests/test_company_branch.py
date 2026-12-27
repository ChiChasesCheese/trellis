"""scripts/company_branch.py: what it reads from the vault, and what it says when the company's file is wrong. Invented data."""
import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import company_branch  # noqa: E402

from planner.apply import branches  # noqa: E402
from planner.inputs import config  # noqa: E402
from planner.model import branch  # noqa: E402
from tests.planner.script import Script  # noqa: E402


def test_known_puts_the_vault_s_answers_together(monkeypatch):
    leaf = lambda card, *slugs: SimpleNamespace(card=card, problems=list(slugs))  # noqa: E731
    tree = SimpleNamespace(lists=[[leaf("lct-learn-a", "two-sum", "three-sum")], [leaf("lct-learn-b", "three-sum", "lru")]])
    bank = [{"id": "recog-1", "title": "LC 1 two sum", "note": "501"}, {"id": "recog-1b", "title": "LC 1 again", "note": "502"},
            {"id": "recog-146", "title": "LC 146 LRU", "note": ""}, {"id": "recog-x", "title": "no number"}]
    monkeypatch.setattr(company_branch.lc_tree, "for_questions", lambda: tree)
    monkeypatch.setattr(company_branch.lc_tags, "numbers", lambda: {1: "two-sum", 15: "three-sum"})
    monkeypatch.setattr(company_branch.sources, "tree_cards", lambda: {"1": {"slug": "two-sum"}})
    monkeypatch.setattr(company_branch.bank, "records", lambda name: bank)
    got = company_branch.known({"lct-learn-a": "text"})
    assert got.slugs == {1: "two-sum", 15: "three-sum"} and got.in_tree == {"two-sum"} and got.learning == {"lct-learn-a"}
    assert got.leaf == {"two-sum": "lct-learn-a", "three-sum": "lct-learn-a", "lru": "lct-learn-b"}  # the first leaf to name a problem keeps it
    # the first question of a number wins; none without a number is lost to a crash (it files under 0); a missing note is None
    assert got.questions == {1: ("recog-1", 501), 146: ("recog-146", None), 0: ("recog-x", None)}


@pytest.fixture
def command(tmp_path, monkeypatch):
    """`company_branch.py x <command>` on a spec in a folder, with the vault's answers faked."""
    monkeypatch.setattr(config, "BRANCHES", tmp_path)
    monkeypatch.setattr(company_branch, "LEARN", tmp_path / "cards")
    monkeypatch.setattr(company_branch, "known", lambda cards: branch.Known({}, set(), {}, set(), {}))

    def run(spec, name="check"):
        (tmp_path / "x.json").write_text(json.dumps({"host": "7 Sprint", "label": "03 X", "mark": "X", **spec}))
        monkeypatch.setattr(sys, "argv", ["company_branch.py", "x", name])
        return company_branch.main()
    return run


def test_a_number_listed_twice_or_an_unknown_host_ends_with_one_line(command, monkeypatch):
    with pytest.raises(SystemExit, match="^LC 5 is listed twice$"):
        command({"asked": [{"lc": 5}], "guess": [{"lc": 5}]})
    monkeypatch.setattr(config, "load", lambda: {"company": [{"deck": "other", "plan": "p"}]})
    monkeypatch.setattr(config, "CONFIG", Path("config.json"))
    monkeypatch.setattr(branches, "plan_file", lambda key: config.BRANCHES / f"{key}.plan.json")
    deal = branches.deal
    monkeypatch.setattr(company_branch.branches, "deal", lambda key, spec, probs, groups: deal(key, spec, probs, groups, Script()))
    with pytest.raises(SystemExit, match="no sprint deck '7 Sprint'"):
        command({"asked": []}, "deal")


def test_the_folders_the_build_and_the_planner_use_for_the_branches_are_one():
    assert branches.EXTRA.parent == config.BRANCHES
