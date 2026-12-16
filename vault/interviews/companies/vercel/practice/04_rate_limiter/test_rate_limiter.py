from __future__ import annotations

import sys
import threading

import pytest


class Clock:
    def __init__(self, t=0.0):
        self.t = float(t)

    def __call__(self):
        return self.t

    def advance(self, dt):
        self.t += dt


def ask(lim, key, n, step=0.0, clock=None):
    """n calls spaced `step` apart; returns the allowed flags."""
    out = []
    for _ in range(n):
        out.append(bool(lim.allow(key)))
        if step:
            clock.advance(step)
    return out


# ---------------------------------------------------------------- Part 1: hit counter


@pytest.mark.part1
def test_counts_hits_in_the_last_n_seconds(impl):
    c = Clock(100)
    h = impl.HitCounter(c, retention=300)
    for _ in range(3):
        h.hit()
    c.advance(10)
    h.hit()
    assert h.count() == 4 and h.count(5) == 1 and h.count(10.5) == 4


@pytest.mark.part1
@pytest.mark.edge
def test_window_boundary_a_hit_exactly_n_seconds_old_has_expired(impl):
    c = Clock(0)
    h = impl.HitCounter(c, retention=60)
    h.hit()
    c.t = 59.999
    assert h.count() == 1
    c.t = 60.0
    assert h.count() == 0  # (now - window, now]: the left end is open
    h2 = impl.HitCounter(c, retention=60)
    c.t = 100.0
    h2.hit()
    assert h2.count(window=1) == 1 and h2.count(window=0.5) == 1  # a hit "now" is always inside


@pytest.mark.part1
def test_any_window_up_to_the_retention(impl):
    c = Clock(0)
    h = impl.HitCounter(c, retention=100)
    for t in (0, 10, 20, 30, 40):
        c.t = t
        h.hit(2)
    c.t = 45
    assert [h.count(w) for w in (4, 6, 16, 26, 36, 46)] == [0, 2, 4, 6, 8, 10]
    assert h.lifetime == 10


@pytest.mark.part1
def test_hits_with_a_count_and_validation(impl):
    c = Clock(5)
    h = impl.HitCounter(c, retention=10)
    h.hit(5)
    assert h.count() == 5
    for bad in (0, -1):
        with pytest.raises(ValueError):
            h.hit(bad)
    for w in (0, -1, 11):
        with pytest.raises(ValueError):
            h.count(w)
    with pytest.raises(ValueError):
        impl.HitCounter(c, retention=0)


@pytest.mark.part1
def test_memory_is_bounded_by_the_retention_not_by_history(impl):
    c = Clock(0)
    h = impl.HitCounter(c, retention=10)
    for i in range(20000):
        c.t = i * 0.1  # 10 hits per second for 2000 seconds
        h.hit()
    assert h.count() == 100 and len(h) <= 100 + 2048  # a bounded tail, not 20000
    c.t += 1000
    assert h.count() == 0
    h.hit()
    assert len(h) == 1


@pytest.mark.part1
@pytest.mark.perf
def test_count_is_cheaper_than_a_scan(impl):
    c = Clock(0)
    h = impl.HitCounter(c, retention=1000)
    for i in range(50000):
        c.t = i * 0.01
        h.hit()
    import time
    t0 = time.perf_counter()
    for _ in range(2000):
        h.count(500)
    assert time.perf_counter() - t0 < 1.0  # 2000 queries over ~50k entries: binary search, not a scan


@pytest.mark.part1
def test_oldest(impl):
    c = Clock(0)
    h = impl.HitCounter(c, retention=10)
    for t in (1, 2, 3):
        c.t = t
        h.hit()
    c.t = 5
    assert (h.oldest(), h.oldest(3), h.oldest(4)) == (1, 3, None)
    c.t = 11.5
    assert h.oldest() == 2 + 0 and h.oldest(2) == 3  # the hit at 1 has expired (1 <= 11.5 - 10)


# ---------------------------------------------------------------- Part 2: fixed window, sliding log


@pytest.mark.part2
def test_fixed_window_allows_limit_per_window_per_key(impl):
    c = Clock(0)
    lim = impl.FixedWindowLimiter(3, 10, c)
    assert ask(lim, "a", 5) == [True, True, True, False, False]
    assert lim.allow("b")  # another key has its own budget
    c.t = 10.0
    assert lim.allow("a")  # a new window
    assert bool(impl.Decision(True, 0)) and not bool(impl.Decision(False, 0))


@pytest.mark.part2
def test_decision_fields(impl):
    c = Clock(2)
    lim = impl.FixedWindowLimiter(2, 10, c)
    d1, d2, d3 = lim.allow("a"), lim.allow("a"), lim.allow("a")
    assert (d1.allowed, d1.remaining, d1.retry_after) == (True, 1, 0)
    assert (d2.allowed, d2.remaining) == (True, 0)
    assert (d3.allowed, d3.remaining, d3.retry_after) == (False, 0, 8.0)  # the window ends at t = 10


@pytest.mark.part2
@pytest.mark.edge
def test_fixed_window_boundary_lets_2n_through(impl):
    c = Clock(9.9)
    fixed = impl.FixedWindowLimiter(5, 10, c)
    a = ask(fixed, "k", 5)
    c.t = 10.0
    b = ask(fixed, "k", 5)
    assert all(a) and all(b)  # 10 calls in 0.1 s: twice the limit across the boundary
    c = Clock(9.9)
    log = impl.SlidingLogLimiter(5, 10, c)
    assert all(ask(log, "k", 5))
    c.t = 10.0
    assert not any(ask(log, "k", 5))  # the sliding log does not


@pytest.mark.part2
def test_costs_in_fixed_window(impl):
    lim = impl.FixedWindowLimiter(5, 10, Clock(0))
    assert lim.allow("k", 3) and not lim.allow("k", 3)  # 3 + 3 > 5, and the refused one used nothing
    assert lim.allow("k", 2) and not lim.allow("k", 1)


@pytest.mark.part2
def test_cost_validation_everywhere(impl):
    for lim in (impl.FixedWindowLimiter(5, 10, Clock()), impl.SlidingLogLimiter(5, 10, Clock()),
                impl.SlidingCounterLimiter(5, 10, Clock()), impl.TokenBucketLimiter(5, 1, Clock())):
        for bad in (0, -2, 6):
            with pytest.raises(ValueError):
                lim.allow("k", bad)
    with pytest.raises(ValueError):
        impl.FixedWindowLimiter(0, 10, Clock())


@pytest.mark.part2
def test_sliding_log_is_exact(impl):
    c = Clock(0)
    lim = impl.SlidingLogLimiter(3, 10, c)
    got = []
    for t in (0, 1, 2, 3, 9.9, 10.0, 10.5, 11.0, 11.5, 12.0, 20.9, 21.0):
        c.t = t
        got.append(bool(lim.allow("k")))
    # allowed at 0,1,2 (full); 3 and 9.9 denied; at 10.0 the hit at 0 has expired -> allowed; 10.5 denied (1,2,10 inside);
    # 11.0 the hit at 1 expired -> allowed; 11.5 denied; 12.0 the hit at 2 expired -> allowed;
    # 20.9 only 11.0 and 12.0 are inside (10.0 is 10.9 old) -> allowed; 21.0 -> allowed (12.0 and 20.9 inside)
    assert got == [True, True, True, False, False, True, False, True, False, True, True, True]


@pytest.mark.part2
@pytest.mark.edge
def test_denied_calls_are_not_recorded(impl):
    c = Clock(0)
    lim = impl.SlidingLogLimiter(2, 10, c)
    assert lim.allow("k") and (c.advance(1) or lim.allow("k"))
    for t in (2, 3, 4, 5, 6, 7, 8, 9):  # hammering while blocked
        c.t = t
        assert not lim.allow("k")
    c.t = 10.0
    assert lim.allow("k")  # the first hit aged out; the denied ones did not extend the penalty
    c.t = 11.0
    assert lim.allow("k")


@pytest.mark.part2
def test_sliding_log_retry_after_and_remaining(impl):
    c = Clock(0)
    lim = impl.SlidingLogLimiter(3, 10, c)
    lim.allow("k")
    c.t = 2
    lim.allow("k")
    c.t = 4
    d = lim.allow("k")
    assert (d.allowed, d.remaining) == (True, 0)
    c.t = 5
    d = lim.allow("k")
    assert (d.allowed, d.remaining, d.retry_after) == (False, 0, 5.0)  # the oldest hit (t=0) expires at t=10
    d = lim.allow("k", 2)
    assert (d.allowed, d.retry_after) == (False, 7.0)  # two slots need the hit at t=2 gone: t=12
    c.t = 10.0
    assert lim.allow("k").allowed


@pytest.mark.part2
def test_the_log_limiter_shares_the_counter(impl):
    c = Clock(0)
    lim = impl.SlidingLogLimiter(4, 10, c)
    lim.allow("a", 3)
    assert isinstance(lim._state["a"], impl.HitCounter) and lim._state["a"].count() == 3  # built on part 1


# ---------------------------------------------------------------- Part 3: sliding counter, token bucket


@pytest.mark.part3
def test_sliding_counter_weights_the_previous_window(impl):
    c = Clock(9.9)
    lim = impl.SlidingCounterLimiter(10, 10, c)
    assert all(ask(lim, "k", 10))
    c.t = 10.0
    assert not lim.allow("k")  # right after the boundary the old window still counts fully: no 2N burst
    c.t = 15.0
    got = ask(lim, "k", 7)
    assert got == [True] * 5 + [False] * 2  # half of the old 10 still counts: 5 left
    c.t = 20.0
    assert lim.allow("k")  # two windows ago: forgotten (and a fresh count)


@pytest.mark.part3
def test_sliding_counter_forgets_after_a_quiet_window(impl):
    c = Clock(0)
    lim = impl.SlidingCounterLimiter(3, 10, c)
    assert ask(lim, "k", 4) == [True, True, True, False]
    c.t = 25.0
    assert ask(lim, "k", 4) == [True, True, True, False]


@pytest.mark.part3
def test_sliding_counter_denial_reports_a_bounded_retry_after(impl):
    c = Clock(3)
    lim = impl.SlidingCounterLimiter(2, 10, c)
    lim.allow("k"), lim.allow("k")
    d = lim.allow("k")
    assert not d and 0 < d.retry_after <= 10


@pytest.mark.part3
def test_token_bucket_starts_full_and_refills_lazily(impl):
    c = Clock(0)
    lim = impl.TokenBucketLimiter(capacity=4, rate=2, clock=c)  # 2 tokens per second
    assert ask(lim, "k", 5) == [True] * 4 + [False]  # a burst of the whole capacity
    c.t = 0.5
    assert ask(lim, "k", 2) == [True, False]  # 1 token has come back
    c.t = 100
    d = lim.allow("k", 4)
    assert d.allowed and d.remaining == 0  # capped at capacity, not 200 tokens


@pytest.mark.part3
def test_token_bucket_steady_rate(impl):
    c = Clock(0)
    lim = impl.TokenBucketLimiter(1, 1, c)
    got = []
    for _ in range(10):
        got.append(bool(lim.allow("k")))
        c.advance(0.5)
    assert got == [True, False] * 5  # one per second


@pytest.mark.part3
def test_token_bucket_decision_numbers(impl):
    c = Clock(0)
    lim = impl.TokenBucketLimiter(4, 2, c)
    d = lim.allow("k", 3)
    assert (d.allowed, d.remaining, d.retry_after) == (True, 1, 0)
    d = lim.allow("k", 3)
    assert (d.allowed, d.remaining, d.retry_after) == (False, 1, 1.0)  # needs 2 more tokens at 2/s
    c.t = 1.0
    assert lim.allow("k", 3).allowed
    with pytest.raises(ValueError):
        impl.TokenBucketLimiter(3, 0, c)


@pytest.mark.part3
@pytest.mark.edge
def test_token_bucket_a_denied_call_keeps_the_tokens_and_time_never_runs_backwards(impl):
    c = Clock(10)
    lim = impl.TokenBucketLimiter(2, 1, c)
    assert lim.allow("k", 2)
    c.t = 9.0  # a clock that stepped back must not mint or burn tokens
    assert not lim.allow("k")
    c.t = 10.0
    assert not lim.allow("k")
    c.t = 11.0
    assert lim.allow("k") and not lim.allow("k")


@pytest.mark.part3
def test_keys_are_independent_in_every_limiter(impl):
    makers = [lambda c: impl.FixedWindowLimiter(1, 10, c), lambda c: impl.SlidingLogLimiter(1, 10, c),
              lambda c: impl.SlidingCounterLimiter(1, 10, c), lambda c: impl.TokenBucketLimiter(1, 1, c)]
    for mk in makers:
        lim = mk(Clock(0))
        assert lim.allow("a") and not lim.allow("a") and lim.allow("b") and not lim.allow("b")


# ---------------------------------------------------------------- Part 4: idle keys, threads

ALL = [
    ("fixed", lambda i, c, **kw: i.FixedWindowLimiter(5, 10, c, **kw)),
    ("log", lambda i, c, **kw: i.SlidingLogLimiter(5, 10, c, **kw)),
    ("counter", lambda i, c, **kw: i.SlidingCounterLimiter(5, 10, c, **kw)),
    ("bucket", lambda i, c, **kw: i.TokenBucketLimiter(5, 0.5, c, **kw)),  # full again 10 s after emptying
]


@pytest.mark.part4
@pytest.mark.parametrize("name,mk", ALL)
def test_sweep_drops_idle_keys_and_keeps_active_ones(impl, name, mk):
    c = Clock(0)
    lim = mk(impl, c, sweep_every=0)
    for i in range(100):
        lim.allow(f"user{i}")
    assert len(lim) == 100
    c.t = 4
    lim.allow("user0", 1)  # still active
    c.t = 30
    lim.allow("user0", 1)
    dropped = lim.sweep()
    assert dropped == 99 and len(lim) == 1  # the active key's state is not idle yet
    c.t = 1000
    assert lim.sweep() == 1 and len(lim) == 0
    assert lim.sweep() == 0


@pytest.mark.part4
@pytest.mark.parametrize("name,mk", ALL)
def test_an_evicted_key_behaves_like_a_new_one(impl, name, mk):
    c = Clock(0)
    lim = mk(impl, c, sweep_every=0)
    assert ask(lim, "k", 6) == [True] * 5 + [False]
    c.t = 500
    lim.sweep()
    assert len(lim) == 0
    assert ask(lim, "k", 6) == [True] * 5 + [False]  # a full budget again, same as without eviction


@pytest.mark.part4
@pytest.mark.parametrize("name,mk", ALL)
def test_a_blocked_key_is_never_swept(impl, name, mk):
    c = Clock(0)
    lim = mk(impl, c, sweep_every=0)
    ask(lim, "k", 6)  # exhausted at t = 0
    c.t = 1
    assert lim.sweep() == 0 and len(lim) == 1
    assert not lim.allow("k")  # still blocked: the sweep did not hand out a free budget


@pytest.mark.part4
@pytest.mark.parametrize("name,mk", ALL)
def test_memory_stays_bounded_under_a_stream_of_new_keys(impl, name, mk):
    c = Clock(0)
    lim = mk(impl, c, sweep_every=100)
    for i in range(5000):
        c.t = i * 0.1  # one new key every 0.1 s, each idle after ~10 s
        lim.allow(f"u{i}")
    assert len(lim) < 400  # about 100 live keys plus up to one sweep interval of garbage, not 5000


@pytest.mark.part4
@pytest.mark.parametrize("name,mk", [
    ("fixed", lambda i, c: i.FixedWindowLimiter(500, 1000, c)),
    ("log", lambda i, c: i.SlidingLogLimiter(500, 1000, c)),
    ("counter", lambda i, c: i.SlidingCounterLimiter(500, 1000, c)),
    ("bucket", lambda i, c: i.TokenBucketLimiter(500, 0.001, c)),
])
def test_concurrent_callers_never_exceed_the_limit(impl, name, mk):
    c = Clock(1.0)  # frozen: nothing expires or refills, so exactly 500 calls may pass
    lim = mk(impl, c)
    allowed = []
    barrier = threading.Barrier(8)

    def worker():
        barrier.wait()
        n = 0
        for _ in range(250):
            if lim.allow("hot"):
                n += 1
        allowed.append(n)

    old = sys.getswitchinterval()
    sys.setswitchinterval(1e-6)  # force thread switches in the middle of check-then-update
    try:
        ts = [threading.Thread(target=worker) for _ in range(8)]
        [t.start() for t in ts]
        [t.join() for t in ts]
    finally:
        sys.setswitchinterval(old)
    assert sum(allowed) == 500


@pytest.mark.part4
def test_concurrent_new_keys_and_sweeps_do_not_corrupt_state(impl):
    c = Clock(0)
    lim = impl.TokenBucketLimiter(2, 1, c, sweep_every=7)
    errors = []

    def worker(n):
        try:
            for i in range(300):
                lim.allow(f"w{n}-{i % 20}")
                if i % 50 == 0:
                    lim.sweep()
                    len(lim)
        except Exception as e:  # noqa: BLE001
            errors.append(e)

    old = sys.getswitchinterval()
    sys.setswitchinterval(1e-6)
    try:
        ts = [threading.Thread(target=worker, args=(n,)) for n in range(6)]
        [t.start() for t in ts]
        [t.join() for t in ts]
    finally:
        sys.setswitchinterval(old)
    assert errors == [] and len(lim) <= 120
