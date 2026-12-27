"""The note types: their fields, templates and badges, and the stable ids Anki keys them by."""

from __future__ import annotations

import hashlib
import os
from pathlib import Path

import genanki

CSS = (Path(__file__).parent / "card.css").read_text(encoding="utf-8")


def stable_id(name: str) -> int:
    return int(hashlib.md5(name.encode("utf-8")).hexdigest()[:8], 16)


# Every note type ends with these two fields: Chi writes what he does not understand into Note (on the phone), and
# scripts/card_notes.py writes the explanation into NoteAnswer, also for a card he only starred (tag `marked`).
# No build or refresh ever writes either of them.
NOTE_FIELDS = ("Note", "NoteAnswer")


def note_fields() -> tuple[str, ...]:
    """The note fields only where the caller has checked the collection has them (TRELLIS_NOTE_FIELDS=1, set by
    planner.apply.note_fields.match_note_fields). Off by default: importing a note type with fields the collection lacks changes its
    schema, and Anki then demands a one-way full sync that only a click in the desktop app can answer."""
    return NOTE_FIELDS if os.environ.get("TRELLIS_NOTE_FIELDS") == "1" else ()


NOTE_BLOCK = ('{{#NoteAnswer}}<div class="qnote">'
              '{{#Note}}<div class="qn"><b class="qk">疑问</b>{{Note}}</div>{{/Note}}'
              '<div class="qn-a"><b class="qk">{{#Note}}解答{{/Note}}{{^Note}}讲解{{/Note}}</b>{{NoteAnswer}}</div></div>{{/NoteAnswer}}'
              '{{^NoteAnswer}}{{#Note}}<div class="qnote"><div class="qn"><b class="qk">疑问</b>{{Note}}</div>'
              '<div class="qn-wait">解答待生成</div></div>{{/Note}}{{/NoteAnswer}}')

# Badges from the note's `标记::` tags (标记::Millennium_原题 -> "Millennium 原题"): a sprint marks the problems one
# company asked without touching card text. Filled by script, so a card with no such tag shows nothing.
MARKS = ('<div class="marks" data-t="{{Tags}}"></div><script>(function(){var d=document.querySelectorAll(".marks");'
         'for(var i=0;i<d.length;i++){if(d[i].getAttribute("data-done"))continue;d[i].setAttribute("data-done","1");'
         'var t=(d[i].getAttribute("data-t")||"").split(" ");'
         'for(var j=0;j<t.length;j++){if(t[j].indexOf("标记::")!==0)continue;'
         'var b=document.createElement("span");b.className="mk";b.textContent=t[j].slice(4).replace(/_/g," ");'
         'd[i].appendChild(b);}}})();</script>')
MARKS_CSS = """
.marks { margin: -6px 0 12px; }
.marks:empty { display: none; }
.marks .mk { display: inline-block; font-size: 12px; line-height: 1.5; padding: 1px 9px; margin: 0 6px 4px 0;
  border-radius: 10px; background: #fff1cc; color: #8a5a00; font-weight: 600; }
.night_mode .marks .mk { background: rgba(255, 203, 107, 0.16); color: #ffcb6b; }
"""

_GRADE = '<div class="grade">说全了 Good · 卡壳或漏要点 Hard · 想不起来 Again · 第一次学不按 Easy</div>'


def qa_model() -> genanki.Model:
    return genanki.Model(
        stable_id("trellis:model:qa"),
        "Trellis QA",
        fields=[{"name": f} for f in ("Question", "Answer", "Crumb", *note_fields())],
        templates=[{
            "name": "QA",
            "qfmt": '<div class="crumb">{{Crumb}}</div>' + MARKS + '{{Question}}',
            "afmt": '{{FrontSide}}<hr id="answer">{{Answer}}' + (NOTE_BLOCK if note_fields() else "") + _GRADE,
        }],
        css=CSS + MARKS_CSS,
    )


def cloze_model() -> genanki.Model:
    return genanki.Model(
        stable_id("trellis:model:cloze"),
        "Trellis Cloze",
        model_type=genanki.Model.CLOZE,
        fields=[{"name": f} for f in ("Text", "Crumb", *note_fields())],
        templates=[{
            "name": "Cloze",
            "qfmt": '<div class="crumb">{{Crumb}}</div>' + MARKS + '{{cloze:Text}}',
            "afmt": '<div class="crumb">{{Crumb}}</div>' + MARKS + '{{cloze:Text}}' + (NOTE_BLOCK if note_fields() else "") + _GRADE,
        }],
        css=CSS + MARKS_CSS,
    )

