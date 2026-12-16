"""Structured model output: extract JSON, validate into typed objects, repair with the error as feedback. Fill in every `raise NotImplementedError`; see problem.md."""
from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any, Protocol

MAX_DEPTH = 64  # bracket nesting deeper than this anywhere in the text: NoJsonFound, without trying to parse
MAX_FEEDBACK_ERRORS = 8  # a repair message lists at most this many errors, then 'and N more'


class NoJsonFound(ValueError):
    """The text holds no JSON object or array."""


@dataclass(frozen=True)
class FieldError:
    path: str  # "" for the top level, "items[1].qty" below it
    message: str

    def __str__(self) -> str:
        return f"{self.path or '<root>'}: {self.message}"


class ValidationError(ValueError):
    def __init__(self, errors: list[FieldError]):
        self.errors = errors
        super().__init__("; ".join(str(e) for e in errors))


class Refused(Exception):
    def __init__(self, text: str):
        super().__init__(f"model refused: {text[:80]}")
        self.text = text


class StructuredOutputError(Exception):
    def __init__(self, attempts: int, last_error: Exception, messages: list[dict]):
        super().__init__(f"gave up after {attempts} attempt(s): {last_error}")
        self.attempts, self.last_error, self.messages = attempts, last_error, messages


@dataclass(frozen=True)
class ModelReply:
    text: str
    stop_reason: str = "end_turn"  # "end_turn" | "max_tokens" | "refusal"


@dataclass(frozen=True)
class Result:
    value: Any
    attempts: int
    messages: list[dict]


class Model(Protocol):
    def complete(self, messages: list[dict], max_tokens: int) -> ModelReply: ...


# ------------------------------------------------------------------ Part 1


def extract_json(text: str) -> Any:
    """First JSON object/array: fenced blocks first, then anywhere in the text. Never eval."""
    raise NotImplementedError


# ------------------------------------------------------------------ Parts 2 and 4


def parse(cls: type, data: Any) -> Any:
    """Build the (frozen) dataclass `cls` from decoded JSON, or raise ValidationError listing every problem found.
    After a successful build, if the object has a `check()` method, its `(sub_path, message)` pairs are errors too."""
    raise NotImplementedError


# ------------------------------------------------------------------ Part 3


def feedback(error: Exception | None, truncated: bool = False) -> str:
    """The user message that tells the model what was wrong."""
    raise NotImplementedError


def structured_call(model: Model, messages: list[dict], cls: type, *, max_repairs: int = 2, max_tokens: int = 1024) -> Result:
    raise NotImplementedError
