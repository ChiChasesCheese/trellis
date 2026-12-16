"""Keep a message list inside a token budget without breaking tool-call pairs. Reference solution."""
from __future__ import annotations

import json
import math
from dataclasses import dataclass, field
from typing import Any, Callable, Protocol

Message = dict  # {"role", "content", optional "tool_calls": [{"id","name","args"}], optional "tool_call_id"}
Counter = Callable[[str], int]

PER_MESSAGE = 4  # framing overhead per message
PLACEHOLDER_PREFIX = "[result stored as "


class BudgetError(Exception):
    """The messages that must stay do not fit."""

    def __init__(self, needed: int, available: int):
        super().__init__(f"pinned messages need {needed} tokens, only {available} available")
        self.needed, self.available = needed, available


class Store(Protocol):
    def put(self, content: str) -> str: ...


@dataclass
class FitResult:
    messages: list[Message]
    tokens: int
    dropped: list[Message] = field(default_factory=list)
    replaced: list[str] = field(default_factory=list)  # handles of tool results moved out of the window


# ------------------------------------------------------------------ Part 1: counting and groups


def estimate_tokens(text: str) -> int:
    """A safe over-estimate: one token per three characters (real tokenisers average 3.5-4 on English, ~1 per CJK char)."""
    return math.ceil(len(text) / 3)


def message_tokens(msg: Message, count: Counter = estimate_tokens) -> int:
    n = PER_MESSAGE + count(msg.get("content") or "")
    for call in msg.get("tool_calls") or []:
        n += count(call["name"]) + count(json.dumps(call.get("args", {}), sort_keys=True))
    return n


def group_messages(messages: list[Message]) -> list[list[Message]]:
    """Atomic groups: an assistant message with tool_calls plus the tool messages answering it; anything else alone."""
    groups: list[list[Message]] = []
    open_ids: set[str] = set()
    for m in messages:
        if m["role"] == "tool":
            if m.get("tool_call_id") not in open_ids or not groups:
                raise ValueError(f"orphan tool result {m.get('tool_call_id')!r}")
            groups[-1].append(m)
        else:
            open_ids = {c["id"] for c in m.get("tool_calls") or []}
            groups.append([m])
    return groups


# ------------------------------------------------------------------ Part 3: big tool results


def placeholder(handle: str, content: str) -> str:
    lines = content.splitlines()
    first = next((ln.strip() for ln in lines if ln.strip()), "")
    return f"{PLACEHOLDER_PREFIX}{handle}: {first[:100]} ({len(content)} chars, {len(lines)} lines)]"


def _truncate_to(text: str, limit: int, fits: Callable[[str], bool]) -> str:
    lo, hi = 0, len(text)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if fits(text[:mid]):
            lo = mid
        else:
            hi = mid - 1
    return text[:lo]


# ------------------------------------------------------------------ Parts 1-4: fit


def fit(
    messages: list[Message],
    budget: int,
    *,
    count: Counter = estimate_tokens,
    reserve_output: int = 0,
    tools_tokens: int = 0,
    max_result_tokens: int | None = None,
    store: Store | None = None,
    summarizer: Callable[[list[Message]], str] | None = None,
    summary_budget: int = 200,
    keep_recent: int | None = None,
) -> FitResult:
    available = budget - reserve_output - tools_tokens
    msgs = [dict(m) for m in messages]  # never mutate the caller's messages
    group_messages(msgs)  # validates pairing

    replaced: list[str] = []
    if max_result_tokens is not None:
        if store is None:
            raise ValueError("max_result_tokens needs a store")
        for m in msgs:
            c = m.get("content") or ""
            if m["role"] == "tool" and not c.startswith(PLACEHOLDER_PREFIX) and count(c) > max_result_tokens:
                handle = store.put(c)
                m["content"] = placeholder(handle, c)
                replaced.append(handle)

    groups = group_messages(msgs)
    last_user = max((i for i, g in enumerate(groups) if g[0]["role"] == "user" and not g[0].get("summary")),
                    default=len(groups) - 1)  # a summary written by an earlier fit is not a real user turn
    if keep_recent is None:
        pinned = [g[0]["role"] == "system" or i >= last_user for i, g in enumerate(groups)]
    else:  # a long agent turn: only the user message and the last `keep_recent` groups are untouchable
        pinned = [g[0]["role"] == "system" or i == last_user or i >= len(groups) - keep_recent for i, g in enumerate(groups)]
    cost = [sum(message_tokens(m, count) for m in g) for g in groups]
    total = sum(cost)
    if total <= available:
        return FitResult([m for g in groups for m in g], total, [], replaced)

    pinned_cost = sum(c for c, p in zip(cost, pinned) if p)
    if pinned_cost > available:
        raise BudgetError(pinned_cost, available)
    reserve = min(summary_budget, available - pinned_cost) if summarizer else 0
    target = available - reserve

    dropped_groups: list[list[Message]] = []
    keep = [True] * len(groups)
    for i, g in enumerate(groups):
        if total <= target:
            break
        if not pinned[i]:
            keep[i] = False
            total -= cost[i]
            dropped_groups.append(g)
    dropped = [m for g in dropped_groups for m in g]
    out_groups = [g for i, g in enumerate(groups) if keep[i]]

    if summarizer and dropped and reserve > 0:
        text = summarizer(dropped)
        base = {"role": "user", "content": "", "summary": True}
        if message_tokens(base, count) <= reserve:
            text = _truncate_to(text, len(text), lambda t: message_tokens({**base, "content": t}, count) <= reserve)
            summary = {**base, "content": text}
            at = 0
            while at < len(out_groups) and out_groups[at][0]["role"] == "system":
                at += 1
            out_groups.insert(at, [summary])
            total += message_tokens(summary, count)

    return FitResult([m for g in out_groups for m in g], total, dropped, replaced)
