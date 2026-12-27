#!/usr/bin/env python3
"""Work on the Atlas's English (ADR 0021): what is left, pieces for a translator, the check, the import.

  uv run python scripts/atlas_english.py status [--data DIR]
  uv run python scripts/atlas_english.py cut <domain> [--names | --cards] [--chars 14000] -o DIR
        DIR/<domain>-<n>.zh.md; the translator writes DIR/<domain>-<n>.en.md with the same marks
  uv run python scripts/atlas_english.py check FILE.en.md ...
  uv run python scripts/atlas_english.py import FILE.en.md ...     (only what passes; the rest is listed)
  uv run python scripts/atlas_english.py overlay [--data DIR]      write en/ into an export that is already there

DIR defaults to atlas/app/public/atlas-data, an export of this checkout. A piece is plain text: `=== <id>` opens a thing,
`--- <field>` one of its texts."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from trellis import english as en  # noqa: E402
from trellis.export import clean_markdown, plain_markdown  # noqa: E402

MARK = re.compile(r"^=== (\S+)$", re.M)
FIELD = re.compile(r"^--- ([tsqa])$", re.M)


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


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("do", choices=["status", "cut", "check", "import", "overlay"])
    ap.add_argument("what", nargs="*")
    ap.add_argument("--data", type=Path, default=ROOT / "atlas/app/public/atlas-data")
    ap.add_argument("--names", action="store_true")
    ap.add_argument("--cards", action="store_true")
    ap.add_argument("--chars", type=int, default=14000)
    ap.add_argument("-o", "--out", type=Path)
    a = ap.parse_args()
    files = Folder(a.data)
    domains = [d["id"] for d in json.loads(files["index.json"])["domains"]]

    if a.do == "overlay":
        out = en.overlay(files, ROOT, lambda s: clean_markdown(plain_markdown(s)))
        for rel, text in out.items():
            (a.data / rel).parent.mkdir(parents=True, exist_ok=True)
            (a.data / rel).write_text(text, encoding="utf-8")
        print(f"{len(out)} files")
        return 0

    if a.do == "status":
        total = [0, 0]
        for d in domains:
            rows, src = en.load(ROOT, d), en.sources(files, d)
            left = {k: s for k, s in src.items() if en.needs(s) and not en.current(s, rows.get(k))}
            n = sum(len(en.CJK.findall(v)) for s in left.values() for v in s.values())
            stale = sum(k in rows for k in left)
            total = [total[0] + len(left), total[1] + n]
            print(f"{d:24} {len(src) - len(left):5} / {len(src):5} done, {n:8,} characters left" + (f", {stale} out of date" if stale else ""))
        print(f"left: {total[0]:,} texts, {total[1]:,} characters")
        return 0

    if a.do == "cut":
        for d in a.what:
            rows, src = en.load(ROOT, d), en.sources(files, d)
            todo = [(k, s) for k, s in src.items() if en.needs(s) and not en.current(s, rows.get(k))
                    and not (a.names and en.kind(k) == "card") and not (a.cards and en.kind(k) != "card")]
            pieces, size = [[]], 0
            for k, s in todo:
                n = sum(map(len, s.values()))
                if pieces[-1] and size + n > a.chars:
                    pieces.append([])
                    size = 0
                size += n
                pieces[-1].append(f"=== {k}\n" + "".join(f"--- {f}\n{s[f]}\n" for f in en.FIELDS[en.kind(k)]))
            a.out.mkdir(parents=True, exist_ok=True)
            for i, p in enumerate(pieces if todo else [], 1):
                (a.out / f"{d}-{i:03}.zh.md").write_text("\n".join(p), encoding="utf-8")
            print(f"{d}: {len(todo)} texts in {len(pieces) if todo else 0} pieces")
        return 0

    bad = 0
    for name in a.what:
        path = Path(name)
        d = re.sub(r"-\d+\.en\.md$", "", path.name)
        src, got = en.sources(files, d), parse(path.read_text(encoding="utf-8"))
        asked = parse(path.with_name(path.name.replace(".en.md", ".zh.md")).read_text(encoding="utf-8"))
        wrong = {k: ["not translated"] for k in asked if k not in got} | {k: ["not asked for"] for k in got if k not in asked}
        wrong |= {k: f for k in asked if k in got and (f := en.faults(src[k], got[k]))}
        for k, f in wrong.items():
            print(f"{path.name} {k}: {'; '.join(f)}")
        bad += len(wrong)
        if a.do == "import":
            rows = en.load(ROOT, d)
            rows |= {k: {"id": k, "h": en.digest(src[k]), **got[k]} for k in asked if k in got and k not in wrong}
            en.save(ROOT, d, rows)
        print(f"{path.name}: {len(asked) - len([k for k in wrong if k in asked])} of {len(asked)} pass")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
