"""The written cards of the quick deck: the points they are for, the writers' rows, the verifiers' verdicts, and the cards that pass."""
from __future__ import annotations

import json
from pathlib import Path

from planner.inputs.config import QUICK_SRC as SRC
from planner.quick.rules import check, check_more


def load_inputs() -> dict[str, dict[str, dict]]:
    return {f.stem: {r["kp"]: r for r in json.loads(f.read_text(encoding="utf-8"))} for f in sorted((SRC / "input").glob("d*.json"))}


def load_more(day: str, verified_only: bool) -> tuple[dict[str, str], list[str]]:
    """Extension lines written after the cards (more/<chunk>.jsonl), after their own verdicts (morev/<chunk>.jsonl)."""
    rows, bad = day_rows("more", day)
    vrows, vbad = day_rows("morev", day)
    verdicts = {v.get("kp"): v for v in vrows}
    out = {}
    for r in rows:
        v = verdicts.get(r.get("kp"), {})
        if v.get("verdict") == "drop" or (verified_only and v.get("verdict") not in ("ok", "fix")):
            continue
        out[r.get("kp")] = v.get("more") if v.get("verdict") == "fix" and v.get("more") else r.get("more")
    return out, bad + vbad


def read_rows(path: Path) -> tuple[list[dict], list[str]]:
    rows, bad = [], []
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError as e:
            bad.append(f"{path.name}:{n}: {e}")
    return rows, bad


def day_rows(folder: str, day: str) -> tuple[list[dict], list[str]]:
    """A day's rows: one file for the day, or one per chunk (d01.jsonl, d01-1.jsonl ...)."""
    rows, bad = [], []
    for f in sorted((SRC / folder).glob(f"{day}*.jsonl")):
        r, b = read_rows(f)
        rows += r
        bad += b
    return rows, bad


def load_cards(day: str, known: dict[str, dict], verified_only: bool) -> tuple[list[dict], list[str]]:
    """The day's cards after the verifier's verdicts: a fix replaces the card, a drop removes it."""
    rows, problems = day_rows("cards", day)
    vrows, vbad = day_rows("verify", day)
    problems += vbad
    verdicts = {v.get("kp"): v for v in vrows}
    if rows and verified_only and not verdicts:
        return [], [f"{day}: not verified yet"]
    later, more_bad = load_more(day, verified_only)
    problems += more_bad
    cards, seen = [], set()
    for c in rows:
        kp = c.get("kp")
        if c.get("skip"):
            continue
        v = verdicts.get(kp, {})
        if v.get("verdict") == "drop":
            continue
        if v.get("verdict") == "fix" and v.get("card"):
            c = {**v["card"], "kp": kp, "based_on": v["card"].get("based_on") or c.get("based_on")}
        elif v.get("more"):  # the card stands, only its extension line is replaced
            c = {**c, "more": v["more"]}
        if verified_only and v.get("verdict") not in ("ok", "fix"):
            problems.append(f"{day} {kp}: no verdict")
            continue
        errs = check(c, known)
        if "more" in c:
            errs += check_more(c["more"], c)
        elif kp in later:
            late = check_more(later[kp], c)
            if late:
                problems.append(f"{day} {kp} [more]: " + "; ".join(late))
            else:
                c = {**c, "more": later[kp]}
        if kp in seen:
            errs.append("a second card for the point")
        if errs:
            problems.append(f"{day} {kp} [{c.get('fmt')}]: " + "; ".join(errs))
            continue
        seen.add(kp)
        cards.append(c)
    return cards, problems


SELF_GRADED = ("qa", "flaw")   # answered in the head and graded by himself: 97% "right" against 90% on machine-checked choice cards
TAP_CHUNK = 55


def tap_rows() -> dict[str, dict]:
    """kp -> the choice card that replaces the point's self-graded card (research/decks/quick/tap/t*.jsonl). Only the
    chunks named in tap/accepted.json count: a chunk is accepted by `tap-accept` once it is verified and read."""
    out = {}
    ok_file = SRC / "tap/accepted.json"
    accepted = set(json.loads(ok_file.read_text(encoding="utf-8"))) if ok_file.exists() else set()
    for f in sorted((SRC / "tap").glob("t*.jsonl")):
        if f.stem not in accepted:
            continue
        for r in read_rows(f)[0]:
            if r.get("kp") and not r.get("skip"):
                out[r["kp"]] = r
    return out


def tap_card(old: dict, t: dict) -> dict:
    keep = {k: old[k] for k in ("kp", "more", "_point") if k in old}
    return {**keep, "fmt": "mc", "q": t.get("q", ""), "opts": t.get("opts", []), "why": t.get("why", ""),
            "based_on": t.get("based_on") or old.get("based_on")}


def all_cards(verified_only: bool) -> tuple[list[dict], list[str]]:
    """Every usable card in deal order, each with its point."""
    inputs = load_inputs()
    points = {p["kp"]: {**p, "rank": i} for i, p in enumerate(json.loads((SRC / "points.json").read_text(encoding="utf-8")))}
    out, problems = [], []
    for day in sorted(inputs):
        cards, bad = load_cards(day, inputs[day], verified_only)
        problems += bad
        out += [{**c, "_point": points[c["kp"]]} for c in cards if c["kp"] in points]
    known = {kp: r for day in inputs.values() for kp, r in day.items()}
    taps = tap_rows()
    for i, c in enumerate(out):
        t = taps.get(c["kp"])
        if not t or c["fmt"] not in SELF_GRADED:
            continue
        new = tap_card(c, t)
        errs = check(new, known)
        if errs:
            problems.append(f"tap {c['kp']}: " + "; ".join(errs))   # the self-graded card stays until its rewrite passes
        else:
            out[i] = new
    return sorted(out, key=lambda c: c["_point"]["rank"]), problems
