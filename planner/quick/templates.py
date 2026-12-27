"""The quick deck's note types: their fields, and their fronts and backs put together from the files in templates/.

An editor works on the files: `quick.css`, and per format `<format>.front.html` / `.front.js` / `.back.html` / `.back.js`. The script
files hold the card's own code; what every tapped format shares is in `shared/`. A file is read line by line, each line stripped
and joined with the next (no newline reaches Anki), a line that starts with `//` is a comment. `@@NAME@@` stands for a shared part.

What the scripts of the tapped formats have to get right on a phone:
- AnkiMobile shows the answer on any tap unless the element tapped is a link or button, has an onclick handler, or carries the class
  `tappable` (its manual, "JavaScript"). The options carry both, and their children take no pointer events, so the element tapped
  is always the option itself. Once the card is answered they give both up: the next tap anywhere flips.
- The answer is marked on the front at once, then the card turns itself where the client lets a script do that (desktop, AnkiDroid,
  and AnkiMobile's unofficial tap message). Where it does not, the usual tap does. A turn must never fire on the answer side, where
  the same tap would grade the card, so it checks that the front it belongs to is still shown.
- The pick reaches the back through sessionStorage, and through a global for clients that keep one page per card pair.
A QA note can host a choice card: the options sit inside its Question field as <div class="opts" id="opts" data-c="B">, and its scripts
wake up only when that element is there. A self-graded card rewritten as a tap card keeps its note, and with it its history; changing
a note's type would force a one-way full sync (Chi, 2026-11-22: 自评卡全部改成点选).
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any, NamedTuple

from trellis.build import CSS, NOTE_BLOCK, note_fields

from planner.inputs import config
from planner.model.backs import GRAPH_CSS, SOURCE_CSS

FOLDER = Path(__file__).parent / "templates"
FLIP_MS = (450, 1100)  # right, wrong: time to see the mark before the card turns
NO_FLIP = "function flip(ok){}"


class Model(NamedTuple):
    name: str
    fields: list[str]
    cloze: bool = False


MODELS = {
    "qa": Model("Trellis Quick QA", ["Question", "Answer", "Why", "Crumb", "Kind", "Point"]),
    "cloze": Model("Trellis Quick Cloze", ["Text", "Why", "Crumb", "Point"], True),
    "mc": Model("Trellis Quick Choice", ["Question", "Opts", "Correct", "Answer", "Why", "Crumb", "Point"]),
    "order": Model("Trellis Quick Order", ["Question", "Lines", "Solution", "Why", "Crumb", "Point"]),
    "match": Model("Trellis Quick Match", ["Question", "Left", "Right", "Solution", "Why", "Crumb", "Point"]),
    "multi": Model("Trellis Quick Multi", ["Question", "Opts", "Correct", "Answer", "Why", "Crumb", "Point"]),
    "bug": Model("Trellis Quick Bug", ["Question", "Lines", "Correct", "Answer", "Why", "Crumb", "Point"]),
    "judge": Model("Trellis Quick Judge", ["Question", "Rows", "Correct", "Answer", "Why", "Crumb", "Point"]),
    "read": Model("Trellis Quick Read", ["Title", "Body", "Key", "Crumb", "Point"]),
}
MODEL_OF = {"flaw": "qa"}


def _flat(path: Path) -> str:
    lines = (line.strip() for line in path.read_text(encoding="utf-8").splitlines())
    return "".join(line for line in lines if line and not line.startswith("//"))


def _assemble(name: str) -> str:
    """One file with its `@@NAME@@` parts put in, as Anki gets it."""
    parts = {"RIGHT": str(FLIP_MS[0]), "WRONG": str(FLIP_MS[1]), "NOTE_BLOCK": NOTE_BLOCK}

    def part(m: re.Match) -> str:
        key = m.group(1)
        if key not in parts:
            file = next(f for f in (FOLDER / "shared" / f"{key.lower()}.js", FOLDER / "shared" / f"{key.lower()}.html") if f.exists())
            parts[key] = re.sub(r"@@([A-Z_]+)@@", part, _flat(file))
        return parts[key]

    return re.sub(r"@@([A-Z_]+)@@", part, _flat(FOLDER / name))


def _side(key: str, side: str) -> str:
    """The HTML of a side, and the script after it when the format has one."""
    text = _assemble(f"{key}.{side}.html")
    script = FOLDER / f"{key}.{side}.js"
    return text + f"<script>{_assemble(script.name)}</script>" if script.exists() else text


def templates() -> dict[str, tuple[str, str]]:
    """Front and back per model key. `quick.autoflip: false` in the plan config leaves turning the card to the usual tap."""
    out = {k: (_side(k, "front"), _side(k, "back")) for k in MODELS}
    if not note_fields():  # the collection has no note fields yet
        out = {k: (front, back.replace(NOTE_BLOCK, "")) for k, (front, back) in out.items()}
    if not config.quick(config.load()).get("autoflip", True):
        tools = _assemble("shared/tools.js")
        cut = tools[tools.index("function flip"):]
        out = {k: (front.replace(cut, NO_FLIP), back) for k, (front, back) in out.items()}
    return out


def css() -> str:
    return CSS + (FOLDER / "quick.css").read_text(encoding="utf-8") + GRAPH_CSS + SOURCE_CSS


def genanki_models() -> dict[str, Any]:
    """The note types as genanki builds them, for a package that is imported or only compared."""
    import genanki
    from trellis.build import _stable_id

    sides = templates()
    return {k: genanki.Model(_stable_id(f"trellis:model:{m.name}"), m.name, fields=[{"name": f} for f in (*m.fields, *note_fields())],
                             templates=[{"name": m.name.split()[-1], "qfmt": sides[k][0], "afmt": sides[k][1]}], css=css(),
                             **({"model_type": genanki.Model.CLOZE} if m.cloze else {}))
            for k, m in MODELS.items()}
