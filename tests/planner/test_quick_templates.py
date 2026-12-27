"""The quick deck's note types stay what they were: the assembled front and back of each format match a stored hash.

The hashes were taken from the templates as they stood in scripts/quick_deck.py (written as Python strings) before they moved to
planner/quick/templates/. A card on a phone depends on every byte of them, and Anki only updates a template that differs. When a
template is changed on purpose, replace the hashes and say why in the commit.
"""
import hashlib

import pytest

from planner.inputs import config
from planner.quick import templates

CSS = "85c34a3b384a2bb73701"
SHA = {
    "with note fields": {
        "qa": "03877a4898c6534bc79a",
        "cloze": "04f3923129087654bfdb",
        "mc": "bc8998ccf442f9e8d8a1",
        "order": "e227e89046ab949c0577",
        "match": "db95e2e0717914d9d668",
        "multi": "df2da01780fc5df30061",
        "bug": "2068002fa3ceee464321",
        "judge": "2eae9d0808990a84e824",
        "read": "609f6ed857c619f90e90",
    },
    "without note fields": {
        "qa": "88d0fe920e28ac7add1d",
        "cloze": "ab1bdf47a8e1a2690b70",
        "mc": "65f028a94c09d1cf0b0b",
        "order": "b351325c36155d97bfa2",
        "match": "1b735521f5efb70cb834",
        "multi": "729fdca600dc2b679e57",
        "bug": "29c0b07b6815163091ab",
        "judge": "779eb912e91f774f7976",
        "read": "9f9707bc5183c1590422",
    },
    "no auto flip": {
        "qa": "ed74dd7fe3484e786d94",
        "cloze": "04f3923129087654bfdb",
        "mc": "937e2ba191671f4e1a58",
        "order": "99fff02f753a24daa891",
        "match": "00bb6c1c97a47ce042ea",
        "multi": "e9bcea2a239911017caf",
        "bug": "fc1f1a40eebb87922f82",
        "judge": "b4ded5cf50e51ad945ee",
        "read": "609f6ed857c619f90e90",
    },
}


def digest(front: str, back: str) -> str:
    return hashlib.sha256((front + "\0" + back).encode()).hexdigest()[:20]


def assembled(monkeypatch, note_fields: str, autoflip: bool) -> dict[str, tuple[str, str]]:
    monkeypatch.setenv("TRELLIS_NOTE_FIELDS", note_fields)
    monkeypatch.setattr(config, "load", lambda: {})
    monkeypatch.setattr(config, "quick", lambda cfg: {"autoflip": autoflip})
    return templates.templates()


@pytest.mark.parametrize("variant, note_fields, autoflip", [("with note fields", "1", True), ("without note fields", "0", True),
        ("no auto flip", "1", False)])
def test_the_assembled_templates_are_byte_for_byte_the_old_ones(monkeypatch, variant, note_fields, autoflip):
    out = assembled(monkeypatch, note_fields, autoflip)
    assert {k: digest(*sides) for k, sides in out.items()} == SHA[variant]


def test_every_format_has_a_model_and_a_front_and_a_back():
    assert set(templates.MODELS) == {p.name.split(".")[0] for p in templates.FOLDER.glob("*.front.html")}
    assert set(templates.MODELS) == {p.name.split(".")[0] for p in templates.FOLDER.glob("*.back.html")}


def test_the_style_file_is_the_old_one():
    assert hashlib.sha256((templates.FOLDER / "quick.css").read_bytes()).hexdigest()[:20] == CSS
