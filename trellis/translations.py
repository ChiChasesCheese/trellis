"""The Atlas in other languages (ADR 0021, 0022): translations kept beside the content, written into the export as overlays.

`translations/<lang>/<domain>.jsonl` holds one line per translated thing: the subject (`#`), a node (`@<node id>`) or a card
(its id), each with the hash of the text it was made from. That text is the original, or another language's translation when
the line says `from`. When it has changed, the line does not count until it is done again: a stale one is never shown.
A language exists when it has a `translations/<lang>/language.json`."""
from __future__ import annotations

import hashlib
import html
import json
import re
from collections import Counter
from collections.abc import Mapping
from pathlib import Path

FOLDER = Path("translations")
FIELDS = {"#": ("t",), "@": ("t", "s"), "card": ("q", "a")}
HAN = {"zh", "zh-Hant", "ja"}     # written with these characters too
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


def languages(root: Path) -> list[str]:
    return sorted(p.parent.name for p in (root / FOLDER).glob("*/language.json"))


def load(root: Path, domain: str, lang: str) -> dict[str, dict]:
    path = root / FOLDER / lang / f"{domain}.jsonl"
    if not path.exists():
        return {}
    rows = (json.loads(x) for x in path.read_text(encoding="utf-8").split("\n") if x.strip())
    return {r["id"]: r for r in rows}


def save(root: Path, domain: str, lang: str, rows: Mapping[str, dict]) -> None:
    path = root / FOLDER / lang / f"{domain}.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(rows[k], ensure_ascii=False) + "\n" for k in sorted(rows)), encoding="utf-8")


def needs(source: Mapping[str, str]) -> bool:
    """Words that are English already are shown as they are."""
    return any(CJK.search(v) for v in source.values())


def words(row: Mapping[str, str]) -> dict[str, str]:
    return {f: row[f] for f in FIELDS[kind(row["id"])]}


def current(src: Mapping[str, dict[str, str]], root: Path, domain: str, lang: str, _via: tuple[str, ...] = ()) -> dict[str, dict]:
    """The translations that still stand. One made from another language stands only while that one does."""
    rows, bases = load(root, domain, lang), {"": src}
    for other in {r.get("from", "") for r in rows.values()} - {""}:
        round_trip = other == lang or other in _via
        bases[other] = {} if round_trip else {k: words(r) for k, r in current(src, root, domain, other, (*_via, lang)).items()}
    return {k: r for k, r in rows.items() if k in src and k in (b := bases[r.get("from", "")]) and r["h"] == digest(b[k])}


_FENCE = re.compile(r"^(```|~~~).*?^\1[ \t]*$", re.M | re.S)
_PATH = re.compile(r"`[^`\n]*[/.][^`\n]*`|[^\s`，、]*/[^\s`，、]*\.\w+")      # a file's name stays what it is
_CODE = re.compile(r"`([^`\n]+)`")
_TAG = re.compile(r"</?(?:details|summary|svg|rect|line|polygon|polyline|circle|path|g|text|br|table|tr|td|th|ul|ol|li|b|i|sup|sub)\b", re.I)
# 3 万, 1.2 亿 and 15 秒 are written another way in English; a bare number is not
_NUMBER = re.compile(r"(?<![\w.])\d[\d,]*(?:\.\d+)?(?![\d.]*(?:\s*[–—~～到-]\s*\d[\d.]*)?\s*多?\s*[万亿千百])")


def _plain(text: str) -> str:
    """without the difference between Chinese and English punctuation"""
    text = re.sub(r"[,，、]?\s*(?:…+|\.\.\.)", "...", text)
    return re.sub(r"\s", "", text.translate(str.maketrans("，、；：（）！？“”‘’", ",,;:()!?\"\"''")))


def _numbers(text: str) -> set[str]:
    return {n.replace(",", "").rstrip(".") for n in _NUMBER.findall(text)}


def faults(source: Mapping[str, str], done: Mapping[str, str], lang: str) -> list[str]:
    """What a machine can tell is wrong with a translation. It says nothing about whether it reads well."""
    out = []
    big = {n.replace(",", "") for n in re.findall(r"(\d[\d,.]*)\s*多?\s*[万亿]", "\n".join(source.values()))}  # 1050 亿 is $105 billion, in a formula too
    for k, zh in source.items():
        en = done.get(k, "")
        if zh.strip() and not en.strip():
            out.append(f"{k}: missing")
            continue
        kept = _PATH.sub(lambda m: "" if m[0] in zh else m[0], en)
        left = sum(c not in _NUMERALS for c in CJK.findall(kept))  # a card may be about Chinese numerals
        if lang not in HAN and left > max(4, 0.03 * len(CJK.findall(zh))):
            out.append(f"{k}: {left} Chinese characters left")
        if len(_FENCE.findall(zh)) != len(_FENCE.findall(en)):
            out.append(f"{k}: {len(_FENCE.findall(zh))} code blocks became {len(_FENCE.findall(en))}")
        a, b = (Counter(t.lower() for t in _TAG.findall(x)) for x in (zh, en))
        if a != b:
            out.append(f"{k}: tags differ: {dict((a - b) + (b - a))}")
        bare_zh, bare_en = _FENCE.sub("", zh), _FENCE.sub("", en)
        lost = [c for c in dict.fromkeys(_CODE.findall(bare_zh)) if not CJK.search(c) and c not in en and _plain(c) not in _plain(en)]
        if lost:
            out.append(f"{k}: code lost or changed: {lost[:5]}")
        # up to twelve may be spelled out
        spaced = _numbers(re.sub(r"(?<=\d) (?=\d{3}\b)", "", bare_zh))  # 50 000 is 50,000 in English
        gone = sorted(n for n in min(_numbers(bare_zh) - _numbers(en), spaced - _numbers(en), key=len) - big if not (n.isdigit() and int(n) <= 12))
        if gone:
            out.append(f"{k}: numbers lost: {gone[:8]}")
    return out


# What a translator never touches: code blocks and drawings. In a piece each stands as ⟦n⟧, with only its words inside.
_PART = re.compile(r"^(?P<f>```|~~~).*?^(?P=f)[ \t]*$|<svg\b.*?</svg>", re.M | re.S)
_NUMERALS = "零一二三四五六七八九十百千万亿两"
_WORDS = re.compile(r"(?<=>)(?:(?!</?[a-zA-Z]).)+(?=</?[a-zA-Z])", re.S)     # the words of a drawing, bare < and > too
_SLOT = re.compile(r"⟦(\d+)⟧(?:\n(.*?)\n?⟦/\1⟧)?", re.S)
_LINE = re.compile(r"^(\d+)> ?(.*)$", re.M)


def _drawn(part: str) -> list[re.Match]:
    return [m for m in _WORDS.finditer(part) if CJK.search(m[0])]


def masked(text: str, other: str | None = None) -> str:
    """The text as a translator gets it. A code block shows all its lines, those with Chinese as `3> …`; a drawing only its
    words, numbered; a block without Chinese is just its mark. With `other`, a translation of the text, the words are that
    one's; the original still says which of them are to be translated."""
    n, theirs = 0, [m[0] for m in _PART.finditer(other)] if other is not None else None
    if theirs is not None and len(theirs) != len(_PART.findall(text)):
        return masked(text)

    def show(m: re.Match) -> str:
        nonlocal n
        n += 1
        part = m[0]
        them = theirs[n - 1] if theirs is not None else part
        if not CJK.search(part):
            return f"⟦{n}⟧"
        if part.startswith("<svg"):
            at = [i for i, w in enumerate(_WORDS.finditer(part)) if CJK.search(w[0])]
            said = _WORDS.findall(them) if len(_WORDS.findall(them)) == len(_WORDS.findall(part)) else _WORDS.findall(part)
            lines = [f"{i}> {said[j]}" for i, j in enumerate(at, 1)]
        else:
            rows = part.split("\n")
            said = them.split("\n") if them.count("\n") == part.count("\n") else rows
            lines = [f"{i}{'>' if CJK.search(x) else '|'} {y}" for i, (x, y) in enumerate(zip(rows, said), 1)]
        return "\n".join([f"⟦{n}⟧", *lines, f"⟦/{n}⟧"])
    if other is None:
        return _PART.sub(show, text)
    shown = iter([show(m) for m in _PART.finditer(text)])
    return _PART.sub(lambda m: next(shown), other)


def unmasked(source: str, done: str) -> tuple[str, list[str]]:
    """The translation with its code and drawings put back, and what kept that from working. Text that was written out
    in full, without marks, comes back as it is."""
    parts = [m[0] for m in _PART.finditer(source)]
    if not parts or not _SLOT.search(done):
        return done, []
    seen, bad = [], []

    def put(m: re.Match) -> str:
        n = int(m[1])
        seen.append(n)
        if not 1 <= n <= len(parts):
            return m[0]
        part, given = parts[n - 1], {int(i): t for i, t in _LINE.findall(m[2] or "")}
        if part.startswith("<svg"):
            words = _drawn(part)
            want, have = set(range(1, len(words) + 1)), len(words)
        else:
            rows = part.split("\n")
            want, have = {i for i, x in enumerate(rows, 1) if CJK.search(x)}, len(rows)
        if lost := sorted(want - set(given)):
            bad.append(f"⟦{n}⟧ lines missing: {lost[:8]}")
        if odd := sorted(i for i in given if not 1 <= i <= have):
            bad.append(f"⟦{n}⟧ has no lines {odd[:8]}")
        if not part.startswith("<svg"):
            return "\n".join(given.get(i, x) for i, x in enumerate(rows, 1))
        out, at = [], 0
        for i, w in enumerate(words, 1):
            text = re.sub(r"&(?![a-zA-Z]+;|#\d+;)", "&amp;", given.get(i, w[0])).replace("<", "&lt;").replace(">", "&gt;")
            room = 3.2 * len(CJK.findall(w[0])) + len(CJK.sub("", w[0])) + 10
            if len(html.unescape(text)) > room:
                bad.append(f"⟦{n}⟧ line {i} is too long for its drawing: {len(html.unescape(text))} letters, room for {room:.0f}")
            out += [part[at:w.start()], text]
            at = w.end()
        return "".join([*out, part[at:]])

    text = _SLOT.sub(put, done)
    if sorted(seen) != list(range(1, len(parts) + 1)):
        bad.append(f"marks ⟦1⟧ to ⟦{len(parts)}⟧ expected once each, found {seen}")
    return text, bad


_WIDE = {"，": ", ", "、": ", ", "；": "; ", "：": ": ", "（": " (", "）": ") ", "。": ". ", "！": "! ", "？": "? ", "｜": " | "}


def narrow(text: str) -> str:
    """Chinese punctuation in lines of code and drawings that hold no Chinese word: a translator never sees those lines."""
    def line(m: re.Match) -> str:
        if CJK.search(m[0]):
            return m[0]
        said = re.sub(f" ?([{''.join(_WIDE)}]) ?", lambda w: _WIDE[w[1]].replace(" ", "\0"), m[0])   # \0: a space of ours
        said = re.sub(r"(?<=[\"'\[({>])\0|\0(?=[\0,;.)\"'\]}<]|$)", "", said)
        return said.lstrip("\0").replace("\0", " ")

    def part(m: re.Match) -> str:
        at = _WORDS if m[0].startswith("<svg") else re.compile(r"^.*$", re.M)
        return at.sub(lambda x: line(x) if re.search(f"[{''.join(_WIDE)}]", x[0]) else x[0], m[0])
    return _PART.sub(part, text)


def overlay(files: Mapping[str, str], root: Path, lang: str, clean=lambda s: s) -> dict[str, str]:
    """One language's files of an export: `<lang>/index.json` says what there is; names and cards are read when needed."""
    from .export import card_label
    out: dict[str, str] = {}
    there: dict[str, dict] = {}
    for row in json.loads(files["index.json"])["domains"]:
        domain = row["id"]
        src = sources(files, domain)
        good = current(src, root, domain, lang)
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
            out[f"{lang}/{domain}/{branch}.jsonl"] = "".join(lines)
        out[f"{lang}/{domain}.json"] = json.dumps({"names": names, "labels": labels}, ensure_ascii=False, separators=(",", ":")) + "\n"
        words = [k for k, s in src.items() if kind(k) == "card"]
        there[domain] = {"title": good["#"]["t"] if "#" in good else row["title"],
                         "named": named,
                         "cards": sum(k in good or not needs(src[k]) for k in words), "of": len(words),
                         "branches": sorted(branches)}
    if there:
        out[f"{lang}/index.json"] = json.dumps({"schema": "trellis.translation/1", "domains": there}, ensure_ascii=False, indent=1) + "\n"
    return out
