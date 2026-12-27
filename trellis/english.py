"""The Atlas in English (ADR 0021): translations kept beside the content, written into the export as an overlay.

`translations/en/<domain>.jsonl` holds one line per translated thing: the subject (`#`), a node (`@<node id>`) or a card
(its id), each with the hash of the Chinese it was made from. Chinese that has changed since has no translation until it
is done again: a stale one is never shown."""
from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from collections.abc import Mapping
from pathlib import Path

FOLDER = Path("translations/en")
FIELDS = {"#": ("t",), "@": ("t", "s"), "card": ("q", "a")}
LABEL = 72           # about as wide as the Chinese labels
CJK = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff]")


def kind(key: str) -> str:
    return key[0] if key[:1] in ("#", "@") else "card"


def digest(source: Mapping[str, str]) -> str:
    return hashlib.sha256(json.dumps([source[k] for k in sorted(source)], ensure_ascii=False).encode()).hexdigest()[:12]


def sources(files: Mapping[str, str], domain: str) -> dict[str, dict[str, str]]:
    """Everything of a subject that has words, as the export writes it, in reading order: names first, then cards."""
    doc = json.loads(files[f"d/{domain}.json"])
    out = {"#": {"t": doc["title"]}}
    for n in doc["nodes"]:
        out["@" + n["id"]] = {"t": n["title"], "s": n["summary"] or ""}
    lines = [json.loads(x) for x in files[f"d/{domain}/cards.jsonl"].split("\n") if x.strip()]
    order = {n["id"]: i for i, n in enumerate(doc["nodes"])}
    lines.sort(key=lambda c: (order.get(c["node"], 0), c["step"] is None, c["step"] or 0))
    out.update((c["id"], {"q": c["q"], "a": c["a"]}) for c in lines)
    return out


def load(root: Path, domain: str) -> dict[str, dict]:
    path = root / FOLDER / f"{domain}.jsonl"
    if not path.exists():
        return {}
    rows = (json.loads(x) for x in path.read_text(encoding="utf-8").split("\n") if x.strip())
    return {r["id"]: r for r in rows}


def save(root: Path, domain: str, rows: Mapping[str, dict]) -> None:
    path = root / FOLDER / f"{domain}.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(rows[k], ensure_ascii=False) + "\n" for k in sorted(rows)), encoding="utf-8")


def needs(source: Mapping[str, str]) -> bool:
    """Words that are English already are shown as they are."""
    return any(CJK.search(v) for v in source.values())


def current(source: Mapping[str, str], row: dict | None) -> bool:
    return row is not None and row["h"] == digest(source)


_FENCE = re.compile(r"^(```|~~~).*?^\1[ \t]*$", re.M | re.S)
_CODE = re.compile(r"`([^`\n]+)`")
_TAG = re.compile(r"</?(?:details|summary|svg|rect|line|polygon|polyline|circle|path|g|text|br|table|tr|td|th|ul|ol|li|b|i|sup|sub)\b", re.I)
# 3 万, 1.2 亿 and 15 秒 are written another way in English; a bare number is not
_NUMBER = re.compile(r"(?<![\w.])\d[\d,]*(?:\.\d+)?(?![\d.]*\s*[万亿千百])")


def _numbers(text: str) -> set[str]:
    return {n.replace(",", "").rstrip(".") for n in _NUMBER.findall(text)}


def faults(source: Mapping[str, str], english: Mapping[str, str]) -> list[str]:
    """What a machine can tell is wrong with a translation. It says nothing about whether it reads well."""
    out = []
    for k, zh in source.items():
        en = english.get(k, "")
        if zh.strip() and not en.strip():
            out.append(f"{k}: missing")
            continue
        left = len(CJK.findall(en))
        if left > max(4, 0.03 * len(CJK.findall(zh))):
            out.append(f"{k}: {left} Chinese characters left")
        if len(_FENCE.findall(zh)) != len(_FENCE.findall(en)):
            out.append(f"{k}: {len(_FENCE.findall(zh))} code blocks became {len(_FENCE.findall(en))}")
        a, b = (Counter(t.lower() for t in _TAG.findall(x)) for x in (zh, en))
        if a != b:
            out.append(f"{k}: tags differ: {dict((a - b) + (b - a))}")
        bare_zh, bare_en = _FENCE.sub("", zh), _FENCE.sub("", en)
        lost = [c for c in dict.fromkeys(_CODE.findall(bare_zh)) if not CJK.search(c) and c not in en]
        if lost:
            out.append(f"{k}: code lost or changed: {lost[:5]}")
        # up to twelve may be spelled out
        gone = sorted(n for n in _numbers(bare_zh) - _numbers(en) if not (n.isdigit() and int(n) <= 12))
        if gone:
            out.append(f"{k}: numbers lost: {gone[:8]}")
    return out


def overlay(files: Mapping[str, str], root: Path, clean=lambda s: s) -> dict[str, str]:
    """The English files of an export: `en/index.json` says what there is; names and cards are read when needed."""
    from .export import card_label
    out: dict[str, str] = {}
    there: dict[str, dict] = {}
    for row in json.loads(files["index.json"])["domains"]:
        domain = row["id"]
        rows = load(root, domain)
        src = sources(files, domain)
        good = {k: rows[k] for k, s in src.items() if current(s, rows.get(k))}
        named = all(k in good or not needs(s) for k, s in src.items() if kind(k) != "card")
        if not good and not named:              # names written in English from the start count as they are
            continue
        names = {k[1:]: [r["t"], r["s"]] for k, r in good.items() if k[0] == "@"}
        cards = {k: r for k, r in good.items() if kind(k) == "card"}
        labels = {k: card_label(r["q"], k, LABEL) for k, r in cards.items()}
        where = json.loads(files[f"d/{domain}/cards/where.json"])["cards"] if cards else {}
        branches: dict[str, list[str]] = {}
        for k, r in cards.items():
            line = {"id": k, "label": labels[k], "q": clean(r["q"]), "a": clean(r["a"])}
            branches.setdefault(where[k], []).append(json.dumps(line, ensure_ascii=False) + "\n")
        for branch, lines in branches.items():
            out[f"en/{domain}/{branch}.jsonl"] = "".join(lines)
        out[f"en/{domain}.json"] = json.dumps({"names": names, "labels": labels}, ensure_ascii=False, separators=(",", ":")) + "\n"
        words = [k for k, s in src.items() if kind(k) == "card"]
        there[domain] = {"title": good["#"]["t"] if "#" in good else row["title"],
                         "named": named,
                         "cards": sum(k in good or not needs(src[k]) for k in words), "of": len(words),
                         "branches": sorted(branches)}
    if there:
        out["en/index.json"] = json.dumps({"schema": "trellis.english/1", "domains": there}, ensure_ascii=False, indent=1) + "\n"
    return out
