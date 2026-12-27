"""Which deck each card has in a fresh build of the system-design deck."""
from __future__ import annotations

import json
import shutil
import sqlite3
import subprocess
import tempfile
import zipfile
from pathlib import Path

from . import config, system_design


def deck_of_ident() -> dict[str, str]:
    """Card id in the vault -> the deck the build puts it in (its own deck, where a daily deck lent it)."""
    folder = Path(tempfile.mkdtemp(prefix="plan-build-"))
    apkg = folder / "s.apkg"
    r = subprocess.run(["uv", "run", "trellis", "--domain", system_design.DOMAIN, "build", "-o", str(apkg)], cwd=config.ROOT,
                       capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-400:])
    with zipfile.ZipFile(apkg) as z:
        z.extract("collection.anki2", folder)
    db = sqlite3.connect(folder / "collection.anki2")
    decks = {int(k): v["name"] for k, v in json.loads(db.execute("select decks from col").fetchone()[0]).items()}
    deck_of = dict(db.execute("select nid, did from cards"))
    out = {}
    for nid, tags in db.execute("select id, tags from notes"):
        ident = next((t[4:] for t in tags.split() if t.startswith("id::")), None)
        out[ident] = decks[deck_of[nid]]
    db.close()
    shutil.rmtree(folder, ignore_errors=True)
    return out
