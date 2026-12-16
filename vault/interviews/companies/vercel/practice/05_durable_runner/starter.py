"""A tiny durable step runner: journal, replay, idempotency keys, sleep and approval. Fill in every `raise NotImplementedError`; see problem.md."""
from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass, replace
from typing import Any, Callable

Clock = Callable[[], float]


class NonDeterminismError(Exception):
    """The workflow code no longer makes the calls the journal recorded."""


class FatalError(Exception):
    """A step failure that must not be retried."""


class RetryAfter(Exception):
    """A step failure that asks to be retried after `delay` seconds."""

    def __init__(self, delay: float, message: str = ""):
        super().__init__(message or f"retry after {delay}s")
        self.delay = delay


class Suspended(BaseException):
    """Raised inside a workflow to stop the run until `wake_at` or an event. Not an Exception on purpose."""

    def __init__(self, wake_at: float | None, token: str | None = None):
        super().__init__("suspended")
        self.wake_at, self.token = wake_at, token


def digest(value: Any) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, default=repr).encode()).hexdigest()[:16]


@dataclass(frozen=True)
class Record:
    kind: str  # "step" | "sleep" | "approval"
    name: str
    input_hash: str
    result: Any = None
    done: bool = False
    deadline: float | None = None  # sleep: wake time; approval: timeout time
    token: str | None = None  # approval only


class Journal:
    """In-memory per run. Records are only appended, except that `update` marks a sleep or approval done.
    Events (approval payloads) are kept apart from the records."""

    def __init__(self) -> None:
        raise NotImplementedError

    def records(self, run_id: str) -> list[Record]:
        raise NotImplementedError

    def append(self, run_id: str, rec: Record) -> None:
        raise NotImplementedError

    def update(self, run_id: str, index: int, **fields: Any) -> None:
        """Replace fields of the record at `index` (Record is frozen: use dataclasses.replace)."""
        raise NotImplementedError

    def add_event(self, run_id: str, token: str, payload: dict, at: float) -> None:
        raise NotImplementedError

    def events(self, run_id: str, token: str) -> list[tuple[float, dict]]:
        raise NotImplementedError


@dataclass(frozen=True)
class Approval:
    status: str  # "approved" | "rejected" | "timed_out"
    approver: str | None = None


@dataclass(frozen=True)
class RunResult:
    status: str  # "completed" | "suspended"
    value: Any = None
    wake_at: float | None = None
    token: str | None = None


class Ctx:
    """What a workflow function receives. Every effect goes through it."""

    def __init__(self, runner: "Runner", run_id: str):
        raise NotImplementedError

    def step(self, name: str, fn: Callable[..., Any], *args: Any, retries: int = 3) -> Any:
        """Run `fn(idempotency_key, *args)` once per run position; a replayed step returns the journaled result."""
        raise NotImplementedError

    def sleep(self, name: str, seconds: float) -> None:
        raise NotImplementedError

    def wait_for_approval(self, name: str, request: dict, timeout: float, approvers: set[str]) -> Approval:
        raise NotImplementedError


class Runner:
    def __init__(self, journal: Journal, clock: Clock, wait: Callable[[float], None] = time.sleep):
        raise NotImplementedError

    def run(self, run_id: str, workflow: Callable[..., Any], *args: Any) -> RunResult:
        raise NotImplementedError

    def drive(
        self,
        run_id: str,
        workflow: Callable[..., Any],
        *args: Any,
        on_suspend: Callable[[RunResult], None],
        crash_types: tuple[type[BaseException], ...] = (),
        max_rounds: int = 50,
    ) -> RunResult:
        """Run until completed. A crash (one of `crash_types`) means the process died: run again. A suspension goes to
        `on_suspend(result)` (it advances time or delivers an event), then run again. RuntimeError after `max_rounds`."""
        raise NotImplementedError

    def deliver(self, run_id: str, token: str, payload: dict) -> bool:
        """Record an approval event. False if the token is unknown or that approval is already decided."""
        raise NotImplementedError
