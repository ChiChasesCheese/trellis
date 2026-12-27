"""What tomorrow's run starts from: the deep dive's state and the sprint's curriculum."""
from __future__ import annotations

import json

from ..decide.deep_dive import Dive
from ..inputs import config


def deep_dive(dive: Dive | None) -> None:
    """The question in progress, the day it started, the questions done."""
    if dive:
        config.DEEP_DIVE.write_text(json.dumps(dive.state, ensure_ascii=False, indent=1), encoding="utf-8")


def sprint(curriculum: dict | None) -> None:
    """The curriculum, when it was made today."""
    if curriculum:
        config.SPRINT.write_text(json.dumps(curriculum, ensure_ascii=False, indent=0), encoding="utf-8")


def config_file(cfg: dict) -> None:
    """The plan config, after a sprint deck was renamed or got or lost a branch."""
    config.CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=1), encoding="utf-8")
