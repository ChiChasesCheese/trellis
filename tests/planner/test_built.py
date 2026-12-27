"""What the planner reads from a fresh build of the system-design deck: one function, and its temporary folder never stays."""
import json
import sqlite3
import subprocess
import zipfile
from pathlib import Path

import pytest

from planner.inputs import built


@pytest.fixture
def build(tmp_path, monkeypatch):
    """`trellis build -o <apkg>` replaced by one that writes a package of two notes (one without a vault id); returns the folders made."""
    made = []
    monkeypatch.setattr(built.tempfile, "mkdtemp", lambda prefix: made.append(tmp_path / f"b{len(made)}") or made[-1].mkdir() or str(made[-1]))
    state = {"code": 0}

    def run(cmd, **kw):
        if not state["code"]:
            db = tmp_path / "collection.anki2"
            db.unlink(missing_ok=True)
            con = sqlite3.connect(db)
            con.execute("create table col (decks text)")
            con.execute("insert into col values (?)", (json.dumps({"1": {"name": "Home A"}, "2": {"name": "Home B"}}),))
            con.execute("create table cards (nid int, did int)")
            con.execute("create table notes (id int, tags text, flds text)")
            con.executemany("insert into cards values (?, ?)", [(10, 1), (20, 2)])
            con.executemany("insert into notes values (?, ?, ?)", [(10, " id::a other ", "front\x1fback"), (20, " plain ", "x\x1fy")])
            con.commit()
            con.close()
            with zipfile.ZipFile(Path(cmd[-1]), "w") as z:
                z.write(db, "collection.anki2")
        return subprocess.CompletedProcess(cmd, state["code"], "", "build failed: no skeleton")

    monkeypatch.setattr(built.subprocess, "run", run)
    return made, state


def test_a_build_gives_each_note_its_fields_and_deck_and_leaves_no_folder(build):
    made, _ = build
    assert built.deck_of_ident() == {"a": "Home A", None: "Home B"}
    assert built.fields_of_ident() == {"a": ["front", "back"]}
    assert made and not any(folder.exists() for folder in made)


def test_a_failed_build_stops_with_what_it_said_and_leaves_no_folder(build):
    made, state = build
    state["code"] = 1
    for read in (built.deck_of_ident, built.fields_of_ident):
        with pytest.raises(SystemExit, match="build failed: no skeleton"):
            read()
    assert len(made) == 2 and not any(folder.exists() for folder in made)
