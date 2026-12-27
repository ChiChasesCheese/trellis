"""Cutting a day: boosts, a family's daily maximum, and the sittings a day is cut into."""
from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from typing import Callable

from trellis.plan import order_by_prereq, prereq_layers


DEFAULTS = {"daily_new": 100, "question_share": 0.2, "spread": 0.5, "sessions": 5, "weak_per_day": 20, "representatives": 8}


def setting(cfg: dict, key: str):
    """A knob of the plan: what the config says, else the default."""
    return cfg.get(key, DEFAULTS[key])


def topic_boost(top: Callable[[str], str], topics: set[str], boost: dict[str, float]) -> dict[str, float]:
    """A boost may name a topic or a whole group (a top-level id such as s06); a topic gets the product of both."""
    return {t: boost.get(t, 1.0) * (boost.get(top(t), 1.0) if top(t) != t else 1.0) for t in topics}


def capped(ids: list[str], caps: dict[str, dict], topic_of: dict[str, str]) -> list[str]:
    """Drop cards past a family's daily maximum: topics that feel like one subject (estimation) should not fill a day."""
    used: dict[str, int] = defaultdict(int)
    family = {t: name for name, spec in caps.items() for t in spec["topics"]}
    out = []
    for i in ids:
        f = family.get(topic_of.get(i, ""))
        if f and used[f] >= caps[f]["max"]:
            continue
        if f:
            used[f] += 1
        out.append(i)
    return out


def into_sessions(ids: list[str], topic_of: dict[str, str], domain_of, title, n: int, point_of: dict[str, str] | None = None,
                  model=None) -> list[tuple[str, list[str]]]:
    """Cut a day into `n` sittings of about equal size, each on related material: topics of one domain stay together, a topic is
    never split unless a domain is too big for a sitting, and cards on one exam point sit side by side.
    Returns (theme, cards) per sitting."""
    point_of = point_of or {}
    by_topic: dict[str, list[str]] = defaultdict(list)
    for i in ids:
        by_topic[topic_of[i]].append(i)
    load = lambda piece: sum(len(by_topic[t]) for t in piece)  # noqa: E731
    bins: list[list[list[str]]] = [[] for _ in range(n)]
    for piece in sorted(_pieces(by_topic, domain_of, math.ceil(len(ids) / n) if ids else 1), key=load, reverse=True):
        min(bins, key=lambda b: sum(load(x) for x in b)).append(piece)
    sittings = []
    for b in sorted((x for x in bins if x), key=lambda b: -sum(load(p) for p in b)):
        group = []
        for piece in sorted(b, key=load, reverse=True):
            for t in piece:
                order = {p: k for k, p in enumerate(dict.fromkeys(point_of.get(i, "") or i for i in by_topic[t]))}
                group += sorted(by_topic[t], key=lambda i: order[point_of.get(i, "") or i])
        sittings.append(group)
    if model:  # the sittings holding the foundations come first
        layers = prereq_layers(ids, model)
        sittings.sort(key=lambda g: sum(layers.get(i, 0) for i in g) / len(g))
        sittings = [order_by_prereq(g, model) for g in sittings]
    out = []
    for group in sittings:
        names = [re.sub(r"[（(].*?[）)]|:", "", title(t)).strip() for t, _ in Counter(topic_of[i] for i in group).most_common(2)]
        out.append((" · ".join(names), group))
    return out


def _pieces(by_topic: dict[str, list[str]], domain_of, size: int) -> list[list[str]]:
    """A domain too big for one sitting is cut along its topics; the pieces then go, largest first, to the emptiest sitting."""
    domains: dict[str, list[str]] = defaultdict(list)
    for t in by_topic:
        domains[domain_of(t)].append(t)
    pieces: list[list[str]] = []
    for topics in domains.values():
        piece, count = [], 0
        for t in sorted(topics, key=lambda t: -len(by_topic[t])):
            if piece and count + len(by_topic[t]) > 1.3 * size:
                pieces.append(piece)
                piece, count = [], 0
            piece.append(t)
            count += len(by_topic[t])
        pieces.append(piece)
    return pieces
