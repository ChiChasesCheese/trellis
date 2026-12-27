"""CO-4: the package built from the fixture skeletons is the one recorded before trellis/build.py was split.

A note is recorded as id (guid), fields, tags, deck and position; a note type as its id, field names and both templates;
a deck as its id and name; the stylesheet as a hash. Those ids are what makes a re-import land on the same notes.
`python tests/test_build_golden.py` records again.
"""

from __future__ import annotations

import hashlib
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
GOLDEN = FIXTURE / "golden-package.json"


SKELETONS = ("skeleton", "skeleton-bullets", "skeleton-plain")   # folds everything, folds bullets only, folds nothing


def built_package() -> dict[str, dict]:
    cards, errors = load_cards(FIXTURE / "cards")
    assert not errors
    out: dict[str, dict] = {}
    for name in SKELETONS:
        skeleton = load_skeleton(FIXTURE / f"{name}.yaml")
        with tempfile.TemporaryDirectory() as tmp:
            apkg = Path(tmp) / "x.apkg"
            build_package(skeleton, cards, apkg)
            with zipfile.ZipFile(apkg) as z:
                (Path(tmp) / "c.db").write_bytes(z.read("collection.anki2"))
            db = sqlite3.connect(Path(tmp) / "c.db")
            models, decks = db.execute("select models, decks from col").fetchone()
            decks = {int(k): v["name"] for k, v in json.loads(decks).items()}
            rows = db.execute("select n.guid, n.flds, n.tags, c.did, c.due from notes n join cards c on c.nid = n.id").fetchall()
            db.close()
        out[name] = {
            "notes": sorted(({"id": g, "fields": f.split("\x1f"), "tags": t.split(), "deck": decks[d], "position": due}
                             for g, f, t, d, due in rows), key=lambda n: n["position"]),
            "decks": {str(k): v for k, v in decks.items()},
            "models": sorted(({"id": int(i), "name": m["name"], "fields": [f["name"] for f in m["flds"]],
                               "templates": [[t["name"], t["qfmt"], t["afmt"]] for t in m["tmpls"]],
                               "css_sha256": hashlib.sha256(m["css"].encode("utf-8")).hexdigest()}
                              for i, m in json.loads(models).items()), key=lambda m: m["id"]),
        }
    return out


def test_CO_4_the_same_package_from_the_fixture_skeletons():
    assert built_package() == json.loads(GOLDEN.read_text(encoding="utf-8"))


def test_CO_3_no_render_module_over_350_lines():
    root = Path(__file__).parent.parent / "trellis"
    long = {str(f.relative_to(root)): n for f in [root / "build.py", *(root / "render").glob("*.py")]
            if (n := len(f.read_text(encoding="utf-8").splitlines())) > 350}
    assert not long


def test_CO_4_the_stylesheet_is_package_data():
    assert "package-data" in (Path(__file__).parent.parent / "pyproject.toml").read_text(encoding="utf-8")
    assert (Path(__file__).parent.parent / "trellis" / "render" / "card.css").is_file()


if __name__ == "__main__":
    GOLDEN.write_text(json.dumps(built_package(), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    sys.exit(0)
