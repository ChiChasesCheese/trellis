"""The card ledger (cards.lock), `trellis retire`, `trellis move` and the one place notes are deleted (ADR 0016)."""

import json
import subprocess
from pathlib import Path

import pytest

from tests.fake_anki import FakeAnki
from trellis import anki, ledger, restructure
from trellis.restructure import RestructureError

SKELETON = """domain: {d}
title: {t}
nodes:
  - id: alpha
    order: 1
    title: Alpha
    children:
      - id: alpha.one
        title: One
      - id: alpha.two
        title: Two
"""
CARD = "---\nid: {id}\nnode: {node}\n{extra}---\n## Q\nq?\n## A\na\n"


def git(root, *args):
    subprocess.run(["git", *args], cwd=root, check=True, capture_output=True)


@pytest.fixture
def repo(tmp_path):
    for d, t in (("demo", "Demo"), ("other", "Other")):
        (tmp_path / "skeleton").mkdir(exist_ok=True)
        (tmp_path / "skeleton" / f"{d}.yaml").write_text(SKELETON.format(d=d, t=t), encoding="utf-8")
    write_card(tmp_path, "demo", "card-a", "alpha.one")
    write_card(tmp_path, "demo", "card-b", "alpha.two")
    reading = tmp_path / "vault/demo/readings/r1.md"
    reading.parent.mkdir(parents=True)
    reading.write_text("---\nnodes: [alpha.one, alpha.two]\n---\n# R1\nbody\n", encoding="utf-8")
    git(tmp_path, "init", "-q")
    track(tmp_path)
    return tmp_path


def write_card(root, folder, cid, node, extra=""):
    path = root / f"vault/{folder}/cards/{cid}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(CARD.format(id=cid, node=node, extra=extra), encoding="utf-8")
    return path


def track(root):
    git(root, "add", "-A")


def client(fake):
    return lambda action, url=None, **params: fake(action, **params)


def update(root):
    entries, _ = ledger.update(ledger.read_ledger(root), ledger.scan(root))
    ledger.write_ledger(root, entries)


def check(root):
    return ledger.check(ledger.read_ledger(root), ledger.scan(root))


def test_a_card_moved_to_a_gitignored_folder_is_local_not_lost(repo):
    update(repo)
    (repo / ".gitignore").write_text("vault/other/\n", encoding="utf-8")
    moved = repo / "vault/other/cards/card-b.md"
    moved.parent.mkdir(parents=True)
    (repo / "vault/demo/cards/card-b.md").rename(moved)
    track(repo)
    assert any("lost card-b" in p for p in check(repo))
    entries, changes = ledger.update(ledger.read_ledger(repo), ledger.scan(repo), None, ledger.scan_local(repo))
    ledger.write_ledger(repo, entries)
    assert entries["card-b"].status == "local" and len(changes) == 1
    assert check(repo) == []
    (repo / ".gitignore").write_text("", encoding="utf-8")          # public again
    track(repo)
    update(repo)
    assert ledger.read_ledger(repo)["card-b"].status == "live"


def test_an_unadded_card_file_does_not_count_as_local(repo):
    update(repo)
    git(repo, "rm", "-q", "--cached", "vault/demo/cards/card-b.md")
    assert ledger.scan_local(repo) == set()


# -- T1 -----------------------------------------------------------------------------------------

def test_update_lists_every_live_card_sorted(repo):
    update(repo)
    lines = (repo / "cards.lock").read_text(encoding="utf-8").splitlines()
    assert lines == ["card-a\tdemo\tlive\t", "card-b\tdemo\tlive\t"]
    assert check(repo) == []


def test_a_deleted_card_fails_the_check_and_the_line_stays(repo):
    update(repo)
    (repo / "vault/demo/cards/card-b.md").unlink()
    (out,) = check(repo)
    assert out.startswith("lost card-b")
    update(repo)                                  # never deletes a line
    assert "card-b" in (repo / "cards.lock").read_text(encoding="utf-8")
    assert len(check(repo)) == 1


def test_a_replaced_card_passes_across_domains(repo):
    update(repo)
    (repo / "vault/demo/cards/card-b.md").unlink()
    write_card(repo, "other", "card-c", "alpha.one", "replaces: [card-b]\n")
    track(repo)
    assert len(check(repo)) == 0                  # named by a live card's replaces, even in another domain
    update(repo)
    entries = ledger.read_ledger(repo)
    assert (entries["card-b"].status, entries["card-b"].note) == ("replaced", "card-c")
    assert entries["card-c"].domain == "other"
    assert check(repo) == []


def test_replacing_a_live_card_is_an_offence(repo):
    write_card(repo, "other", "card-c", "alpha.one", "replaces: [card-b]\n")
    track(repo)
    (out,) = check(repo)
    assert "card-c replaces card-b, which is still a live card" in out


def test_a_retired_line_passes(repo):
    update(repo)
    (repo / "vault/demo/cards/card-b.md").unlink()
    assert len(check(repo)) == 1
    ledger.mark(repo, "card-b", status="retired", note="duplicate of a")
    assert check(repo) == []


def test_two_live_cards_with_one_id_fail(repo):
    write_card(repo, "other", "card-a", "alpha.one")
    track(repo)
    (out,) = check(repo)
    assert out.startswith("duplicate id card-a")


def test_untracked_cards_are_not_live(repo):
    write_card(repo, "demo", "card-new", "alpha.one")
    update(repo)
    assert "card-new" not in (repo / "cards.lock").read_text(encoding="utf-8")


# -- T2 -----------------------------------------------------------------------------------------

def test_retire_archives_and_never_deletes(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::Alpha", reps=4)
    done = restructure.retire(repo, ["card-a"], "merged into b", call=client(fake), say=lambda _: None)
    assert done == ["card-a"]
    assert "deleteNotes" not in fake.calls and "deleteDecks" not in fake.calls
    card = fake.card_of("card-a")
    assert card["deckName"] == "📦 其他::归档" and card["queue"] == -1 and card["reps"] == 4
    assert "trellis::retired" in fake.note("card-a")["tags"]
    assert not (repo / "vault/demo/cards/card-a.md").exists()
    assert (repo / "research/retired/demo/card-a.md").exists()
    entry = ledger.read_ledger(repo)["card-a"]
    assert (entry.status, entry.note) == ("retired", "merged into b")
    assert ledger.check(ledger.read_ledger(repo), ledger.scan(repo)) == []


def test_retire_dry_run_changes_nothing(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", deck="Demo", reps=1)
    out = []
    restructure.retire(repo, ["card-*"], "x", call=client(fake), dry_run=True, say=out.append)
    assert len(out) == 2 and fake.card_of("card-a")["deckName"] == "Demo"
    assert (repo / "vault/demo/cards/card-a.md").exists()
    assert ledger.read_ledger(repo)["card-a"].status == "live"
    assert not {"suspend", "changeDeck", "addTags", "sync"} & set(fake.calls)


def test_retire_needs_a_reason_and_a_match(repo):
    with pytest.raises(RestructureError):
        restructure.retire(repo, ["card-a"], " ", call=None)
    with pytest.raises(RestructureError):
        restructure.retire(repo, ["nope"], "x", call=None)


def test_delete_notes_refuses_reviewed_notes(tmp_path):
    fake = FakeAnki()
    reviewed = fake.add_note("old", reps=3)
    fresh = fake.add_note("new")
    with pytest.raises(anki.ReviewedNotes):
        anki.delete_notes([reviewed, fresh], call=client(fake))
    with pytest.raises(anki.ReviewedNotes):       # lose_history without a backup is still a refusal
        anki.delete_notes([reviewed], call=client(fake), lose_history=True)
    assert "deleteNotes" not in fake.calls
    out = anki.delete_notes([reviewed], call=client(fake), lose_history=True, backup=tmp_path / "bk")
    assert out["deleted"] == 1 and out["reviewed"] == 1 and len(out["exported"]) == 1
    assert Path(out["exported"][0]).exists()
    assert fake.calls.index("exportPackage") < fake.calls.index("deleteNotes")
    assert anki.delete_notes([fresh], call=client(fake))["deleted"] == 1


def test_only_anki_py_calls_delete_notes():
    root = Path(__file__).resolve().parents[1]
    offenders = [p.relative_to(root).as_posix() for folder in ("trellis", "scripts")
                 for p in (root / folder).rglob("*.py") if "deleteNotes" in p.read_text(encoding="utf-8")]
    assert offenders == ["trellis/anki.py"]


# -- T3 -----------------------------------------------------------------------------------------

def test_move_keeps_ids_retags_and_redecks(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one", "extra"], deck="Demo::01 Alpha::One", reps=2)
    done = restructure.move(repo, ["card-a"], "other:alpha.two", anki=True, call=client(fake), say=lambda _: None)
    assert done == ["card-a"]
    moved = repo / "vault/other/cards/card-a.md"
    assert moved.exists() and not (repo / "vault/demo/cards/card-a.md").exists()
    assert "id: card-a" in moved.read_text(encoding="utf-8") and "node: alpha.two" in moved.read_text(encoding="utf-8")
    tags = fake.note("card-a")["tags"]
    assert "other::alpha::two" in tags and "demo::alpha::one" not in tags and "extra" in tags
    assert fake.card_of("card-a")["deckName"] == "Other::01 Alpha::Two" and fake.card_of("card-a")["reps"] == 2
    assert not {"deleteNotes", "deleteDecks"} & set(fake.calls)
    assert ledger.read_ledger(repo)["card-a"].domain == "other"


def test_move_without_a_node_needs_it_to_exist_in_the_target(repo):
    sk = repo / "skeleton/other.yaml"
    sk.write_text(sk.read_text(encoding="utf-8").replace("alpha.two", "alpha.three"), encoding="utf-8")
    with pytest.raises(RestructureError, match="not in other's skeleton"):
        restructure.move(repo, ["card-b"], "other", call=None)
    assert (repo / "vault/demo/cards/card-b.md").exists()                  # nothing moved
    restructure.move(repo, ["card-a"], "other", call=None, say=lambda _: None)   # alpha.one exists there
    assert "node: alpha.one" in (repo / "vault/other/cards/card-a.md").read_text(encoding="utf-8")


def test_move_refuses_an_unknown_node_and_a_collision(repo):
    with pytest.raises(RestructureError, match="not in other's skeleton"):
        restructure.move(repo, ["card-a"], "other:nope", call=None)
    write_card(repo, "other", "other-x", "alpha.one")
    (repo / "vault/other/cards/card-a.md").write_text("x", encoding="utf-8")
    with pytest.raises(RestructureError, match="already exists"):
        restructure.move(repo, ["card-a"], "other", call=None)


def test_move_dry_run_touches_nothing(repo):
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo")
    restructure.move(repo, ["card-a"], "other:alpha.two", anki=True, call=client(fake), dry_run=True, say=lambda _: None)
    assert (repo / "vault/demo/cards/card-a.md").exists()
    assert "demo::alpha::one" in fake.note("card-a")["tags"] and fake.card_of("card-a")["deckName"] == "Demo"
    assert not {"addTags", "removeTags", "changeDeck", "sync"} & set(fake.calls)


def test_move_a_reading_sets_nodes(repo):
    restructure.move(repo, ["r1"], "other:alpha.two", kind="reading", call=None, say=lambda _: None)
    text = (repo / "vault/other/readings/r1.md").read_text(encoding="utf-8")
    assert "nodes: [alpha.two]" in text and "# R1" in text


# -- round 2: the review's findings --------------------------------------------------------------

from trellis.anki import AnkiConnectError
from trellis.skeleton import load_skeleton


def test_align_does_not_undo_retire(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::01 Alpha::One", reps=4)
    fake.add_note("card-b", tags=["demo::alpha::two"], deck="Demo::01 Alpha::One")      # mis-decked: align fixes it
    restructure.retire(repo, ["card-a"], "dup", call=client(fake), say=lambda _: None)
    assert fake.card_of("card-a")["deckName"] == "📦 其他::归档"
    out = anki.align(load_skeleton(repo / "skeleton/demo.yaml"), call=client(fake))
    assert out["moved"] == 1
    assert fake.card_of("card-a")["deckName"] == "📦 其他::归档" and fake.card_of("card-a")["queue"] == -1
    assert fake.card_of("card-b")["deckName"] == "Demo::01 Alpha::Two"


def _snapshot(fake):
    return ({g: (n["noteId"], list(n["tags"])) for g, n in fake.notes.items()},
            {c: r["deckName"] for c, r in fake.cards.items()})


def test_move_checks_everything_before_the_first_anki_change(repo):
    update(repo)
    (repo / "vault/demo/cards/card-b.md").write_text("---\nid: card-b\n---\n## Q\nq\n## A\na\n", encoding="utf-8")
    track(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::01 Alpha::One")
    fake.add_note("card-b", tags=["demo::alpha::two"], deck="Demo::01 Alpha::Two")
    before = _snapshot(fake)
    with pytest.raises(RestructureError, match="node line"):
        restructure.move(repo, ["card-a", "card-b"], "other:alpha.two", anki=True, call=client(fake),
                         say=lambda _: None)
    assert _snapshot(fake) == before
    assert not {"addTags", "removeTags", "changeDeck", "createDeck", "sync"} & set(fake.calls)
    assert (repo / "vault/demo/cards/card-a.md").exists() and not (repo / "vault/other").exists()
    assert ledger.read_ledger(repo)["card-a"].domain == "demo"


def test_move_anki_failure_leaves_files_alone(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::01 Alpha::One")

    def broken(action, url=None, **params):
        if action == "changeDeck":
            raise AnkiConnectError("boom")
        return fake(action, **params)

    with pytest.raises(AnkiConnectError):
        restructure.move(repo, ["card-a"], "other:alpha.two", anki=True, call=broken, say=lambda _: None)
    assert (repo / "vault/demo/cards/card-a.md").exists() and not (repo / "vault/other").exists()
    assert ledger.read_ledger(repo)["card-a"].domain == "demo"


def test_retire_survives_a_busy_sync_and_writes_each_ledger_line(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", deck="Demo", reps=2)
    fake.add_note("card-b", deck="Demo")

    def busy(action, url=None, **params):
        if action == "sync":
            raise AnkiConnectError("Collection lifecycle operation is active")
        return fake(action, **params)

    out = []
    done = restructure.retire(repo, ["card-*"], "x", call=busy, say=out.append)
    assert done == ["card-a", "card-b"]
    assert (repo / "research/retired/demo/card-a.md").exists() and (repo / "research/retired/demo/card-b.md").exists()
    entries = ledger.read_ledger(repo)
    assert entries["card-a"].status == entries["card-b"].status == "retired"
    assert any("sync failed" in line for line in out)
    assert fake.calls.count("sync") == 0 or fake.calls[-1] == "sync"        # sync is only ever the last call


def test_retire_resumes_after_a_crash_and_records_correctly(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", deck="Demo::Pre")
    fake.add_note("card-b", deck="Demo::Pre")
    fake.cards[fake.note("card-a")["noteId"] * 10]["queue"] = -1      # card-a was suspended by hand beforehand
    state = {"armed": True}

    def crashy(action, url=None, **params):
        if action == "addTags" and fake.note("card-b")["noteId"] in params["notes"] and state["armed"]:
            state["armed"] = False
            raise OSError("connection reset")          # card-b is archived and suspended, its file not yet moved
        return fake(action, **params)

    with pytest.raises(OSError):
        restructure.retire(repo, ["card-*"], "dup", call=crashy, say=lambda _: None)
    assert (repo / "research/retired/demo/card-a.md").exists() and (repo / "vault/demo/cards/card-b.md").exists()
    assert ledger.read_ledger(repo)["card-a"].status == "retired" and ledger.read_ledger(repo)["card-b"].status == "live"
    assert fake.card_of("card-b")["deckName"] == "📦 其他::归档"

    done = restructure.retire(repo, ["card-a", "card-b"], "dup", call=client(fake), say=lambda _: None)
    assert done == ["card-a", "card-b"]
    assert (repo / "research/retired/demo/card-b.md").exists() and not (repo / "vault/demo/cards/card-b.md").exists()
    assert {e.status for e in ledger.read_ledger(repo).values()} == {"retired"}
    import json
    record = json.loads((repo / restructure.RECORD).read_text(encoding="utf-8"))
    a, b = fake.note("card-a")["noteId"] * 10, fake.note("card-b")["noteId"] * 10
    assert record["was_suspended"] == [a]                       # card-b's own suspension is not "was suspended"
    assert record["decks"] == {str(a): "Demo::Pre", str(b): "Demo::Pre"}
    assert ledger.check(ledger.read_ledger(repo), ledger.scan(repo), ledger.scan_retired(repo)) == []


def test_move_changes_a_deck_only_where_the_build_put_the_card(repo):
    update(repo)
    sk = repo / "skeleton/demo.yaml"
    sk.write_text(sk.read_text(encoding="utf-8") + "own_decks:\n  alpha.two: Special::Own\n", encoding="utf-8")
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="5 Daily")             # a daily script took it
    fake.add_note("card-b", tags=["demo::alpha::two"], deck="Special::Own")        # its own deck: where the build put it
    restructure.move(repo, ["card-a", "card-b"], "other:alpha.one", anki=True, call=client(fake), say=lambda _: None)
    assert fake.card_of("card-a")["deckName"] == "5 Daily"                        # kept
    assert "other::alpha::one" in fake.note("card-a")["tags"] and "demo::alpha::one" not in fake.note("card-a")["tags"]
    assert fake.card_of("card-b")["deckName"] == "Other::01 Alpha::One"            # moved
    assert "other::alpha::one" in fake.note("card-b")["tags"]


def test_ids_check_against_a_ref_finds_deleted_lines(repo):
    update(repo)
    git(repo, "add", "-A")
    git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "ledger")
    assert ledger.check_history(repo, "HEAD") == []
    path = repo / "cards.lock"
    path.write_text("".join(line for line in path.read_text(encoding="utf-8").splitlines(True)
                            if not line.startswith("card-b")), encoding="utf-8")
    assert ledger.check_history(repo, "HEAD") == ["ledger line for card-b was deleted since HEAD"]
    with pytest.raises(ledger.LedgerError):
        ledger.check_history(repo, "no-such-ref")


def test_ids_cli_against(repo, capsys):
    from trellis import cli
    update(repo)
    git(repo, "add", "-A")
    git(repo, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "ledger")
    assert cli.main(["--root", str(repo), "ids", "--check", "--against", "HEAD"]) == 0
    assert cli.main(["--root", str(repo), "ids", "--check", "--against", "0" * 40]) == 0   # new branch: skipped
    (repo / "cards.lock").write_text("card-a\tdemo\tlive\t\n", encoding="utf-8")
    assert cli.main(["--root", str(repo), "ids", "--check", "--against", "HEAD"]) == 1
    assert "ledger line for card-b was deleted" in capsys.readouterr().out


def test_the_ledger_sees_deck_card_ids_and_retired_folders(repo):
    path = repo / "research/decks/quick/cards/d01.jsonl"
    path.parent.mkdir(parents=True)
    path.write_text('{"kp": "x", "fmt": "cloze"}\n{"id": "q-1", "kp": "y"}\n', encoding="utf-8")
    track(repo)
    extra = ledger.scan_extra(repo)
    assert [(c.id, c.domain) for c in extra] == [("q-1", "deck:quick")]
    update(repo)
    retired = repo / "research/retired/demo/card-a.md"
    retired.parent.mkdir(parents=True)
    (repo / "vault/demo/cards/card-a.md").rename(retired)          # moved by hand
    assert ledger.check(ledger.read_ledger(repo), ledger.scan(repo)) != []
    assert ledger.check(ledger.read_ledger(repo), ledger.scan(repo), ledger.scan_retired(repo)) == []
    entries, _ = ledger.update(ledger.read_ledger(repo), ledger.scan(repo), ledger.scan_retired(repo))
    assert entries["card-a"].status == "retired"


def test_delete_notes_counts_a_reset_card_as_reviewed(tmp_path):
    fake = FakeAnki()
    reset = fake.add_note("reset")
    fake.reset("reset")                                    # forgetCards: reps 0, type new, revlog kept
    lapsed = fake.add_note("lapsed")
    fake.card_of("lapsed").update(lapses=1)
    typed = fake.add_note("typed")
    fake.card_of("typed").update(type=1)
    fresh = fake.add_note("fresh")
    for note in (reset, lapsed, typed):
        with pytest.raises(anki.ReviewedNotes):
            anki.delete_notes([note], call=client(fake))
    assert "deleteNotes" not in fake.calls
    assert anki.delete_notes([fresh], call=client(fake))["deleted"] == 1


# -- review round 3 ---------------------------------------------------------------------------

def test_align_leaves_planner_decks_alone_but_aligns_within_a_top_level_deck(repo):
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="5 Daily::Day 3")      # a planner's deck: left
    fake.add_note("card-b", tags=["demo::alpha::two"], deck="Demo::01 Alpha::One")  # wrong leaf, same top: moved
    fake.add_note("card-c", tags=["demo::alpha::one"], deck="Elsewhere")            # not numbered: moved
    fake.add_note("card-d", tags=["demo::alpha::one"], deck="9 Demo::Old")          # numbered but the domain's own: moved
    sk = repo / "skeleton/demo.yaml"
    sk.write_text(sk.read_text(encoding="utf-8").replace("title: Demo", "title: Demo\ndeck: 9 Demo"), encoding="utf-8")
    out = anki.align(load_skeleton(sk), call=client(fake))
    assert fake.card_of("card-a")["deckName"] == "5 Daily::Day 3"
    assert fake.card_of("card-b")["deckName"].startswith("9 Demo::") and fake.card_of("card-c")["deckName"].startswith("9 Demo::")
    assert fake.card_of("card-d")["deckName"].startswith("9 Demo::") and fake.card_of("card-d")["deckName"] != "9 Demo::Old"
    assert out["moved"] == 3


def test_move_resumes_after_a_crash_between_cards(repo, monkeypatch):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::01 Alpha::One", reps=2)
    fake.add_note("card-b", tags=["demo::alpha::two"], deck="Demo::01 Alpha::Two")
    real = ledger.mark
    state = {"n": 0}

    def crashy(*a, **k):
        real(*a, **k)
        state["n"] += 1
        if state["n"] == 1:
            raise OSError("disk gone")

    monkeypatch.setattr(ledger, "mark", crashy)
    with pytest.raises(OSError):
        restructure.move(repo, ["card-a", "card-b"], "other:alpha.two", anki=True, call=client(fake), say=lambda _: None)
    monkeypatch.setattr(ledger, "mark", real)
    assert (repo / "vault/other/cards/card-a.md").exists() and (repo / "vault/demo/cards/card-b.md").exists()
    assert ledger.read_ledger(repo)["card-a"].domain == "other" and ledger.read_ledger(repo)["card-b"].domain == "demo"
    fake.calls.clear()
    done = restructure.move(repo, ["card-a", "card-b"], "other:alpha.two", anki=True, call=client(fake), say=lambda _: None)
    assert done == ["card-a", "card-b"]
    assert fake.calls.count("changeDeck") == 0 and "removeTags" not in fake.calls     # card-a not changed twice; card-b's was done
    assert {e.domain for e in ledger.read_ledger(repo).values()} == {"other"}
    assert not (repo / "vault/demo/cards/card-b.md").exists() and (repo / "vault/other/cards/card-b.md").exists()
    assert fake.card_of("card-a")["deckName"] == "Other::01 Alpha::Two" and fake.card_of("card-a")["reps"] == 2
    track(repo)
    assert ledger.check(ledger.read_ledger(repo), ledger.scan(repo)) == []


def test_move_says_when_the_old_deck_is_unknown(repo):
    update(repo)
    (repo / "skeleton/demo.yaml").unlink()                 # the old skeleton is gone
    fake = FakeAnki()
    fake.add_note("card-a", tags=["demo::alpha::one"], deck="Demo::01 Alpha::One")
    out = []
    restructure.move(repo, ["card-a"], "other:alpha.two", anki=True, call=client(fake), say=out.append, dry_run=True)
    line = next(x for x in out if "re-tag" in x)
    assert "old deck unknown: 1, re-tagged only" in line and "keep their deck" not in line


def test_a_folder_belongs_to_its_domain_whatever_views_or_local_files_say(repo):
    """A merged view naming the same folder (sorted first) and a local-only skeleton must not move a folder's
    cards to another domain: this machine's ledger has to equal CI's."""
    from trellis.ledger import folder_domains
    view = "domain: aaa-view\ntitle: View\nvault: demo\ninclude:\n  - other\nnodes:\n  - id: x\n    title: X\n"
    (repo / "skeleton" / "aaa-view.yaml").write_text(view, encoding="utf-8")
    track(repo)
    local = "domain: aab-local\ntitle: Local\nvault: demo\nnodes:\n  - id: y\n    title: Y\n"
    (repo / "skeleton" / "aab-local.yaml").write_text(local, encoding="utf-8")  # never tracked
    m = folder_domains(repo)
    assert m["demo"] == "demo" and m["other"] == "other"


def test_retire_archives_every_card_and_tags_every_note_it_retires(repo):
    update(repo)
    fake = FakeAnki()
    fake.add_note("card-a", deck="Demo", reps=1)
    fake.add_note("card-b", deck="Demo", reps=2)
    restructure.retire(repo, ["card-a", "card-b"], "dup", call=client(fake), say=lambda _: None)
    for name in ("card-a", "card-b"):
        assert fake.card_of(name)["deckName"] == "📦 其他::归档" and fake.card_of(name)["queue"] == -1
        assert "trellis::retired" in fake.note(name)["tags"]


def test_archive_notes_takes_every_card_and_every_note_of_a_plan(tmp_path):
    fake = FakeAnki()
    first, second = fake.add_note("card-a", deck="Demo"), fake.add_note("card-b", deck="Demo")
    plan = restructure.RetirePlan(card=None, dest="", notes=[first, second], cards=[first * 10, second * 10])
    assert restructure.archive_notes(tmp_path, [plan], client(fake)) == 2
    assert {c["deckName"] for c in fake.cards.values()} == {"📦 其他::归档"} and {c["queue"] for c in fake.cards.values()} == {-1}
    assert all("trellis::retired" in n["tags"] for n in fake.notes.values())
    assert len(json.loads((tmp_path / restructure.RECORD).read_text(encoding="utf-8"))["decks"]) == 2
