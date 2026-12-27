"""The commands that check the written cards: `gate` (shape, length, one card per point) and `show` (the cards after the verdicts)."""
from __future__ import annotations

import json
from collections import Counter

from planner.inputs.config import QUICK_SRC as SRC
from planner.model.backs import length_tell
from planner.model.quick import FORMATS
from planner.quick.cards import day_rows, load_cards, load_inputs
from planner.quick.rules import units


def gate(days: list[str]) -> int:
    inputs = load_inputs()
    failed = 0
    mix = Counter()
    seen_cards: list[dict] = []
    for day in days or sorted(inputs):
        rows, _ = day_rows("cards", day)
        if not rows:
            continue
        cards, problems = load_cards(day, inputs[day], verified_only=False)
        skipped = {r["kp"] for r in rows if r.get("skip")}
        dropped = {v["kp"] for v in day_rows("verify", day)[0] if v.get("verdict") == "drop"}
        written = {r.get("kp") for r in rows}
        missing = set(inputs[day]) - written
        day_mix = Counter(c["fmt"] for c in cards)
        mix.update(day_mix)
        seen_cards += cards
        bare = sum(1 for c in cards if not c.get("more"))
        print(f"{day}: {len(cards)} ok, {len(problems)} failing, {len(skipped)} skipped, {len(dropped)} dropped, {len(missing)} not written"
              + (f", {bare} without more" if bare else "") + "  " + " ".join(f"{f} {day_mix[f]}" for f in FORMATS if day_mix[f]))
        for p in problems:
            print("  ", p)
        if 0 < len(missing) <= 20:
            print("   not written:", " ".join(sorted(missing)))
        failed += len(problems)
    if mix:
        n = sum(mix.values())
        print("mix: " + " ".join(f"{f} {mix[f] / n:.0%}" for f in FORMATS))
        print(choice_tell(seen_cards))
    return 1 if failed else 0


def choice_tell(cards: list[dict]) -> str:
    """How often the right option of a choice card is the longest: with three options, chance is a third."""
    mc = [c for c in cards if c.get("fmt") == "mc" and len(c.get("opts", [])) > 1]
    far, longest, shortest = length_tell([([units(o) for o in c["opts"]], 0) for c in mc])
    return (f"choice cards: the right option is the longest in {longest} and the shortest in {shortest} of {len(mc)} "
            f"({100 * longest // max(1, len(mc))}% / {100 * shortest // max(1, len(mc))}%; aim for at most 40% each)")


def show(chunks: list[str]) -> None:
    """The cards of the given chunks as they stand after the verdicts, one JSON line each: what an extension line is written for."""
    inputs = load_inputs()
    for chunk in chunks:
        day = chunk.split("-")[0]
        kps = [r["kp"] for r in json.loads((SRC / "input" / "chunks" / f"{chunk}.json").read_text(encoding="utf-8"))]
        cards = {c["kp"]: c for c in load_cards(day, inputs[day], verified_only=False)[0]}
        for kp in kps:
            if kp in cards:
                print(json.dumps({k: v for k, v in cards[kp].items() if k != "based_on"}, ensure_ascii=False))
