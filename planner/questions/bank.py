"""The test decks' data: the table of sets, where their records live, and what one question looks like in Anki.

A question is a test card, not a teaching card: one interview-style probe, three or four short options, one correct, wrong options taken
from real mistakes; the result is the ease of the first answer (Again = wrong). Everything written is under sources/local/quiz/ (gitignored:
some source decks are private); the authored half of each deck is in git, research/decks/<deck>/ (config.DECKS).
"""
from __future__ import annotations

import html
import json
import random
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from trellis.anki import invoke

from ..inputs import config, files
from ..inputs import sources as source_inputs

HOME = config.QUIZ
SHOWN = HOME.relative_to(config.ROOT)   # how messages name the folder
MODEL = "Trellis Quick Choice"
MULTI = "Trellis Quick Multi"
RECOG_MODELS = ("Trellis Recog Choice", "Trellis Recog Multi")   # the quick-choice types plus a field `Full`, which all three sets use
SOURCE_MODELS = ("Trellis QA", "Trellis Cloze")   # the note types of the cards a test is written from
LEARN_DECK = "2 算法模式识别::1 学习卡"   # a leaf's learning card (from the tree deck) waits here until its first problem is near
LIMITS = {"question": 90, "option": 34, "why": 90, "title": 44, "statement": 100}   # characters; a test card is read in seconds
STATEMENT = '<div style="font-size:.86em;opacity:.8;margin:.35em 0 .55em">{}</div>'
LETTERS = "ABCDE"
DECK_DIR = {"recog": "recog", "lld": "lld-test", "ai": "ai-test"}


@dataclass(frozen=True)
class QuestionSet:
    """A set = its own deck, tag and record files. `recog` is the pattern-recognition pass over the algorithm tree: every card shows only
    "模式识别" as its crumb (the topic would give the answer away) and stays in its deck after it is answered. The other two are written
    from source cards: `sources` are their groups (sub-deck, Anki query) in study order, filled in by `source_groups`."""
    name: str
    deck: str
    tag: str
    preset: str
    crumb: str = ""
    per_day: int = 0
    into: str = ""   # the sub-deck the questions go to, when it is not the deck itself

    @property
    def questions(self) -> str:
        return f"{self.name}.jsonl"

    @property
    def results(self) -> str:
        return f"{self.name}-results.jsonl"


SETS = {s.name: s for s in (
    QuestionSet("recog", "2 算法模式识别", "recog", "算法模式识别", into="2 算法模式识别::2 识别题"),
    QuestionSet("lld", "3 低层设计测验", "tlld", "低层设计测验", crumb="低层设计", per_day=20),
    QuestionSet("ai", "AI 测验", "tai", "AI 测验", crumb="AI", per_day=20),
)}
AI_QUERY = '("tag:ai-literacy::*" OR "tag:llm-inference::*" OR "tag:ml-system-design::*" OR "tag:agentic-system-design::agents::*")'


def authored(name: str) -> Path:
    """Where a file of the derived decks lives: the tracked folder for authored data, else the local folder."""
    m = re.match(r"(recog|lld|ai)(\.jsonl|-bulk-\d+\.json|-groups\.json)$", name)
    return config.DECKS / DECK_DIR[m.group(1)] / name if m else HOME / name


def records(name: str) -> list[dict]:
    return files.read_jsonl(authored(name))


def source_groups(kind: str) -> list[tuple[str, str]]:
    """The source cards' groups of a set: (sub-deck of the test deck, Anki query), in study order."""
    if kind == "lld":
        return [("", '"deck:低层设计（LLD）"')]
    # AI: the groups were the reading order of the Cerebras sprint deck (basics first). That deck was released on 2026-11-27, so the
    # grouping is a snapshot (research/decks/ai-test/ai-groups.json: group -> source ids); new AI cards fall into 9 其他.
    snap = authored("ai-groups.json")
    groups = json.loads(snap.read_text(encoding="utf-8")) if snap.exists() else {}
    out = [(g, "(" + " OR ".join(f'"tag:id::{i}"' for i in ids) + ")") for g, ids in groups.items() if g != "9 其他" and ids]
    return out + [("9 其他", AI_QUERY)]


def source_cards(kind: str, call: Callable = invoke) -> list[dict]:
    """The set's source cards in study order, as they stand in Anki now."""
    return source_inputs.source_cards(source_groups(kind), SOURCE_MODELS, call)


def question_html(q: dict) -> str:
    """Title, then what the problem asks in small print, then the question itself."""
    head = f'<b>{html.escape(q["title"])}</b>' if q.get("title") else ""
    stmt = STATEMENT.format(html.escape(q["statement"])) if q.get("statement") else ("<br>" if head else "")
    return head + stmt + html.escape(q["question"])


def choices(q: dict, seed: str) -> dict[str, str]:
    """The tappable options, the right letters and the answer line. The writer tends to put the right answer first, so the order is
    shuffled, the same way every time for one `seed`."""
    order = list(range(len(q["options"])))
    random.Random(seed).shuffle(order)
    opts = "".join(f'<div class="opt tappable" data-k="{LETTERS[pos]}" onclick="qkTap(this)"><span class="k">{LETTERS[pos]}</span>'
                   f'<div class="body">{html.escape(q["options"][i])}</div></div>' for pos, i in enumerate(order))
    right = sorted(LETTERS[order.index(i)] for i in (q["correct"] if isinstance(q["correct"], list) else [q["correct"]]))
    answer = "；".join(f'{k}. {html.escape(q["options"][order[LETTERS.index(k)]])}' for k in right)
    return {"Opts": opts, "Correct": "".join(right), "Answer": answer}


def append_records(kind: str, rows: list[dict], ids: list[int]) -> None:
    """Add what was imported to the set's record file, each question with its note id."""
    path = authored(SETS[kind].questions)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as fh:
        for rec, nid in zip(rows, ids):
            fh.write(json.dumps({**rec, "note": nid}, ensure_ascii=False) + "\n")


@dataclass(frozen=True)
class Leaf:
    """A leaf of the algorithm tree: its place (titles from the list down), its learning card's id, its problems' slugs in order."""
    id: str
    card: str
    path: tuple[str, ...]
    problems: list[str]


@dataclass(frozen=True)
class AlgorithmTree:
    """What the recognition deck needs of the knowledge tree of LeetCode problems: the core problems and each list's leaves in order."""
    core: set[str]
    lists: list[list[Leaf]]
