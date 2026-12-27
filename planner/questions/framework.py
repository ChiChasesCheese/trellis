"""Recognition questions of a domain: several small choice questions per framework card (research/domains/<domain>/recog/<name>.json).

Import is safe to repeat: a question is found by its tag `id::<id>`; new ones are added in file order, changed ones have only their
fields rewritten, so scheduling and Chi's Note stay. It deletes nothing. The framework cards must be in Anki first
(scripts/anki_refresh.py --add): the back copies the framework card from there, without its 深挖 part.
"""
from __future__ import annotations

import html
import json
import re
from typing import Callable

from trellis.anki import invoke, notes_info
from trellis.traces import card_id_from_tags

from ..inputs import config
from ..inputs.sources import source_notes
from ..model.backs import length_tell
from .bank import RECOG_MODELS, SETS, choices, question_html
from .lint import lint as lint_question
from .models import ensure_models

# domain -> its deck, the preset of its own, new cards a day, and the banks in study order (each a numbered sub-deck)
DECKS = {"agentic-system-design": {
    "deck": "0 Agentic 系统设计", "preset": "Agentic 系统设计", "per_day": 20, "sub": "2 识别", "crumb": "Agentic 系统设计 · 识别",
    "order": [("scope", "考什么"), ("delivery", "答题框架"), ("llm", "大模型调用"), ("context", "上下文工程"), ("harness", "Agent 循环"),
              ("rag", "RAG"), ("evals", "评测"), ("support", "客服 agent"), ("code-review", "代码审查 agent"),
              ("incident", "事故排查 agent"), ("assistant", "个人助理 agent")]}}

DEEP = '<div class="deep">'   # where the 深挖 part of a built card starts (trellis/render/links.py)
KEYS = {"id", "source", "topic", "title", "statement", "question", "point", "options", "correct", "why"}


def load(domain: str, names: list[str]) -> dict[str, list[dict]]:
    folder = config.ROOT / f"research/domains/{domain}/recog"
    files = [folder / f"{n}.json" for n in names] or sorted(folder.glob("*.json"))
    return {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in files}


def lint(domain: str, bank: dict[str, list[dict]]) -> list[str]:
    cards = {f.stem for f in (config.ROOT / f"vault/domains/{domain}/cards").rglob("*.md")}
    bad, seen = [], set()
    for name, questions in bank.items():
        for i, q in enumerate(questions, 1):
            where = f"{name} {i}"
            bad += [f"{where}: {e}" for e in lint_question(q)]
            if set(q) - KEYS:
                bad.append(f"{where}: unknown keys {sorted(set(q) - KEYS)}")
            if not re.fullmatch(rf"asd-q-{re.escape(name)}-\d\d", q.get("id", "")) or q["id"] in seen:
                bad.append(f"{where}: id must be asd-q-{name}-NN and unique")
            seen.add(q.get("id"))
            if q.get("source") not in cards:
                bad.append(f"{where}: no card {q.get('source')!r}")
            if q.get("correct") != 0:
                bad.append(f"{where}: the right option goes first (correct: 0)")
            if q.get("topic") != domain:
                bad.append(f"{where}: topic must be {domain}")
            if len(q.get("point", "")) > 18:
                bad.append(f"{where}: point over 18 characters")
        _, longest, shortest = length_tell([([len(o) for o in q["options"]], 0) for q in questions])
        for n, word in ((longest, "longest"), (shortest, "shortest")):
            if n > len(questions) / 2:
                bad.append(f"{name}: the right option is the {word} in {n} of {len(questions)}; even them out")
    return bad


def fields_of(q: dict, crumb: str, framework: str) -> dict[str, str]:
    full = f'<details class="inline-example"><summary>所属框架卡</summary>{framework.partition(DEEP)[0]}</details>'
    return {"Question": question_html(q), **choices(q, q["id"]), "Why": html.escape(q["why"]), "Crumb": html.escape(crumb),
            "Point": html.escape(q["point"]), "Full": full}


def ensure_decks(cfg: dict, decks: list[str], call: Callable = invoke) -> None:
    """The domain's decks on one preset of their own, cloned from the recognition deck's."""
    ensure_models(call)
    names = set(call("deckNames"))
    for d in [cfg["deck"], *decks]:
        if d not in names:
            call("createDeck", deck=d)
    conf = call("getDeckConfig", deck=cfg["deck"])
    if conf["name"] != cfg["preset"]:
        cid = call("cloneDeckConfigId", name=cfg["preset"], cloneFrom=call("getDeckConfig", deck=SETS["recog"].deck)["id"])
        call("setDeckConfigId", decks=[cfg["deck"]], configId=cid)
        conf = call("getDeckConfig", deck=cfg["deck"])
        conf["new"]["perDay"], conf["rev"]["perDay"], conf["new"]["order"] = cfg["per_day"], 9999, 1
        conf["newGatherPriority"], conf["newSortOrder"], conf["newMix"] = 0, 1, 0   # sub-decks in order; reviews mixed in
        call("saveDeckConfig", config=conf)
    under = [d for d in call("deckNames") if d.startswith(cfg["deck"] + "::")]
    call("setDeckConfigId", decks=under, configId=conf["id"])


def push(domain: str, bank: dict[str, list[dict]], apply: bool, call: Callable = invoke) -> int:
    cfg = DECKS[domain]
    sources = source_notes([q["source"] for qs in bank.values() for q in qs], call)
    missing = {q["source"] for qs in bank.values() for q in qs} - set(sources)
    if missing:
        print("framework cards not in Anki yet:", *sorted(missing))
        return 1
    prefix = f"{domain}::recog"
    nids = call("findNotes", query=f"tag:{prefix}::*")
    have = {card_id_from_tags(n["tags"]): n for n in notes_info(nids, call)}
    add, change, decks = [], [], []
    for number, (name, title) in enumerate(cfg["order"], 1):
        deck = f'{cfg["deck"]}::{cfg["sub"]}::{number:02} {title}'
        if name in bank:
            decks.append(deck)
        for q in bank.get(name, []):
            fields = fields_of(q, f'{cfg["crumb"]} › {title}', sources[q["source"]]["back"])
            if q["id"] not in have:
                add.append({"deckName": deck, "modelName": RECOG_MODELS[0], "fields": fields, "options": {"allowDuplicate": True},
                            "tags": [f"{prefix}::{name}", f'id::{q["id"]}', f'from::{q["source"]}']})
            else:
                note = have[q["id"]]
                diff = {k: v for k, v in fields.items() if note["fields"][k]["value"] != v}
                if diff:
                    change.append({"id": note["noteId"], "fields": diff})
    gone = set(have) - {q["id"] for qs in load(domain, []).values() for q in qs}
    print(f"{len(add)} to add, {len(change)} to change, {len(have)} already in Anki")
    if gone:
        print("in Anki but no longer in the files (left alone):", *sorted(gone))
    if not apply:
        return 0
    ensure_decks(cfg, decks, call)
    if add:
        added = call("addNotes", notes=add)
        if None in added:
            raise RuntimeError(f"{added.count(None)} notes were refused")
    for c in change:
        call("updateNoteFields", note=c)
    call("sync")
    print("done")
    return 0
