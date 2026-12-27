"""What a fresh build of the system-design deck holds, read without importing it: which deck each card has, and its rendered fields."""
from __future__ import annotations

import json
import shutil
import sqlite3
import subprocess
import tempfile
import zipfile
from pathlib import Path

from trellis.traces import card_id_from_tags

from . import config, system_design

SEP = "\x1f"  # between the fields of a note


def _notes() -> list[tuple[str | None, list[str], str]]:
    """Every note of a build made the normal way: (its vault id, its fields, the deck its card is in). The folder is removed always."""
    folder = Path(tempfile.mkdtemp(prefix="plan-build-"))
    try:
        apkg = folder / "s.apkg"
        r = subprocess.run(["uv", "run", "trellis", "--domain", system_design.DOMAIN, "build", "-o", str(apkg)], cwd=config.ROOT,
                           capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr[-400:])
        with zipfile.ZipFile(apkg) as z:
            z.extract("collection.anki2", folder)
        db = sqlite3.connect(folder / "collection.anki2")
        try:
            decks = {int(k): v["name"] for k, v in json.loads(db.execute("select decks from col").fetchone()[0]).items()}
            deck_of = dict(db.execute("select nid, did from cards"))
            return [(card_id_from_tags(tags.split()), flds.split(SEP), decks[deck_of[nid]])
                    for nid, tags, flds in db.execute("select id, tags, flds from notes")]
        finally:
            db.close()
    finally:
        shutil.rmtree(folder, ignore_errors=True)


def deck_of_ident() -> dict[str, str]:
    """Card id in the vault -> the deck the build puts it in (its own deck, where a daily deck lent it)."""
    return {ident: deck for ident, _, deck in _notes()}


def fields_of_ident() -> dict[str, list[str]]:
    """Card id in the vault -> its note fields, rendered as Anki shows them."""
    return {ident: flds for ident, flds, _ in _notes() if ident}
