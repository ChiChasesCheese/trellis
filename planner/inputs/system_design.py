"""The system-design deck as the planner sees it: its tree, its cards with what each is worth, and the exam points under them.

`build(config)` reads the vault, the evidence and the exam points and returns everything one planning run needs as an `Inputs`.
Nothing is kept between calls: two configs planned one after the other do not see each other.

Topics are the skeleton's deck groups (one Anki deck each); TikTok questions are one topic each. A question's weight is how often it is
reported (summaries carry 「报告 N 次」, or the evidence bank), with a bonus for the classic ten; concepts inherit weight through three kinds
of edge: a question's `requires`, the 八股 a question's map card links ([[node]]), and the cross-question patterns that list it.
"""
from __future__ import annotations

import json
import math
import re
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path
from statistics import median

from trellis import exam_points
from trellis.plan import CardInfo, Edge
from trellis.project import load_project
from trellis.sequence import core_leaves

from ..model import exam
from ..model.day import setting
from . import config, evidence

DOMAIN = "sysdesign"
TOPIC_DEPTH = {"s08": 3}  # TikTok: one topic per question, not one per section
EXTRA = {f"q.{m}" for m in ("cdn-design", "pastebin", "object-storage", "auth-service", "reddit", "social-graph", "email-service",
                             "video-conferencing", "google-maps", "calendar", "e-commerce", "in-the-wild", "uid")}
TOP10 = {"q.bitly", "q.dropbox", "q.ticketmaster", "q.news-feed", "q.chat", "q.leetcode", "q.uber", "q.web-crawler",
         "q.ad-click", "q.fb-post-search"}  # Hello Interview's ten most common problems
CONCEPT_SHARE = 0.3  # direct concept evidence counts this much against the question mass (which sums to about 1)
STOP_TERMS = {"design", "system", "what", "when", "with", "this", "that", "from", "into", "your", "have", "does", "data", "time",
              "user", "users", "service", "api", "the", "and", "for", "how", "why", "which"}
LINK = re.compile(r"\[\[([a-z][a-z0-9.\-]+)(?:\|[^\]]*)?\]\]")


class Tree:
    def __init__(self, root: Path = config.ROOT):
        self.root = root
        self.project = load_project(root, DOMAIN)
        self.sk = self.project.skeleton
        self.node = self.sk.by_id
        self.core = core_leaves(self.sk)

    def path(self, nid):
        return self.node[nid].path()

    def top(self, nid):
        return self.path(nid)[0].id

    def topic(self, nid):
        p = self.path(nid)
        depth = TOPIC_DEPTH.get(p[0].id, self.sk.deck_depth or 2)
        return p[min(depth, len(p)) - 1].id

    def title(self, nid):
        return self.node[nid].title

    def is_question(self, topic: str) -> bool:
        return exam.is_question(self.top(topic), topic)


@dataclass
class Inputs:
    """Everything a planning run reads before it decides."""
    tree: Tree
    cards: list[CardInfo]
    titles: dict[str, str]                 # card id -> its short title
    base: dict[str, float]                 # topic -> base weight
    edges: list[Edge]                      # question -> what it needs
    exam: exam.Exam
    evidence: dict | None                  # the evidence bank, if it has been written

    @property
    def card_ids(self) -> set[str]:
        return {c.id for c in self.cards}


def card_level(q: str) -> str:
    first = next((x for x in q.splitlines() if x.strip()), "")
    m = re.search(r"(必会|追问|加分)", first)
    return m.group(1) if m else ""


def card_title(q: str) -> str:
    first = next((x for x in q.splitlines() if x.strip()), "")
    first = re.sub(r"\*\*|\{\{c\d+::|\}\}", "", first)
    return first.split("｜")[0].strip()[:40]


def build(cfg: dict, root: Path = config.ROOT) -> Inputs:
    """The system-design deck for one config (`skip` leaves cards out, `spread` shares a question's weight with the points it needs)."""
    tree = Tree(root)
    cards, titles = leaf_cards(tree, tuple(cfg.get("skip", [])))
    topics = {c.topic for c in cards}
    ev = evidence.load()
    base = base_weights(tree, topics, ev)
    by_topic = card_features(tree, cards, ev)
    agg, kinds = question_edges(tree, topics)
    dag = json.loads(config.DAG.read_text(encoding="utf-8")).get("edges", {}) if config.DAG.exists() else {}
    spread = float(setting(cfg, "spread"))
    pts = exam_points.load()
    if not pts.ready:  # every later step weighs cards by exam points: there is no plan without them
        raise RuntimeError(f"no exam points under {exam_points.KP}: nothing to plan from")
    points = exam.attach(pts, cards, base, topics, agg, kinds, tree.is_question, by_topic, spread, dag)
    edges = [Edge(a, b, min(s, 6.0), kinds[(a, b)]) for (a, b), s in agg.items()]
    return Inputs(tree, cards, titles, base, edges, points, ev)


def leaf_cards(tree: Tree, skip: tuple[str, ...]) -> tuple[list[CardInfo], dict[str, str]]:
    """The cards on leaves of this deck, each ranked in its topic's teaching order (the leaves in tree order, then each leaf's
    steps); the ones under a skipped topic or leaf are dropped. Also each card's short title."""
    cards, titles = [], {}
    for c in tree.project.cards:
        if c.node not in tree.node or tree.node[c.node].children:
            continue
        if not tree.sk.deck_name(tree.node[c.node]).startswith(tree.sk.root_deck + "::"):
            continue  # filed into another deck (low-level design): the system-design plan does not own it
        q = c.render(None)[0]
        cards.append(CardInfo(id=c.id, leaf=c.node, topic=tree.topic(c.node), order=c.step or 999,
                              level=card_level(q), core=c.node in tree.core))
        titles[c.id] = card_title(q)
    leaf_pos = {n.id: i for i, n in enumerate(tree.sk.walk())}
    by_topic = defaultdict(list)
    for c in cards:
        by_topic[c.topic].append(c)
    for cs in by_topic.values():
        for r, c in enumerate(sorted(cs, key=lambda c: (leaf_pos[c.leaf], c.order))):
            c.rank = r
    return [c for c in cards if not c.topic.startswith(skip) and not c.leaf.startswith(skip)], titles


def base_weights(tree: Tree, topics: set[str], ev: dict | None) -> dict[str, float]:
    """Base weight of every topic. With evidence (scripts/plan_evidence.py): a question's company-normalised, target-mixed frequency,
    and a concept's direct share of what reports name; without it, the bank counts in the skeleton's summaries."""
    base = {}
    if ev:
        qf = {t: v["freq"] for t, v in ev["questions"].items() if t in topics}
        cf = ev.get("concepts", {})
        qmed = median(qf.values()) if qf else 0.01
        for t in topics:
            top = tree.top(t)
            if t in qf:
                base[t] = qf[t]
            elif t in EXTRA:
                base[t] = qmed * 0.3
            elif top in ("s05", "s08") or (top == "s07" and t not in exam.LLD_FOUNDATIONS):
                base[t] = qmed * 0.5  # a question no source reports: kept, but below the median reported one
            elif top == "s06":
                base[t] = qmed * 0.6 + CONCEPT_SHARE * cf.get(t, 0.0)
            elif top == "s00":
                base[t] = qmed * 2  # weak spots found in a real mock
            else:
                base[t] = CONCEPT_SHARE * cf.get(t, 0.0)  # what reports name directly; the rest flows in from questions
        return base
    reports = defaultdict(float)
    for n in tree.sk.walk():
        m = re.search(r"报告\s*(\d+)\s*次", n.summary or "")
        if m and not n.children:
            reports[tree.topic(n.id)] += math.log1p(int(m.group(1)))
    med = median(reports.values()) if reports else 1.0
    for t in topics:
        top = tree.top(t)
        if t in reports:
            base[t] = reports[t] * (1.4 if t in TOP10 else 1.0)
        elif t in EXTRA:
            base[t] = med * 0.3
        elif top in ("s05", "s08") or (top == "s07" and t not in exam.LLD_FOUNDATIONS):
            base[t] = med * (1.4 if t in TOP10 else 0.7)
        elif top == "s06":
            base[t] = med * 0.6
        elif top == "s00":
            base[t] = med
        else:
            base[t] = 0.0
    return base


def card_features(tree: Tree, cards: list[CardInfo], ev: dict | None) -> dict[str, list[CardInfo]]:
    """Fill each card's freq (how often its point is asked: the concepts it touches, by what reports name, and its own terms) and
    its difficulty and length. Returns the cards by topic."""
    cf = (ev or {}).get("concepts", {})
    texts = {c.id: c.render(None) for c in tree.project.cards}
    lengths = sorted(len(re.sub(r"```.*?```", "", texts[c.id][1], flags=re.S)) for c in cards)
    by_topic = defaultdict(list)
    words, shares = evidence.CONCEPTS, evidence.word_shares()
    related, hits = {}, {}
    for c in cards:
        q, a = texts[c.id]
        body = re.sub(r"```svg.*?```", "", (q + a), flags=re.S).lower()
        # concepts beyond the card's own topic that it ties in, weighted by how often reports name them
        related[c.id] = sum(v for k, v in cf.items() if k != c.topic and any(w in body for w in words.get(k, [])))
        # the card's own technical terms (the English in its title and question), by how many report descriptions use them
        terms = {t for t in re.findall(r"[a-z][a-z0-9+\-/ ]{2,30}[a-z0-9]", q.lower().split("\n", 1)[0] + " " + q.lower()[:300])
                 if len(t) >= 4 and t not in STOP_TERMS}
        hits[c.id] = max((shares.get(t, 0.0) for t in terms), default=0.0)
        plain = len(re.sub(r"```.*?```", "", a, flags=re.S))
        pct = sum(1 for x in lengths if x <= plain) / max(1, len(lengths))
        c.length = len(re.sub(r"\s+", "", re.sub(r"<[^>]+>", "", re.sub(r"```svg.*?```", "", a, flags=re.S))))
        c.difficulty = min(1.0, 0.5 * pct + {"加分": 0.3, "追问": 0.15}.get(c.level, 0.0) + (0.2 if "```" in a and "```svg" not in a else 0.0))
        by_topic[c.topic].append(c)
    for cs in by_topic.values():
        mean_rel = sum(related[c.id] for c in cs) / len(cs)
        mean_hit = sum(hits[c.id] for c in cs) / len(cs)
        for c in cs:
            rel = 0.85 + 0.3 * min(2.0, related[c.id] / mean_rel) / 2 if mean_rel > 0 else 1.0  # 0.85 .. 1.15: ties to other asked concepts
            hit = 0.8 + 0.6 * min(2.0, hits[c.id] / mean_hit) / 2 if mean_hit > 0 else 1.0  # 0.8 .. 1.4: its own terms in reports
            c.freq = rel * hit
    return by_topic


def question_edges(tree: Tree, topics: set[str]) -> tuple[dict, dict]:
    """Edge strength and kind between topics, from `requires`, the [[node]] links on cards, the cross-question patterns and the
    delivery framework every question is answered through."""
    agg, kinds = defaultdict(float), {}

    def add(src_leaf, dst_leaf, s, kind):
        if src_leaf not in tree.node or dst_leaf not in tree.node:
            return
        a, b = tree.topic(src_leaf), tree.topic(dst_leaf)
        if a == b or a not in topics or b not in topics:
            return
        if kind != "requires" and not (tree.is_question(a) and not tree.is_question(b)):
            return  # a mention only says a question leans on a concept; concept -> question or question <-> question would leak weight
        agg[(a, b)] += s
        kinds[(a, b)] = "requires" if kind == "requires" or kinds.get((a, b)) == "requires" else kind
    for n in tree.sk.walk():
        for r in n.requires:
            add(n.id, r, 1.0, "requires")
    for c in tree.project.cards:  # [[node]] links: a 八股 map names what its question asks; any card naming a node leans on it
        text = (c.question or "") + (c.answer or "") + (getattr(c, "text", "") or "")
        for target in set(LINK.findall(text)):
            add(c.node, target, 0.5 if c.node.startswith("links.") else 0.25, "asks")
    for question, leaf in pattern_leaves(tree):
        add(question, leaf, 0.6, "pattern")
    for t in topics:  # every design question is answered through the delivery framework and an estimate
        if tree.top(t) in exam.QUESTION_GROUPS:
            for f, w in (("t.sd-delivery", 0.15), ("t.numbers", 0.12)):
                if f in topics:
                    agg[(t, f)] += w
                    kinds.setdefault((t, f), "asks")
        elif tree.is_question(t) and "t.lld-delivery" in topics:
            agg[(t, "t.lld-delivery")] += 0.15
            kinds.setdefault((t, "t.lld-delivery"), "asks")
    return agg, kinds


def pattern_leaves(tree: Tree) -> list[tuple[str, str]]:
    """(question node, pattern leaf) for every question a cross-question pattern lists."""
    pat_file = tree.root / "research/hello-interview/patterns.json"
    if not pat_file.exists():
        return []
    slug_topic = {}
    for n in tree.sk.walk():
        m = re.match(r"^(?:qb\.sd|tt\.sd|sd\.problem-breakdowns)\.([a-z0-9-]+)", n.id)
        if m and n.id in tree.node:
            slug_topic.setdefault(m.group(1), n.id)
    return [(slug_topic[q["slug"]], f"sd.cross.{p['id']}")
            for p in json.loads(pat_file.read_text(encoding="utf-8"))["patterns"] for q in p["questions"] if q["slug"] in slug_topic]
