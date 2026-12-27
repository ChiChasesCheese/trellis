"""Quick cards into Anki: the cards that changed are updated in place, the ones never pushed are imported."""
from __future__ import annotations

import json
import shutil
import tempfile
from pathlib import Path
from typing import Callable

from trellis.anki import invoke as call
from trellis.render.note_types import note_fields, stable_id

from planner.inputs import config
from planner.inputs.config import QUICK_DECK as DECK, QUICK_HOME as HOME, QUICK_PRESET as PRESET, QUICK_TAG as TAG
from planner.apply.note_fields import match_note_fields
from planner.quick.cards import all_cards
from planner.quick.fields import fields, with_graph, with_sources
from planner.quick.templates import MODELS, css, genanki_models, templates


def package(cards: list[dict], path: Path) -> dict[str, dict]:
    import genanki

    models = genanki_models()
    deck = genanki.Deck(stable_id(f"trellis:deck:{DECK}"), DECK)
    built = {}
    for c in cards:
        key, vals = fields(c, c["_point"])
        ident = f"quick.{c['kp']}"
        tags = [TAG, f"{TAG}::{c['_point']['day']}", f"kp::{c['kp']}", f"fmt::{c['fmt']}", f"id::{ident}",
                *[f"from::{b}" for b in c.get("based_on", [])]]
        deck.add_note(genanki.Note(model=models[key], fields=vals + [""] * len(note_fields()), guid=genanki.guid_for(f"trellis:{ident}"),
                tags=tags,
                                   due=c["_point"]["rank"] + 1))
        built[ident] = {"fields": dict(zip(MODELS[key].fields, vals)), "model": MODELS[key].name, "tags": tags}
    genanki.Package([deck]).write_to_file(path)
    return built


def push(dry: bool, verified_only: bool, park: Callable) -> int:
    """`park(call)`: what to do with the fresh cards, once they are in (the command decides, see scripts/quick_deck.py)."""
    match_note_fields()
    cards, problems = all_cards(verified_only)
    for p in problems:
        print("  ", p)
    if config.quick(config.load()).get("full_back"):
        print(f"source cards on the back of {with_sources(cards)} of {len(cards)} cards")
        print(f"graph neighbours on the back of {with_graph(cards)} of {len(cards)} cards")
    pushed_file = HOME / "pushed.json"
    pushed = set(json.loads(pushed_file.read_text(encoding="utf-8"))) if pushed_file.exists() else set()
    ids = call("findNotes", query=f"tag:{TAG}")
    info = []
    for i in range(0, len(ids), 400):
        info += call("notesInfo", notes=ids[i:i + 400])
    present = {next(t[4:] for t in n["tags"] if t.startswith("id::")): n for n in info}
    for c in cards:  # a self-graded card rewritten as a choice card stays on its QA note (see QA_Q)
        note = present.get(f"quick.{c['kp']}")
        if c["fmt"] == "mc" and note and note["modelName"] == MODELS["qa"].name:
            c["_host"] = "qa"
    folder = Path(tempfile.mkdtemp(prefix="quick-"))
    built = package(cards, folder / "all.apkg")
    changes, retype = [], []
    for ident, b in built.items():
        note = present.get(ident)
        if not note:
            continue
        if note["modelName"] != b["model"]:
            retype.append(ident)  # a card rewritten in another format: the note type cannot change in place
            continue
        diff = {k: v for k, v in b["fields"].items() if note["fields"][k]["value"] != v}
        if diff:
            changes.append({"id": note["noteId"], "fields": diff})
    # a card Chi deleted in Anki was pushed once and is not present: it stays deleted
    fresh = [c for c in cards if f"quick.{c['kp']}" not in present and f"quick.{c['kp']}" not in pushed]
    print(f"{len(cards)} usable cards, {len(present)} in Anki, {len(changes)} to update, {len(fresh)} to add"
          + (f", {len(retype)} changed format (left as they are): {' '.join(retype[:5])}" if retype else ""))
    if dry:
        shutil.rmtree(folder, ignore_errors=True)
        return 0
    for i in range(0, len(changes), 50):
        call("multi", actions=[{"action": "updateNoteFields", "params": {"note": c}} for c in changes[i:i + 50]])
    for ident, b in built.items():   # the trace back to the vault: one `from::<card id>` per source card (addTags only)
        note = present.get(ident)
        missing = [t for t in b["tags"] if t.startswith("from::") and t not in note["tags"]] if note else []
        if missing:
            call("addTags", notes=[note["noteId"]], tags=" ".join(missing))
    if fresh:
        package(fresh, folder / "fresh.apkg")
        call("importPackage", path=str(folder / "fresh.apkg"))
        pushed |= {f"quick.{c['kp']}" for c in fresh}
        pushed_file.write_text(json.dumps(sorted(pushed)), encoding="utf-8")
        preset(call)
        park(call)  # the fresh cards wait for the planner; today's cut stays as dealt
    known = set(call("modelNames"))
    for key, model in MODELS.items():
        name = model.name
        if name not in known:
            continue
        call("updateModelStyling", model={"name": name, "css": css()})
        front, back = templates()[key]
        # the text of a template syncs normally; only adding or removing one does not
        for card, now in call("modelTemplates", modelName=name).items():
            if (now["Front"], now["Back"]) != (front, back):
                call("updateModelTemplates", model={"name": name, "templates": {card: {"Front": front, "Back": back}}})
                print(f"template updated: {name}")
    call("sync")
    shutil.rmtree(folder, ignore_errors=True)
    return 0


def preset(call) -> None:
    """The deck's own preset: `per_day` new cards a day to start with, the learning steps of the system-design deck
    (so the two can be compared)."""
    cfg = config.quick(config.load())
    conf = call("getDeckConfig", deck=DECK)
    if conf["name"] != PRESET:
        known_file = HOME / "preset.json"
        cid = json.loads(known_file.read_text())["id"] if known_file.exists() else \
            call("cloneDeckConfigId", name=PRESET, cloneFrom=call("getDeckConfig", deck="系统设计")["id"])
        if not cid:
            raise RuntimeError(f"could not create preset {DECK}")
        known_file.write_text(json.dumps({"id": cid}))
        call("setDeckConfigId", decks=[DECK], configId=cid)
        conf = call("getDeckConfig", deck=DECK)
    if not (HOME / "plan_state.json").exists():  # afterwards the planner sets the day's number (quick_plan.py)
        conf["new"]["perDay"] = int(cfg["per_day"])
    conf["rev"]["perDay"] = 9999
    conf["maxTaken"] = 60
    if cfg.get("steps"):
        conf["new"]["delays"] = cfg["steps"]
    call("saveDeckConfig", config=conf)
