"""A tiny invented system-design deck, its exam points, and a digest of what the planner makes of it. For the planner's tests only."""
from __future__ import annotations

import json
from contextlib import ExitStack
from pathlib import Path
from unittest import mock

from planner.inputs import config, system_design
from trellis import exam_points

SKELETON = """domain: sysdesign
title: System Design
deck: System Design
lang: zh
include: [nothing]
nodes:
- id: s06
  title: Concepts
  children:
  - id: t.cache
    title: Caching
    children:
    - id: t.cache.basics
      title: Basics
  - id: t.queue
    title: Queues
    children:
    - id: t.queue.basics
      title: Basics
- id: s05
  title: Questions
  children:
  - id: q.url
    title: Short links
    children:
    - id: q.url.core
      title: Core
      requires: [t.cache.basics]
  - id: q.feed
    title: News feed
    children:
    - id: q.feed.core
      title: Core
      requires: [t.queue.basics]
"""
CARDS = {"c-cache": "t.cache.basics", "c-queue": "t.queue.basics", "c-url": "q.url.core", "c-feed": "q.feed.core"}


def write(path: Path, text) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text if isinstance(text, str) else json.dumps(text), encoding="utf-8")


def cards_of(per_leaf: int) -> dict[str, str]:
    """Card id -> node. With `per_leaf` above one every leaf has more cards: `c-cache`, `c-cache-2`, `c-cache-3` ..."""
    return {cid if n == 0 else f"{cid}-{n + 1}": node for cid, node in CARDS.items() for n in range(per_leaf)}


def make_project(root: Path, per_leaf: int = 1) -> Path:
    """The skeleton and cards under `root`, the exam points under `root/kp`. Returns `root`."""
    write(root / "skeleton/sysdesign.yaml", SKELETON)
    cards = cards_of(per_leaf)
    for cid, node in cards.items():
        write(root / f"vault/sysdesign/cards/{cid}.md",
                f"---\nid: {cid}\nnode: {node}\ntype: qa\n---\n## Q\nWhat is {cid}?\n\n## A\nAn answer for {cid}.\n")
    teach = lambda leaf, points: {cid: points(cid) for cid, node in cards.items() if node == leaf}  # noqa: E731
    cache = {"topic": "t.cache", "kps": [{"id": "cache.hit", "title": "Hit rate", "core": True}],
             "cards": teach("t.cache.basics", lambda c: ["cache.hit"])}
    queue = {"topic": "t.queue", "kps": [{"id": "queue.order", "title": "Ordering"}], "cards": teach("t.queue.basics",
            lambda c: ["queue.order"])}
    url = {"topic": "q.url", "needs": [{"kp": "cache.hit", "role": "必讲", "why": "reads"}],
           "own": [{"id": "url.id", "title": "Ids", "role": "必讲"}], "cards": teach("q.url.core", lambda c: ["url.id"])}
    feed = {"topic": "q.feed", "needs": [{"kp": "queue.order", "role": "追问", "why": "fan-out"}], "own": [], "cards": teach("q.feed.core",
            lambda c: [])}
    for folder, doc in (("topics", cache), ("topics", queue), ("questions", url), ("questions", feed)):
        write(root / f"kp/{folder}/{doc['topic']}.json", doc)
    return root


def build(root: Path, cfg: dict) -> system_design.Inputs:
    """The invented deck as the planner reads it, for a config."""
    with ExitStack() as stack:
        for name in ("EVIDENCE", "DAG", "REPORT_BANK"):
            stack.enter_context(mock.patch.object(config, name, root / "absent" / name))
        stack.enter_context(mock.patch.object(exam_points, "KP", root / "kp"))
        return system_design.build(cfg, root)


def digest(root: Path, cfg: dict) -> dict:
    """What a config makes of the deck: the cards that stay, their weights and edges, the exam points' weights."""
    got = build(root, cfg)
    return {"cards": sorted((c.id, round(c.freq, 9), c.rank) for c in got.cards),
            "base": {t: round(v, 9) for t, v in sorted(got.base.items())},
            "edges": sorted((e.src, e.dst, round(e.strength, 9), e.kind) for e in got.edges),
            "weights": {k: round(v, 9) for k, v in sorted(got.exam.weight.items())} if got.exam else None}
