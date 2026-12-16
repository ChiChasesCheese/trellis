"""Keep a message list inside a token budget without breaking tool-call pairs. Fill in every `raise NotImplementedError`; see problem.md."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable, Protocol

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


# ------------------------------------------------------------------ Part 1: counting and groups


def estimate_tokens(text: str) -> int:
    """A safe over-estimate of the token count of `text`."""
    raise NotImplementedError


def message_tokens(msg: Message, count: Counter = estimate_tokens) -> int:
    """Content + tool-call name and arguments + PER_MESSAGE."""
    raise NotImplementedError


def group_messages(messages: list[Message]) -> list[list[Message]]:
    """Atomic groups: an assistant message with tool_calls plus the tool messages answering it; anything else alone.
    ValueError for a tool result that answers no call."""
    raise NotImplementedError


# ------------------------------------------------------------------ Part 3: big tool results


def placeholder(handle: str, content: str) -> str:
    """The text that stands in for a big tool result: starts with PLACEHOLDER_PREFIX, names the handle and a summary line."""
    raise NotImplementedError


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
    raise NotImplementedError
