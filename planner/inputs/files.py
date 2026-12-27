"""What an earlier run left in the plan's own files, and the exam-point documents. Each function returns a value; none keeps it."""
from __future__ import annotations

import json
from pathlib import Path

from . import config


def _json(path: Path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def read_jsonl(path: Path) -> list[dict]:
    """The records of a JSON-lines file, blank lines skipped; none when the file is not there."""
    if not path.exists():
        return []
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]


def homes() -> dict[str, str]:
    """Card id -> the deck a daily deck borrowed it from."""
    return _json(config.HOMES, {})


def company_homes() -> dict[str, str]:
    """Card id -> the deck a sprint deck borrowed it from."""
    return _json(config.COMPANY_HOMES, {})


def history() -> list[dict]:
    return read_jsonl(config.HISTORY)


def deep_dive_state() -> dict:
    return _json(config.DEEP_DIVE, {"current": None, "since": None, "done": []})


def sprint() -> dict | None:
    return _json(config.SPRINT, None)


def lc_problems() -> dict[str, dict]:
    """The LeetCode analysis, by problem slug."""
    return json.loads(config.LC_ANALYSIS.read_text(encoding="utf-8"))["problems"]


def branch(key: str) -> dict | None:
    """What a company asks in its coding round, as written down in <key>.json."""
    return _json(config.BRANCHES / f"{key}.json", None)


def extra_related(path: Path) -> dict[str, list]:
    """Card id -> the groups [title, LeetCode numbers] folded out on its back besides its own."""
    return _json(path, {})


def exam_documents() -> tuple[list[dict], list[dict]]:
    """The exam-point documents of the topics, and those of the questions."""
    def read(folder: str) -> list[dict]:
        return [json.loads(f.read_text(encoding="utf-8")) for f in sorted((config.KP / folder).glob("*.json"))]
    return read("topics"), read("questions")
