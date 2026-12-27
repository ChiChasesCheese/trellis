"""The note types of the test decks. A new note type syncs normally; adding a field to an existing one would force a full sync."""
from __future__ import annotations

from typing import Callable

from trellis.anki import invoke

from ..model.backs import GRAPH_CSS
from .bank import MODEL, MULTI, RECOG_MODELS

FULL_BLOCK = '{{#Full}}<div class="full"><div class="full-h">原卡</div>{{Full}}</div>{{/Full}}'
FULL_CSS = """
/* ---- 模式识别: the problem's own card under the answer ---- */
.full { margin-top: 22px; padding-top: 14px; border-top: 1px solid var(--rule); }
.full-h { font-size: 12px; letter-spacing: 0.04em; color: var(--dim); margin-bottom: 10px; }
.full hr { border: 0; border-top: 1px solid var(--rule); margin: 14px 0; }
"""


def ensure_models(call: Callable = invoke) -> None:
    """Trellis Recog Choice / Multi: the quick-choice note types plus the field `Full`, shown under the answer. They serve all three
    test sets: the field holds the problem's tree card, or the source card."""
    have = set(call("modelNames"))
    for base, name in zip((MODEL, MULTI), RECOG_MODELS):
        if name in have:
            continue
        tpl = next(iter(call("modelTemplates", modelName=base).values()))
        mark = '<div class="pt">考点：{{Point}}</div>'
        if mark not in tpl["Back"]:
            raise RuntimeError(f"the back template of {base} changed: no {mark!r} to put the full card after")
        fields = [f for f in call("modelFieldNames", modelName=base) if f not in ("Note", "NoteAnswer")] + ["Full", "Note", "NoteAnswer"]
        call("createModel", modelName=name, inOrderFields=fields, css=call("modelStyling", modelName=base)["css"] + FULL_CSS + GRAPH_CSS,
             cardTemplates=[{"Name": "Choice", "Front": tpl["Front"], "Back": tpl["Back"].replace(mark, mark + FULL_BLOCK)}])
    ensure_marks(call)


def ensure_marks(call: Callable = invoke) -> None:
    """The `标记::` badges of trellis/render/note_types.py (MARKS) under the crumb of both recognition note types, front and back.
    Template text and CSS only, so it syncs normally; a template that already has them is left alone."""
    from trellis.render.note_types import MARKS, MARKS_CSS
    for name in RECOG_MODELS:
        new = {}
        for t, sides in call("modelTemplates", modelName=name).items():
            out = {}
            for side, text in sides.items():
                if 'class="marks"' not in text and '<div class="crumb">' in text:
                    head, _, rest = text.partition('<div class="crumb">')
                    crumb, _, tail = rest.partition("</div>")
                    text = f'{head}<div class="crumb">{crumb}</div>{MARKS}{tail}'
                out[side] = text
            if out != sides:
                new[t] = out
        if new:
            call("updateModelTemplates", model={"name": name, "templates": new})
        css = call("modelStyling", modelName=name)["css"]
        if ".marks .mk" not in css:
            call("updateModelStyling", model={"name": name, "css": css + MARKS_CSS})
