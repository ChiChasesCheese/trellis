"""Build the Millennium sprint deck plans: uv run python research/companies/millennium/deck/build_plan.py
    [--dry-run] [--add-freq=hot|all] [--order=freq]   (see FREQ_TOP; default = the deck as it is)

Writes sources/local/plan/millennium/plan.json (deck 6 Millennium) and lc_plan.json (deck 7 Millennium 力扣) in the
format scripts/company_deck.py deals: [{"label": "<NN part>", "ids": [card id, …]}, …]. The plans stay local: some
parts borrow private cards (his Braintree examples). Company cards come from the millennium domain in skeleton order;
the rest are borrowed from their own domains and go home on `company_deck.py --deck … release`.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
EXTRA = ROOT / "research/decks/lc-extra-related.json"   # trellis/render/examples.py EXTRA_RELATED
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))
from planner.inputs.sources import tree_cards  # noqa: E402
from planner.model.backs import lc_number  # noqa: E402
from planner.questions.bank import records  # noqa: E402
from trellis.anki import invoke as call  # noqa: E402
from trellis.skeleton import load_skeleton  # noqa: E402

OUT = ROOT / "sources/local/plan/millennium"
CARDS = ROOT / "vault/interviews/companies/millennium/deck/cards"

# Python leaves the Millennium question bank maps to (vault/domains/python/BUILD.md §3): the first 3 cards of each.
PY_LEAVES = ["functions.decorators", "concurrency.gil", "concurrency.choosing", "asyncio.event-loop", "asyncio.coroutines-tasks",
             "asyncio.debugging", "iteration.generators", "iteration.context-managers", "model.names-objects", "model.mutability",
             "model.dict-set-internals", "model.numbers", "memory.refcounting", "memory.cyclic-gc", "memory.allocator",
             "memory.leaks-tracemalloc", "concurrency.locks-races", "functions.arguments", "functions.first-class",
             "runtime.import-system", "performance.containers", "performance.numpy-vectorization", "performance.pandas-at-scale",
             "engineering.money-time"]
# His Braintree examples (private) that answer project deep-dive questions for a data-engineering role.
BT_SLUGS = ["pay-correctness", "pay-ledger", "pay-reconciliation", "change-data-capture", "kafka", "idempotency",
            "long-running-tasks", "multi-step-processes", "estimation", "numbers-to-know"]
# System-design tour decks that a market-data service draws on: their three overview cards.
TOUR = ["realtime-updates", "kafka", "time-series-databases", "caching", "scaling-reads", "scaling-writes", "change-data-capture"]
LC_SEEN = ["trapping-rain-water", "container-with-most-water", "subarray-sums-divisible-by-k", "subarray-sum-equals-k",
           "merge-intervals", "best-time-to-buy-and-sell-stock", "lru-cache", "find-median-from-data-stream", "valid-parentheses",
           "palindromic-substrings", "powx-n", "find-the-smallest-divisor-given-a-threshold", "maximal-square",
           "partition-array-into-two-arrays-to-minimize-sum-difference"]


def fm(path: Path) -> dict:
    head = path.read_text(encoding="utf-8").split("---")[1]
    return {k: v.strip() for k, v in re.findall(r"^(\w+):\s*(.*)$", head, re.M)}


def company(branches: list[str]) -> list[str]:
    """The millennium domain's cards under these branches, in skeleton order, then by step."""
    sk = load_skeleton(ROOT / "skeleton/millennium.yaml")
    place = {n.id: i for i, n in enumerate(sk.walk())}
    rows = []
    for f in CARDS.rglob("*.md"):
        m = fm(f)
        if m.get("node", "").split(".")[0] in branches:
            rows.append((place.get(m["node"], 9999), int(m.get("step", 99)), m["id"]))
    return [r[2] for r in sorted(rows)]


def branch_ids(domain: str, branch: str) -> list[str]:
    """Every card of one branch of a general domain, in skeleton order (the branch's own map card first), then by step."""
    sk = load_skeleton(ROOT / f"skeleton/{domain}.yaml")
    place = {n.id: i for i, n in enumerate(sk.walk())}
    rows = []
    for f in (ROOT / "vault/domains" / domain / "cards" / branch).glob("*.md"):
        m = fm(f)
        if m.get("node", "").split(".")[0] == branch:
            rows.append((place.get(m["node"], 9999), int(m.get("step", 99)), m["id"]))
    return [r[2] for r in sorted(rows)]


def vault_ids(folder: Path, nodes: list[str], per: int) -> list[str]:
    by: dict[str, list] = {}
    for f in folder.rglob("*.md"):
        m = fm(f)
        if m.get("node") in nodes:
            by.setdefault(m["node"], []).append((int(m.get("step", 99)), m["id"]))
    return [i for n in nodes for _, i in sorted(by.get(n, []))[:per]]


def anki_ids(query: str, limit: int) -> list[str]:
    """Cards picked from a deck the first time, then the same ids every time: once dealt, they are no longer in that deck."""
    picks_f = OUT / "picks.json"
    picks = json.loads(picks_f.read_text(encoding="utf-8")) if picks_f.exists() else {}
    key = f"{query}|{limit}"
    if key not in picks:
        picks[key] = _anki_ids(query, limit)
        OUT.mkdir(parents=True, exist_ok=True)
        picks_f.write_text(json.dumps(picks, ensure_ascii=False, indent=1), encoding="utf-8")
    return picks[key]


def _anki_ids(query: str, limit: int) -> list[str]:
    cids = call("findCards", query=query)
    cards = sorted(call("cardsInfo", cards=cids), key=lambda c: c["due"]) if cids else []
    nids = list(dict.fromkeys(c["note"] for c in cards))
    tags = {n["noteId"]: n["tags"] for n in call("notesInfo", notes=nids)} if nids else {}
    out = []
    for n in nids[:limit]:
        ident = next((t[4:] for t in tags[n] if t.startswith("id::")), None)
        if not ident:  # an older domain built before notes carried their id: give it one so a sprint deck can borrow it
            ident = f"anki-{n}"
            call("addTags", notes=[n], tags=f"id::{ident}")
        out.append(ident)
    return out


# The 2026-11 refresh: problems in the company tag lists and the recent OA reports (sliding-window substring, spreadsheet
# column notation) that the September kit did not have (2484 and 2603 joined the tree on 2026-11-28, in LC_MORE).
LC_RECENT = ["design-circular-queue", "longest-substring-without-repeating-characters", "minimum-window-substring",
             "excel-sheet-column-title"]
# Chi (2026-11-28): every problem ever reported, LeetCode originals and the LeetCode problem each reported practical
# question maps to, each on its tree leaf with that leaf's most asked problems. Appended after the first 23, so the
# sub-decks he is studying keep their numbers; a target whose leaf is already a sub-deck joins it.
LC_MORE = [
    "add-strings", "multiply-strings",            # big integers as strings (1p3a C++ phone screen) and its follow-up
    "add-two-numbers",                            # the same carry on a linked list
    "number-of-islands", "rotting-oranges",       # "a simple graph question" (Blind); 994 = Chi's own R1, 2026-10-05
    "course-schedule", "clone-graph",
    "top-k-frequent-elements", "top-k-frequent-words",   # top K elements of a large stream (PracHub)
    "kth-largest-element-in-a-stream",
    "number-of-orders-in-the-backlog",            # order book matching (PracHub 2026-11, TechPrep LLD)
    "seat-reservation-manager",                   # assign the next free integer seat (QuantVault)
    "design-hashmap",                             # HashMap collision handling (1p3a phone screen)
    "collect-coins-in-a-tree", "count-palindromic-subsequences",   # company tag lists, hard
    "broken-calculator", "reordered-power-of-2",  # StealthCoder list; permutation divisible by 8 (QuantVault OA)
    "excel-sheet-column-number",                  # spreadsheet column number <-> notation (QuantVault OA)
    "design-hit-counter",                         # rate limiter (TechPrep LLD)
    "max-chunks-to-make-sorted-ii", "max-chunks-to-make-sorted",   # Subsegment Sort (QuantVault intern OA)
    "trapping-rain-water-ii",                     # 2-D follow-up of LC 42
    "maximum-size-subarray-sum-equals-k",         # longest subarray, follow-up of LC 974 / 560
    "max-consecutive-ones-iii",                   # Intelligent Substring: longest window with <= k bad (QuantVault OA)
]
# Chi (2026-11-29): the common high-frequency points no Millennium report reaches must be in the deck too: the
# textbook problems of each such point, appended last so the reported material comes first.
LC_GAPS = [
    "network-delay-time", "evaluate-division",                      # shortest path, weighted union-find
    "house-robber", "longest-increasing-subsequence", "longest-common-subsequence", "edit-distance",
    "coin-change", "unique-paths", "best-time-to-buy-and-sell-stock-ii",   # DP: intro, LIS/LCS, knapsack, grid, state machine
    "kth-largest-element-in-an-array",                              # quickselect / heap
    "find-first-and-last-position-of-element-in-sorted-array", "search-in-rotated-sorted-array",
    "search-a-2d-matrix",                                           # binary search
    "reverse-linked-list", "reverse-nodes-in-k-group",              # linked list
    "binary-tree-level-order-traversal", "lowest-common-ancestor-of-a-binary-tree",
    "binary-tree-maximum-path-sum",                                 # binary tree
    "permutations", "subsets", "combination-sum", "word-search", "generate-parentheses",   # backtracking
    "daily-temperatures", "largest-rectangle-in-histogram",         # monotonic stack
    "implement-trie-prefix-tree", "word-search-ii",                 # trie
    "meeting-rooms-ii",                                             # difference array / sweep
    "single-number",                                                # bits
]
# Problems Chi met on a card's back and asked to study on their own card (they join their leaf's sub-deck).
LC_ASKED = ["add-bold-tag-in-string"]   # 2026-11-29, from the 合并区间 learning card
# Chi (2026-12-01): the patterns of the whole industry's 75 most asked problems (GitHub company-wise frequency summed
# over every company) that the deck lacked, each in the same shape as the rest; appended after the group-3 sub-decks so
# the numbers he studies keep.
LC_TOP = ["longest-common-prefix", "maximum-subarray", "sliding-window-maximum", "spiral-matrix", "decode-string",
          "move-zeroes", "string-compression", "insert-delete-getrandom-o1", "text-justification", "min-stack",
          "sort-colors", "valid-anagram", "longest-consecutive-sequence", "word-ladder", "merge-sorted-array",
          "climbing-stairs", "palindrome-number", "asteroid-collision", "rotate-image", "product-of-array-except-self",
          "integer-to-roman", "gas-station", "first-missing-positive", "basic-calculator-ii", "happy-number",
          "rotate-array", "valid-sudoku", "longest-valid-parentheses"]
# Chi (2026-12-02, "可以"): the problems of the hot lists (top 100 by frequency, Hot 100, Blind 75, NeetCode 150,
# Top Interview 150; 250 in all) the deck still lacked, binary-tree and linked-list ones only (66 were missing; DP, bits
# and the rest wait); their patterns join 00 and their problems 01 / 02.
LC_HOT = [
    "serialize-and-deserialize-binary-tree", "copy-list-with-random-pointer", "maximum-depth-of-binary-tree",
    "remove-nth-node-from-end-of-list", "binary-tree-right-side-view", "intersection-of-two-linked-lists",
    "rotate-list", "symmetric-tree", "construct-binary-tree-from-preorder-and-inorder-traversal",
    "balanced-binary-tree", "sort-list", "same-tree", "convert-sorted-array-to-binary-search-tree",
    "binary-tree-inorder-traversal", "invert-binary-tree", "binary-search-tree-iterator",
    "remove-duplicates-from-sorted-list-ii", "sum-root-to-leaf-numbers", "path-sum",
    "flatten-binary-tree-to-linked-list", "subtree-of-another-tree", "count-complete-tree-nodes",
    "populating-next-right-pointers-in-each-node-ii", "construct-binary-tree-from-inorder-and-postorder-traversal",
    "construct-quad-tree", "partition-list", "count-good-nodes-in-binary-tree",
]
LC_KEPT = ["merge-k-sorted-lists", "binary-tree-zigzag-level-order-traversal", "logger-rate-limiter"]   # sent home by the
# 2026-12-04 --add-freq=hot run before the keep rule existed
PATTERNS = "00 模式卡"   # Chi (2026-12-01): every learning card in one sub-deck, a pass over all patterns before 1-3,
# ordered by topic as the knowledge tree lists them (a topic's patterns together, basic before advanced)
OTHER_SPRINTS = [ROOT / "sources/local/lc-project/plan.json"]   # cards those decks hold stay there
SIBLINGS = 8   # same-pattern problems per leaf: 19 problems open about a hundred

# Order (Chi, 2026-11-29: 「着重关注真实高频题，按照题目频次顺序重排 deck，后面放补全内容的领域」). Three groups:
# Millennium originals by how often they were reported, then the problems reported practical questions map to, then
# the common high-frequency points no report reaches (by all-company frequency). A sub-deck takes the rank of its best
# target. Each report is (source, first-hand?, "YYYY-MM" or ""); a first-hand report counts 2, any other 1; ties go to
# first-hand, then the newer report, then the order written here.
REPORTS = {
    "rotting-oranges": [("Chi's own LEaD R1", 1, "2026-10"), ("Blind: a simple graph question", 0, "")],
    "trapping-rain-water": [("LC Discuss 7423863 R1", 1, "2025-12"), ("TechPrep", 0, "2026-01")],
    "container-with-most-water": [("LC Discuss 7423863 R1", 1, "2025-12"), ("TechPrep", 0, "2026-01")],
    "subarray-sums-divisible-by-k": [("LC Discuss 7423863 R2", 1, "2025-12"), ("TechPrep", 0, "2026-01")],
    "valid-parentheses": [("tag lists", 0, ""), ("StealthCoder", 0, ""), ("PracHub warm-up", 0, "2026-02")],
    "add-strings": [("1p3a 1090775 phone screen", 1, "")],
    "group-anagrams": [("tag lists", 0, ""), ("PracHub anagram store", 0, "2026-02")],
    "merge-intervals": [("TechPrep", 0, "2026-01"), ("tag lists", 0, "")],
    "best-time-to-buy-and-sell-stock": [("tag lists 100", 0, ""), ("StealthCoder", 0, "")],
    "lru-cache": [("tag lists", 0, ""), ("QuantVault", 0, "")],
    "longest-substring-without-repeating-characters": [("QuantVault OA", 0, "2026-07")],
    "minimum-window-substring": [("QuantVault OA", 0, "2026-07")],
    "excel-sheet-column-title": [("QuantVault OA", 0, "2026-07")],
    "excel-sheet-column-number": [("QuantVault OA", 0, "2026-07")],
    "count-palindromic-subsequences": [("tag lists 100", 0, "")],
    "collect-coins-in-a-tree": [("tag lists 87.5", 0, "")],
    "remove-invalid-parentheses": [("tag lists 75", 0, "")],
    "word-break": [("tag lists 75", 0, "")],
    "path-sum-iii": [("tag lists 75", 0, "")],
    "validate-binary-search-tree": [("tag lists 75", 0, "")],
    "design-circular-queue": [("tag lists 75", 0, "")],
    "powx-n": [("StealthCoder", 0, "")],
    "find-the-smallest-divisor-given-a-threshold": [("StealthCoder", 0, "")],
    "broken-calculator": [("StealthCoder", 0, "")],
    "partition-array-into-two-arrays-to-minimize-sum-difference": [("StealthCoder", 0, "")],
    "palindromic-substrings": [("StealthCoder", 0, "")],
    "find-median-from-data-stream": [("QuantVault", 0, "")],
    "maximal-square": [("QuantVault intern OA", 0, "")],
    "subarray-sum-equals-k": [("follow-up of LC 974", 0, "")],
}
MAPPED = {   # the practical question each one stands for
    "number-of-orders-in-the-backlog": [("PracHub order book", 0, "2026-11"), ("TechPrep LLD order book", 0, "2026-01")],
    "design-hashmap": [("1p3a 660546 HashMap collisions", 1, "")],
    "number-of-islands": [("Blind: a simple graph question", 0, "")],
    "course-schedule": [("Blind: a simple graph question", 0, "")],
    "top-k-frequent-elements": [("PracHub top K of a stream", 0, "")],
    "add-two-numbers": [("follow-up of the 1p3a big-integer question", 0, "")],
    "trapping-rain-water-ii": [("follow-up of LC 42", 0, "")],
    "design-hit-counter": [("TechPrep rate limiter", 0, "")],
    "max-chunks-to-make-sorted-ii": [("QuantVault Subsegment Sort", 0, "")],
    "max-chunks-to-make-sorted": [("QuantVault Subsegment Sort", 0, "")],
}
GROUPS = {1: "1 Millennium 原题", 2: "2 实用题对应的力扣题", 3: "3 常规高频补全"}


def regroup(lc: list[dict]) -> list[dict]:
    """Relabel the leaf sub-decks into the three groups, each in its own order, numbered 01… inside its group."""
    breadth = {s: p.get("breadth", 0) for s, p in
               json.loads((ROOT / "sources/local/lc/analysis.json").read_text(encoding="utf-8"))["problems"].items()}

    def rank(srcs: list, order: int) -> tuple:
        return (sum(2 if fh else 1 for _, fh, _ in srcs), max(fh for _, fh, _ in srcs),
                max(int(d.replace("-", "") or 0) for _, _, d in srcs), -order)
    keyed = []
    for p in lc:
        targets = [i[4:] for i in p["ids"] if i.startswith("lct-") and not i.startswith("lct-learn")]
        name = p["label"].split(" ", 1)[1]
        for g, table in ((1, REPORTS), (2, MAPPED)):
            hits = [rank(table[t], list(table).index(t)) for t in targets if t in table]
            if hits:
                keyed.append((g, max(hits), name, p["ids"]))
                break
        else:   # the LC_TOP patterns come after the group's earlier sub-decks
            keyed.append((3, (0 if targets and all(t in LC_TOP for t in targets) else 1,
                              max((breadth.get(t, 0) for t in targets), default=0)), name, p["ids"]))
    out, seen = [], {}
    for g, key, name, ids in sorted(keyed, key=lambda x: (x[0], tuple(-v for v in x[1]))):
        seen[g] = seen.get(g, 0) + 1
        out.append({"label": f"{GROUPS[g]}::{seen[g]:02d} {name}", "ids": ids})
    return out


def lc_plan(targets: list[str]) -> list[dict]:
    """One sub-deck per pattern (tree leaf), in the order its first target is listed: the leaf's learning card, the
    targets' own tree cards, then the recognition questions of the targets and of up to SIBLINGS more problems of the
    same leaf (most asked first). A recognition question's back carries the problem's whole tree card."""
    import lc_tree
    tree = tree_cards()
    have = {c["slug"] for c in tree.values()}
    num = {c["slug"]: n for n, c in tree.items()}
    recog = {}
    for q in records("recog.jsonl"):
        recog.setdefault(lc_number(q.get("title", "")), q)
    leaf_of, info = {}, {}
    for lst in lc_tree.build()["lists"]:
        for path, leaf in lc_tree.leaves(lst):
            for s in leaf["problems"]:
                if s not in leaf_of:
                    leaf_of[s] = leaf["id"]
                    info.setdefault(leaf["id"], (path, [x for x in leaf["problems"] if x in have]))
    learn = {p.stem for p in (ROOT / "vault/interviews/core/leetcode/tree/cards").rglob("lct-learn-*.md")}
    groups: dict[str, list[str]] = {}
    for s in targets:
        if s in leaf_of:
            groups.setdefault(leaf_of[s], []).append(s)
    plan, tag = [], []
    for k, (lid, ts) in enumerate(groups.items(), 1):
        path, probs = info[lid]
        sibs = [p for p in probs if p not in ts][:SIBLINGS]
        qs = [recog[num[p]] for p in ts + sibs if num.get(p) in recog]
        tag += [(int(q["note"]), q["id"]) for q in qs]
        ids = ([lc_tree.card_id(lid)] if lc_tree.card_id(lid) in learn else []) + [f"lct-{s}" for s in ts] + [q["id"] for q in qs]
        generic = {"综合应用", "其他", "基础", "进阶", "求最小", "求最大", "设计"}   # a leaf name that needs its parent to say anything
        name = " · ".join(path[-2:]) if path[-1] in generic or path[-1].startswith("其他") or "/" in path[-1] else path[-1]
        if path[-1] == "基础":
            name = " · ".join(path[-3:-1])
        plan.append({"label": f"{k:02d} {name}", "ids": ids})
    for nid, qid in ([] if DRY else tag):   # recognition notes carry recog::id:: tags; the sprint deck borrows by id::
        call("addTags", notes=[nid], tags=f"id::{qid}")
    return plan


DRY = "--dry-run" in sys.argv   # print what would change; write nothing, tag nothing
FREQ_TOP = 96   # Chi (2026-12-04): the deck should hold the 96 patterns asked most, summed over every company


def _arg(name: str, default: str) -> str:
    return next((a.split("=", 1)[1] for a in sys.argv if a.startswith(f"--{name}=")), default)


def leaf_freq() -> tuple[dict[str, float], dict[str, list[str]], list[str]]:
    """All-company frequency (GitHub company-wise lists, summed) per learning-card leaf: share of the total, the leaf's
    home problems most asked first, and the hot-list problems (top 100 by frequency, Hot 100, Blind 75, NeetCode 150,
    Top Interview 150), most asked first."""
    import csv

    import lc_tree
    freq: dict[str, float] = {}
    for f in (ROOT / "sources/local/lc/github/leetcode-company-wise-problems").glob("*/5. All.csv"):
        for r in csv.DictReader(f.open(encoding="utf-8")):
            if r["Frequency"]:
                s = r["Link"].rstrip("/").split("/")[-1]
                freq[s] = freq.get(s, 0) + float(r["Frequency"])
    cat = ROOT / "research/companies/tiktok/catalog"
    meta = json.loads((cat / "lc_meta.json").read_text(encoding="utf-8"))
    lists = json.loads((cat / "other_lists.json").read_text(encoding="utf-8"))
    hot = set(sorted(freq, key=lambda x: -freq[x])[:100])
    for k in ("LeetCode Hot 100", "Blind 75", "NeetCode 150", "Top Interview 150"):
        hot |= {meta[str(int(x))]["slug"] for x in lists[k] if str(int(x)) in meta}
    learn = {q.stem for q in (ROOT / "vault/interviews/core/leetcode/tree/cards").rglob("lct-learn-*.md")}
    home, cand = {}, {}
    for lst in lc_tree.build()["lists"]:
        for _, leaf in lc_tree.leaves(lst):
            for x in leaf["problems"]:
                home.setdefault(x, leaf["id"])
            for c in leaf["candidates"]:
                cand.setdefault(c["slug"], leaf["id"])
    total = sum(freq.values())
    share: dict[str, float] = {}
    probs: dict[str, list[str]] = {}
    for x, v in sorted(freq.items(), key=lambda kv: -kv[1]):
        leaf = home.get(x) or cand.get(x)
        if leaf and lc_tree.card_id(leaf) in learn:
            share[leaf] = share.get(leaf, 0) + v / total
            if home.get(x) == leaf:
                probs.setdefault(leaf, []).append(x)
    return share, probs, sorted(hot, key=lambda x: -freq.get(x, 0))


def plan_slugs() -> set[str]:
    """Problems the current lc_plan.json already holds, as a tree card (lct-<slug>) or a recognition question."""
    f = OUT / "lc_plan.json"
    if not f.exists():
        return set()
    ids = {i for p in json.loads(f.read_text(encoding="utf-8")) for i in p["ids"]}
    n2s = {n: c["slug"] for n, c in tree_cards().items()}
    out = {i[4:] for i in ids if i.startswith("lct-") and not i.startswith("lct-learn-")}
    for q in records("recog.jsonl"):
        if q["id"] in ids and (s := n2s.get(lc_number(q.get("title", "")))):
            out.add(s)
    return out


def freq_targets(mode: str, targets: list[str]) -> list[str]:
    """`--add-freq=hot|all`: problems that bring in the FREQ_TOP most asked patterns the deck lacks, two per pattern,
    hot-list problems first. `hot` adds only patterns holding a hot-list problem (11 on 2026-12-04: 0-1 背包, 定长滑窗
    进阶, 位运算基础, 最优划分, 最小化最大值, 重排元素, LCS 进阶, 区间 DP, 网格图 DP 进阶, KMP, 从最小/最大开始贪心);
    `all` also the long-tail ones (8 more: 多维 DP, 字典序贪心, 单调栈最小字典序, 思维题 …)."""
    if mode not in ("hot", "all"):
        return []
    import lc_tree
    share, probs, hot = leaf_freq()
    home = {}
    for lst in lc_tree.build()["lists"]:
        for _, leaf in lc_tree.leaves(lst):
            for x in leaf["problems"]:
                home.setdefault(x, leaf["id"])
    # Chi (2026-12-04, 「补！」): first every hot-list problem the deck lacks (43 of the 250), then patterns
    held = set(targets) | plan_slugs()   # already in the deck as a problem card or a recognition question
    out = [x for x in hot if x in home and x not in held]
    print(f"  + {len(out)} hot-list problems: {out}")
    have = {home[t] for t in targets + out if t in home}
    for leaf in sorted(share, key=lambda x: -share[x])[:FREQ_TOP]:
        if leaf in have:
            continue
        ps = probs.get(leaf, [])
        hp = [x for x in ps if x in hot]
        if mode == "hot" and not hp:
            continue
        pick = (hp + [x for x in ps if x not in hp])[:2]
        if not pick:   # its asked problems all live on other leaves (e.g. greedy.5.2): nothing to anchor it on
            print(f"  - {share[leaf]:.2%}  {leaf}  skipped: no home problem")
            continue
        out += pick
        print(f"  + {share[leaf]:.2%}  {leaf}  {pick}")
    return out


def freq_order(rest: list[str], family: dict[str, str], chapter: dict[str, str], share: dict[str, float]) -> list[str]:
    """`--order=freq`: unseen patterns most asked first, still spread: each chapter keeps the tree's order (basic before
    advanced), the next card is the most asked chapter head whose top branch differs from the last two placed."""
    queues: dict[str, list[str]] = {}
    for i in rest:
        queues.setdefault(chapter[i], []).append(i)
    out: list[str] = []
    while any(queues.values()):
        heads = [q[0] for q in queues.values() if q]
        recent = {family[i] for i in out[-2:]}
        pool = [h for h in heads if family[h] not in recent] or heads
        nxt = max(pool, key=lambda h: share.get(h, 0))
        out.append(nxt)
        queues[chapter[nxt]].pop(0)
    return out


ANCHORS = "01 打桩"   # Chi (2026-12-02): learn a pattern, anchor it on two or three problems in a row, then mix
MIXED = "02 识别混练"
ANCHOR_MIN = 2


def spread(ids: list[str], family: dict[str, str]) -> list[str]:
    """Chi (2026-12-03): 「模式卡能不能打乱 别让二分卡片聚在一起」. Each family (top branch of the tree: 二分, 栈与数据结构,
    DP, ...) keeps its own order, prerequisites first, and its cards are spaced evenly over the whole deck: the k-th of a
    family's n cards sits at (k + 0.5) / n, ties broken by the tree's family order."""
    fams = list(dict.fromkeys(family[i] for i in ids))
    per = {f: [i for i in ids if family[i] == f] for f in fams}
    keyed = [((k + 0.5) / len(per[f]), fams.index(f), i) for f in fams for k, i in enumerate(per[f])]
    return [i for *_, i in sorted(keyed)]


def interleave(lc: list[dict], tree_order: list[str]) -> list[dict]:
    """After 00 模式卡: each pattern's problem cards in the order 00 teaches the patterns (its targets, topped up to
    ANCHOR_MIN with the leaf's most asked problems), then every recognition question in one shuffled sub-deck. Blocked
    practice on one pattern teaches using it; telling patterns apart takes questions of different patterns mixed
    (interleaved practice), and the problem card's crumb names its pattern, so only recognition questions are mixed."""
    import random

    import lc_tree
    have = {c["slug"] for c in tree_cards().values()}
    leaf_of, probs = {}, {}
    for lst in lc_tree.build()["lists"]:
        for _, leaf in lc_tree.leaves(lst):
            probs[leaf["id"]] = [s for s in leaf["problems"] if s in have]
            for s in leaf["problems"]:
                leaf_of.setdefault(s, leaf["id"])
    rank = {i: k for k, i in enumerate(tree_order)}
    anchors, recog = [], []
    for p in lc:
        targets = [i[4:] for i in p["ids"] if i.startswith("lct-") and not i.startswith("lct-learn-")]
        recog += [i for i in p["ids"] if not i.startswith("lct-")]
        lid = next((i[len("lct-learn-"):] for i in p["ids"] if i.startswith("lct-learn-")), None)
        leaf = next((leaf_of[t] for t in targets if t in leaf_of), None)
        fill = [s for s in probs.get(leaf, []) if s not in targets][:max(0, ANCHOR_MIN - len(targets))]
        key = rank.get(lc_tree.card_id(leaf), 10**6) if leaf else rank.get(f"lct-learn-{lid}", 10**6)
        anchors.append((key, [f"lct-{s}" for s in targets + fill]))
    ids = [i for _, xs in sorted(anchors, key=lambda a: a[0]) for i in xs]
    recog = list(dict.fromkeys(recog))
    random.Random(20261202).shuffle(recog)
    return [{"label": ANCHORS, "ids": list(dict.fromkeys(ids))}, {"label": MIXED, "ids": recog}]


def mark() -> int:
    """Badges on the cards (Chi, 2026-12-02: 「millennium 题加个 tag 让我知道」). Tags `标记::` show under the crumb
    (trellis/render/note_types.py MARKS): a problem Millennium asked (REPORTS or its company tag list) gets `Millennium 原题`, one a
    reported practical question maps to `Millennium 实用题`, on its tree card and its recognition questions; a pattern's
    learning card names them (`Millennium 原题：LC 2484`). Rerun after the lists change; it replaces its old tags."""
    import lc_tree
    num = {c["slug"]: n for n, c in tree_cards().items()}
    orig = set(REPORTS) | {i[4:] for i in anki_ids('"tag:公司::Millennium"', 99)}
    mapped = (set(MAPPED) | set(LC_MORE)) - orig
    leaf_of = {}
    for lst in lc_tree.build()["lists"]:
        for _, leaf in lc_tree.leaves(lst):
            for s in leaf["problems"]:
                leaf_of.setdefault(s, leaf["id"])
    tags: dict[str, set[str]] = {}   # id:: query -> tags
    by_leaf: dict[tuple[str, str], list[str]] = {}
    for kind, slugs in (("原题", orig), ("实用题", mapped)):
        for s in sorted(slugs, key=lambda s: int(num.get(s, 0))):
            if s not in num:
                continue
            for q in (f'"tag:id::lct-{s}"', f'"tag:from::lct-{s}" tag:recog'):
                tags.setdefault(q, set()).add(f"标记::Millennium_{kind}")
            if s in leaf_of:
                by_leaf.setdefault((leaf_of[s], kind), []).append(f"LC_{num[s]}")
    learn_files = {p.stem: p for p in (ROOT / "vault/interviews/core/leetcode/tree/cards").rglob("lct-learn-*.md")}
    extra: dict[str, list] = {}   # the badge's problems fold out on the learning card too (Chi, 2026-12-03)
    for (lid, kind), lcs in by_leaf.items():
        cid = lc_tree.card_id(lid)
        tags.setdefault(f'"tag:id::{cid}"', set()).add(f"标记::Millennium_{kind}：{'、'.join(lcs)}")
        text = learn_files[cid].read_text(encoding="utf-8") if cid in learn_files else ""
        listed = re.search(r"^\*\*对应题目。\*\*(.*)$", text, re.M)
        have = {int(x) for x in re.findall(r"LC\s*(\d+)", listed.group(1))} if listed else set()
        nums = [int(x[3:]) for x in lcs if int(x[3:]) not in have]
        if nums:
            extra.setdefault(cid, []).append([f"Millennium {kind}", nums])
    EXTRA.write_text(json.dumps(dict(sorted(extra.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    old = call("findNotes", query='"tag:标记::Millennium*"')
    for i in range(0, len(old), 400):
        for n in call("notesInfo", notes=old[i:i + 400]):
            call("removeTags", notes=[n["noteId"]], tags=" ".join(t for t in n["tags"] if t.startswith("标记::Millennium")))
    count = 0
    for q, ts in tags.items():
        nids = call("findNotes", query=q)
        if nids:
            call("addTags", notes=nids, tags=" ".join(sorted(ts)))
            count += len(nids)
    print(f"{len(orig)} originals, {len(mapped)} mapped, {len(by_leaf)} learning-card badges; {count} notes tagged")
    print(f"{sum(len(n) for g in extra.values() for _, n in g)} problems folded onto {len(extra)} learning cards"
          " (research/decks/lc-extra-related.json); rebuild with anki_refresh.py leetcode-tree")
    return 0


def main() -> int:
    if "--mark" in sys.argv:
        return mark()
    if "--unmark" in sys.argv:   # after the interview: badges off, folded extras gone
        old = call("findNotes", query='"tag:标记::Millennium*"')
        for i in range(0, len(old), 400):
            for n in call("notesInfo", notes=old[i:i + 400]):
                call("removeTags", notes=[n["noteId"]], tags=" ".join(t for t in n["tags"] if t.startswith("标记::Millennium")))
        EXTRA.write_text("{}\n", encoding="utf-8")
        print(f"{len(old)} notes unmarked; lc-extra-related.json emptied; run anki_refresh.py leetcode-tree")
        return 0
    bt =ROOT / "vault/private/braintree/cards"
    bt_ids = [fm(f)["id"] for s in BT_SLUGS for f in sorted((bt / s).glob("*.md"))] if bt.exists() else []
    tour = [f"hi-ov-{s}-{k}" for s in TOUR for k in ("1-map", "2-options", "3-when")]
    plan = [
        {"label": "01 招聘方电话", "ids": company(["call"])},
        {"label": "02 公司与岗位", "ids": company(["company"])},
        {"label": "03 编程题", "ids": company(["coding"]) + company(["traps"])},   # code reading sits with coding
        {"label": "03 编程题::1 读代码说输出 · Python", "ids": branch_ids("python", "output")},
        {"label": "03 编程题::2 读代码说输出 · Java 与跨语言", "ids": branch_ids("pl", "output")},
        {"label": "04 经理面与行为面", "ids": company(["hm"])},
        {"label": "05 项目深挖", "ids": company(["deepdive"]) + bt_ids},
        {"label": "06 Python 内功", "ids": vault_ids(ROOT / "vault/domains/python/cards", PY_LEAVES, 3)},
        {"label": "07 数据处理", "ids": company(["data"])},
        {"label": "08 设计轮", "ids": company(["design"]) + tour},
        {"label": "09 金融常识", "ids": company(["finance"])
         + anki_ids('"deck:📦 其他::Quant Infrastructure::02 Data Correctness"', 25)
         + anki_ids('"deck:📦 其他::Markets & Factors::01 Return Foundations"', 12)},
        {"label": "10 AI 与 LLM 产品", "ids": anki_ids('"deck:AI 应用工程::01 先修：大模型的基本概念（从零）"', 99)
         + anki_ids('"deck:AI 应用工程::02 起点：什么时候该做、怎么选"', 99)},
        {"label": "11 谈判", "ids": anki_ids('"deck:职业发展与谈判::05 Compensation anatomy"', 99)
         + anki_ids('"deck:职业发展与谈判::06 Negotiation"', 99)},
    ]
    tagged = [i[4:] for i in anki_ids('"tag:公司::Millennium"', 99) if i[4:] not in LC_SEEN]
    first = LC_SEEN + tagged + [s for s in LC_RECENT if s not in LC_SEEN + tagged]
    more = first + [s for s in LC_MORE if s not in first]
    gaps = more + [s for s in LC_GAPS if s not in more]
    asked = gaps + [s for s in LC_ASKED if s not in gaps]
    top = asked + [s for s in LC_TOP if s not in asked]
    hot = top + [s for s in LC_HOT if s not in top]
    # a problem card once dealt into 01 打桩 stays there (2026-12-04: new hot targets crowded out two studied fill-ins)
    kept = [i[4:] for p in (json.loads((OUT / "lc_plan.json").read_text(encoding="utf-8")) if (OUT / "lc_plan.json").exists() else [])
            if p["label"] == ANCHORS for i in p["ids"]] + LC_KEPT
    hot += [s for s in dict.fromkeys(kept) if s not in hot]
    lc = lc_plan(hot + [s for s in freq_targets(_arg("add-freq", "off"), hot) if s not in hot])
    held = {i for f in OTHER_SPRINTS if f.exists() for p in json.loads(f.read_text(encoding="utf-8")) for i in p["ids"]}
    lc = regroup([{"label": p["label"], "ids": [i for i in p["ids"] if i not in held]} for p in lc])
    learn = {i for p in lc for i in p["ids"] if i.startswith("lct-learn-")}
    import lc_tree
    leaves = [leaf["id"] for lst in lc_tree.build()["lists"] for _, leaf in lc_tree.leaves(lst)]
    def fam(leaf_id: str) -> str:   # the two big branches split into their chapters (链表 / 二叉树 / 回溯, 前缀和 / 栈 …)
        parts = leaf_id.split(".")
        return ".".join(parts[:2]) if parts[0] in ("list-tree-backtracking", "data-structures") else parts[0]
    ordered = [lc_tree.card_id(x) for x in leaves if lc_tree.card_id(x) in learn]
    seen = set(_anki_ids(f'"deck:7 Millennium 力扣::{PATTERNS}" -is:new', 10**4))   # studied: keep, spread the rest
    sub = {lc_tree.card_id(x): fam(x) for x in leaves}
    top = {lc_tree.card_id(x): x.split(".")[0] for x in leaves}
    rest = [i for i in ordered if i not in seen]
    # two levels: a top branch's chapters alternate inside it (链表, 二叉树, 回溯 …), then the branches spread evenly
    inner = [i for f in dict.fromkeys(top[i] for i in rest) for i in spread([j for j in rest if top[j] == f], sub)]
    if _arg("order", "spread") == "freq":
        share = {lc_tree.card_id(k): v for k, v in leaf_freq()[0].items()}
        unseen = freq_order(rest, top, sub, share)
    else:
        unseen = spread(inner, top)
    tree_order = [i for i in ordered if i in seen] + unseen
    lc = [{"label": PATTERNS, "ids": tree_order}] + interleave(lc, tree_order)
    if DRY:
        prev = json.loads((OUT / "lc_plan.json").read_text(encoding="utf-8"))
        was = {p["label"]: p["ids"] for p in prev}
        for p in lc:
            new = [i for i in p["ids"] if i not in was.get(p["label"], [])]
            print(f"{len(was.get(p['label'], [])):4} -> {len(p['ids']):4}  {p['label']}  (+{len(new)})")
        print("00 order, unseen first 25:", [i[len("lct-learn-"):] for i in tree_order if i not in seen][:25])
        print("dry run: nothing written, nothing tagged")
        return 0
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "lc_plan.json").write_text(json.dumps(lc, ensure_ascii=False, indent=1), encoding="utf-8")
    for p in plan + lc:
        print(f"{len(p['ids']):4}  {p['label']}")
    print(f"{sum(len(p['ids']) for p in plan)} + {sum(len(p['ids']) for p in lc)} cards")
    return 0


if __name__ == "__main__":
    sys.exit(main())
