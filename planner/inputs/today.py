"""Everything a morning's plan needs besides the vault: what Anki says of the cards, and what earlier runs left in files."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Callable

from trellis.anki import invoke
from trellis.traces import Trace

from . import collection, files
from .reviews import Due, LeetCode
from .reviews import read as read_due
from .system_design import Inputs


@dataclass
class State:
    traces: dict[str, Trace]
    anki: dict[str, dict]                  # Anki's own view of each card, by vault id
    logs: dict[str, list]                  # review logs by vault id
    anki_today: int                        # today as Anki counts review due dates
    homes: dict[str, str]                  # a card lent to a daily deck -> the deck it came from
    deep_dive: dict                        # the deep dive's saved state
    documents: tuple[list[dict], list[dict]]  # the exam-point documents of the topics and of the questions
    saved_sprint: dict | None
    reserved: set[str]                     # cards a company sprint deck owns: never dealt by the plan
    due_count: int = 0                     # system-design cards due now: a number for the report
    due: Due | None = None                 # every due card of every deck; None when the reviews are not wanted
    lc: LeetCode | None = None


def read(inputs: Inputs, decks: list[str], reserved: set[str], lc: LeetCode | None = None, reviews: bool = True,
         call: Callable = invoke) -> State:
    """Read it all. `decks`: the decks besides the system-design ones whose cards the plan reads (the sprint decks)."""
    traces, anki, logs = collection.read(inputs.card_ids, collection.in_decks([*collection.SYSTEM_DESIGN_DECKS, *decks]), call)
    return State(traces, anki, logs, collection.anki_today(call), files.homes(), files.deep_dive_state(), files.exam_documents(),
                 files.sprint(), reserved, collection.due_count(call), read_due(call) if reviews else None, lc)
