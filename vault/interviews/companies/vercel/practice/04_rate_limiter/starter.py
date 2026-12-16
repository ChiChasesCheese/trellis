"""Hit counter, then per-key rate limiters built on it. Fill in every `raise NotImplementedError`; see problem.md."""
from __future__ import annotations

import math
import threading
from dataclasses import dataclass
from typing import Callable

Clock = Callable[[], float]

# ------------------------------------------------------------------ Part 1


class HitCounter:
    def __init__(self, clock: Clock, retention: float = 300.0):
        raise NotImplementedError

    def hit(self, n: int = 1, now: float | None = None) -> None:
        raise NotImplementedError

    def count(self, window: float | None = None, now: float | None = None) -> int:
        raise NotImplementedError

    def oldest(self, k: int = 1, window: float | None = None, now: float | None = None) -> float | None:
        """Timestamp of the k-th oldest hit still inside the window, or None."""
        raise NotImplementedError

    def __len__(self) -> int:  # hits held in memory
        raise NotImplementedError
    # attributes: `lifetime` (hits ever recorded)


# ------------------------------------------------------------------ Part 2 to 4


@dataclass
class Decision:
    allowed: bool
    remaining: float
    retry_after: float = 0.0

    def __bool__(self) -> bool:
        return self.allowed


class Limiter:
    """Common shell for every limiter below: validation of `cost`, one lock, the lazy sweep of idle keys.
    Subclasses implement `_decide(key, cost, now)` and `_idle(state, now)` and keep per-key data in `self._state`."""

    def __init__(self, limit: float, clock: Clock, sweep_every: int = 1000):
        raise NotImplementedError

    def allow(self, key: str, cost: int = 1) -> Decision:
        raise NotImplementedError

    def sweep(self) -> int:
        raise NotImplementedError

    def __len__(self) -> int:
        raise NotImplementedError


class FixedWindowLimiter(Limiter):
    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        raise NotImplementedError


class SlidingLogLimiter(Limiter):
    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        raise NotImplementedError


class SlidingCounterLimiter(Limiter):
    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        raise NotImplementedError


class TokenBucketLimiter(Limiter):
    def __init__(self, capacity: int, rate: float, clock: Clock, sweep_every: int = 1000):
        raise NotImplementedError
