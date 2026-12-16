from __future__ import annotations

import asyncio
import json

import pytest


def run(coro):
    return asyncio.run(coro)


@pytest.fixture
def m(impl):
    return impl


def call(impl, id, name, **args):
    return impl.ToolCall(id, name, args)


def resp(impl, text="", calls=(), tokens=0):
    return impl.ModelResponse(text, list(calls), tokens)


WEATHER = {"type": "object", "properties": {"city": {"type": "string"}, "days": {"type": "integer"},
                                            "unit": {"type": "string", "enum": ["c", "f"]}}, "required": ["city"]}


def make_registry(impl, log=None, **over):
    log = log if log is not None else []

    async def weather(city, days=1, unit="c"):
        log.append(("weather", city))
        return {"city": city, "temp": 21, "unit": unit}

    async def add(a, b):
        log.append(("add", a, b))
        return a + b

    tools = [
        impl.Tool("weather", "forecast", WEATHER, weather),
        impl.Tool("add", "sum", {"type": "object", "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
                                 "required": ["a", "b"]}, add),
    ]
    return impl.ToolRegistry(tools), log


# ---------------------------------------------------------------- Part 1: schema validation


@pytest.mark.part1
def test_validate_ok(m):
    assert m.validate_args(WEATHER, {"city": "SF"}) == []
    assert m.validate_args(WEATHER, {"city": "SF", "days": 3, "unit": "f"}) == []


@pytest.mark.part1
def test_validate_missing_unknown_type_enum(m):
    assert m.validate_args(WEATHER, {}) == ["missing required argument: city"]
    assert m.validate_args(WEATHER, {"city": "SF", "zip": 1}) == ["unknown argument: zip"]
    assert m.validate_args(WEATHER, {"city": 5}) == ["city: expected string, got integer"]
    assert m.validate_args(WEATHER, {"city": "SF", "unit": "k"}) == ["unit: must be one of ['c', 'f']"]


@pytest.mark.part1
def test_one_error_per_argument_type_before_enum(m):
    assert m.validate_args(WEATHER, {"city": "SF", "unit": 5}) == ["unit: expected string, got integer"]
    assert m.validate_args({"properties": {"xs": {"type": "array"}, "o": {"type": "object"}}},
                           {"xs": [object()], "o": {"any": 1}}) == []  # contents of arrays and objects are not checked


@pytest.mark.part1
@pytest.mark.edge
def test_validate_bool_is_not_a_number_and_non_object(m):
    assert m.validate_args(WEATHER, {"city": "SF", "days": True}) == ["days: expected integer, got boolean"]
    assert m.validate_args(WEATHER, {"city": "SF", "days": "3"}) == ["days: expected integer, got string"]
    assert m.validate_args(WEATHER, {"city": "SF", "days": 2.5}) == ["days: expected integer, got number"]
    schema = {"properties": {"x": {"type": "number"}}}
    assert m.validate_args(schema, {"x": 1}) == [] and m.validate_args(schema, {"x": 1.5}) == []
    assert m.validate_args(WEATHER, ["SF"]) == ["arguments must be an object"]
    assert m.validate_args(WEATHER, None) == ["arguments must be an object"]


@pytest.mark.part1
def test_validate_reports_every_error_in_a_fixed_order(m):
    errs = m.validate_args(WEATHER, {"zip": 1, "days": "x", "unit": "k"})
    assert errs == ["missing required argument: city", "days: expected integer, got string",
                    "unit: must be one of ['c', 'f']", "unknown argument: zip"]


# ---------------------------------------------------------------- Part 1: one call through the registry


@pytest.mark.part1
def test_execute_success_matches_call_id(m):
    reg, log = make_registry(m)
    msg = run(reg.execute(call(m, "c7", "add", a=2, b=3)))
    assert msg == {"role": "tool", "tool_call_id": "c7", "name": "add", "content": "5", "is_error": False}
    assert log == [("add", 2, 3)]


@pytest.mark.part1
def test_execute_renders_dict_results_as_stable_json(m):
    reg, _ = make_registry(m)
    msg = run(reg.execute(call(m, "c1", "weather", city="SF")))
    assert json.loads(msg["content"]) == {"city": "SF", "temp": 21, "unit": "c"}
    assert msg["content"] == '{"city": "SF", "temp": 21, "unit": "c"}'
    assert m.render("plain") == "plain" and m.render([1, 2]) == "[1, 2]"


@pytest.mark.part1
def test_unknown_tool_is_an_error_observation_not_an_exception(m):
    reg, log = make_registry(m)
    msg = run(reg.execute(call(m, "c1", "teleport", where="mars")))
    assert msg["is_error"] and msg["tool_call_id"] == "c1"
    assert "unknown tool: teleport" in msg["content"] and "weather" in msg["content"]  # lists what exists
    assert log == []


@pytest.mark.part1
def test_bad_arguments_never_reach_the_tool(m):
    reg, log = make_registry(m)
    msg = run(reg.execute(call(m, "c2", "weather", city=7)))
    assert msg["is_error"] and msg["content"].startswith("invalid arguments:")
    assert "city: expected string, got integer" in msg["content"]
    assert log == []


@pytest.mark.part1
def test_tool_exception_becomes_error_observation(m):
    async def boom(x):
        raise ValueError("nope")

    reg = m.ToolRegistry([m.Tool("boom", "d", {"properties": {"x": {"type": "string"}}, "required": ["x"]}, boom)])
    msg = run(reg.execute(call(m, "c3", "boom", x="a")))
    assert msg["is_error"] and "ValueError" in msg["content"] and "nope" in msg["content"]


@pytest.mark.part1
@pytest.mark.edge
def test_a_timeout_raised_by_the_tool_is_not_our_timeout(m):
    async def db(x):
        raise TimeoutError("db socket timeout")

    reg = m.ToolRegistry([m.Tool("db", "d", {"properties": {"x": {"type": "string"}}, "required": ["x"]}, db)])
    msg = run(reg.execute(call(m, "c1", "db", x="a"), default_timeout=30))
    assert msg["is_error"] and msg["content"] == "tool db failed: TimeoutError: db socket timeout"


@pytest.mark.part1
def test_a_blocking_sync_tool_is_cut_by_the_timeout_and_does_not_block_siblings(m):
    import time

    def slow():
        time.sleep(0.3)
        return "late"

    reg = m.ToolRegistry([m.Tool("slow", "d", {}, slow, timeout=0.01), m.Tool("quick", "d", {}, lambda: "q")])

    async def go():
        t0 = time.perf_counter()
        r = await asyncio.gather(reg.execute(call(m, "a", "slow")), reg.execute(call(m, "b", "quick")))
        return r, time.perf_counter() - t0

    (a, b), took = run(go())
    assert a["is_error"] and "timed out after 0.01s" in a["content"] and b["content"] == "q"
    assert took < 0.25  # the event loop was never blocked waiting for the thread


@pytest.mark.part1
def test_sync_tools_are_supported(m):
    reg = m.ToolRegistry([m.Tool("up", "d", {"properties": {"s": {"type": "string"}}, "required": ["s"]},
                                 lambda s: s.upper())])
    assert run(reg.execute(call(m, "c", "up", s="ab")))["content"] == "AB"


@pytest.mark.part1
def test_registry_rejects_duplicates_and_lists_specs(m):
    reg, _ = make_registry(m)
    with pytest.raises(ValueError):
        reg.register(m.Tool("add", "again", {}, lambda: 1))
    assert [s["name"] for s in reg.specs()] == ["weather", "add"]
    assert set(reg.specs()[0]) == {"name", "description", "parameters"}
    assert reg.get("add").name == "add" and reg.get("zzz") is None


@pytest.mark.part1
def test_per_tool_timeout_beats_default(m):
    async def hang():
        await asyncio.Event().wait()

    reg = m.ToolRegistry([m.Tool("hang", "d", {}, hang, timeout=0.01), m.Tool("hang2", "d", {}, hang)])
    a = run(reg.execute(call(m, "c1", "hang"), default_timeout=30))
    assert a["is_error"] and "timed out after 0.01s" in a["content"]
    b = run(reg.execute(call(m, "c2", "hang2"), default_timeout=0.02))
    assert b["is_error"] and "timed out after 0.02s" in b["content"]


# ---------------------------------------------------------------- Part 2: the loop


@pytest.mark.part2
def test_final_answer_without_tools(m):
    reg, _ = make_registry(m)
    model = m.ScriptedModel([resp(m, "hello", tokens=5)])
    r = run(m.run_agent(model, reg, "hi"))
    assert (r.stop_reason, r.text, r.steps, r.tokens, r.completed) == ("final", "hello", 1, 5, True)
    assert [x["role"] for x in r.messages] == ["user", "assistant"]
    assert r.messages[0] == {"role": "user", "content": "hi"}


@pytest.mark.part2
def test_system_prompt_comes_first(m):
    reg, _ = make_registry(m)
    r = run(m.run_agent(m.ScriptedModel([resp(m, "ok")]), reg, "hi", system="be brief"))
    assert r.messages[0] == {"role": "system", "content": "be brief"} and r.messages[1]["role"] == "user"


@pytest.mark.part2
def test_tool_round_trip_transcript(m):
    reg, log = make_registry(m)
    model = m.ScriptedModel([
        resp(m, "checking", [call(m, "c1", "weather", city="SF")]),
        resp(m, "It is 21C in SF."),
    ])
    r = run(m.run_agent(model, reg, "weather in SF?"))
    assert r.stop_reason == "final" and r.text == "It is 21C in SF." and r.steps == 2
    assert [x["role"] for x in r.messages] == ["user", "assistant", "tool", "assistant"]
    assert r.messages[1]["tool_calls"] == [{"id": "c1", "name": "weather", "arguments": {"city": "SF"}}]
    assert r.messages[2]["tool_call_id"] == "c1" and not r.messages[2]["is_error"]
    assert log == [("weather", "SF")]
    # the model saw the tool result on its second turn, and its first view was not mutated afterwards
    assert len(model.seen[0]) == 1 and model.seen[1][-1]["tool_call_id"] == "c1"


@pytest.mark.part2
def test_errors_are_shown_to_the_model_and_the_loop_goes_on(m):
    reg, log = make_registry(m)
    model = m.ScriptedModel([
        resp(m, "", [call(m, "c1", "teleport")]),
        resp(m, "", [call(m, "c2", "weather", city=3)]),
        resp(m, "", [call(m, "c3", "weather", city="SF")]),
        resp(m, "done"),
    ])
    r = run(m.run_agent(model, reg, "go"))
    assert r.stop_reason == "final" and r.steps == 4
    assert [(n, ok) for n, _, ok in m.tool_trace(r.messages)] == [("teleport", False), ("weather", False), ("weather", True)]
    assert "unknown tool" in model.seen[1][-1]["content"]
    assert "invalid arguments" in model.seen[2][-1]["content"]
    assert log == [("weather", "SF")]


@pytest.mark.part2
def test_max_steps_stops_with_partial_work(m):
    reg, log = make_registry(m)
    model = m.ScriptedModel([resp(m, f"try {i}", [call(m, f"c{i}", "add", a=i, b=1)]) for i in range(10)])
    r = run(m.run_agent(model, reg, "loop", max_steps=3))
    assert (r.stop_reason, r.steps, r.completed) == ("max_steps", 3, False)
    assert len(model.seen) == 3  # the fourth call to the model never happens
    assert r.text == "try 2"  # the last thing the model said
    assert len(log) == 3 and m.check_transcript(r.messages) == []


@pytest.mark.part2
def test_the_model_may_be_async(m):
    reg, log = make_registry(m)
    script = m.ScriptedModel([resp(m, "", [call(m, "c1", "add", a=1, b=2)]), resp(m, "3")])

    async def amodel(messages):
        await asyncio.sleep(0)
        return script(messages)

    r = run(m.run_agent(amodel, reg, "go"))
    assert r.stop_reason == "final" and r.text == "3" and log == [("add", 1, 2)]


@pytest.mark.part2
@pytest.mark.edge
def test_max_steps_zero_never_calls_the_model(m):
    reg, _ = make_registry(m)
    model = m.ScriptedModel([])
    r = run(m.run_agent(model, reg, "x", max_steps=0))
    assert r.stop_reason == "max_steps" and r.steps == 0 and model.seen == [] and r.text == ""


@pytest.mark.part2
def test_a_script_that_runs_out_fails_loudly(m):
    reg, _ = make_registry(m)
    model = m.ScriptedModel([resp(m, "", [call(m, "c1", "add", a=1, b=1)])])
    with pytest.raises(RuntimeError, match="ran out"):
        run(m.run_agent(model, reg, "x"))


# ---------------------------------------------------------------- Part 3: several calls in one turn


async def _yields(n):
    for _ in range(n):
        await asyncio.sleep(0)


def make_probe(impl, name="probe", read_only=True, timeout=None):
    state = {"now": 0, "max": 0, "order": []}

    async def fn(tag, steps=3):
        state["now"] += 1
        state["max"] = max(state["max"], state["now"])
        await _yields(steps)
        state["order"].append(tag)
        state["now"] -= 1
        return tag

    schema = {"properties": {"tag": {"type": "string"}, "steps": {"type": "integer"}}, "required": ["tag"]}
    return impl.Tool(name, "probe", schema, fn, read_only=read_only, timeout=timeout), state


@pytest.mark.part3
def test_calls_in_one_turn_run_concurrently(m):
    tool, st = make_probe(m)
    model = m.ScriptedModel([resp(m, "", [call(m, f"c{i}", "probe", tag=f"t{i}") for i in range(3)]), resp(m, "ok")])
    r = run(m.run_agent(model, m.ToolRegistry([tool]), "go"))
    assert r.stop_reason == "final" and st["max"] == 3


@pytest.mark.part3
def test_results_are_matched_by_id_and_kept_in_call_order(m):
    tool, st = make_probe(m)
    calls = [call(m, "a", "probe", tag="slow", steps=9), call(m, "b", "probe", tag="mid", steps=4),
             call(m, "c", "probe", tag="fast", steps=1)]
    model = m.ScriptedModel([resp(m, "", calls), resp(m, "ok")])
    r = run(m.run_agent(model, m.ToolRegistry([tool]), "go"))
    assert st["order"] == ["fast", "mid", "slow"]  # they really finished in reverse
    tools = [x for x in r.messages if x["role"] == "tool"]
    assert [(x["tool_call_id"], x["content"]) for x in tools] == [("a", "slow"), ("b", "mid"), ("c", "fast")]
    assert m.check_transcript(r.messages) == []


@pytest.mark.part3
def test_one_failing_call_does_not_cancel_its_siblings(m):
    tool, st = make_probe(m)

    async def boom():
        await _yields(1)
        raise RuntimeError("db down")

    reg = m.ToolRegistry([tool, m.Tool("boom", "d", {}, boom)])
    calls = [call(m, "a", "probe", tag="x", steps=5), call(m, "b", "boom"), call(m, "c", "probe", tag="y", steps=5)]
    r = run(m.run_agent(m.ScriptedModel([resp(m, "", calls), resp(m, "ok")]), reg, "go"))
    tools = [x for x in r.messages if x["role"] == "tool"]
    assert [x["is_error"] for x in tools] == [False, True, False]
    assert "db down" in tools[1]["content"] and st["order"] == ["x", "y"]


@pytest.mark.part3
def test_a_hung_tool_times_out_without_holding_the_turn(m):
    async def hang():
        await asyncio.Event().wait()

    tool, st = make_probe(m)
    reg = m.ToolRegistry([tool, m.Tool("hang", "d", {}, hang, timeout=0.01)])
    calls = [call(m, "a", "hang"), call(m, "b", "probe", tag="y")]
    r = run(m.run_agent(m.ScriptedModel([resp(m, "", calls), resp(m, "ok")]), reg, "go", default_timeout=30))
    tools = [x for x in r.messages if x["role"] == "tool"]
    assert tools[0]["is_error"] and "timed out" in tools[0]["content"] and tools[1]["content"] == "y"
    assert r.stop_reason == "final"


@pytest.mark.part3
def test_default_timeout_applies_to_tools_without_their_own(m):
    async def hang():
        await asyncio.Event().wait()

    reg = m.ToolRegistry([m.Tool("hang", "d", {}, hang)])
    r = run(m.run_agent(m.ScriptedModel([resp(m, "", [call(m, "a", "hang")]), resp(m, "ok")]), reg, "go",
                        default_timeout=0.01))
    assert "timed out after 0.01s" in [x for x in r.messages if x["role"] == "tool"][0]["content"]


@pytest.mark.part3
def test_tools_with_side_effects_never_overlap_and_keep_call_order(m):
    tool, st = make_probe(m, name="write", read_only=False)
    calls = [call(m, f"c{i}", "write", tag=f"w{i}", steps=4 - i) for i in range(3)]
    r = run(m.run_agent(m.ScriptedModel([resp(m, "", calls), resp(m, "ok")]), m.ToolRegistry([tool]), "go"))
    assert st["max"] == 1 and st["order"] == ["w0", "w1", "w2"]
    assert [x["content"] for x in r.messages if x["role"] == "tool"] == ["w0", "w1", "w2"]


@pytest.mark.part3
def test_read_only_calls_still_overlap_next_to_a_serial_tool(m):
    read, rs = make_probe(m, name="read")
    write, ws = make_probe(m, name="write", read_only=False)
    calls = [call(m, "a", "write", tag="w1"), call(m, "b", "read", tag="r1"), call(m, "c", "write", tag="w2"),
             call(m, "d", "read", tag="r2")]
    run(m.run_agent(m.ScriptedModel([resp(m, "", calls), resp(m, "ok")]), m.ToolRegistry([read, write]), "go"))
    assert rs["max"] == 2 and ws["max"] == 1 and ws["order"] == ["w1", "w2"]


@pytest.mark.part3
def test_identical_call_repeated_stops_the_run(m):
    reg, log = make_registry(m)
    same = lambda i: resp(m, "", [call(m, f"c{i}", "add", a=1, b=2)])
    model = m.ScriptedModel([same(i) for i in range(10)])
    r = run(m.run_agent(model, reg, "go", repeat_limit=3))
    assert r.stop_reason == "repeated_call" and r.steps == 3
    assert len(log) == 2  # the third identical call is refused, not executed
    assert m.check_transcript(r.messages) == []  # ...but it still has an answer in the transcript
    assert r.messages[-1]["is_error"] and "not executed" in r.messages[-1]["content"]


@pytest.mark.part3
@pytest.mark.edge
def test_identical_calls_inside_one_turn_and_failed_calls_count_too(m):
    reg, log = make_registry(m)
    r = run(m.run_agent(m.ScriptedModel([resp(m, "", [call(m, f"c{i}", "add", a=1, b=1) for i in range(3)])]), reg, "go",
                        repeat_limit=3))
    assert r.stop_reason == "repeated_call" and log == [] and r.steps == 1  # counted per call, not per turn
    assert [x["is_error"] for x in r.messages if x["role"] == "tool"] == [True, True, True]
    assert m.check_transcript(r.messages) == []
    script = [resp(m, "", [call(m, f"c{i}", "teleport")]) for i in range(5)]
    r = run(m.run_agent(m.ScriptedModel(script), reg, "go", repeat_limit=3))
    assert r.stop_reason == "repeated_call" and r.steps == 3  # an unknown tool asked for again and again


@pytest.mark.part3
@pytest.mark.edge
def test_repeat_detection_ignores_argument_order_but_not_values(m):
    reg, log = make_registry(m)
    script = [resp(m, "", [call(m, "c1", "add", a=1, b=2)]), resp(m, "", [call(m, "c2", "add", b=2, a=1)]),
              resp(m, "", [call(m, "c3", "add", a=1, b=3)]), resp(m, "", [call(m, "c4", "add", a=1, b=3)]),
              resp(m, "end")]
    r = run(m.run_agent(m.ScriptedModel(script), reg, "go", repeat_limit=3))
    assert r.stop_reason == "final" and len(log) == 4  # (1,2) twice and (1,3) twice: nobody hit 3
    r2 = run(m.run_agent(m.ScriptedModel(script), make_registry(m)[0], "go", repeat_limit=2))
    assert r2.stop_reason == "repeated_call" and r2.steps == 2


@pytest.mark.part3
def test_token_budget_stops_before_the_next_model_call(m):
    reg, log = make_registry(m)
    model = m.ScriptedModel([resp(m, f"s{i}", [call(m, f"c{i}", "add", a=i, b=0)], tokens=60) for i in range(5)])
    r = run(m.run_agent(model, reg, "go", token_budget=100))
    assert (r.stop_reason, r.steps, r.tokens) == ("token_budget", 2, 120)
    assert len(model.seen) == 2 and len(log) == 2  # the 2nd response's calls did run
    assert r.text == "s1" and m.check_transcript(r.messages) == []


@pytest.mark.part3
@pytest.mark.edge
def test_step_limit_is_checked_before_the_budget_and_the_deadline(m):
    reg, _ = make_registry(m)
    r = run(m.run_agent(m.ScriptedModel([]), reg, "x", max_steps=0, token_budget=0, deadline=-1.0))
    assert r.stop_reason == "max_steps"
    r = run(m.run_agent(m.ScriptedModel([]), reg, "x", token_budget=0, deadline=-1.0))
    assert r.stop_reason == "token_budget"


@pytest.mark.part3
def test_deadline_stops_before_the_next_model_call(m):
    reg, log = make_registry(m)
    now = [0.0]

    def clock():
        return now[0]

    async def tick(n):
        now[0] += 10
        return n

    reg.register(m.Tool("tick", "d", {"properties": {"n": {"type": "integer"}}, "required": ["n"]}, tick))
    model = m.ScriptedModel([resp(m, f"s{i}", [call(m, f"c{i}", "tick", n=i)]) for i in range(5)])
    r = run(m.run_agent(model, reg, "go", deadline=25.0, clock=clock))
    assert (r.stop_reason, r.steps, r.text) == ("deadline", 3, "s2")  # 0, 10, 20 are before 25; 30 is not
    assert m.check_transcript(r.messages) == []


@pytest.mark.part3
def test_a_finish_tool_ends_the_run_with_its_answer(m):
    reg, log = make_registry(m)
    calls = [call(m, "a", "add", a=1, b=1), call(m, "b", "finish", answer="42"), call(m, "c", "add", a=2, b=2)]
    r = run(m.run_agent(m.ScriptedModel([resp(m, "thinking", calls), resp(m, "NEVER")]), reg, "go", finish_tool="finish"))
    assert (r.stop_reason, r.text, r.steps) == ("final", "42", 1)
    assert log == []  # nothing else in that turn ran
    tools = [x for x in r.messages if x["role"] == "tool"]
    assert [(x["tool_call_id"], x["is_error"]) for x in tools] == [("a", True), ("b", False), ("c", True)]
    assert "not executed" in tools[0]["content"] and m.check_transcript(r.messages) == []
    r = run(m.run_agent(m.ScriptedModel([resp(m, "fallback text", [call(m, "b", "finish")])]), reg, "go", finish_tool="finish"))
    assert r.text == "fallback text"  # no answer argument: the model's own text
    r = run(m.run_agent(m.ScriptedModel([resp(m, "x", [call(m, "b", "finish", answer="y")]), resp(m, "z")]), reg, "go"))
    assert r.stop_reason == "final" and r.steps == 2  # without finish_tool the name means nothing here (unknown tool)


@pytest.mark.part3
@pytest.mark.edge
def test_token_budget_is_a_ceiling_not_a_reason_to_discard_a_final_answer(m):
    reg, _ = make_registry(m)
    r = run(m.run_agent(m.ScriptedModel([resp(m, "answer", tokens=500)]), reg, "go", token_budget=100))
    assert r.stop_reason == "final" and r.text == "answer"
    r2 = run(m.run_agent(m.ScriptedModel([]), reg, "go", token_budget=0))
    assert r2.stop_reason == "token_budget" and r2.steps == 0


# ---------------------------------------------------------------- Part 4: assert on the transcript


@pytest.mark.part4
def test_tool_trace_lists_calls_with_outcome(m):
    reg, _ = make_registry(m)
    model = m.ScriptedModel([
        resp(m, "", [call(m, "a", "weather", city="SF"), call(m, "b", "nope")]),
        resp(m, "", [call(m, "c", "add", a=1, b=1)]),
        resp(m, "done"),
    ])
    r = run(m.run_agent(model, reg, "go"))
    assert m.tool_trace(r.messages) == [("weather", {"city": "SF"}, True), ("nope", {}, False), ("add", {"a": 1, "b": 1}, True)]


@pytest.mark.part4
def test_whole_transcript_equals_the_expected_one(m):
    reg, _ = make_registry(m)
    model = m.ScriptedModel([resp(m, "", [call(m, "c1", "add", a=2, b=3)], tokens=10), resp(m, "5", tokens=4)])
    r = run(m.run_agent(model, reg, "2+3?", system="calc"))
    assert r.messages == [
        {"role": "system", "content": "calc"},
        {"role": "user", "content": "2+3?"},
        {"role": "assistant", "content": "", "tool_calls": [{"id": "c1", "name": "add", "arguments": {"a": 2, "b": 3}}]},
        {"role": "tool", "tool_call_id": "c1", "name": "add", "content": "5", "is_error": False},
        {"role": "assistant", "content": "5", "tool_calls": []},
    ]
    assert r.tokens == 14


@pytest.mark.part4
def test_check_transcript_accepts_every_run_the_loop_produces(m):
    for limit in ("max_steps", "repeated_call", "final", "token_budget"):
        reg, _ = make_registry(m)
        if limit == "final":
            script = [resp(m, "", [call(m, "c1", "add", a=1, b=1), call(m, "c2", "nope")]), resp(m, "ok")]
            kw = {}
        else:
            script = [resp(m, "", [call(m, f"c{i}", "add", a=i % 2, b=0)], tokens=40) for i in range(12)]
            kw = {"max_steps": 4, "repeat_limit": 99} if limit == "max_steps" else \
                 {"token_budget": 100} if limit == "token_budget" else {"repeat_limit": 3}
        r = run(m.run_agent(m.ScriptedModel(script), reg, "go", **kw))
        assert r.stop_reason == limit and m.check_transcript(r.messages) == []


@pytest.mark.part4
def test_check_transcript_finds_broken_transcripts(m):
    user = {"role": "user", "content": "x"}
    asst = {"role": "assistant", "content": "", "tool_calls": [{"id": "a", "name": "t", "arguments": {}}]}
    res = {"role": "tool", "tool_call_id": "a", "name": "t", "content": "1", "is_error": False}
    assert m.check_transcript([user, asst, res]) == []
    assert any("no result" in p for p in m.check_transcript([user, asst]))
    assert any("unknown call id" in p for p in m.check_transcript([user, res]))
    assert any("2 results" in p for p in m.check_transcript([user, asst, res, res]))
    assert any("duplicate call id" in p for p in m.check_transcript([user, asst, res, asst, res]))
    assert any("no user" in p for p in m.check_transcript([asst, res]))
    assert m.check_transcript([user, asst, asst, res])  # a new assistant turn before the calls were answered
