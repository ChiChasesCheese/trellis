"""CO-4: the notes built from the fixture skeleton are the ones recorded before trellis/build.py was split.

A note is recorded as id (guid), fields, tags, deck and position. `python tests/test_build_golden.py` records again.
"""

from __future__ import annotations

import json
import sqlite3
import sys
import tempfile
import zipfile
from pathlib import Path

from trellis.build import build_package
from trellis.cards import load_cards
from trellis.skeleton import load_skeleton

FIXTURE = Path(__file__).parent / "fixtures" / "build"
GOLDEN = FIXTURE / "golden-notes.json"


def built_notes() -> dict[str, list[dict]]:
    """Every note of both fixture skeletons (one folds everything, one folds bullets only)."""
    cards, errors = load_cards(FIXTURE / "cards")
    assert not errors
    out: dict[str, list[dict]] = {}
    for name in ("skeleton", "skeleton-bullets"):
        skeleton = load_skeleton(FIXTURE / f"{name}.yaml")
        with tempfile.TemporaryDirectory() as tmp:
            apkg = Path(tmp) / "x.apkg"
            build_package(skeleton, cards, apkg)
            with zipfile.ZipFile(apkg) as z:
                (Path(tmp) / "c.db").write_bytes(z.read("collection.anki2"))
            db = sqlite3.connect(Path(tmp) / "c.db")
            decks = {int(k): v["name"] for k, v in json.loads(db.execute("select decks from col").fetchone()[0]).items()}
            rows = db.execute("select n.guid, n.flds, n.tags, c.did, c.due from notes n join cards c on c.nid = n.id").fetchall()
            db.close()
        out[name] = sorted(({"id": g, "fields": f.split("\x1f"), "tags": t.split(), "deck": decks[d], "position": due}
                            for g, f, t, d, due in rows), key=lambda n: n["position"])
    return out


def test_CO_4_the_same_notes_from_the_fixture_skeleton():
    assert built_notes() == json.loads(GOLDEN.read_text(encoding="utf-8"))


def test_CO_3_no_render_module_over_350_lines():
    root = Path(__file__).parent.parent / "trellis"
    long = {str(f.relative_to(root)): n for f in [root / "build.py", *(root / "render").glob("*.py")]
            if (n := len(f.read_text(encoding="utf-8").splitlines())) > 350}
    assert not long


def test_CO_4_the_stylesheet_is_package_data():
    assert "package-data" in (Path(__file__).parent.parent / "pyproject.toml").read_text(encoding="utf-8")
    assert (Path(__file__).parent.parent / "trellis" / "render" / "card.css").is_file()


if __name__ == "__main__":
    GOLDEN.write_text(json.dumps(built_notes(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sys.exit(0)
