"""Agent loop against a scripted fake model: tool registry, validation, concurrent calls, stop conditions."""
from __future__ import annotations

import asyncio
import copy
import inspect
import json
import time
from collections import Counter
from dataclasses import dataclass, field
from typing import Any, Callable

# ------------------------------------------------------------------ data


@dataclass
class ToolCall:
    id: str
    name: str
    arguments: dict[str, Any]


@dataclass
class ModelResponse:
    text: str = ""
    tool_calls: list[ToolCall] = field(default_factory=list)
    tokens: int = 0  # tokens this response cost (input + output), as the provider reports


class ScriptedModel:
    """Fake model: returns the canned responses in order and remembers what it was shown."""

    def __init__(self, responses: list[ModelResponse]):
        self._responses = list(responses)
        self.seen: list[list[dict]] = []  # a deep copy of the messages at every call

    def __call__(self, messages: list[dict]) -> ModelResponse:
        self.seen.append(copy.deepcopy(messages))
        if len(self.seen) > len(self._responses):
            raise RuntimeError("scripted model ran out of responses")
        return self._responses[len(self.seen) - 1]


@dataclass
class Tool:
    name: str
    description: str
    parameters: dict  # JSON-schema-like: {"type": "object", "properties": {...}, "required": [...]}
    fn: Callable[..., Any]  # sync or async; called with keyword arguments
    timeout: float | None = None  # seconds; None = use the loop default
    read_only: bool = True  # False: calls to it never overlap with each other


# ------------------------------------------------------------------ Part 1: validation and one call

_TYPES: dict[str, Callable[[Any], bool]] = {
    "string": lambda v: isinstance(v, str),
    "integer": lambda v: isinstance(v, int) and not isinstance(v, bool),
    "number": lambda v: isinstance(v, (int, float)) and not isinstance(v, bool),
    "boolean": lambda v: isinstance(v, bool),
    "array": lambda v: isinstance(v, list),
    "object": lambda v: isinstance(v, dict),
}


def _type_name(v: Any) -> str:
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "boolean"
    if isinstance(v, int):
        return "integer"
    if isinstance(v, float):
        return "number"
    if isinstance(v, str):
        return "string"
    if isinstance(v, list):
        return "array"
    if isinstance(v, dict):
        return "object"
    return type(v).__name__


def validate_args(schema: dict, args: Any) -> list[str]:
    """Error messages (empty list = valid). Missing required first, then per argument in sorted key order."""
    if not isinstance(args, dict):
        return ["arguments must be an object"]
    props = schema.get("properties", {})
    errors = [f"missing required argument: {k}" for k in schema.get("required", []) if k not in args]
    for k in sorted(args):
        if k not in props:
            errors.append(f"unknown argument: {k}")
            continue
        spec, v = props[k], args[k]
        want = spec.get("type")
        if want in _TYPES and not _TYPES[want](v):
            errors.append(f"{k}: expected {want}, got {_type_name(v)}")
        elif "enum" in spec and v not in spec["enum"]:
            errors.append(f"{k}: must be one of {spec['enum']}")
    return errors


def render(result: Any) -> str:
    return result if isinstance(result, str) else json.dumps(result, sort_keys=True, default=str)


def tool_message(call: ToolCall, content: str, is_error: bool) -> dict:
    return {"role": "tool", "tool_call_id": call.id, "name": call.name, "content": content, "is_error": is_error}


class ToolRegistry:
    def __init__(self, tools: list[Tool] | None = None):
        self._tools: dict[str, Tool] = {}
        for t in tools or []:
            self.register(t)

    def register(self, tool: Tool) -> None:
        if tool.name in self._tools:
            raise ValueError(f"duplicate tool: {tool.name}")
        self._tools[tool.name] = tool

    def get(self, name: str) -> Tool | None:
        return self._tools.get(name)

    def specs(self) -> list[dict]:
        return [{"name": t.name, "description": t.description, "parameters": t.parameters} for t in self._tools.values()]

    async def execute(self, call: ToolCall, default_timeout: float | None = None) -> dict:
        """Run one call and return its tool message. Never raises (except CancelledError): every failure is data."""
        tool = self._tools.get(call.name)
        if tool is None:
            return tool_message(call, f"unknown tool: {call.name}; available: {sorted(self._tools)}", True)
        errors = validate_args(tool.parameters, call.arguments)
        if errors:
            return tool_message(call, "invalid arguments: " + "; ".join(errors), True)
        timeout = tool.timeout if tool.timeout is not None else default_timeout
        try:
            if inspect.iscoroutinefunction(tool.fn):
                coro = tool.fn(**call.arguments)
            else:
                coro = asyncio.to_thread(tool.fn, **call.arguments)
            limit = asyncio.timeout(timeout)  # unlike wait_for, it can tell OUR deadline from a TimeoutError the tool raised
            async with limit:
                result = await coro
        except TimeoutError as e:
            if limit.expired():
                return tool_message(call, f"tool {call.name} timed out after {timeout}s", True)
            return tool_message(call, f"tool {call.name} failed: {type(e).__name__}: {e}", True)
        except Exception as e:  # noqa: BLE001 - a tool bug must not kill the loop
            return tool_message(call, f"tool {call.name} failed: {type(e).__name__}: {e}", True)
        return tool_message(call, render(result), False)


# ------------------------------------------------------------------ Part 2 and 3: the loop


@dataclass
class RunResult:
    stop_reason: str  # "final" | "max_steps" | "token_budget" | "deadline" | "repeated_call"
    text: str  # final answer, or the last non-empty assistant text when stopped early
    messages: list[dict]
    steps: int  # model calls made
    tokens: int

    @property
    def completed(self) -> bool:
        return self.stop_reason == "final"


def _call_key(call: ToolCall) -> tuple[str, str]:
    return call.name, json.dumps(call.arguments, sort_keys=True, default=str)


async def _run_turn(registry: ToolRegistry, calls: list[ToolCall], default_timeout: float | None) -> list[dict]:
    """Read-only calls run concurrently; calls to a non-read-only tool run one after another in call order.
    The returned messages follow the order of `calls`, whatever finished first."""
    results: dict[int, dict] = {}

    async def run(i: int) -> None:
        results[i] = await registry.execute(calls[i], default_timeout)

    async def run_serial(idxs: list[int]) -> None:
        for i in idxs:
            await run(i)

    serial: list[int] = []
    parallel: list[int] = []
    for i, c in enumerate(calls):
        tool = registry.get(c.name)
        (parallel if tool is None or tool.read_only else serial).append(i)
    await asyncio.gather(*(run(i) for i in parallel), run_serial(serial))
    return [results[i] for i in range(len(calls))]


async def run_agent(
    model: Callable[[list[dict]], ModelResponse],
    registry: ToolRegistry,
    prompt: str,
    *,
    system: str | None = None,
    max_steps: int = 8,
    token_budget: int | None = None,
    repeat_limit: int = 3,
    default_timeout: float | None = 5.0,
    finish_tool: str | None = None,
    deadline: float | None = None,
    clock: Callable[[], float] = time.monotonic,
) -> RunResult:
    messages: list[dict] = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})
    steps = tokens = 0
    seen: Counter = Counter()
    last_text = ""

    def stop(reason: str, text: str | None = None) -> RunResult:
        return RunResult(reason, last_text if text is None else text, messages, steps, tokens)

    while True:
        if steps >= max_steps:
            return stop("max_steps")
        if token_budget is not None and tokens >= token_budget:
            return stop("token_budget")
        if deadline is not None and clock() >= deadline:
            return stop("deadline")
        resp = model(list(messages))
        if inspect.isawaitable(resp):  # real model clients are async
            resp = await resp
        steps += 1
        tokens += resp.tokens
        messages.append({
            "role": "assistant",
            "content": resp.text,
            "tool_calls": [{"id": c.id, "name": c.name, "arguments": c.arguments} for c in resp.tool_calls],
        })
        if resp.text:
            last_text = resp.text
        if not resp.tool_calls:
            return stop("final", resp.text)
        if finish_tool is not None and any(c.name == finish_tool for c in resp.tool_calls):
            fin = next(c for c in resp.tool_calls if c.name == finish_tool)
            answer = fin.arguments.get("answer") if isinstance(fin.arguments, dict) else None
            answer = answer if isinstance(answer, str) and answer else resp.text
            for c in resp.tool_calls:
                if c is fin:
                    messages.append(tool_message(c, "finished", False))
                else:
                    messages.append(tool_message(c, "not executed: the run finished", True))
            return stop("final", answer)
        keys = [_call_key(c) for c in resp.tool_calls]
        for k in keys:
            seen[k] += 1
        if any(seen[k] >= repeat_limit for k in keys):
            for c in resp.tool_calls:  # keep the transcript valid: every call gets an answer
                messages.append(tool_message(c, "not executed: identical call repeated too often", True))
            return stop("repeated_call")
        messages.extend(await _run_turn(registry, resp.tool_calls, default_timeout))


# ------------------------------------------------------------------ Part 4: assert on the transcript


def tool_trace(messages: list[dict]) -> list[tuple[str, dict, bool]]:
    """(tool name, arguments, ok) for every tool call in the transcript, in call order."""
    answers = {m["tool_call_id"]: m for m in messages if m["role"] == "tool"}
    trace = []
    for m in messages:
        if m["role"] == "assistant":
            for c in m.get("tool_calls", []):
                ans = answers.get(c["id"])
                trace.append((c["name"], c["arguments"], ans is not None and not ans["is_error"]))
    return trace


def check_transcript(messages: list[dict]) -> list[str]:
    """Structural problems of a transcript (empty = well formed)."""
    problems: list[str] = []
    if all(m["role"] != "user" for m in messages):
        problems.append("no user message")
    call_ids: list[str] = []
    answered: Counter = Counter()
    open_ids: set[str] = set()
    for i, m in enumerate(messages):
        if m["role"] == "assistant":
            if open_ids:
                problems.append(f"message {i}: new assistant turn while calls {sorted(open_ids)} are unanswered")
            for c in m.get("tool_calls", []):
                if c["id"] in call_ids:
                    problems.append(f"duplicate call id: {c['id']}")
                call_ids.append(c["id"])
                open_ids.add(c["id"])
        elif m["role"] == "tool":
            cid = m["tool_call_id"]
            if cid not in call_ids:
                problems.append(f"message {i}: tool result for unknown call id {cid}")
            answered[cid] += 1
            open_ids.discard(cid)
    for cid in call_ids:
        if answered[cid] == 0:
            problems.append(f"call {cid} has no result")
        elif answered[cid] > 1:
            problems.append(f"call {cid} has {answered[cid]} results")
    return problems
