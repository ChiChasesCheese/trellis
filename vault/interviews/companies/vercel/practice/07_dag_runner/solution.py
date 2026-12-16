"""Run tasks that depend on each other, in parallel up to a limit. Reference solution."""
from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
from typing import Any, Awaitable, Callable, Sequence


class GraphError(ValueError):
    """Duplicate task id or a dependency on a task that does not exist."""


class CycleError(GraphError):
    def __init__(self, cycle: list[str]):
        super().__init__("dependency cycle: " + " -> ".join(cycle))
        self.cycle = cycle


@dataclass(frozen=True)
class Task:
    id: str
    fn: Callable[[dict[str, Any]], Awaitable[Any]]  # receives {dep id: dep value}
    deps: tuple[str, ...] = ()
    retries: int = 0  # extra attempts after the first
    timeout: float | None = None  # seconds per attempt; an attempt that runs longer fails with TimeoutError


@dataclass(frozen=True)
class TaskResult:
    status: str  # "ok" | "failed" | "skipped" | "cancelled"
    value: Any = None
    error: BaseException | str | None = None
    attempts: int = 0


# ------------------------------------------------------------------ Part 1: graph and pure scheduler


def find_cycle(deps: dict[str, Sequence[str]]) -> list[str] | None:
    """A concrete cycle [x, y, ..., x] (each element depends on the next), or None. Deterministic, iterative."""
    WHITE, GREY, BLACK = 0, 1, 2
    color = {n: WHITE for n in deps}
    for root in deps:
        if color[root] != WHITE:
            continue
        path = [root]  # the current DFS path; next[i] is the next dependency of path[i] to try
        nxt = [0]
        color[root] = GREY
        while path:
            n = path[-1]
            i = nxt[-1]
            if i == len(deps[n]):
                color[n] = BLACK
                path.pop()
                nxt.pop()
                continue
            nxt[-1] += 1
            d = deps[n][i]
            if color[d] == GREY:
                return path[path.index(d):] + [d]
            if color[d] == WHITE:
                color[d] = GREY
                path.append(d)
                nxt.append(0)
    return None


class Scheduler:
    """Pure state machine: no threads, no clock. States: pending, running, done, failed, skipped, cancelled."""

    def __init__(self, deps: dict[str, Sequence[str]]):
        for n, ds in deps.items():
            for d in ds:
                if d not in deps:
                    raise GraphError(f"{n!r} depends on unknown task {d!r}")
        cycle = find_cycle(deps)
        if cycle:
            raise CycleError(cycle)
        self._deps = {n: tuple(ds) for n, ds in deps.items()}
        self._state = {n: "pending" for n in deps}
        self._dependants: dict[str, list[str]] = {n: [] for n in deps}
        for n, ds in self._deps.items():
            for d in dict.fromkeys(ds):
                self._dependants[d].append(n)
        self._index = {n: i for i, n in enumerate(deps)}
        self._missing = {n: len(set(ds)) for n, ds in self._deps.items()}  # dependencies not yet done
        self._ready = {n for n, k in self._missing.items() if k == 0}

    def state(self, id: str) -> str:
        return self._state[id]

    def ready(self) -> list[str]:
        return sorted(self._ready, key=self._index.__getitem__)

    def start(self, id: str) -> None:
        if id not in self._ready:
            raise ValueError(f"{id!r} is not ready")
        self._ready.discard(id)
        self._state[id] = "running"

    def succeed(self, id: str) -> None:
        self._expect(id, "running")
        self._state[id] = "done"
        for n in self._dependants[id]:
            self._missing[n] -= 1
            if self._missing[n] == 0 and self._state[n] == "pending":
                self._ready.add(n)

    def fail(self, id: str) -> list[str]:
        """Mark failed; skip every transitive dependant. Returns the newly skipped ids in declaration order."""
        self._expect(id, "running")
        self._state[id] = "failed"
        hit: set[str] = set()
        todo = list(self._dependants[id])
        while todo:
            n = todo.pop()
            if n not in hit:
                hit.add(n)
                todo.extend(self._dependants[n])
        out = [n for n in self._state if n in hit and self._state[n] == "pending"]
        for n in out:
            self._state[n] = "skipped"
            self._ready.discard(n)
        return out

    def cancel_pending(self) -> list[str]:
        out = [n for n, s in self._state.items() if s == "pending"]
        for n in out:
            self._state[n] = "cancelled"
        self._ready.clear()
        return out

    @property
    def finished(self) -> bool:
        return all(s not in ("pending", "running") for s in self._state.values())

    def _expect(self, id: str, want: str) -> None:
        if self._state[id] != want:
            raise ValueError(f"{id!r} is {self._state[id]}, not {want}")


def validate(tasks: Sequence[Task]) -> dict[str, tuple[str, ...]]:
    seen: dict[str, tuple[str, ...]] = {}
    for t in tasks:
        if t.id in seen:
            raise GraphError(f"duplicate task id {t.id!r}")
        seen[t.id] = t.deps
    Scheduler(seen)  # raises on unknown deps and cycles
    return seen


# ------------------------------------------------------------------ Parts 2-4: the runner


async def _attempt(t: Task, inputs: dict[str, Any], sleep: Callable[[float], Awaitable[None]], retry_delay: float) -> TaskResult:
    attempts = 0
    while True:
        attempts += 1
        try:
            coro = t.fn(inputs)
            value = await (coro if t.timeout is None else asyncio.wait_for(coro, t.timeout))
            return TaskResult("ok", value, None, attempts)
        except Exception as exc:  # CancelledError is a BaseException and passes through
            if attempts > t.retries:
                return TaskResult("failed", None, exc, attempts)
            if retry_delay:
                await sleep(retry_delay * 2 ** (attempts - 1))


async def run_dag(
    tasks: Sequence[Task],
    *,
    limit: int = 4,
    on_failure: str = "skip",
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    retry_delay: float = 0.0,
) -> dict[str, TaskResult]:
    if limit < 1:
        raise ValueError("limit must be >= 1")
    if on_failure not in ("skip", "cancel"):
        raise ValueError("on_failure must be 'skip' or 'cancel'")
    order = {t.id: i for i, t in enumerate(tasks)}
    sched = Scheduler(validate(tasks))  # nothing has started if this raises
    by_id = {t.id: t for t in tasks}
    results: dict[str, TaskResult] = {}
    running: dict[asyncio.Future, str] = {}

    async def stop_running() -> None:
        for fut in running:
            fut.cancel()
        await asyncio.gather(*running, return_exceptions=True)

    try:
        stopping = False
        while True:
            if not stopping:
                for tid in sched.ready():
                    if len(running) >= limit:
                        break
                    sched.start(tid)
                    t = by_id[tid]
                    inputs = {d: results[d].value for d in t.deps}
                    running[asyncio.ensure_future(_attempt(t, inputs, sleep, retry_delay))] = tid
            if not running:
                break
            done, _ = await asyncio.wait(list(running), return_when=asyncio.FIRST_COMPLETED)
            for fut in sorted(done, key=lambda f: order[running[f]]):
                tid = running.pop(fut)
                res = fut.result()
                results[tid] = res
                if res.status == "ok":
                    sched.succeed(tid)
                    continue
                for s in sched.fail(tid):
                    results[s] = (TaskResult("cancelled") if on_failure == "cancel"
                                  else TaskResult("skipped", error=f"dependency {tid!r} failed"))
                if on_failure == "cancel":
                    stopping = True
            if stopping:
                for tid in running.values():
                    results[tid] = TaskResult("cancelled")
                await stop_running()
                running.clear()
                for tid in sched.cancel_pending():
                    results[tid] = TaskResult("cancelled")
                break
    finally:
        if running:  # the caller cancelled us: take the children down with us
            for fut in running:
                fut.cancel()
            await asyncio.gather(*running, return_exceptions=True)
    return {t.id: results[t.id] for t in tasks}
