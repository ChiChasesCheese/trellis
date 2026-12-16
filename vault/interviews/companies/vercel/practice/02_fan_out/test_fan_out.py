from __future__ import annotations

import asyncio
import random
import threading

import pytest


def run(coro):
    return asyncio.run(coro)


class FakeTransport:
    """script: path -> list of outcomes consumed per call; an outcome is a Response, an exception, or 'hang'."""

    def __init__(self, impl, script=None, default=None):
        self.impl = impl
        self.script = {k: list(v) for k, v in (script or {}).items()}
        self.default = default if default is not None else impl.Response(200, "ok")
        self.sent: list = []
        self.timeouts_seen: list = []
        self.closed = 0
        self.started: list[str] = []
        self.cancelled: list[str] = []
        self.inflight = 0
        self.max_inflight = 0
        self.yields = 2

    async def send(self, req, timeouts):
        self.sent.append(req)
        self.timeouts_seen.append(timeouts)
        self.started.append(req.path)
        self.inflight += 1
        self.max_inflight = max(self.max_inflight, self.inflight)
        try:
            for _ in range(self.yields):
                await asyncio.sleep(0)
            outcome = self.script.get(req.path, [])
            item = outcome.pop(0) if outcome else self.default
            if item == "hang":
                await asyncio.Event().wait()
            if isinstance(item, BaseException):
                raise item
            return item
        except asyncio.CancelledError:
            self.cancelled.append(req.path)
            raise
        finally:
            self.inflight -= 1

    async def aclose(self):
        self.closed += 1


class FakeSleep:
    def __init__(self):
        self.calls: list[float] = []

    async def __call__(self, d):
        self.calls.append(d)
        await asyncio.sleep(0)


def client_for(impl, transport, token=lambda: "tok", **kw):
    return impl.ApiClient(transport, token, **kw)


# ---------------------------------------------------------------- Part 1


@pytest.mark.part1
def test_retry_after_parsing_follows_the_rfc_forms_only(impl):
    p = impl.parse_retry_after
    assert p("3") == 3.0 and p(" 120 ") == 120.0 and p("0") == 0.0
    assert p(None) is None and p("soon") is None and p("-4") is None and p("") is None
    # float() would accept every one of these; the header grammar does not
    for junk in ("1_0", "1e3", "2.5", "nan", "inf", "+5", "٣", "0x10", "1 0", "9" * 40):
        assert p(junk) is None, junk


@pytest.mark.part1
def test_retry_after_http_date_is_relative_to_now(impl):
    import calendar
    p = impl.parse_retry_after
    date = "Wed, 21 Oct 2026 07:28:00 GMT"
    at = calendar.timegm((2026, 10, 21, 7, 28, 0))
    assert p(date, now=at - 30) == 30.0
    assert p(date, now=at + 5) == 0.0  # already in the past: do not wait
    assert p("Wed, 21 Oct 2026 09:28:00 +0200", now=at - 1) == 1.0  # other offsets
    assert p("Wed, 99 Foo 2026 07:28:00 GMT", now=0) is None and p("tomorrow", now=0) is None


@pytest.mark.part1
def test_status_maps_to_error_classes(impl):
    R = impl.Response
    ok = R(204)
    assert impl.raise_for_status(ok) is ok and impl.raise_for_status(R(302)).status == 302
    with pytest.raises(impl.RateLimited) as e:
        impl.raise_for_status(R(429, headers={"retry-after": "7"}))
    assert e.value.retry_after == 7.0 and e.value.status == 429 and e.value.retryable
    for s in (500, 502, 503, 599):
        with pytest.raises(impl.ServerError) as e:
            impl.raise_for_status(R(s))
        assert e.value.retryable and e.value.status == s
    for s in (400, 401, 403, 404, 409, 422):
        with pytest.raises(impl.ClientError) as e:
            impl.raise_for_status(R(s, headers={"retry-after": "9"}))
        assert not e.value.retryable and e.value.status == s


@pytest.mark.part1
def test_header_names_are_case_insensitive_and_dates_work(impl):
    with pytest.raises(impl.RateLimited) as e:
        impl.raise_for_status(impl.Response(429, headers={"Retry-After": "7"}))
    assert e.value.retry_after == 7.0
    with pytest.raises(impl.ServerError) as e:
        impl.raise_for_status(impl.Response(503, headers={"RETRY-AFTER": "Wed, 21 Oct 2026 07:28:00 GMT"}), now=1792567650)
    assert e.value.retry_after == 30.0


@pytest.mark.part1
def test_client_reuses_transport_and_closes_it_once(impl):
    async def go():
        t = FakeTransport(impl)
        async with client_for(impl, t) as c:
            await c.get("/a")
            await c.get("/b")
            assert t.closed == 0
        assert t.closed == 1 and c.closed
        await c.aclose()
        assert t.closed == 1  # closing twice is harmless
        with pytest.raises(RuntimeError):
            await c.get("/c")
        return t

    t = run(go())
    assert [r.path for r in t.sent] == ["/a", "/b"]


@pytest.mark.part1
def test_credentials_come_from_a_provider_on_every_call(impl):
    tokens = iter(["t1", "t2"])

    async def go():
        t = FakeTransport(impl)
        async with client_for(impl, t, token=lambda: next(tokens)) as c:
            await c.get("/a")
            await c.get("/b")
        return t

    t = run(go())
    assert [r.headers["authorization"] for r in t.sent] == ["Bearer t1", "Bearer t2"]
    assert all(r.method == "GET" for r in t.sent)


@pytest.mark.part1
def test_three_timeouts_are_passed_to_the_transport(impl):
    tm = impl.Timeouts(connect=1.0, read=2.0, total=3.0)

    async def go():
        t = FakeTransport(impl)
        async with client_for(impl, t, timeouts=tm) as c:
            await c.get("/a")
        return t

    assert run(go()).timeouts_seen == [tm]


@pytest.mark.part1
def test_transport_failures_become_api_errors(impl):
    async def go(script):
        t = FakeTransport(impl, {"/x": script})
        async with client_for(impl, t, timeouts=impl.Timeouts(total=0.01)) as c:
            with pytest.raises(impl.ApiError) as e:
                await c.get("/x")
        return e.value

    assert isinstance(run(go([ConnectionResetError("reset")])), impl.ConnectionFailed)
    assert isinstance(run(go([TimeoutError()])), impl.ApiTimeout)  # the transport's own read timeout
    e = run(go(["hang"]))  # the total deadline cuts a hung call
    assert isinstance(e, impl.ApiTimeout) and e.retryable
    assert isinstance(run(go([impl.Response(404)])), impl.ClientError)


# ---------------------------------------------------------------- Part 2


@pytest.mark.part2
def test_backoff_is_full_jitter_on_a_capped_exponential(impl):
    pol = impl.RetryPolicy(max_attempts=9, base=1.0, cap=5.0)

    class Fixed(random.Random):
        def __init__(self, v):
            super().__init__(0)
            self.v = v

        def random(self):
            return self.v

    top = [impl.backoff_delay(n, pol, Fixed(1.0)) for n in range(1, 7)]
    assert top == [1.0, 2.0, 4.0, 5.0, 5.0, 5.0]  # base * 2**(n-1), capped
    assert impl.backoff_delay(3, pol, Fixed(0.5)) == 2.0 and impl.backoff_delay(3, pol, Fixed(0.0)) == 0.0
    r = random.Random(1)
    assert all(0 <= impl.backoff_delay(2, pol, r) <= 2.0 for _ in range(200))


@pytest.mark.part2
def test_retry_after_is_a_floor_for_the_delay(impl):
    pol = impl.RetryPolicy(base=1.0, cap=2.0)
    zero = random.Random()
    zero.random = lambda: 0.0
    assert impl.backoff_delay(1, pol, zero, retry_after=7.0) == 7.0
    zero.random = lambda: 1.0
    assert impl.backoff_delay(1, pol, zero, retry_after=0.25) == 1.0  # our own delay is longer: keep it
    assert impl.backoff_delay(1, pol, zero, retry_after=None) == 1.0


def attempts_of(impl, outcomes, policy=None, seed=0):
    it = iter(outcomes)
    n = {"calls": 0}

    async def attempt():
        n["calls"] += 1
        o = next(it)
        if isinstance(o, BaseException):
            raise o
        return o

    sl = FakeSleep()
    out = run(impl.call_with_retry(attempt, policy or impl.RetryPolicy(), sleep=sl, rng=random.Random(seed)))
    return out, sl, n["calls"]


@pytest.mark.part2
def test_retries_the_retryable_classes_until_success(impl):
    out, sl, calls = attempts_of(impl, [impl.ServerError("x", 503), impl.RateLimited("y", 429),
                                        impl.ApiTimeout("t"), "done"], impl.RetryPolicy(max_attempts=4))
    assert out.ok and out.value == "done" and out.attempts == 4 == calls and out.outcome == "ok"
    assert out.error is None and len(sl.calls) == 3 == len(out.delays) and sl.calls == out.delays


@pytest.mark.part2
def test_connection_failures_are_retried_too(impl):
    out, sl, calls = attempts_of(impl, [impl.ConnectionFailed("c"), "ok"])
    assert out.ok and calls == 2


@pytest.mark.part2
def test_never_retries_4xx_or_unknown_errors(impl):
    out, sl, calls = attempts_of(impl, [impl.ClientError("nf", 404), "never"])
    assert not out.ok and calls == 1 and sl.calls == [] and out.outcome == "non_retryable"
    assert out.error.status == 404
    out, sl, calls = attempts_of(impl, [ValueError("bug"), "never"])
    assert not out.ok and calls == 1 and out.outcome == "non_retryable" and isinstance(out.error, ValueError)


@pytest.mark.part2
def test_gives_up_after_max_attempts_with_the_last_error(impl):
    errs = [impl.ServerError(f"e{i}", 500 + i) for i in range(5)]
    out, sl, calls = attempts_of(impl, errs, impl.RetryPolicy(max_attempts=3))
    assert not out.ok and calls == 3 and len(sl.calls) == 2 and out.outcome == "gave_up"
    assert out.error is errs[2] and out.attempts == 3  # no sleep after the last failure


@pytest.mark.part2
def test_retry_after_from_the_server_is_honoured(impl):
    pol = impl.RetryPolicy(max_attempts=3, base=0.1, cap=0.2)
    out, sl, calls = attempts_of(impl, [impl.RateLimited("slow down", 429, 30.0), "ok"], pol)
    assert sl.calls == [30.0] and out.ok  # waits what the server said even above our cap


@pytest.mark.part2
def test_delays_are_reproducible_with_a_seeded_rng_and_grow(impl):
    pol = impl.RetryPolicy(max_attempts=5, base=1.0, cap=100.0)
    errs = [impl.ServerError("x", 500)] * 4
    a, _, _ = attempts_of(impl, errs + ["ok"], pol, seed=42)
    b, _, _ = attempts_of(impl, errs + ["ok"], pol, seed=42)
    assert a.delays == b.delays
    ceilings = [1.0, 2.0, 4.0, 8.0]
    assert all(0 <= d <= c for d, c in zip(a.delays, ceilings))


@pytest.mark.part2
def test_cancellation_is_never_swallowed_or_retried(impl):
    async def go():
        calls = {"n": 0}

        async def attempt():
            calls["n"] += 1
            await asyncio.Event().wait()

        t = asyncio.create_task(impl.call_with_retry(attempt, impl.RetryPolicy(), sleep=FakeSleep()))
        await asyncio.sleep(0)
        await asyncio.sleep(0)
        t.cancel()
        with pytest.raises(asyncio.CancelledError):
            await t
        return calls["n"]

    assert run(go()) == 1


# ---------------------------------------------------------------- Part 3


@pytest.mark.part3
def test_fan_out_returns_one_result_per_path_in_input_order(impl):
    async def go():
        t = FakeTransport(impl)
        async with client_for(impl, t) as c:
            return await impl.fan_out(c, [f"/p{i}" for i in range(7)], concurrency=3)

    res = run(go())
    assert [r.path for r in res] == [f"/p{i}" for i in range(7)]
    assert all(r.ok and r.attempts == 1 and r.status == 200 and r.outcome == "ok" for r in res)
    assert run(impl.fan_out(None, [])) == []


@pytest.mark.part3
def test_concurrency_limit_is_respected_and_used(impl):
    async def go(limit):
        t = FakeTransport(impl)
        t.yields = 5
        async with client_for(impl, t) as c:
            await impl.fan_out(c, [f"/p{i}" for i in range(12)], concurrency=limit)
        return t.max_inflight

    assert run(go(3)) == 3
    assert run(go(1)) == 1
    assert run(go(50)) == 12


@pytest.mark.part3
@pytest.mark.edge
def test_concurrency_must_be_positive(impl):
    with pytest.raises(ValueError):
        run(impl.fan_out(None, ["/a"], concurrency=0))


@pytest.mark.part3
def test_partial_results_carry_a_status_per_item(impl):
    R = impl.Response

    async def go():
        t = FakeTransport(impl, {
            "/ok": [R(200, "A")],
            "/missing": [R(404)],
            "/flaky": [R(503), R(502), R(200, "B")],
            "/down": [R(500)] * 10,
            "/limited": [R(429, headers={"retry-after": "2"}), R(200, "C")],
            "/bug": [ValueError("boom")],
        })
        async with client_for(impl, t) as c:
            return await impl.fan_out(c, ["/ok", "/missing", "/flaky", "/down", "/limited", "/bug"], concurrency=3,
                                      policy=impl.RetryPolicy(max_attempts=3), sleep=FakeSleep(), rng=random.Random(0))

    r = {x.path: x for x in run(go())}
    assert (r["/ok"].ok, r["/ok"].response.body, r["/ok"].attempts) == (True, "A", 1)
    assert (r["/missing"].ok, r["/missing"].outcome, r["/missing"].attempts, r["/missing"].status) == (False, "non_retryable", 1, 404)
    assert (r["/flaky"].ok, r["/flaky"].attempts, r["/flaky"].response.body) == (True, 3, "B")
    assert (r["/down"].ok, r["/down"].outcome, r["/down"].attempts, r["/down"].status) == (False, "gave_up", 3, 500)
    assert (r["/limited"].ok, r["/limited"].attempts) == (True, 2)
    assert r["/bug"].outcome == "non_retryable" and isinstance(r["/bug"].error, ValueError) and r["/bug"].status is None
    assert isinstance(r["/down"].error, impl.ServerError) and r["/down"].response is None


@pytest.mark.part3
def test_retry_after_is_waited_per_item_through_the_injected_sleep(impl):
    R = impl.Response

    async def go():
        sl = FakeSleep()
        t = FakeTransport(impl, {"/a": [R(429, headers={"retry-after": "11"}), R(200)]})
        async with client_for(impl, t) as c:
            res = await impl.fan_out(c, ["/a"], sleep=sl, rng=random.Random(0))
        return res, sl

    res, sl = run(go())
    assert res[0].ok and sl.calls == [11.0]


@pytest.mark.part3
def test_a_hung_call_times_out_and_is_retried_as_a_timeout(impl):
    async def go():
        t = FakeTransport(impl, {"/slow": ["hang", impl.Response(200, "late")]})
        async with client_for(impl, t, timeouts=impl.Timeouts(total=0.01)) as c:
            return await impl.fan_out(c, ["/slow", "/fast"], sleep=FakeSleep(), rng=random.Random(0))

    res = run(go())
    assert [r.ok for r in res] == [True, True] and res[0].attempts == 2 and res[1].attempts == 1


@pytest.mark.part3
def test_backing_off_does_not_hold_a_concurrency_slot(impl):
    R = impl.Response

    async def go():
        t = FakeTransport(impl, {"/a": [R(503), R(200)]})
        async with client_for(impl, t) as c:
            await impl.fan_out(c, ["/a", "/b"], concurrency=1, sleep=FakeSleep(), rng=random.Random(0))
        return t.started

    # while /a waits to retry, /b gets the only slot
    assert run(go()) == ["/a", "/b", "/a"]


# ---------------------------------------------------------------- Part 4


@pytest.mark.part4
def test_cancelling_the_caller_cancels_in_flight_calls_and_starts_no_more(impl):
    async def go():
        t = FakeTransport(impl, default=None)
        t.default = "hang"
        async with client_for(impl, t) as c:
            task = asyncio.create_task(impl.fan_out(c, [f"/p{i}" for i in range(6)], concurrency=2))
            for _ in range(10):
                await asyncio.sleep(0)
            assert t.inflight == 2
            task.cancel()
            with pytest.raises(asyncio.CancelledError):
                await task
        leftovers = [x for x in asyncio.all_tasks() if x is not asyncio.current_task()]
        return t, leftovers

    t, leftovers = run(go())
    assert sorted(t.cancelled) == ["/p0", "/p1"] and t.started == ["/p0", "/p1"]  # the other four never started
    assert t.inflight == 0 and leftovers == []


@pytest.mark.part4
def test_cancelling_during_backoff_also_stops_cleanly(impl):
    async def go():
        t = FakeTransport(impl, {"/a": [impl.Response(503)] * 5})
        gate = asyncio.Event()

        async def sleep(_):
            await gate.wait()  # a backoff that never ends

        async with client_for(impl, t) as c:
            task = asyncio.create_task(impl.fan_out(c, ["/a", "/b"], sleep=sleep, rng=random.Random(0)))
            for _ in range(10):
                await asyncio.sleep(0)
            task.cancel()
            with pytest.raises(asyncio.CancelledError):
                await task
        return [x for x in asyncio.all_tasks() if x is not asyncio.current_task()]

    assert run(go()) == []


@pytest.mark.part4
def test_an_unexpected_failure_in_one_item_does_not_stop_the_others(impl):
    async def go():
        t = FakeTransport(impl, {"/x": [RuntimeError("bad parse")]})
        async with client_for(impl, t) as c:
            return await impl.fan_out(c, ["/x", "/y", "/z"], concurrency=1)

    res = run(go())
    assert [r.ok for r in res] == [False, True, True]


@pytest.mark.part3
def test_blocking_functions_go_through_a_worker_thread(impl):
    main = threading.get_ident()

    def blocking(x, y=1):
        return (x + y, threading.get_ident())

    async def go():
        fast = impl.to_async(blocking)
        ticks = []

        async def ticker():
            for i in range(3):
                ticks.append(i)
                await asyncio.sleep(0)

        res, _ = await asyncio.gather(fast(2, y=5), ticker())
        return res, ticks

    (val, tid), ticks = run(go())
    assert val == 7 and tid != main and ticks == [0, 1, 2]


# ---------------------------------------------------------------- Part 4: overall deadline


class Ticker:
    """A clock that only the injected sleep moves."""

    def __init__(self):
        self.t = 0.0
        self.slept: list[float] = []

    def __call__(self):
        return self.t

    async def sleep(self, d):
        self.slept.append(d)
        self.t += d


class Top(random.Random):
    def random(self):
        return 1.0  # full ceiling: delays are 1, 2, 4, 8 ...


def always(impl, err):
    async def attempt():
        raise err

    return attempt


@pytest.mark.part4
def test_deadline_stops_retrying_when_the_next_wait_would_pass_it(impl):
    tk = Ticker()
    pol = impl.RetryPolicy(max_attempts=10, base=1.0, cap=100.0)
    out = run(impl.call_with_retry(always(impl, impl.ServerError("x", 503)), pol, sleep=tk.sleep, rng=Top(),
                                   deadline=10.0, clock=tk))
    # waits 1, 2, 4 (now t = 7); the next wait of 8 would end at 15 > 10: stop without sleeping
    assert (out.ok, out.outcome, out.attempts, out.delays, tk.slept) == (False, "deadline", 4, [1.0, 2.0, 4.0], [1.0, 2.0, 4.0])
    assert isinstance(out.error, impl.ServerError)  # the last real error, not a timeout we invented


@pytest.mark.part4
@pytest.mark.edge
def test_deadline_boundary_and_first_attempt(impl):
    pol = impl.RetryPolicy(max_attempts=10, base=1.0, cap=100.0)
    tk = Ticker()
    out = run(impl.call_with_retry(always(impl, impl.ServerError("x", 503)), pol, sleep=tk.sleep, rng=Top(),
                                   deadline=7.0, clock=tk))
    assert out.attempts == 3 and out.outcome == "deadline"  # a wait that would end exactly at the deadline is not taken
    tk = Ticker()
    out = run(impl.call_with_retry(always(impl, impl.ServerError("x", 503)), pol, sleep=tk.sleep, rng=Top(),
                                   deadline=-5.0, clock=tk))
    assert out.attempts == 1 and out.outcome == "deadline" and tk.slept == []  # the first attempt always happens
    calls = []

    async def fine():
        calls.append(1)
        return "ok"

    out = run(impl.call_with_retry(fine, pol, sleep=tk.sleep, rng=Top(), deadline=-5.0, clock=tk))
    assert out.ok and calls == [1]


@pytest.mark.part4
def test_a_retry_after_beyond_the_deadline_is_not_waited_for(impl):
    tk = Ticker()
    err = impl.RateLimited("slow", 429, retry_after=60.0)
    out = run(impl.call_with_retry(always(impl, err), impl.RetryPolicy(), sleep=tk.sleep, rng=Top(),
                                   deadline=10.0, clock=tk))
    assert out.outcome == "deadline" and out.attempts == 1 and tk.slept == []


@pytest.mark.part4
def test_a_sleep_that_overshoots_the_deadline_ends_the_item(impl):
    tk = Ticker()

    async def slow_sleep(d):
        tk.t += d + 100  # the loop was starved: it wakes up far too late

    out = run(impl.call_with_retry(always(impl, impl.ServerError("x", 500)), impl.RetryPolicy(base=1.0), sleep=slow_sleep,
                                   rng=Top(), deadline=10.0, clock=tk))
    assert out.outcome == "deadline" and out.attempts == 1


@pytest.mark.part4
def test_fan_out_applies_one_deadline_to_every_item(impl):
    R = impl.Response

    async def go():
        tk = Ticker()
        t = FakeTransport(impl, {"/ok": [R(200)], "/bad": [R(503)] * 9}, default=R(503))
        async with client_for(impl, t) as c:
            return await impl.fan_out(c, ["/ok", "/bad"], concurrency=2,
                                      policy=impl.RetryPolicy(max_attempts=9, base=1.0, cap=100.0),
                                      sleep=tk.sleep, rng=Top(), deadline=5.0, clock=tk)

    ok, bad = run(go())
    assert ok.ok and bad.outcome == "deadline" and 1 < bad.attempts < 9 and bad.status == 503
