"""A tiny durable step runner: journal, replay, idempotency keys, sleep and approval. Reference solution."""
from __future__ import annotations

import copy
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
    """In-memory, append-only per run. Events are kept apart from the records."""

    def __init__(self) -> None:
        self._records: dict[str, list[Record]] = {}
        self._events: dict[tuple[str, str], list[tuple[float, dict]]] = {}

    def records(self, run_id: str) -> list[Record]:
        return list(self._records.get(run_id, []))

    def append(self, run_id: str, rec: Record) -> None:
        self._records.setdefault(run_id, []).append(rec)

    def update(self, run_id: str, index: int, **fields: Any) -> None:
        recs = self._records[run_id]
        recs[index] = replace(recs[index], **fields)

    def add_event(self, run_id: str, token: str, payload: dict, at: float) -> None:
        self._events.setdefault((run_id, token), []).append((at, payload))

    def events(self, run_id: str, token: str) -> list[tuple[float, dict]]:
        return list(self._events.get((run_id, token), []))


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
        self._runner, self.run_id = runner, run_id
        self._journal = runner.journal
        self._records = self._journal.records(run_id)
        self._i = 0

    # -- shared
    def _next(self, kind: str, name: str, h: str) -> tuple[int, Record | None]:
        i = self._i
        self._i += 1
        if i < len(self._records):
            rec = self._records[i]
            if (rec.kind, rec.name, rec.input_hash) != (kind, name, h):
                raise NonDeterminismError(
                    f"call {i}: journal has {rec.kind} {rec.name!r} (input {rec.input_hash}), "
                    f"code made {kind} {name!r} (input {h})"
                )
            return i, rec
        return i, None

    def _refresh(self) -> None:
        self._records = self._journal.records(self.run_id)

    # -- steps
    def step(self, name: str, fn: Callable[..., Any], *args: Any, retries: int = 3) -> Any:
        h = digest(list(args))
        i, rec = self._next("step", name, h)
        if rec is not None:
            return copy.deepcopy(rec.result)
        key = f"{self.run_id}:{i}"
        attempt = 0
        while True:
            try:
                result = fn(key, *args)
                break
            except FatalError:
                raise
            except Exception as exc:
                if attempt >= retries:
                    raise
                delay = exc.delay if isinstance(exc, RetryAfter) else min(2.0**attempt, 30.0)
                self._runner.wait(delay)
                attempt += 1
        result = json.loads(json.dumps(result))
        self._journal.append(self.run_id, Record("step", name, h, result, True))
        self._refresh()
        return copy.deepcopy(result)  # the workflow gets its own copy; mutating it cannot change the journal

    # -- timers
    def sleep(self, name: str, seconds: float) -> None:
        i, rec = self._next("sleep", name, digest([seconds]))
        if rec is None:
            deadline = self._runner.clock() + seconds
            self._journal.append(self.run_id, Record("sleep", name, digest([seconds]), deadline=deadline))
            self._refresh()
            rec = self._records[i]
        if rec.done:
            return
        if self._runner.clock() >= rec.deadline:
            self._journal.update(self.run_id, i, done=True)
            self._refresh()
            return
        raise Suspended(rec.deadline)

    # -- approvals
    def wait_for_approval(self, name: str, request: dict, timeout: float, approvers: set[str]) -> Approval:
        h = digest([request, timeout, sorted(approvers)])
        i, rec = self._next("approval", name, h)
        if rec is None:
            token = f"{self.run_id}:{i}"
            deadline = self._runner.clock() + timeout
            self._journal.append(self.run_id, Record("approval", name, h, deadline=deadline, token=token))
            self._refresh()
            rec = self._records[i]
        if rec.done:
            return Approval(**rec.result)
        want = digest(request)
        decision = None
        for at, payload in self._journal.events(self.run_id, rec.token):
            if at <= rec.deadline and payload.get("approver") in approvers and payload.get("request_hash") == want:
                decision = Approval("approved" if payload.get("approved") else "rejected", payload["approver"])
                break
        if decision is None:
            if self._runner.clock() < rec.deadline:
                raise Suspended(rec.deadline, rec.token)
            decision = Approval("timed_out")
        self._journal.update(self.run_id, i, done=True, result={"status": decision.status, "approver": decision.approver})
        self._refresh()
        return decision


class Runner:
    def __init__(self, journal: Journal, clock: Clock, wait: Callable[[float], None] = time.sleep):
        self.journal, self.clock, self.wait = journal, clock, wait

    def run(self, run_id: str, workflow: Callable[..., Any], *args: Any) -> RunResult:
        ctx = Ctx(self, run_id)
        try:
            value = workflow(ctx, *args)
        except Suspended as s:
            return RunResult("suspended", None, s.wake_at, s.token)
        if ctx._i < len(ctx._records):
            raise NonDeterminismError(f"journal has {len(ctx._records) - ctx._i} record(s) the code never reached")
        return RunResult("completed", value)

    def drive(
        self,
        run_id: str,
        workflow: Callable[..., Any],
        *args: Any,
        on_suspend: Callable[[RunResult], None],
        crash_types: tuple[type[BaseException], ...] = (),
        max_rounds: int = 50,
    ) -> RunResult:
        """Scheduler loop: run until completed. A crash (one of `crash_types`) means the process died: run again.
        A suspension is handed to `on_suspend` (which advances time or delivers an event), then run again."""
        for _ in range(max_rounds):
            try:
                res = self.run(run_id, workflow, *args)
            except crash_types:
                continue
            if res.status == "completed":
                return res
            try:
                on_suspend(res)
            except crash_types:
                pass
        raise RuntimeError(f"run {run_id!r} did not complete in {max_rounds} rounds")

    def deliver(self, run_id: str, token: str, payload: dict) -> bool:
        """Record an approval event. False if the token is unknown or that approval is already decided."""
        for rec in self.journal.records(run_id):
            if rec.kind == "approval" and rec.token == token:
                if rec.done:
                    return False
                self.journal.add_event(run_id, token, payload, self.clock())
                return True
        return False
