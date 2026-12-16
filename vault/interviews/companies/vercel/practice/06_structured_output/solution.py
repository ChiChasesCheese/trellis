"""Structured model output: extract JSON, validate into typed objects, repair with the error as feedback. Reference solution."""
from __future__ import annotations

import dataclasses
import json
import math
import re
import types
import typing
from dataclasses import dataclass, field
from typing import Any, Literal, Protocol, get_args, get_origin, get_type_hints

MAX_FEEDBACK_ERRORS = 8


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


def _no_constant(name: str) -> Any:
    raise ValueError(f"{name} is not JSON")


_DECODER = json.JSONDecoder(parse_constant=_no_constant)
_FENCE = re.compile(r"```[A-Za-z0-9_-]*[ \t]*\n(.*?)```", re.S)


MAX_DEPTH = 64


def _too_deep(text: str) -> bool:
    """One linear pass: does bracket nesting (outside double-quoted strings) ever exceed MAX_DEPTH?"""
    depth, in_str, esc = 0, False, False
    for ch in text:
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch in "{[":
            depth += 1
            if depth > MAX_DEPTH:
                return True
        elif ch in "}]":
            depth = max(0, depth - 1)
    return False


def _first_json(text: str) -> Any:
    if _too_deep(text):
        raise NoJsonFound(f"nesting deeper than {MAX_DEPTH}")
    i = 0
    while i < len(text):
        if text[i] in "{[":
            try:
                value, _ = _DECODER.raw_decode(text, i)
                return value
            except ValueError:
                pass
        i += 1
    raise NoJsonFound("no JSON object or array found")


def extract_json(text: str) -> Any:
    """First JSON object/array: fenced blocks first, then anywhere in the text. Never eval."""
    for m in _FENCE.finditer(text):
        try:
            return _first_json(m.group(1))
        except NoJsonFound:
            continue
    return _first_json(text)


# ------------------------------------------------------------------ Parts 2 and 4


def _build(tp: Any, value: Any, path: str, errors: list[FieldError], meta: dict) -> Any:
    origin = get_origin(tp)
    if origin in (typing.Union, types.UnionType):
        args = get_args(tp)
        if value is None and type(None) in args:
            return None
        inner = [a for a in args if a is not type(None)]
        return _build(inner[0], value, path, errors, meta)
    if origin is Literal:
        if value not in get_args(tp) or isinstance(value, bool) != isinstance(get_args(tp)[0], bool):
            errors.append(FieldError(path, f"must be one of {list(get_args(tp))}"))
        return value
    if origin in (list, tuple):
        if not isinstance(value, list):
            errors.append(FieldError(path, f"expected array, got {type(value).__name__}"))
            return None
        elem = get_args(tp)[0]
        out = [_build(elem, v, f"{path}[{i}]", errors, {}) for i, v in enumerate(value)]
        _length(len(value), path, errors, meta)
        return tuple(out) if origin is tuple else out
    if dataclasses.is_dataclass(tp):
        return _build_object(tp, value, path, errors)
    if tp is bool:
        if not isinstance(value, bool):
            errors.append(FieldError(path, f"expected bool, got {type(value).__name__}"))
        return value
    if tp is int:
        if isinstance(value, bool) or not isinstance(value, int):
            errors.append(FieldError(path, f"expected int, got {type(value).__name__}"))
            return value
        _range(value, path, errors, meta)
        return value
    if tp is float:
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            errors.append(FieldError(path, f"expected number, got {type(value).__name__}"))
            return value
        if not math.isfinite(value):
            errors.append(FieldError(path, "must be a finite number"))
            return value
        _range(value, path, errors, meta)
        return float(value)
    if tp is str:
        if not isinstance(value, str):
            errors.append(FieldError(path, f"expected string, got {type(value).__name__}"))
            return value
        _length(len(value), path, errors, meta)
        return value
    errors.append(FieldError(path, f"unsupported type {tp!r}"))
    return value


def _range(value: float, path: str, errors: list[FieldError], meta: dict) -> None:
    if "min" in meta and value < meta["min"]:
        errors.append(FieldError(path, f"must be >= {meta['min']}"))
    if "max" in meta and value > meta["max"]:
        errors.append(FieldError(path, f"must be <= {meta['max']}"))


def _length(n: int, path: str, errors: list[FieldError], meta: dict) -> None:
    if "min_len" in meta and n < meta["min_len"]:
        errors.append(FieldError(path, f"length must be >= {meta['min_len']}"))
    if "max_len" in meta and n > meta["max_len"]:
        errors.append(FieldError(path, f"length must be <= {meta['max_len']}"))


def _build_object(cls: type, data: Any, path: str, errors: list[FieldError]) -> Any:
    if not isinstance(data, dict):
        errors.append(FieldError(path, f"expected object, got {type(data).__name__}"))
        return None
    before = len(errors)
    hints = get_type_hints(cls)
    fields = dataclasses.fields(cls)
    known = {f.name for f in fields}
    join = (lambda name: f"{path}.{name}" if path else name)
    for key in data:
        if key not in known:
            errors.append(FieldError(join(str(key)), "unknown field"))
    kwargs: dict[str, Any] = {}
    for f in fields:
        if f.name not in data:
            if f.default is dataclasses.MISSING and f.default_factory is dataclasses.MISSING:
                errors.append(FieldError(join(f.name), "required field is missing"))
            continue
        kwargs[f.name] = _build(hints[f.name], data[f.name], join(f.name), errors, dict(f.metadata))
    if len(errors) != before:
        return None
    obj = cls(**kwargs)
    check = getattr(obj, "check", None)  # optional cross-field rules: check() -> [(field path or "", message)]
    if check:
        for sub, msg in check():
            errors.append(FieldError(join(sub) if sub else path, msg))
        if len(errors) != before:
            return None
    return obj


def parse(cls: type, data: Any) -> Any:
    """Build `cls` from decoded JSON, or raise ValidationError listing every problem found."""
    errors: list[FieldError] = []
    result = _build_object(cls, data, "", errors)
    if errors:
        raise ValidationError(errors)
    return result


# ------------------------------------------------------------------ Part 3


def feedback(error: Exception | None, truncated: bool = False) -> str:
    if truncated:
        return "Your previous answer was cut off at the token limit. Reply again with the complete JSON only, as short as you can."
    if isinstance(error, ValidationError):
        lines = [f"- {e}" for e in error.errors[:MAX_FEEDBACK_ERRORS]]
        if len(error.errors) > MAX_FEEDBACK_ERRORS:
            lines.append(f"- and {len(error.errors) - MAX_FEEDBACK_ERRORS} more")
        return "Your JSON did not validate:\n" + "\n".join(lines) + "\nReply with the corrected JSON only."
    return "Your reply contained no JSON object. Reply with the JSON only."


def structured_call(model: Model, messages: list[dict], cls: type, *, max_repairs: int = 2, max_tokens: int = 1024) -> Result:
    history = [dict(m) for m in messages]  # never mutate the caller's list
    attempts = 0
    while True:
        reply = model.complete(list(history), max_tokens)
        attempts += 1
        if reply.stop_reason == "refusal":
            raise Refused(reply.text)
        truncated = reply.stop_reason == "max_tokens"
        error: Exception
        if truncated:
            error = ValueError("output truncated at max_tokens")  # never parse a cut-off answer
        else:
            try:
                return Result(parse(cls, extract_json(reply.text)), attempts, history)
            except (NoJsonFound, ValidationError) as exc:
                error = exc
        if attempts > max_repairs:
            raise StructuredOutputError(attempts, error, history)
        history.append({"role": "assistant", "content": reply.text})
        history.append({"role": "user", "content": feedback(error, truncated)})
        if truncated:
            max_tokens *= 2
