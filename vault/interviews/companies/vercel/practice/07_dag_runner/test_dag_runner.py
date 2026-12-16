from __future__ import annotations

import asyncio

import pytest


def run(coro):
    return asyncio.run(coro)


class Probe:
    """Records starts, finishes, inputs and concurrency."""

    def __init__(self):
        self.log = []
        self.inflight = 0
        self.max_inflight = 0
        self.inputs = {}
        self.cancelled = []

    def task(self, impl, id, deps=(), value=None, yields=1, fail=None, retries=0, gate=None):
        probe = self

        async def fn(inputs):
            probe.log.append(("start", id))
            probe.inputs[id] = dict(inputs)
            probe.inflight += 1
            probe.max_inflight = max(probe.max_inflight, probe.inflight)
            try:
                for _ in range(yields):
                    await asyncio.sleep(0)
                if gate is not None:
                    await gate.wait()
                if fail is not None:
                    err = fail.pop(0) if isinstance(fail, list) else fail
                    if err is not None:
                        raise err
                probe.log.append(("end", id))
                return value if value is not None else id.upper()
            except asyncio.CancelledError:
                probe.cancelled.append(id)
                raise
            finally:
                probe.inflight -= 1

        return impl.Task(id, fn, tuple(deps), retries)


def graph(deps):
    return {k: tuple(v) for k, v in deps.items()}


# ---------------------------------------------------------------- Part 1: validation, cycles, the pure scheduler


@pytest.mark.part1
def test_find_cycle_returns_a_concrete_closed_cycle(impl):
    assert impl.find_cycle(graph({"a": [], "b": ["a"], "c": ["a", "b"]})) is None
    assert impl.find_cycle(graph({"a": ["a"]})) == ["a", "a"]
    deps = graph({"entry": [], "a": ["entry", "b"], "b": ["c"], "c": ["a"], "tail": ["c"]})
    cyc = impl.find_cycle(deps)
    assert cyc[0] == cyc[-1] and len(cyc) == 4 and set(cyc) == {"a", "b", "c"}  # the entry node is not on it
    assert all(cyc[i + 1] in deps[cyc[i]] for i in range(len(cyc) - 1))  # each depends on the next
    assert impl.find_cycle(deps) == cyc  # deterministic


@pytest.mark.part1
def test_graph_errors_before_anything_runs(impl):
    p = Probe()
    with pytest.raises(impl.GraphError):
        impl.validate([p.task(impl, "a"), p.task(impl, "a")])
    with pytest.raises(impl.GraphError):
        impl.validate([p.task(impl, "a", ["ghost"])])
    with pytest.raises(impl.CycleError) as e:
        run(impl.run_dag([p.task(impl, "ok"), p.task(impl, "a", ["b"]), p.task(impl, "b", ["a"])]))
    assert e.value.cycle == ["a", "b", "a"] and isinstance(e.value, ValueError)
    assert p.log == []  # even the harmless task did not start


@pytest.mark.part1
def test_scheduler_is_a_pure_state_machine(impl):
    s = impl.Scheduler(graph({"a": [], "b": ["a"], "c": ["a"], "d": ["b", "c"], "e": []}))
    assert s.ready() == ["a", "e"] and not s.finished
    s.start("a")
    assert s.ready() == ["e"]  # a running task is not ready again
    with pytest.raises(ValueError):
        s.start("b")  # its dependency is not done
    s.succeed("a")
    assert s.ready() == ["b", "c", "e"]
    s.start("b")
    s.start("e")
    s.succeed("b")
    assert s.ready() == ["c"] and s.state("d") == "pending"
    s.start("c")
    s.succeed("c")
    s.succeed("e")
    assert s.ready() == ["d"]
    s.start("d")
    s.succeed("d")
    assert s.finished and s.state("d") == "done"
    with pytest.raises(ValueError):
        s.succeed("d")


@pytest.mark.part1
def test_failing_skips_only_the_transitive_dependants(impl):
    s = impl.Scheduler(graph({"a": [], "b": ["a"], "c": ["b"], "x": [], "y": ["x", "a"]}))
    s.start("a")
    s.start("x")
    s.succeed("x")
    skipped = s.fail("a")
    assert skipped == ["b", "c", "y"]  # y needs a too, even though x is fine
    assert [s.state(i) for i in "abcxy"] == ["failed", "skipped", "skipped", "done", "skipped"]
    assert s.ready() == [] and s.finished
    s2 = impl.Scheduler(graph({"a": [], "b": []}))
    assert s2.cancel_pending() == ["a", "b"] and s2.finished


# ---------------------------------------------------------------- Part 2: running in parallel


@pytest.mark.part2
def test_results_flow_along_dependencies_and_only_those(impl):
    p = Probe()
    tasks = [p.task(impl, "a", value=1), p.task(impl, "b", ["a"], value=2), p.task(impl, "c", ["a"], value=3),
             p.task(impl, "d", ["b", "c"], value=4), p.task(impl, "e", value=5)]
    res = run(impl.run_dag(tasks))
    assert {k: (v.status, v.value) for k, v in res.items()} == {"a": ("ok", 1), "b": ("ok", 2), "c": ("ok", 3), "d": ("ok", 4), "e": ("ok", 5)}
    assert p.inputs["d"] == {"b": 2, "c": 3} and p.inputs["a"] == {} and p.inputs["e"] == {}
    pos = {e: i for i, e in enumerate(p.log)}
    assert pos[("end", "a")] < pos[("start", "b")] and pos[("end", "b")] < pos[("start", "d")] and pos[("end", "c")] < pos[("start", "d")]


@pytest.mark.part2
def test_concurrency_never_exceeds_the_limit_and_uses_all_of_it(impl):
    p = Probe()
    res = run(impl.run_dag([p.task(impl, f"t{i}", yields=3) for i in range(8)], limit=3))
    assert p.max_inflight == 3 and all(r.status == "ok" for r in res.values())
    p1 = Probe()
    run(impl.run_dag([p1.task(impl, f"t{i}") for i in range(4)], limit=1))
    assert p1.max_inflight == 1
    assert [e for e in p1.log if e[0] == "start"] == [("start", f"t{i}") for i in range(4)]  # declaration order
    with pytest.raises(ValueError):
        run(impl.run_dag([], limit=0))


@pytest.mark.part2
def test_a_task_starts_as_soon_as_its_own_dependencies_finish(impl):
    p = Probe()
    gate = asyncio.Event()

    async def main():
        slow = p.task(impl, "slow", gate=gate)
        tasks = [slow, p.task(impl, "a", yields=1), p.task(impl, "b", ["a"], yields=1), p.task(impl, "c", ["b"], yields=1)]
        runner = asyncio.ensure_future(impl.run_dag(tasks, limit=4))
        for _ in range(50):
            await asyncio.sleep(0)
        assert ("end", "c") in p.log and ("end", "slow") not in p.log  # no waiting for a "level" to complete
        gate.set()
        return await runner

    res = run(main())
    assert all(r.status == "ok" for r in res.values())


@pytest.mark.part2
def test_results_come_back_in_declaration_order_whatever_finished_first(impl):
    p = Probe()
    tasks = [p.task(impl, "slow", yields=9), p.task(impl, "mid", yields=4), p.task(impl, "fast", yields=1)]
    res = run(impl.run_dag(tasks))
    assert list(res) == ["slow", "mid", "fast"]
    ends = [e[1] for e in p.log if e[0] == "end"]
    assert ends == ["fast", "mid", "slow"]


# ---------------------------------------------------------------- Part 3: failures and retries


@pytest.mark.part3
def test_skip_policy_skips_dependants_and_lets_the_rest_finish(impl):
    p = Probe()
    boom = RuntimeError("boom")
    tasks = [p.task(impl, "a", fail=boom), p.task(impl, "b", ["a"]), p.task(impl, "c", ["b"]),
             p.task(impl, "x", yields=5), p.task(impl, "y", ["x"])]
    res = run(impl.run_dag(tasks, on_failure="skip"))
    assert [(k, v.status) for k, v in res.items()] == [("a", "failed"), ("b", "skipped"), ("c", "skipped"), ("x", "ok"), ("y", "ok")]
    assert res["a"].error is boom and res["a"].attempts == 1
    assert res["b"].error == "dependency 'a' failed" and res["c"].error == "dependency 'a' failed"  # the root cause, for every dependant
    assert ("start", "b") not in p.log and ("start", "c") not in p.log


@pytest.mark.part3
def test_cancel_policy_stops_running_tasks_and_never_starts_the_rest(impl):
    p = Probe()
    never = asyncio.Event  # a gate nobody opens
    async def main():
        g = never()
        tasks = [p.task(impl, "bad", fail=RuntimeError("x"), yields=2), p.task(impl, "hang1", gate=g), p.task(impl, "hang2", gate=g),
                 p.task(impl, "after", ["bad"]), p.task(impl, "later", ["hang1"])]
        return await asyncio.wait_for(impl.run_dag(tasks, on_failure="cancel", limit=3), timeout=2)

    res = run(main())
    assert res["bad"].status == "failed"
    assert {res[k].status for k in ("hang1", "hang2", "after", "later")} == {"cancelled"}
    assert sorted(p.cancelled) == ["hang1", "hang2"]  # running ones really received the cancellation
    assert ("start", "after") not in p.log and ("start", "later") not in p.log
    assert list(res) == ["bad", "hang1", "hang2", "after", "later"]


@pytest.mark.part3
def test_retries_per_task_with_attempt_counts(impl):
    p = Probe()
    flaky = [RuntimeError("1"), RuntimeError("2"), None]
    tasks = [p.task(impl, "flaky", fail=flaky, retries=2, value="v"), p.task(impl, "next", ["flaky"]),
             p.task(impl, "dead", fail=[RuntimeError("a")] * 3, retries=1), p.task(impl, "plain", fail=RuntimeError("p"))]
    res = run(impl.run_dag(tasks))
    assert (res["flaky"].status, res["flaky"].attempts, res["flaky"].value) == ("ok", 3, "v")
    assert p.inputs["next"] == {"flaky": "v"} and res["next"].status == "ok"
    assert (res["dead"].status, res["dead"].attempts) == ("failed", 2) and str(res["dead"].error) == "a"
    assert (res["plain"].status, res["plain"].attempts) == ("failed", 1)  # retries default to 0


@pytest.mark.part3
def test_retry_backoff_uses_the_injected_sleep(impl):
    p = Probe()
    slept = []

    async def fake_sleep(d):
        slept.append(d)

    t = p.task(impl, "t", fail=[RuntimeError(), RuntimeError(), RuntimeError(), None], retries=3)
    res = run(impl.run_dag([t], sleep=fake_sleep, retry_delay=1.5))
    assert res["t"].status == "ok" and slept == [1.5, 3.0, 6.0]


# ---------------------------------------------------------------- Part 4: caller cancellation and determinism


@pytest.mark.part3
def test_cancel_policy_keeps_the_real_result_of_tasks_that_finished_in_the_same_turn(impl):
    p = Probe()
    tasks = [p.task(impl, "bad", fail=RuntimeError("x"), yields=1), p.task(impl, "same", yields=1), p.task(impl, "slow", yields=50)]
    res = run(impl.run_dag(tasks, on_failure="cancel", limit=3))
    assert [res[k].status for k in ("bad", "same", "slow")] == ["failed", "ok", "cancelled"]


@pytest.mark.part4
def test_per_task_timeout_fails_the_attempt_and_can_be_retried(impl):
    calls = []

    async def sometimes_slow(inputs):
        calls.append(1)
        if len(calls) == 1:
            await asyncio.Event().wait()  # hangs on the first attempt only
        return "fine"

    async def always_slow(inputs):
        await asyncio.Event().wait()

    tasks = [impl.Task("a", sometimes_slow, (), 1, 0.01), impl.Task("b", always_slow, (), 0, 0.01), impl.Task("c", sometimes_slow, ("b",))]
    res = run(impl.run_dag(tasks))
    assert (res["a"].status, res["a"].attempts, res["a"].value) == ("ok", 2, "fine")
    assert res["b"].status == "failed" and isinstance(res["b"].error, TimeoutError) and res["c"].status == "skipped"


@pytest.mark.part4
@pytest.mark.edge
def test_cancelling_the_caller_cancels_every_child_and_leaks_nothing(impl):
    p = Probe()

    async def main():
        g = asyncio.Event()
        tasks = [p.task(impl, "a", gate=g), p.task(impl, "b", gate=g), p.task(impl, "c", ["a"])]
        t = asyncio.ensure_future(impl.run_dag(tasks, limit=2))
        for _ in range(10):
            await asyncio.sleep(0)
        t.cancel()
        with pytest.raises(asyncio.CancelledError):
            await t
        for _ in range(5):
            await asyncio.sleep(0)
        leftover = [x for x in asyncio.all_tasks() if x is not asyncio.current_task()]
        return leftover

    assert run(main()) == []
    assert sorted(p.cancelled) == ["a", "b"] and ("start", "c") not in p.log


@pytest.mark.part2
def test_the_same_graph_gives_the_same_order_every_time(impl):
    def once():
        p = Probe()
        tasks = [p.task(impl, "a", yields=3), p.task(impl, "b", yields=1), p.task(impl, "c", ["a", "b"]),
                 p.task(impl, "d", ["b"], fail=RuntimeError("d")), p.task(impl, "e", ["d"]), p.task(impl, "f")]
        res = run(impl.run_dag(tasks, limit=2))
        return p.log, [(k, v.status) for k, v in res.items()]

    assert once() == once() == once()


@pytest.mark.part4
@pytest.mark.edge
def test_empty_graph_and_error_in_one_branch_with_a_deep_chain(impl):
    assert run(impl.run_dag([])) == {}
    p = Probe()
    n = 3000
    chain = [p.task(impl, f"n{i}", [f"n{i-1}"] if i else [], fail=RuntimeError("mid") if i == 40 else None) for i in reversed(range(n))]
    assert impl.find_cycle({t.id: t.deps for t in chain}) is None  # declared last-dependency-first: a recursive DFS is n deep
    res = run(impl.run_dag(chain, limit=4))
    assert res["n39"].status == "ok" and res["n40"].status == "failed" and res["n41"].status == "skipped" and res[f"n{n-1}"].status == "skipped"
    loop = {f"n{i}": (f"n{i+1}",) for i in range(n - 1)}
    loop[f"n{n-1}"] = ("n0",)
    cyc = impl.find_cycle(loop)
    assert len(cyc) == n + 1 and cyc[0] == cyc[-1]
    with pytest.raises(ValueError):
        run(impl.run_dag([p.task(impl, "a")], on_failure="explode"))
