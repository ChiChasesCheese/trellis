"""Whether the collection has the Note fields yet: the note types are built with them only after it has.
Sets the one switch trellis/render/note_types.py reads."""
from __future__ import annotations

import os
from typing import Callable

from trellis.anki import invoke
from trellis.render.note_types import NOTE_FIELDS


def match_note_fields(call: Callable = invoke) -> None:
    """Build note types with the Note fields only once the collection has them (the migration needs one full sync)."""
    os.environ["TRELLIS_NOTE_FIELDS"] = "1" if NOTE_FIELDS[0] in call("modelFieldNames", modelName="Trellis QA") else "0"
