"""One card format across the domains `atlas.yaml` publishes (task B8, Chi 2026-11-28).

    uv run python scripts/check_card_format.py [--json] [--list] [<domain> ...]

Reads exactly the cards the Atlas would publish (tracked files only, `trellis.atlas.load_published`) and counts, per rule:

  frontmatter   id / node / type present, id = file name, no unknown keys, file parses
  language      a `lang: en` domain without `show: zh`; an English card of a `show: zh` domain without its zh section;
                a card in a Chinese domain with no Chinese at all
  company       a company name or interview-frequency mark in the text a learner reads (company facts belong in tags)
  fold          a citation (出处) or interview tail (面试官在考什么 ...) that `card_normalize.py fold-source|fold-tail` would fold
  source        `leans_on_source` phrases ("前面提到", "本章", "the book" ...): a card stands alone
  empty         empty question or answer
  long          answer over 700 CJK characters (`card_len.py`)
  duplicate     the same question text twice inside one domain

Exit 1 when any count is above 0. `--list` prints every offending card; `--json` writes the machine report.
Subject words (Snowflake inside the snowflake domain, whatever `atlas.yaml` allows) are not company framing.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))

from trellis.atlas import Scope, company_words, load_config, load_published, tracked_files  # noqa: E402
from trellis.cards import leans_on_source, _split_frontmatter  # noqa: E402
import card_normalize as cn  # noqa: E402

RULES = ("frontmatter", "language", "company", "fold", "source", "empty", "long", "duplicate")
ADVISORY = {"long"}  # reported, never failing
KNOWN_KEYS = {"id", "node", "type", "tags", "source", "anki", "step", "replaces", "body", "meta"}
LONG_CJK = 700
# Company and interview-frequency framing. A company that is the subject (Amazon S3, Stripe's API, Cerebras chips,
# Snowflake) is fine; a company as the frame of a question or a "reported N times" mark is not: those facts are tags.
_CO = r"(?:TikTok|Amazon|Stripe|Airbnb|Roblox|Cerebras|Abnormal|Headlands|Millennium|GoFundMe|字节)"
FRAMING = re.compile("|".join([
    r"高频(?:题|追问|面试|考点)|面试(?:频率|高频)|面经",
    r"被报告\s*\d+\s*次",
    rf"{_CO} ?变体",
    rf"面试官(?:问|让|说)[^\n。]{{0,30}}{_CO}",
    rf"补充 · [^\n]*（{_CO}）",
    rf"设计(?:类|一个|个)? ?{_CO}",
]))
# Companies that are never the subject of a card in the published domains: any mention is framing.
ALWAYS = re.compile(r"(?<![A-Za-z0-9_-])(?:TikTok|Roblox|Abnormal|Millennium|GoFundMe)(?![A-Za-z0-9_-])", re.I)
CJK = re.compile(r"[一-鿿]")


def strip_code(text: str) -> str:
    text = re.sub(r"```.*?```", "", text, flags=re.S)
    return re.sub(r"<svg.*?</svg>", "", text, flags=re.S)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("domains", nargs="*")
    ap.add_argument("--published", action="store_true", help="(default) the domains atlas.yaml publishes")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--list", action="store_true", help="print every offending card")
    args = ap.parse_args()

    config = load_config(ROOT)
    tracked = tracked_files(ROOT)
    words = company_words(config, tracked)
    scope = Scope(config, words)
    published, notes = load_published(ROOT, scope, tracked)
    hits: dict[str, dict[str, list[str]]] = {}      # domain -> rule -> ["card-id: why"]
    per_domain_cards: dict[str, int] = {}
    for domain, pub in published.items():
        if args.domains and domain not in args.domains:
            continue
        sk = pub.skeleton
        found: dict[str, list[str]] = defaultdict(list)
        per_domain_cards[domain] = len(pub.cards)
        show = sk.show or ""
        if sk.lang != "zh" and show != "zh":
            found["language"].append(f"(domain): lang {sk.lang} and no show: zh")
        seen_q: dict[str, str] = {}
        for card in pub.cards:
            cid = card.id
            raw = card.path.read_text(encoding="utf-8")
            try:
                meta, _ = _split_frontmatter(raw, card.path)
            except Exception as exc:  # noqa: BLE001
                found["frontmatter"].append(f"{cid}: {exc}")
                continue
            if meta.get("id") != card.path.stem:
                found["frontmatter"].append(f"{cid}: id differs from file name {card.path.name}")
            for k in ("id", "node", "type"):
                if not meta.get(k):
                    found["frontmatter"].append(f"{cid}: no {k}")
            unk = set(meta) - KNOWN_KEYS
            if unk:
                found["frontmatter"].append(f"{cid}: unknown keys {sorted(unk)}")

            q, a = card.render(show)
            text = strip_code(q + "\n" + a)
            if show == "zh" and sk.lang != "zh" and "zh" not in card.tr:
                found["language"].append(f"{cid}: no zh section")
            elif not CJK.search(q + a):
                found["language"].append(f"{cid}: no Chinese in the shown text")

            for rx in (FRAMING, ALWAYS):
                m = rx.search(text)
                if m:
                    found["company"].append(f"{cid}: {m.group(0)}")
                    break

            # fold: run the mechanical rules on the file text as the vault stores it
            parts = cn.split_card(raw)
            if parts:
                front, qq, aa = parts
                q1, a1 = cn.fold_source(front, qq, aa)
                q2, a2 = cn.fold_tail(front, q1, a1)
                if (q2, a2) != (qq, aa):
                    found["fold"].append(f"{cid}: fold-source/fold-tail would change it")

            lean = leans_on_source(q + "\n" + a)
            if lean:
                found["source"].append(f"{cid}: {lean}")
            if not q.strip() or (card.type == "qa" and not a.strip()):
                found["empty"].append(cid)
            if card.type == "qa":
                aa_ = re.sub(r"```.*?```", "", a, flags=re.S)
                aa_ = re.sub(r"<svg.*?</svg>", "", aa_, flags=re.S)
                aa_ = re.sub(r"</?[A-Za-z][^>]*>|\s", "", aa_)
                n = len(CJK.findall(aa_))
                if n > LONG_CJK:
                    found["long"].append(f"{cid}: {n}")
            key = re.sub(r"\s+", " ", q).strip()
            if key in seen_q and key:
                found["duplicate"].append(f"{cid} = {seen_q[key]}")
            else:
                seen_q[key] = cid
        hits[domain] = found

    totals = {r: sum(len(h.get(r, [])) for h in hits.values()) for r in RULES}
    if args.json:
        print(json.dumps({"cards": per_domain_cards, "totals": totals, "hits": hits}, ensure_ascii=False, indent=1))
    else:
        for domain, found in hits.items():
            if not any(found.values()):
                continue
            row = ", ".join(f"{r} {len(found[r])}" for r in RULES if found.get(r))
            print(f"{domain} ({per_domain_cards[domain]} cards): {row}")
            if args.list:
                for r in RULES:
                    for item in found.get(r, []):
                        print(f"  [{r}] {item}")
        print("total: " + ", ".join(f"{r} {totals[r]}" for r in RULES)
              + f"  ({sum(per_domain_cards.values())} cards, {len(hits)} domains)")
    for n in notes:
        print(f"note: {n}", file=sys.stderr)
    # `long` is a report, not a failure: a long answer is fine when every line carries something (Chi's rule is
    # "remove filler", not "cut to fit"); trim by hand where a reviewer finds filler.
    return 1 if any(v for k, v in totals.items() if k not in ADVISORY) else 0


if __name__ == "__main__":
    sys.exit(main())
