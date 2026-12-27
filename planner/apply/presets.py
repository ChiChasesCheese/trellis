"""Deck options: the deep-dive deck's preset, the owned decks' limits, and the day's budget of new cards (`caps`).

AnkiConnect cannot list presets and refuses to clone onto a name in use, so a preset made here has its id remembered by name in
sources/local/plan/presets.json.
"""
from __future__ import annotations

import datetime
import json
import sys
from pathlib import Path
from typing import Callable

from trellis.anki import invoke

from ..inputs import config
from ..model.decks import DAILY, DEEP_DECK, in_daily

OWNED = ("系统设计", "Under the Hood")  # new cards in these decks come only through the plan
MIX = {"mixed": 0, "reviews-first": 1, "new-first": 2}


def clone_and_assign(call: Callable, name: str, source_deck: str, decks: list[str], remembered: Path | None = None) -> int:
    """Give `decks` a preset of their own called `name`, a copy of the preset of `source_deck` the first time. The id is written down
    before it is assigned, so a run that stops half way does not clone again."""
    remembered = remembered or config.PRESETS
    known = json.loads(remembered.read_text(encoding="utf-8")) if remembered.exists() else {}
    cid = known.get(name) or call("cloneDeckConfigId", name=name, cloneFrom=call("getDeckConfig", deck=source_deck)["id"])
    if not cid:
        raise RuntimeError(f"could not create preset {name}")
    known[name] = cid
    remembered.write_text(json.dumps(known, ensure_ascii=False), encoding="utf-8")
    call("setDeckConfigId", decks=decks, configId=cid)
    return cid


def deep_dive(call: Callable = invoke) -> None:
    """The deep-dive deck's preset: its own, and with no limit of Anki's own, since the deck holds exactly the day's cards.
    Sub-decks of the daily decks left empty are deleted."""
    names = [d for d in call("deckNames") if in_daily(d)]
    empty = sorted((d for d in names if d not in DAILY and not call("findCards", query=f'"deck:{d}"')), key=len, reverse=True)
    if empty:
        call("deleteDecks", decks=empty, cardsToo=True)
        names = [d for d in names if d not in empty]
    decks = [d for d in names if d == DEEP_DECK or d.startswith(DEEP_DECK + "::")]
    if not decks:
        return
    clone_and_assign(call, "系统设计高频题每日", DEEP_DECK, decks)  # a copy of what the deck has
    conf = call("getDeckConfig", deck=DEEP_DECK)
    # the deck holds exactly the day's budget, so Anki's own limit must never bite: a rebuild during the day deals a full set again
    conf["new"]["perDay"], conf["rev"]["perDay"] = 9999, 9999
    conf["maxTaken"] = 300  # the default 60 s cap hides how long cards really take
    conf["new"]["ints"] = [1, 2, 0]  # an Easy on first sight is re-tested in two days, not left for four or five
    conf["newGatherPriority"], conf["newSortOrder"] = 0, 0
    call("saveDeckConfig", config=conf)


def owned_decks(cfg: dict, call: Callable = invoke) -> None:
    """The plan deals every new card of the decks it owns, so their own presets deal none. Originals are kept once in
    sources/local/plan/preset_backup.json; restore by copying perDay back."""
    backup = json.loads(config.PRESET_BACKUP.read_text(encoding="utf-8")) if config.PRESET_BACKUP.exists() else {}
    for deck in cfg.get("owned_decks", OWNED):
        conf = call("getDeckConfig", deck=deck)
        backup.setdefault(conf["name"], {"deck": deck, "new_per_day": conf["new"]["perDay"]})
        if conf["new"]["perDay"]:
            conf["new"]["perDay"] = 0
            call("saveDeckConfig", config=conf)
    config.PRESET_BACKUP.write_text(json.dumps(backup, ensure_ascii=False, indent=1), encoding="utf-8")


def set_caps(cfg: dict, apply: bool, call: Callable = invoke) -> int:
    """A budget for new cards on the focus decks, a normal pace on the rest, nothing under the idle decks (config `caps`, see
    scripts/daily_cap.py). A deck's limit is its preset's `new.perDay`. Returns how many presets changed (would change)."""
    caps = cfg.get("caps")
    if not caps:
        print("no `caps` in", config.CONFIG)
        return 0
    focus_mix, open_mix = MIX[caps.get("mix", "reviews-first")], MIX[caps.get("open_mix", "new-first")]
    budget: dict[str, int] = caps["decks"]
    if sum(budget.values()) != caps["total"]:
        print(f"warning: the focus decks sum to {sum(budget.values())}, not {caps['total']}", file=sys.stderr)
    names = call("deckNames")
    plan = _preset_limits(caps, budget, focus_mix, open_mix, names, call)
    backup = config.CAPS_BACKUP.with_name(config.CAPS_BACKUP.name.format(day=datetime.date.today()))
    if apply and not backup.exists():
        backup.write_text(json.dumps({str(i): {"name": c["name"], "new": c["new"]["perDay"], "newMix": c.get("newMix")}
                                      for i, (c, _, _, _) in plan.items()}, ensure_ascii=False, indent=1), encoding="utf-8")
    changed = 0
    for conf, n, deck, mix in sorted(plan.values(), key=lambda t: (-t[1], t[2])):
        before = (conf["new"]["perDay"], conf.get("newMix"))
        if before != (n, mix):
            changed += 1
            if n or before[0]:
                print(f"  {deck[:34]:34} new/day {before[0]:>5} -> {n:<4}")
            if apply:
                conf["new"]["perDay"], conf["newMix"] = n, mix
                call("saveDeckConfig", config=conf)
    opened = len(caps.get("open", {}))
    print(f"focus budget {sum(budget.values())} new cards a day over {len(budget)} decks; {opened} open decks at their own pace; "
          f"{changed} preset(s) {'changed' if apply else 'would change'}")
    if apply and changed:
        call("sync")
    return changed


def _preset_limits(caps: dict, budget: dict[str, int], focus_mix: int, open_mix: int, names: list[str], call: Callable) -> dict:
    """preset id -> (its config, new cards a day, a deck that uses it, mix): what each preset should become."""
    tops = {d.split("::")[0] for d in names}
    plan: dict[int, tuple[dict, int, str, int]] = {}
    wanted = [(d, n, focus_mix) for d, n in budget.items()] + [(d, n, open_mix) for d, n in caps.get("open", {}).items()] \
        + [(d, 0, focus_mix) for d in caps.get("zero", [])]
    for deck, n, mix in wanted:
        if deck not in tops:
            print(f"warning: no deck named {deck!r}", file=sys.stderr)
            continue
        conf = call("getDeckConfig", deck=deck)
        if conf["id"] in plan and plan[conf["id"]][1] != n:
            print(f"warning: {deck!r} shares a preset with {plan[conf['id']][2]!r}; keeping {plan[conf['id']][1]}", file=sys.stderr)
            continue
        plan[conf["id"]] = (conf, n, deck, mix)
    for parent in caps.get("zero_under", []):
        for deck in [parent, *[d for d in names if d.startswith(parent + "::")]]:
            conf = call("getDeckConfig", deck=deck)
            plan.setdefault(conf["id"], (conf, 0, deck, focus_mix))
    return plan
