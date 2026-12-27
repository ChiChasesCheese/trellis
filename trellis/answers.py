"""Reading the JSON an LLM (or a person) answered with."""

from __future__ import annotations

import json
import re
from pathlib import Path


def read_json_answer(path: str | Path) -> tuple[object, str]:
    """(the parsed JSON, "") or (None, the error message). A ```json fence around the answer is tolerated — LLMs love those."""
    raw = re.sub(r"^\s*```(?:json)?\s*|\s*```\s*$", "", Path(path).read_text(encoding="utf-8"))
    try:
        return json.loads(raw), ""
    except json.JSONDecodeError as exc:
        return None, f"{path}: invalid JSON: {exc}"
