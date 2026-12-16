from __future__ import annotations

import pytest


class Clock:
    def __init__(self, t=1000.0):
        self.t = float(t)

    def __call__(self):
        return self.t

    def advance(self, dt):
        self.t += dt


class Crash(BaseException):
    """A process dying: not an Exception, so nothing in the runner may swallow it."""


class Bank:
    """Downstream that dedupes by idempotency key, like a payments API."""

    def __init__(self):
        self.calls = []  # every attempt, (name, key)
        self.applied = {}  # key -> result, one entry per real effect
        self.crash_after_effect = set()  # names that crash once, right after the effect happened

    def do(self, name):
        def fn(key, *args):
            self.calls.append((name, key))
            if key not in self.applied:
                self.applied[key] = f"{name}:{args}"
            if name in self.crash_after_effect:
                self.crash_after_effect.discard(name)
                raise Crash(name)
            return {"name": name, "args": list(args)}

        return fn


class CrashJournal:
    """Wraps a Journal; dies at the n-th WRITE (append, update or add_event), before or after it is stored."""

    def __init__(self, impl, at=None, after=False):
        self.inner = impl.Journal()
        self.at, self.after, self.n = at, after, 0

    def __getattr__(self, name):
        return getattr(self.inner, name)

    def _write(self, method, *args, **kwargs):
        self.n += 1
        dying = self.at == self.n
        if dying and not self.after:
            raise Crash("before write")
        getattr(self.inner, method)(*args, **kwargs)
        if dying and self.after:
            raise Crash("after write")

    def append(self, *a, **k):
        self._write("append", *a, **k)

    def update(self, *a, **k):
        self._write("update", *a, **k)

    def add_event(self, *a, **k):
        self._write("add_event", *a, **k)


def make(impl, journal=None, clock=None):
    clock = clock or Clock()
    waits = []
    runner = impl.Runner(journal or impl.Journal(), clock, wait=waits.append)
    return runner, clock, waits


def three_steps(bank):
    def wf(ctx, order):
        a = ctx.step("reserve", bank.do("reserve"), order)
        b = ctx.step("charge", bank.do("charge"), order, a["name"])
        c = ctx.step("ship", bank.do("ship"), order)
        return [a["name"], b["name"], c["name"]]

    return wf


# ---------------------------------------------------------------- Part 1: journal, replay, idempotency keys


@pytest.mark.part1
def test_steps_run_once_and_results_land_in_the_journal(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    res = runner.run("r1", three_steps(bank), "o-7")
    assert res.status == "completed" and res.value == ["reserve", "charge", "ship"]
    recs = runner.journal.records("r1")
    assert [(r.kind, r.name) for r in recs] == [("step", "reserve"), ("step", "charge"), ("step", "ship")]
    assert recs[0].result == {"name": "reserve", "args": ["o-7"]} and recs[0].input_hash


@pytest.mark.part1
def test_a_second_run_replays_from_the_journal_and_executes_nothing(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    first = runner.run("r1", three_steps(bank), "o-7")
    n = len(bank.calls)
    second = runner.run("r1", three_steps(bank), "o-7")
    assert second.status == "completed" and second.value == first.value
    assert len(bank.calls) == n  # not one fn call on replay
    assert len(runner.journal.records("r1")) == 3  # and nothing appended


@pytest.mark.part1
def test_replayed_results_are_what_the_journal_stored(impl):
    runner, _, _ = make(impl)

    def wf(ctx):
        return ctx.step("t", lambda key: (1, 2))  # a tuple goes in, JSON turns it into a list

    assert runner.run("r", wf).value == [1, 2]  # the first run already sees the stored form
    assert runner.run("r", wf).value == [1, 2]


@pytest.mark.part1
def test_idempotency_key_is_run_id_and_step_index_and_stable(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    runner.run("run-a", three_steps(bank), "o")
    runner.run("run-b", three_steps(bank), "o")
    keys = [k for _, k in bank.calls]
    assert keys == ["run-a:0", "run-a:1", "run-a:2", "run-b:0", "run-b:1", "run-b:2"]


@pytest.mark.part1
def test_runs_are_independent(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    runner.run("a", three_steps(bank), "x")
    runner.run("b", three_steps(bank), "y")
    assert [r.result["args"][0] for r in runner.journal.records("a")][:1] == ["x"]
    assert [r.result["args"][0] for r in runner.journal.records("b")][:1] == ["y"]


# ---------------------------------------------------------------- Part 2: determinism and retries


@pytest.mark.part2
def test_replay_with_a_different_step_name_fails_loudly(impl):
    runner, _, _ = make(impl)
    bank = Bank()
    runner.run("r", three_steps(bank), "o")

    def changed(ctx, order):
        ctx.step("reserve", bank.do("reserve"), order)
        ctx.step("authorize", bank.do("authorize"), order)  # was "charge"

    with pytest.raises(impl.NonDeterminismError) as e:
        runner.run("r", changed, "o")
    assert "1" in str(e.value) and "charge" in str(e.value) and "authorize" in str(e.value)


@pytest.mark.part2
def test_replay_with_different_inputs_or_a_skipped_step_fails(impl):
    runner, _, _ = make(impl)
    bank = Bank()
    runner.run("r", three_steps(bank), "o")
    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", three_steps(bank), "other-order")  # same names, different input hash

    def shorter(ctx, order):
        ctx.step("reserve", bank.do("reserve"), order)

    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", shorter, "o")  # journal has records the code never reached


@pytest.mark.part2
def test_a_value_from_the_clock_or_random_outside_a_step_breaks_replay(impl):
    runner, clock, _ = make(impl)
    bank = Bank()

    def bad(ctx):
        stamp = clock()  # wall-clock read in workflow code: the input differs on every replay
        ctx.step("write", bank.do("write"), stamp)
        ctx.step("after", bank.do("after"))

    runner.run("r", bad)
    clock.advance(5)
    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", bad)

    def good(ctx):
        stamp = ctx.step("now", lambda key: clock())  # the same read as a step is recorded once
        ctx.step("write", bank.do("write"), stamp)

    runner.run("g", good)
    clock.advance(5)
    assert runner.run("g", good).status == "completed"


@pytest.mark.part2
def test_a_failing_step_retries_with_the_same_key_up_to_four_attempts(impl):
    runner, _, waits = make(impl)
    seen = []

    def flaky(key):
        seen.append(key)
        if len(seen) < 4:
            raise ConnectionError("boom")
        return "ok"

    assert runner.run("r", lambda ctx: ctx.step("s", flaky)).value == "ok"
    assert seen == ["r:0"] * 4 and waits == [1.0, 2.0, 4.0]  # default backoff: 1, 2, 4, ... capped at 30

    seen.clear()

    def always(key):
        seen.append(key)
        raise ConnectionError("boom")

    with pytest.raises(ConnectionError):
        runner.run("r2", lambda ctx: ctx.step("s", always))
    assert len(seen) == 4  # 1 try + 3 retries
    assert runner.journal.records("r2") == []  # a failed step is never journaled; the next run tries it again


@pytest.mark.part2
def test_fatal_errors_are_not_retried_and_retry_after_sets_the_delay(impl):
    runner, _, waits = make(impl)
    n = []

    def fatal(key):
        n.append(1)
        raise impl.FatalError("bad input")

    with pytest.raises(impl.FatalError):
        runner.run("a", lambda ctx: ctx.step("s", fatal))
    assert len(n) == 1 and waits == []

    calls = []

    def limited(key):
        calls.append(1)
        if len(calls) == 1:
            raise impl.RetryAfter(42)
        return "done"

    assert runner.run("b", lambda ctx: ctx.step("s", limited)).value == "done"
    assert waits == [42]


@pytest.mark.part2
@pytest.mark.edge
def test_a_crash_is_not_swallowed_by_retry_logic(impl):
    runner, _, waits = make(impl)

    def dies(key):
        raise Crash("kill -9")

    with pytest.raises(Crash):
        runner.run("r", lambda ctx: ctx.step("s", dies))
    assert waits == []


# ---------------------------------------------------------------- Part 3: sleep and approval


def sleeper(bank):
    def wf(ctx):
        ctx.step("before", bank.do("before"))
        ctx.sleep("cooldown", 3600)
        ctx.step("after", bank.do("after"))
        return "done"

    return wf


@pytest.mark.part3
def test_sleep_suspends_then_resumes_without_rerunning_earlier_steps(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    start = clock()
    res = runner.run("r", sleeper(bank))
    assert res.status == "suspended" and res.wake_at == start + 3600
    clock.advance(1800)
    res = runner.run("r", sleeper(bank))
    assert res.status == "suspended" and res.wake_at == start + 3600  # the wake time was recorded once
    clock.advance(1800)
    res = runner.run("r", sleeper(bank))
    assert res.status == "completed" and res.value == "done"
    assert [n for n, _ in bank.calls] == ["before", "after"]


def approver(bank, approvers=frozenset({"alice"}), timeout=600):
    def wf(ctx):
        ctx.step("plan", bank.do("plan"))
        decision = ctx.wait_for_approval("deploy-approval", {"action": "deploy", "env": "prod"}, timeout, set(approvers))
        if decision.status == "approved":
            ctx.step("deploy", bank.do("deploy"))
        return decision.status

    return wf


def ok_payload(impl, who="alice", approved=True, request=None):
    return {"approver": who, "approved": approved,
            "request_hash": impl.digest(request or {"action": "deploy", "env": "prod"})}


@pytest.mark.part3
def test_approval_suspends_with_a_token_and_resumes_on_the_event(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    res = runner.run("r", approver(bank))
    assert res.status == "suspended" and res.token and res.wake_at == clock() + 600
    calls_before = len(bank.calls)
    assert runner.run("r", approver(bank)).status == "suspended"  # still waiting; nothing re-executed
    assert len(bank.calls) == calls_before
    clock.advance(30)
    assert runner.deliver("r", res.token, ok_payload(impl)) is True
    done = runner.run("r", approver(bank))
    assert done.status == "completed" and done.value == "approved"
    assert [n for n, _ in bank.calls] == ["plan", "deploy"]


@pytest.mark.part3
def test_rejection_and_timeout_do_not_act(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    tok = runner.run("rej", approver(bank)).token
    runner.deliver("rej", tok, ok_payload(impl, approved=False))
    assert runner.run("rej", approver(bank)).value == "rejected"

    runner.run("to", approver(bank))
    clock.advance(601)
    res = runner.run("to", approver(bank))
    assert res.status == "completed" and res.value == "timed_out"
    assert "deploy" not in [n for n, _ in bank.calls]


@pytest.mark.part3
def test_the_token_routes_but_does_not_authenticate(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    tok = runner.run("r", approver(bank)).token
    runner.deliver("r", tok, ok_payload(impl, who="mallory"))  # knows the token, is not an approver
    assert runner.run("r", approver(bank)).status == "suspended"
    runner.deliver("r", tok, ok_payload(impl, request={"action": "deploy", "env": "staging"}))  # approved something else
    assert runner.run("r", approver(bank)).status == "suspended"
    runner.deliver("r", tok, ok_payload(impl, who="alice"))  # a real approval after the bad ones still works
    assert runner.run("r", approver(bank)).value == "approved"


@pytest.mark.part3
def test_event_before_the_deadline_wins_even_if_processed_after_it(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    tok = runner.run("r", approver(bank)).token
    clock.advance(500)
    runner.deliver("r", tok, ok_payload(impl))
    clock.advance(500)  # the run is only resumed after the timeout
    assert runner.run("r", approver(bank)).value == "approved"


@pytest.mark.part3
def test_a_late_event_does_not_count(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    tok = runner.run("r", approver(bank)).token
    clock.advance(700)
    runner.deliver("r", tok, ok_payload(impl))  # after the deadline
    assert runner.run("r", approver(bank)).value == "timed_out"


@pytest.mark.part3
@pytest.mark.edge
def test_the_decision_is_recorded_once_and_later_events_change_nothing(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    tok = runner.run("r", approver(bank)).token
    assert runner.deliver("r", tok, ok_payload(impl)) is True
    assert runner.run("r", approver(bank)).value == "approved"
    assert runner.deliver("r", tok, ok_payload(impl)) is False  # duplicate: the approval is decided
    assert runner.deliver("r", tok, ok_payload(impl, approved=False)) is False
    clock.advance(10_000)
    assert runner.run("r", approver(bank)).value == "approved"  # replay is stable after the deadline
    assert runner.deliver("r", "r:99", ok_payload(impl)) is False  # unknown token
    assert runner.deliver("nope", tok, ok_payload(impl)) is False  # unknown run
    approvals = [r for r in runner.journal.records("r") if r.kind == "approval"]
    assert len(approvals) == 1 and approvals[0].done
    assert [n for n, _ in bank.calls].count("deploy") == 1


@pytest.mark.part3
@pytest.mark.edge
def test_changing_the_sleep_or_the_approval_request_on_replay_is_non_determinism(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    runner.run("r", approver(bank, timeout=600))
    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", approver(bank, timeout=60))
    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", approver(bank, approvers={"alice", "bob"}))


# ---------------------------------------------------------------- Part 4: crash injection everywhere


def long_flow(bank):
    def wf(ctx):
        a = ctx.step("one", bank.do("one"), 1)
        ctx.sleep("nap", 60)
        b = ctx.step("two", bank.do("two"), a["name"])
        d = ctx.wait_for_approval("ok?", {"action": "deploy", "env": "prod"}, 600, {"alice"})
        c = ctx.step("three", bank.do("three"), d.status)
        return [a["name"], b["name"], d.status, c["name"]]

    return wf


def finish(impl, bank, journal, clock, wf=None, rounds=50):
    """What a scheduler does: after a crash run again; after a suspension move time or deliver the approval."""
    runner = impl.Runner(journal, clock, wait=lambda s: None)

    def on_suspend(res):
        if res.token:
            runner.deliver("r", res.token, ok_payload(impl))
        else:
            clock.advance(61)

    return runner.drive("r", wf or long_flow(bank), on_suspend=on_suspend, crash_types=(Crash,), max_rounds=rounds)


@pytest.mark.part4
@pytest.mark.parametrize("after", [False, True])
@pytest.mark.parametrize("at", [1, 2, 3, 4, 5, 6, 7, 8])
def test_crash_at_every_journal_write_each_effect_happens_exactly_once(impl, at, after):
    """The flow makes 5 appends, 2 updates (sleep done, decision recorded) and 1 add_event: 8 writes."""
    bank, clock = Bank(), Clock()
    journal = CrashJournal(impl, at=at, after=after)
    res = finish(impl, bank, journal, clock)
    assert res.value == ["one", "two", "approved", "three"]
    assert len(bank.applied) == 3  # one real effect per step, whatever the crash did to the journal
    assert journal.n >= 8  # the crash really happened at a write that exists


@pytest.mark.part4
@pytest.mark.parametrize("victim", ["one", "two", "three"])
def test_crash_after_the_effect_but_before_the_result_is_recorded(impl, victim):
    bank, clock = Bank(), Clock()
    bank.crash_after_effect = {victim}
    res = finish(impl, bank, impl.Journal(), clock)
    assert res.status == "completed"
    assert len(bank.applied) == 3
    attempts = [k for n, k in bank.calls if n == victim]
    assert len(attempts) == 2 and attempts[0] == attempts[1]  # at-least-once: tried twice, same idempotency key


@pytest.mark.part4
def test_drive_gives_up_instead_of_looping_forever(impl):
    bank, clock = Bank(), Clock()
    runner = impl.Runner(impl.Journal(), clock, wait=lambda s: None)
    with pytest.raises(RuntimeError):
        runner.drive("r", long_flow(bank), on_suspend=lambda res: None, crash_types=(Crash,), max_rounds=5)  # nobody ever delivers


@pytest.mark.part4
@pytest.mark.edge
def test_equality_at_the_deadline_sleep_is_due_approval_is_timed_out_event_is_valid(impl):
    bank = Bank()
    runner, clock, _ = make(impl)
    start = clock()
    assert runner.run("s", sleeper(bank)).status == "suspended"
    clock.t = start + 3600  # exactly the wake time
    assert runner.run("s", sleeper(bank)).status == "completed"

    clock.t = start
    runner.run("t", approver(bank))  # no event, exactly the timeout
    clock.t = start + 600
    assert runner.run("t", approver(bank)).value == "timed_out"

    clock.t = start
    tok = runner.run("e", approver(bank)).token
    clock.t = start + 600
    runner.deliver("e", tok, ok_payload(impl))  # delivered exactly at the deadline: still counts
    assert runner.run("e", approver(bank)).value == "approved"


@pytest.mark.part4
@pytest.mark.edge
def test_the_first_valid_event_wins(impl):
    bank = Bank()
    runner, _, _ = make(impl)
    tok = runner.run("r", approver(bank)).token
    runner.deliver("r", tok, ok_payload(impl, approved=False))
    runner.deliver("r", tok, ok_payload(impl, approved=True))
    assert runner.run("r", approver(bank)).value == "rejected"


@pytest.mark.part4
@pytest.mark.edge
def test_a_changed_sleep_duration_is_non_determinism(impl):
    runner, _, _ = make(impl)
    runner.run("r", lambda ctx: ctx.sleep("nap", 60))
    with pytest.raises(impl.NonDeterminismError):
        runner.run("r", lambda ctx: ctx.sleep("nap", 61))


@pytest.mark.part4
@pytest.mark.edge
def test_the_workflow_cannot_change_the_journal_by_mutating_a_result(impl):
    runner, _, _ = make(impl)
    seen = []

    def wf(ctx):
        r = ctx.step("make", lambda key: {"items": [1, 2]})
        seen.append(list(r["items"]))
        r["items"].append(99)  # a careless workflow edits what it was given
        return len(r["items"])

    assert runner.run("r", wf).value == 3
    assert runner.run("r", wf).value == 3  # replay still starts from [1, 2]
    assert seen == [[1, 2], [1, 2]]
    assert runner.journal.records("r")[0].result == {"items": [1, 2]}
