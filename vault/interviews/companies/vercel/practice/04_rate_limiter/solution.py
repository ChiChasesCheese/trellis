"""Hit counter, then per-key rate limiters built on it: fixed window, sliding log, sliding counter, token bucket.

Time is kept in integer milliseconds internally (`tick`): float arithmetic such as 0.3 / 0.1 == 2.9999999999999996
must never decide which window a call falls into.
"""
from __future__ import annotations

import math
import threading
from bisect import bisect_right
from dataclasses import dataclass
from typing import Callable

Clock = Callable[[], float]
EPS = 1e-9


def tick(seconds: float) -> int:
    return round(seconds * 1000)


def ceil_tick(x: float) -> int:
    return math.ceil(x - EPS)


# ------------------------------------------------------------------ Part 1: hit counter


class HitCounter:
    """Counts hits in the last N seconds. A hit at time t is inside the window ending at `now` when
    now - window < t <= now: a hit exactly `window` seconds old has already expired.
    Times are rounded to milliseconds; a time earlier than one already seen is treated as that later time."""

    def __init__(self, clock: Clock, retention: float = 300.0):
        if tick(retention) <= 0:
            raise ValueError("retention must be > 0")
        self._clock = clock
        self.retention = retention
        self._ret = tick(retention)
        self._ts: list[int] = []  # one entry per hit, sorted, in ms
        self._head = 0  # entries before _head are expired
        self._last = -(10 ** 18)
        self.lifetime = 0  # hits ever recorded

    def _now(self, now: float | None) -> int:
        t = tick(self._clock() if now is None else now)
        self._last = t = max(t, self._last)
        return t

    def hit(self, n: int = 1, now: float | None = None) -> None:
        if n < 1:
            raise ValueError("n must be >= 1")
        t = self._now(now)
        self._expire(t)
        self._ts.extend([t] * n)
        self.lifetime += n

    def _window(self, window: float | None) -> int:
        w = self._ret if window is None else tick(window)
        if w <= 0 or w > self._ret:
            raise ValueError("window must be in (0, retention]")
        return w

    def count(self, window: float | None = None, now: float | None = None) -> int:
        w = self._window(window)
        t = self._now(now)
        self._expire(t)
        return len(self._ts) - bisect_right(self._ts, t - w, self._head)

    def oldest(self, k: int = 1, window: float | None = None, now: float | None = None) -> float | None:
        """Timestamp of the k-th oldest hit still inside the window, or None."""
        w = self._window(window)
        t = self._now(now)
        self._expire(t)
        lo = bisect_right(self._ts, t - w, self._head)
        return self._ts[lo + k - 1] / 1000 if lo + k - 1 < len(self._ts) else None

    def __len__(self) -> int:  # hits held in memory
        return len(self._ts) - self._head

    def _expire(self, t: int) -> None:
        self._head = bisect_right(self._ts, t - self._ret, self._head)
        if self._head > 1024 and self._head * 2 > len(self._ts):
            del self._ts[: self._head]
            self._head = 0


# ------------------------------------------------------------------ Part 2: limiters


@dataclass
class Decision:
    allowed: bool
    remaining: float  # quota left after this call (a denied call changes nothing: what is left now)
    retry_after: float = 0.0  # seconds until the same call could pass; 0 when allowed

    def __bool__(self) -> bool:
        return self.allowed


class Limiter:
    """Common shell: validation, one lock, a clock that never runs backwards, lazy sweep of idle keys.
    Subclasses implement `_decide(key, cost, now)` and `_idle(state, now)`; `now` is in milliseconds."""

    def __init__(self, limit: float, clock: Clock, sweep_every: int = 1000):
        if limit <= 0:
            raise ValueError("limit must be > 0")
        self.limit = limit
        self._clock = clock
        self._lock = threading.Lock()
        self._sweep_every = sweep_every
        self._calls = 0
        self._last = -(10 ** 18)
        self._state: dict = {}

    def _now(self) -> int:
        self._last = t = max(tick(self._clock()), self._last)
        return t

    def allow(self, key: str, cost: int = 1) -> Decision:
        if isinstance(cost, bool) or not isinstance(cost, int) or cost < 1:
            raise ValueError("cost must be an integer >= 1")
        if cost > self.limit:
            raise ValueError("cost can never fit: it is above the limit")
        with self._lock:
            now = self._now()
            self._calls += 1
            if self._sweep_every and self._calls % self._sweep_every == 0:
                self._sweep(now)
            return self._decide(key, cost, now)

    def sweep(self) -> int:
        """Forget keys that are indistinguishable from a key never seen. Returns how many were dropped."""
        with self._lock:
            return self._sweep(self._now())

    def __len__(self) -> int:
        with self._lock:
            return len(self._state)

    def _decide(self, key: str, cost: int, now: int) -> Decision:
        raise NotImplementedError

    def _idle(self, state, now: int) -> bool:
        raise NotImplementedError

    def _sweep(self, now: int) -> int:
        dead = [k for k, s in self._state.items() if self._idle(s, now)]
        for k in dead:
            del self._state[k]
        return len(dead)


def _window_ticks(window: float) -> int:
    wt = tick(window)
    if wt <= 0:
        raise ValueError("window must be >= 1 ms")
    return wt


class FixedWindowLimiter(Limiter):
    """`limit` calls per window; windows are aligned to multiples of `window` seconds."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._wt = _window_ticks(window)

    def _decide(self, key, cost, now):
        idx = now // self._wt
        st = self._state.get(key)
        if st is None or st[0] != idx:
            st = self._state[key] = [idx, 0]  # [window index, count]
        if st[1] + cost > self.limit:
            return Decision(False, self.limit - st[1], ((idx + 1) * self._wt - now) / 1000)
        st[1] += cost
        return Decision(True, self.limit - st[1])

    def _idle(self, st, now):
        return st[0] != now // self._wt


class SlidingLogLimiter(Limiter):
    """Exact: at most `limit` allowed calls in any window-long span. Built on HitCounter; denied calls are not logged."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._wt = _window_ticks(window)

    def _decide(self, key, cost, now):
        hc = self._state.get(key)
        if hc is None:
            hc = self._state[key] = HitCounter(self._clock, self.window)
        t = now / 1000
        used = hc.count(now=t)
        if used + cost > self.limit:
            need = used + cost - self.limit  # this many of the oldest hits must expire first
            expires = tick(hc.oldest(need, now=t)) + self._wt
            return Decision(False, self.limit - used, (expires - now) / 1000)
        hc.hit(cost, now=t)
        return Decision(True, self.limit - used - cost)

    def _idle(self, hc, now):
        return hc.count(now=now / 1000) == 0


# ------------------------------------------------------------------ Part 3: approximate and bucket


class SlidingCounterLimiter(Limiter):
    """Memory per key is constant: this window's count plus the previous one, the previous weighted by how much of
    it still overlaps the sliding window. Approximate, never needs a log."""

    def __init__(self, limit: int, window: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(limit, clock, sweep_every)
        self.window = window
        self._wt = _window_ticks(window)

    def _roll(self, key, now):
        idx = now // self._wt
        st = self._state.get(key)  # [window index, current, previous]
        if st is None:
            st = self._state[key] = [idx, 0, 0]
        elif st[0] != idx:
            st[1], st[2] = 0, (st[1] if idx - st[0] == 1 else 0)
            st[0] = idx
        return st

    def _estimate(self, cur, prev, elapsed):
        return prev * (self._wt - elapsed) / self._wt + cur

    def _earliest(self, st, now, cost):
        """First millisecond at which this call would pass if nothing else is admitted meanwhile."""
        wt, start, cur, prev = self._wt, st[0] * self._wt, st[1], st[2]
        slack = self.limit - cur - cost
        if slack >= 0 and prev > 0:
            e = ceil_tick(wt * (1 - slack / prev))
            if e < wt:
                return max(start + e, now + 1)
        nxt = start + wt  # in the next window `cur` becomes the previous count
        room = self.limit - cost
        if room >= cur:
            return nxt
        return nxt + ceil_tick(wt * (1 - room / cur))

    def _decide(self, key, cost, now):
        st = self._roll(key, now)
        est = self._estimate(st[1], st[2], now - st[0] * self._wt)
        if est + cost > self.limit + EPS:
            return Decision(False, max(0.0, self.limit - est), (self._earliest(st, now, cost) - now) / 1000)
        st[1] += cost
        return Decision(True, self.limit - est - cost)

    def _idle(self, st, now):
        return now // self._wt - st[0] >= 2


class TokenBucketLimiter(Limiter):
    """Starts full with `capacity` tokens; refills `rate` per second, computed lazily at each call (no timer)."""

    def __init__(self, capacity: int, rate: float, clock: Clock, sweep_every: int = 1000):
        super().__init__(capacity, clock, sweep_every)
        if rate <= 0:
            raise ValueError("rate must be > 0")
        self.rate = rate

    def _refilled(self, st, now):
        return min(self.limit, st[0] + max(0, now - st[1]) / 1000 * self.rate)

    def _decide(self, key, cost, now):
        st = self._state.get(key)  # [tokens, time of last refill in ms]
        if st is None:
            st = self._state[key] = [float(self.limit), now]
        st[0], st[1] = self._refilled(st, now), max(st[1], now)
        if st[0] + EPS < cost:
            wait = ceil_tick((cost - st[0]) / self.rate * 1000) / 1000
            return Decision(False, st[0], wait)
        st[0] = max(0.0, st[0] - cost)
        return Decision(True, st[0])

    def _idle(self, st, now):
        return self._refilled(st, now) >= self.limit - EPS  # full again: same as a key never seen
