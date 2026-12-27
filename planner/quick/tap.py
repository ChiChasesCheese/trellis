"""Self-graded cards (快问, 找错) rewritten as choice cards, which are machine-checked (Chi, 2026-11-22: 自评卡全部改成点选).

    tap-export   the self-graded cards in chunks, to be rewritten
    tap-gate     check the rewrites (research/decks/quick/tap/t01.jsonl ...)
    tap-accept   accept verified chunks; `push` then applies them
"""
from __future__ import annotations

import json

from planner.inputs.config import ROOT, QUICK_SRC as SRC
from planner.model.backs import length_tell
from planner.quick.cards import SELF_GRADED, TAP_CHUNK, all_cards, load_inputs, read_rows, tap_card
from planner.quick.rules import check, units


def tap_accept(chunks: list[str]) -> int:
    """Mark verified chunks as accepted (after `tap-gate` is clean and the orchestrator has read them): `push` then applies them."""
    if tap_gate(chunks):
        print("not accepted: the gate has problems")
        return 1
    ok_file = SRC / "tap/accepted.json"
    accepted = set(json.loads(ok_file.read_text(encoding="utf-8"))) if ok_file.exists() else set()
    ok_file.write_text(json.dumps(sorted(accepted | set(chunks))), encoding="utf-8")
    print("accepted:", " ".join(sorted(accepted | set(chunks))))
    return 0


def tap_export() -> int:
    """The self-graded cards, 55 to a chunk, with what a writer needs: the point, the card as it stands, its source cards."""
    inputs = load_inputs()
    known = {kp: r for day in inputs.values() for kp, r in day.items()}
    cards, _ = all_cards(verified_only=True)
    todo = [c for c in cards if c["fmt"] in SELF_GRADED]
    out = SRC / "tap/input"
    out.mkdir(parents=True, exist_ok=True)
    n = 0
    for n, i in enumerate(range(0, len(todo), TAP_CHUNK), 1):
        rows = [{"kp": c["kp"], "title": known[c["kp"]]["title"], "summary": known[c["kp"]].get("summary", ""),
                "kind": known[c["kp"]].get("kind", ""),
                 "topic": known[c["kp"]].get("topic", ""), "card": {k: c[k] for k in ("fmt", "q", "a", "why", "more",
                 "based_on") if c.get(k)},
                 "cards": known[c["kp"]]["cards"]} for c in todo[i:i + TAP_CHUNK]]
        (out / f"t{n:02d}.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(todo)} self-graded cards -> {n} chunk(s) in {out.relative_to(ROOT)}")
    return 0


def tap_gate(chunks: list[str]) -> int:
    """A chunk of rewrites: one choice card per point of the input, every card passing the ten-second checks, and the
    right option not standing out by length."""
    inputs = load_inputs()
    known = {kp: r for day in inputs.values() for kp, r in day.items()}
    failed = 0
    for f in sorted((SRC / "tap/input").glob("t*.json")):
        if chunks and f.stem not in chunks:
            continue
        want = [r["kp"] for r in json.loads(f.read_text(encoding="utf-8"))]
        out = SRC / "tap" / f"{f.stem}.jsonl"
        rows, bad = read_rows(out) if out.exists() else ([], [])
        got = {r.get("kp"): r for r in rows}
        problems = list(bad) + [f"{kp}: not written" for kp in want if kp not in got]
        problems += [f"{kp}: not in this chunk" for kp in got if kp not in want]
        good = []
        for kp in want:
            r = got.get(kp)
            if not r or r.get("skip"):
                continue
            card = tap_card({"kp": kp, "based_on": [c["id"] for c in known[kp]["cards"]]}, r)
            errs = check(card, known)
            if errs:
                problems.append(f"{kp}: " + "; ".join(errs))
            else:
                good.append(card)
        far, longest, shortest = length_tell([([units(o) for o in c["opts"]], 0) for c in good if len(c["opts"]) > 1])
        for n, word in ((longest, "longest"), (shortest, "shortest")):
            if len(good) >= 10 and n > 0.4 * len(good):
                problems.append(f"the right option is the {word} in {n} of {len(good)} cards (at most 40%): even them out")
        skipped = sum(1 for r in rows if r.get("skip"))
        print(f"{f.stem}: {len(good)} ok, {skipped} skipped, {len(problems)} problem(s); "
              f"right option longest in {longest}, shortest in {shortest} of {len(good)}")
        for x in problems:
            print("  ", x)
        failed += len(problems)
    return 1 if failed else 0
