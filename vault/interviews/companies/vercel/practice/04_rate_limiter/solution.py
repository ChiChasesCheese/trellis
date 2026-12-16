"""Hit counter, then per-key rate limiters built on it: fixed window, sliding log, sliding counter, token bucket."""
from __future__ import annotations

import math
import threading
from bisect import bisect_right
from dataclasses import dataclass
from typing import Callable

Clock = Callable[[], float]

# ------------------------------------------------------------------ Part 1: hit counter


class HitCounter:
    """Counts hits in the last N seconds. A hit at time t is inside the window ending at `now` when
    now - window < t <= now: a hit exactly `window` seconds old has already expired.
    Timestamps arrive in non-decreasing order (it is a clock)."""

    def __init__(self, clock: Clock, retention: float = 300.0):
        if retention <= 0:
            raise ValueError("retention must be > 0")
        self._clock = clock
        self.retention = retention
        self._ts: list[float] = []  # one entry per hit, sorted
        self._head = 0  # entries before _head are expired
        self.lifetime = 0  # hits ever recorded

    def hit(self, n: int = 1, now: float | None = None) -> None:
        if n < 1:
            raise ValueError("n must be >= 1")
        now = self._clock() if now is None else now
        self._expire(now)
        self._ts.extend([now] * n)
        self.lifetime += n

    def count(self, window: float | None = None, now: float | None = None) -> int:
        """Hits in the last `window` seconds (default: the whole retention)."""
        window = self.retention if window is None else window
        if window <= 0 or window > self.retention:
            raise ValueError("window must be in (0, retention]")
        now = self._clock() if now is None else now
        self._expire(now)
        lo = bisect_right(self._ts, now - window, self._head)  # first entry with t > now - window
        return len(self._ts) - lo

    def oldest(self, k: int = 1, window: float | None = None, now: float | None = None) -> float | None:
        """Timestamp of the k-th oldest hit still inside the window, or None."""
        window = self.retention if window is None else window
        now = self._clock() if now is None else now
        self._expire(now)
        lo = bisect_right(self._ts, now - window, self._head)
        return self._ts[lo + k - 1] if lo + k - 1 < len(self._ts) else None

    def __len__(self) -> int:  # memory in use, in hits
        return len(self._ts) - self._head

    def _expire(self, now: float) -> None:
        self._head = bisect_right(self._ts, now - self.retention, self._head)
        if self._head > 1024 and self._head * 2 > len(self._ts):
            del self._ts[: self._head]
            self._head = 0


# ------------------------------------------------------------------ Part 2: limiters


@dataclass
class Decision:
    allowed: bool
    remaining: float  # what is left after this call (for a denied call: what is left now)
    retry_after: float = 0.0  # seconds until a call of the same cost could pass; 0 when allowed

    def __bool__(self) -> bool:
        return self.allowed


class Limiter:
    """Common shell: one lock, lazy sweep of idle keys, cost validation. Subclasses fill in `_decide`,
    `_idle` and `_keys`."""

    def __init__(self, limit: float, clock: Clock, sweep_every: int = 1000):
        if limit <= 0:
            raise ValueError("limit must be > 0")
        self.limit = limit
        self._clock = clock
        self._lock = threading.Lock()
        self._sweep_every = sweep_every
        self._calls = 0

    def allow(self, key: str, cost: int = 1) -> Decision:
        if cost < 1:
            raise ValueError("cost must be >= 1")
        if cost > self.limit:
            raise ValueError("cost can never fit: it is above the limit")
        with self._lock:
            now = self._clock()
            self._calls += 1
            if self._sweep_every and self._calls % self._sweep_every == 0:
                self._sweep(now)
            return self._decide(key, cost, now)

    def sweep(self) -> int:
        """Forget keys that are indistinguishable from a key never seen. Returns how many were dropped."""
        with self._lock:
            return self._sweep(self._clock())

    def __len__(self) -> int:
        with self._lock:
            return len(self._state)

    # -- to override
    _state: dict

    def _decide(self, key: str, cost: int, now: float) -> Decision:
        raise NotImplementedError

    def _idle(self, state, now: float) -> bool:
        raise NotImplementedError

    def _sweep(self, now: float) -> int:
        dead = [k for k, s in self._state.items() if self._idle(s, now)]
        for k in dead:
            del self._state[k]
        return len(dead)


class FixedWindowLimiter(Limiter):
    """`limit` calls per window; windows are aligned to multiples of `window` seconds."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._state: dict[str, list[float]] = {}  # key -> [window index, count]

    def _decide(self, key, cost, now):
        idx = math.floor(now / self.window)
        st = self._state.get(key)
        if st is None or st[0] != idx:
            st = self._state[key] = [idx, 0]
        if st[1] + cost > self.limit:
            return Decision(False, self.limit - st[1], (idx + 1) * self.window - now)
        st[1] += cost
        return Decision(True, self.limit - st[1])

    def _idle(self, st, now):
        return st[0] != math.floor(now / self.window)


class SlidingLogLimiter(Limiter):
    """Exact: at most `limit` allowed calls in any window-long span. Built on HitCounter; denied calls are not logged."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._state: dict[str, HitCounter] = {}

    def _decide(self, key, cost, now):
        hc = self._state.get(key)
        if hc is None:
            hc = self._state[key] = HitCounter(self._clock, self.window)
        used = hc.count(now=now)
        if used + cost > self.limit:
            need = used + cost - self.limit  # this many of the oldest hits must expire first
            expires = hc.oldest(need, now=now) + self.window
            return Decision(False, self.limit - used, expires - now)
        hc.hit(cost, now=now)
        return Decision(True, self.limit - used - cost)

    def _idle(self, hc, now):
        return hc.count(now=now) == 0


# ------------------------------------------------------------------ Part 3: approximate and bucket


class SlidingCounterLimiter(Limiter):
    """Memory per key is constant: this window's count plus the previous one, the previous weighted by how much of
    it still overlaps the sliding window. Approximate, never needs a log."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._state: dict[str, list[float]] = {}  # key -> [window index, current, previous]

    def _roll(self, key, now):
        idx = math.floor(now / self.window)
        st = self._state.get(key)
        if st is None:
            st = self._state[key] = [idx, 0, 0]
        elif st[0] != idx:
            st[1], st[2] = 0, (st[1] if idx - st[0] == 1 else 0)
            st[0] = idx
        return st

    def _decide(self, key, cost, now):
        st = self._roll(key, now)
        elapsed = now - st[0] * self.window
        est = st[2] * (1 - elapsed / self.window) + st[1]
        if est + cost > self.limit:
            return Decision(False, max(0.0, self.limit - est), (st[0] + 1) * self.window - now)
        st[1] += cost
        return Decision(True, self.limit - est - cost)

    def _idle(self, st, now):
        return math.floor(now / self.window) - st[0] >= 2


class TokenBucketLimiter(Limiter):
    """Starts full with `capacity` tokens; refills `rate` per second, computed lazily at each call (no timer)."""

    def __init__(self, capacity: int, rate: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(capacity, clock, sweep_every)
        if rate <= 0:
            raise ValueError("rate must be > 0")
        self.rate = rate
        self._state: dict[str, list[float]] = {}  # key -> [tokens, last refill time]

    def _refilled(self, st, now):
        return min(self.limit, st[0] + max(0.0, now - st[1]) * self.rate)

    def _decide(self, key, cost, now):
        st = self._state.get(key)
        if st is None:
            st = self._state[key] = [float(self.limit), now]
        st[0], st[1] = self._refilled(st, now), max(st[1], now)  # a clock that steps back changes nothing
        if st[0] < cost:
            return Decision(False, st[0], (cost - st[0]) / self.rate)
        st[0] -= cost
        return Decision(True, st[0])

    def _idle(self, st, now):
        return self._refilled(st, now) >= self.limit  # full again: same as a key never seen
