"""CO-2: what the command line does besides print its help: exit codes, refusals, and the Anki url it hands on.

Each test names one rule of trellis/cli/ that the help text and the oracles do not show.
"""

from __future__ import annotations

import json
import subprocess

import pytest

import trellis.anki
from trellis.cli import common, main

SKELETON = """domain: {d}
title: {t}
lang: {lang}
nodes:
  - id: alpha
    title: Alpha
    children:
      - id: alpha.one
        title: One
"""
CARD = "---\nid: {id}\nnode: {node}\n---\n## Q\nq?\n## A\na\n"


def write_domain(root, domain, lang="en", cards=("card-a",), node="alpha.one"):
    (root / "skeleton").mkdir(exist_ok=True)
    (root / "skeleton" / f"{domain}.yaml").write_text(SKELETON.format(d=domain, t=domain.title(), lang=lang), encoding="utf-8")
    folder = root / "vault" / domain / "cards"
    folder.mkdir(parents=True, exist_ok=True)
    for cid in cards:
        (folder / f"{cid}.md").write_text(CARD.format(id=cid, node=node), encoding="utf-8")


@pytest.fixture
def two(tmp_path):
    """Two domains, one git repository: `alpha` is valid, `beta` has a card on a node that does not exist."""
    write_domain(tmp_path, "alpha", cards=("a-1",))
    write_domain(tmp_path, "beta", cards=("b-1",), node="nowhere")
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    subprocess.run(["git", "add", "-A"], cwd=tmp_path, check=True)
    return tmp_path


def run(root, *argv):
    return main(["--root", str(root), *argv])


def fails(root, capsys, *argv, saying):
    with pytest.raises(SystemExit) as exc:
        run(root, *argv)
    assert exc.value.code == 1
    assert saying in capsys.readouterr().err


# -- the exit code of a command over every domain is the worst one --------------------------------

def test_CO_2_all_exits_with_the_worst_domain_not_the_last(two):
    assert run(two, "--all", "validate") == 1               # alpha passes, beta (last) fails
    write_domain(two, "alpha", cards=("a-1",), node="nowhere")
    write_domain(two, "beta", cards=("b-1",))
    assert run(two, "--all", "validate") == 1               # alpha (first) fails, beta passes
    write_domain(two, "alpha", cards=("a-1",))
    assert run(two, "--all", "validate") == 0


def test_CO_2_without_a_domain_a_project_with_two_says_which(two, capsys):
    fails(two, capsys, "validate", saying="multiple domains found, pass --domain or --all: alpha, beta")


# -- commands that need one domain refuse --all ---------------------------------------------------

@pytest.mark.parametrize("argv", [("scaffold", "alpha.one"), ("import", "x.json"), ("steps",)])
def test_CO_2_a_command_for_one_domain_refuses_all(two, capsys, argv):
    fails(two, capsys, "--all", *argv, saying=f"{argv[0]} needs a single domain")


def test_CO_2_build_all_refuses_an_output_file(two, capsys):
    fails(two, capsys, "--all", "build", "-o", str(two / "x.apkg"), saying="build --all uses dist/<domain>.apkg; drop -o")


# -- build ----------------------------------------------------------------------------------------

def test_CO_2_build_refuses_a_translation_into_the_language_it_is_written_in(two, capsys):
    fails(two, capsys, "--domain", "alpha", "build", "--lang", "en", saying="alpha is written in en")


def test_CO_2_build_writes_the_package_named_by_the_domain(two, capsys):
    assert run(two, "--domain", "alpha", "build") == 0
    assert (two / "dist" / "alpha.apkg").is_file()
    assert "wrote" in capsys.readouterr().out


# -- import ---------------------------------------------------------------------------------------

def test_CO_2_import_with_a_bad_card_writes_nothing_and_fails(two, capsys):
    answer = two / "answer.json"
    answer.write_text(json.dumps([{"id": "new-1", "node": "no.such.node", "q": "q", "a": "a"}]), encoding="utf-8")
    fails(two, capsys, "--domain", "alpha", "import", str(answer), saying="nothing imported")
    assert not (two / "vault/alpha/cards/new-1.md").exists()


# -- ids ------------------------------------------------------------------------------------------

def test_CO_2_ids_against_all_zeros_skips_the_history_check(two, capsys):
    assert run(two, "ids", "--update") == 0
    assert run(two, "ids", "--check", "--against", "0000000") == 0
    assert "no previous tip, history check skipped" in capsys.readouterr().out


def test_CO_2_ids_check_fails_on_a_card_that_vanished(two, capsys):
    assert run(two, "ids", "--update") == 0
    (two / "vault/alpha/cards/a-1.md").unlink()
    assert run(two, "ids", "--check") == 1
    assert "1 offence(s)" in capsys.readouterr().out


# -- retire ---------------------------------------------------------------------------------------

def test_CO_2_retire_dry_run_says_would_be_and_moves_nothing(two, capsys):
    assert run(two, "retire", "a-1", "--reason", "test", "--dry-run", "--no-anki") == 0
    assert "1 card(s) would be retired" in capsys.readouterr().out
    assert (two / "vault/alpha/cards/a-1.md").is_file()


def test_CO_5_move_names_a_reading_whose_block_never_closes_only_when_it_is_selected(two, capsys):
    folder = two / "vault/alpha/readings"
    folder.mkdir(parents=True)
    (folder / "open.md").write_text("---\nnodes: [alpha.one]\nbody\n", encoding="utf-8")
    (folder / "fine.md").write_text("---\nnodes: [alpha.one]\n---\nbody\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=two, check=True)
    fails(two, capsys, "move", "open", "--kind", "reading", "--to", "beta", saying="open.md: unterminated frontmatter")
    assert run(two, "move", "fine", "--kind", "reading", "--to", "beta:alpha.one", "--dry-run") == 0
    assert "would move reading fine" in capsys.readouterr().out


# -- export --check -------------------------------------------------------------------------------

def test_CO_2_export_check_exits_1_only_when_a_denied_word_is_published(two, capsys):
    (two / "atlas.yaml").write_text("domains: [alpha]\nallow: [alpha]\ndeny_words: [zebra]\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=two, check=True)
    assert run(two, "export", "--check") == 0
    (two / "vault/alpha/cards/a-1.md").write_text(CARD.format(id="a-1", node="alpha.one").replace("q?", "a zebra?"),
                                                  encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=two, check=True)
    assert run(two, "export", "--check") == 1


# -- the Anki url ---------------------------------------------------------------------------------

def test_CO_2_the_client_the_cli_hands_on_carries_the_url_it_was_given(monkeypatch):
    seen = []
    monkeypatch.setattr(trellis.anki, "invoke", lambda action, url=None, **params: seen.append((action, url, params)) or "ok")
    assert common.anki_call("http://anki.test:1")("version", key=1) == "ok"
    assert seen == [("version", "http://anki.test:1", {"key": 1})]


def test_CO_2_the_client_for_pull_push_and_align_drops_the_url_they_pass_along(monkeypatch):
    seen = []
    monkeypatch.setattr(trellis.anki, "invoke", lambda action, url=None, **params: seen.append((action, url, params)) or "ok")
    call = common.anki_client("http://anki.test:1")
    assert call("sync", "http://elsewhere:2") == "ok" and call("deckNames", key=1) == "ok"
    assert seen == [("sync", "http://anki.test:1", {}), ("deckNames", "http://anki.test:1", {"key": 1})]


@pytest.mark.parametrize("argv", [("--domain", "alpha", "anki-align"), ("snapshot",), ("retire", "a-1", "--reason", "x"),
                                   ("move", "a-1", "--to", "beta", "--anki")])
def test_CO_2_a_command_reaches_anki_at_the_url_it_was_given(two, monkeypatch, capsys, argv):
    urls = []

    def refuse(action, url=None, **params):
        urls.append(url)
        raise trellis.anki.AnkiConnectError("down")
    monkeypatch.setattr(trellis.anki, "invoke", refuse)
    (two / "atlas.yaml").write_text("domains: [alpha]\nallow: [alpha]\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=two, check=True)
    with pytest.raises(SystemExit):
        run(two, *argv, "--anki-url", "http://anki.test:9")
    assert urls and set(urls) == {"http://anki.test:9"}
