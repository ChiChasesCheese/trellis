"""Run tasks that depend on each other, in parallel up to a limit. Fill in every `raise NotImplementedError`; see problem.md."""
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
    """A concrete cycle [x, y, ..., x] (each element depends on the next), or None. Deterministic. Iterative: a 5,000-task chain must not hit the recursion limit."""
    raise NotImplementedError


class Scheduler:
    """Pure state machine: no threads, no clock. States: pending, running, done, failed, skipped, cancelled."""

    def __init__(self, deps: dict[str, Sequence[str]]):
        """Raise GraphError for an unknown dependency, CycleError for a cycle."""
        raise NotImplementedError

    def state(self, id: str) -> str:
        raise NotImplementedError

    def ready(self) -> list[str]:
        """Pending tasks whose dependencies are all done, in declaration order."""
        raise NotImplementedError

    def start(self, id: str) -> None:
        """pending -> running; ValueError if the task is not ready."""
        raise NotImplementedError

    def succeed(self, id: str) -> None:
        """running -> done; ValueError otherwise."""
        raise NotImplementedError

    def fail(self, id: str) -> list[str]:
        """running -> failed; every transitive dependant still pending becomes skipped. Returns those ids (declaration order)."""
        raise NotImplementedError

    def cancel_pending(self) -> list[str]:
        """Every pending task becomes cancelled; returns them."""
        raise NotImplementedError

    @property
    def finished(self) -> bool:
        raise NotImplementedError


def validate(tasks: Sequence[Task]) -> dict[str, tuple[str, ...]]:
    """{id: deps}; GraphError for duplicate ids or unknown deps, CycleError for a cycle."""
    raise NotImplementedError


# ------------------------------------------------------------------ Parts 2-4: the runner


async def run_dag(
    tasks: Sequence[Task],
    *,
    limit: int = 4,
    on_failure: str = "skip",
    sleep: Callable[[float], Awaitable[None]] = asyncio.sleep,
    retry_delay: float = 0.0,
) -> dict[str, TaskResult]:
    """Results keyed by task id in declaration order. See problem.md."""
    raise NotImplementedError
