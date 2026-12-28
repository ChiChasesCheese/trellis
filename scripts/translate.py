#!/usr/bin/env python3
"""Translate the Atlas (ADR 0021, 0022): what is left, pieces for a translator, the check, the import. How to add a
language: translations/README.md.

  uv run python scripts/translate.py status [--lang en]
  uv run python scripts/translate.py cut <domain> ... [--lang en] [--from en] [--names | --cards] [--chars 14000] -o DIR
        DIR/<domain>-<n>.src.md; the translator writes DIR/<domain>-<n>.<lang>.md with the same marks.
        --from: work from that language's translation instead of the Chinese original
  uv run python scripts/translate.py check FILE.<lang>.md ...
  uv run python scripts/translate.py import FILE.<lang>.md ...     (only what passes; the rest is listed)
  uv run python scripts/translate.py overlay                       write every language into an export that is there
  uv run python scripts/translate.py pairs <lang> -o DIR           side by side: one line per text, original and translation

--data is an export of this checkout, atlas/app/public/atlas-data unless given (`uv run trellis export --out …`). A piece is
plain text: `=== <id>` opens a thing, `--- <field>` one of its texts, ⟦n⟧ a code block or drawing with only its words."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from trellis import translations as tr  # noqa: E402
from trellis.export import clean_markdown, plain_markdown  # noqa: E402

MARK = re.compile(r"^=== (\S+)$", re.M)
FIELD = re.compile(r"^--- ([tsqa])$", re.M)
PIECE = re.compile(r"^(?P<domain>.+)-\d+\.(?P<lang>[\w-]+)\.md$")


class Folder(dict):
    """an export on disk, read as the export's own files"""
    def __init__(self, base: Path):
        self.base = base

    def __missing__(self, rel: str) -> str:
        self[rel] = (self.base / rel).read_text(encoding="utf-8")
        return self[rel]


def parse(text: str) -> dict[str, dict[str, str]]:
    parts = MARK.split(text)[1:]
    out = {}
    for key, body in zip(parts[::2], parts[1::2]):
        f = FIELD.split(body)[1:]
        out[key] = {k: v.strip("\n") for k, v in zip(f[::2], f[1::2])}
    return out


def terms(lang: str, text: str) -> str:
    """The agreed terms and LeetCode titles that occur in a piece, to stand at its head."""
    path = ROOT / tr.FOLDER / lang / "terms.tsv"
    rows = [x.split("\t") for x in path.read_text(encoding="utf-8").splitlines()[1:] if x.strip()] if path.exists() else []
    used = [f"{r[0]} = {r[1]}" + (f" ({r[2]})" if len(r) > 2 and r[2] else "") for r in rows if r[0] in text]
    head = "terms: " + "; ".join(used) + "\n" if used else ""
    path = path.with_name("leetcode.tsv")                                # the problems' own titles in that language
    named = dict(x.split("\t") for x in path.read_text(encoding="utf-8").splitlines()[1:]) if path.exists() else {}
    asked = [f"LC {n} {named[n]}" for n in dict.fromkeys(re.findall(r"LC ?(\d+)", text)) if n in named]
    head += "titles: " + "; ".join(asked) + "\n" if asked else ""
    return head + "\n" if head else ""


def status(files: Folder, domains: list[str], lang: str) -> None:
    total = [0, 0]
    for d in domains:
        src = tr.sources(files, d)
        rows, good = tr.load(ROOT, d, lang), tr.current(src, ROOT, d, lang)
        left = {k: s for k, s in src.items() if tr.needs(s) and k not in good}
        n = sum(len(tr.CJK.findall(v)) for s in left.values() for v in s.values())
        stale = sum(k in rows for k in left)
        total = [total[0] + len(left), total[1] + n]
        print(f"{d:24} {len(src) - len(left):5} / {len(src):5} done, {n:9,} characters left" + (f", {stale} out of date" if stale else ""))
    print(f"left: {total[0]:,} texts, {total[1]:,} characters")


def cut(files: Folder, domain: str, a: argparse.Namespace) -> None:
    src = tr.sources(files, domain)
    good = tr.current(src, ROOT, domain, a.lang)
    via = tr.current(src, ROOT, domain, a.via) if a.via else {}
    pieces, size, waiting, n = [[]], 0, 0, 0
    for k, s in src.items():
        card = tr.kind(k) == "card"
        if not tr.needs(s) or k in good or (a.names and card) or (a.cards and not card):
            continue
        if a.via and k not in via:
            waiting += 1
            continue
        text = {f: tr.masked(s[f], via[k][f] if a.via else None) for f in tr.FIELDS[tr.kind(k)]}
        long = sum(map(len, text.values()))
        if pieces[-1] and size + long > a.chars:
            pieces.append([])
            size = 0
        size, n = size + long, n + 1
        pieces[-1].append(f"=== {k}\n" + "".join(f"--- {f}\n{t}\n" for f, t in text.items()))
    a.out.mkdir(parents=True, exist_ok=True)
    head = f"from: {a.via}\n" if a.via else ""
    for i, p in enumerate(pieces if n else [], 1):
        body = "\n".join(p)
        (a.out / f"{domain}-{i:03}.src.md").write_text(head + terms(a.lang, body) + body, encoding="utf-8")
    print(f"{domain}: {n} texts in {len(pieces) if n else 0} pieces" + (f"; {waiting} have no current {a.via} yet" if waiting else ""))


def take(files: Folder, path: Path, keep: bool, accept: frozenset[str] = frozenset()) -> int:
    m = PIECE.match(path.name)
    if not m:
        raise SystemExit(f"{path.name}: expected <domain>-<n>.<lang>.md")
    domain, lang = m["domain"], m["lang"]
    src, raw = tr.sources(files, domain), parse(path.read_text(encoding="utf-8"))
    piece = path.with_name(path.name.removesuffix(f"{lang}.md") + "src.md").read_text(encoding="utf-8")
    head = re.match(r"from: (\S+)\n", piece)
    asked, via = parse(piece), head[1] if head else None
    base = {k: tr.words(r) for k, r in tr.current(src, ROOT, domain, via).items()} if via else src
    put = {k: {f: tr.unmasked(src.get(k, {}).get(f, ""), t) for f, t in v.items()} for k, v in raw.items()}
    got = {k: {f: t if lang in tr.HAN else tr.narrow(t) for f, (t, _) in v.items()} for k, v in put.items()}
    wrong = {k: ["not translated"] for k in asked if k not in got} | {k: ["not asked for"] for k in got if k not in asked}
    wrong |= {k: ["its source has changed: cut again"] for k in asked if k in got and k not in base}
    wrong |= {k: f for k in asked if k in got and k in base
              and (f := [f"{n}: {x}" for n, (_, b) in put[k].items() for x in b] + ([] if k in accept else tr.faults(base[k], got[k], lang)))}
    for k, f in wrong.items():
        print(f"{path.name} {k}: {'; '.join(f)}")
    if keep:
        rows = tr.load(ROOT, domain, lang)
        rows |= {k: {"id": k, "h": tr.digest(base[k]), **({"from": via} if via else {}), **got[k]} for k in asked if k in got and k not in wrong}
        tr.save(ROOT, domain, lang, rows)
    print(f"{path.name}: {len(asked) - len([k for k in wrong if k in asked])} of {len(asked)} pass")
    return len(wrong)


def pairs(files: Folder, domain: str, lang: str, out: Path) -> int:
    src = tr.sources(files, domain)
    good = tr.current(src, ROOT, domain, lang)
    lines = [json.dumps({"domain": domain, "id": k, "original": s, lang: tr.words(good[k])}, ensure_ascii=False) + "\n"
             for k, s in src.items() if k in good]
    out.mkdir(parents=True, exist_ok=True)
    (out / f"{domain}.{lang}.jsonl").write_text("".join(lines), encoding="utf-8")
    return len(lines)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("do", choices=["status", "cut", "check", "import", "overlay", "pairs"])
    ap.add_argument("what", nargs="*")
    ap.add_argument("--data", type=Path, default=ROOT / "atlas/app/public/atlas-data")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--from", dest="via")
    ap.add_argument("--names", action="store_true")
    ap.add_argument("--cards", action="store_true")
    ap.add_argument("--accept", action="append", default=[], metavar="ID", help="import this text although the check complains: you read it")
    ap.add_argument("--chars", type=int, default=14000)
    ap.add_argument("-o", "--out", type=Path)
    a = ap.parse_args()
    files = Folder(a.data)
    domains = [d["id"] for d in json.loads(files["index.json"])["domains"]]
    if a.do in ("cut", "pairs") and not a.out:
        ap.error("-o DIR is needed")
    if a.do in ("check", "import"):
        return 1 if sum([take(files, Path(name), a.do == "import", frozenset(a.accept)) for name in a.what]) else 0
    if a.do == "status":
        status(files, domains, a.lang)
    elif a.do == "cut":
        for d in a.what:
            cut(files, d, a)
    elif a.do == "pairs":
        print(sum(pairs(files, d, lang, a.out) for lang in a.what for d in domains), "texts")
    else:
        for lang in tr.languages(ROOT):
            out = tr.overlay(files, ROOT, lang, lambda s: clean_markdown(plain_markdown(s)))
            for rel, text in out.items():
                (a.data / rel).parent.mkdir(parents=True, exist_ok=True)
                (a.data / rel).write_text(text, encoding="utf-8")
            print(f"{lang}: {len(out)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
