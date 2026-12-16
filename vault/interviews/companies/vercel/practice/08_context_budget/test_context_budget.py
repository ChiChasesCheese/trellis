from __future__ import annotations

import random

import pytest

C = len  # token count = characters, so budgets are easy to reason about; each message also costs PER_MESSAGE


def sysm(n=10):
    return {"role": "system", "content": "s" * n}


def user(n=10, tag="u"):
    return {"role": "user", "content": tag * n}


def asst(n=10, tag="a"):
    return {"role": "assistant", "content": tag * n}


def call(cid, n=0, args=None):
    return {"role": "assistant", "content": "c" * n, "tool_calls": [{"id": cid, "name": "grep", "args": args or {"q": cid}}]}


def result(cid, n=10, text=None):
    return {"role": "tool", "tool_call_id": cid, "content": text if text is not None else "r" * n}


def toks(impl, msgs):
    return sum(impl.message_tokens(m, C) for m in msgs)


class Store:
    def __init__(self):
        self.items = {}

    def put(self, content):
        h = f"res-{len(self.items) + 1}"
        self.items[h] = content
        return h


def history():
    return [sysm(), user(10, "1"), asst(10, "1"), user(10, "2"), call("c1"), result("c1", 20), asst(10, "2"), user(10, "3")]


# ---------------------------------------------------------------- Part 1: groups and dropping the oldest


@pytest.mark.part1
def test_a_tool_call_and_all_its_results_form_one_group(impl):
    m = [user(), {"role": "assistant", "content": "", "tool_calls": [{"id": "a", "name": "x", "args": {}}, {"id": "b", "name": "y", "args": {}}]},
         result("a"), result("b"), asst(), call("c")]  # the last call has no result yet: allowed
    groups = impl.group_messages(m)
    assert [len(g) for g in groups] == [1, 3, 1, 1]
    with pytest.raises(ValueError):
        impl.group_messages([user(), result("zzz")])
    with pytest.raises(ValueError):
        impl.group_messages([call("a"), asst(), result("a")])  # a result separated from its call by another message


@pytest.mark.part1
def test_message_tokens_count_content_tool_calls_and_framing(impl):
    plain = {"role": "user", "content": "abcd"}
    assert impl.message_tokens(plain, C) == impl.PER_MESSAGE + 4
    with_call = call("c1", 0, {"query": "x" * 50})
    assert impl.message_tokens(with_call, C) > impl.message_tokens({"role": "assistant", "content": ""}, C) + 50  # args count
    assert impl.estimate_tokens("") == 0


@pytest.mark.part1
def test_nothing_changes_when_it_already_fits_and_the_input_is_not_mutated(impl):
    h = history()
    snapshot = [dict(m) for m in h]
    res = impl.fit(h, 10_000, count=C)
    assert res.messages == snapshot and res.dropped == [] and res.tokens == toks(impl, h)
    assert h == snapshot and res.messages is not h


@pytest.mark.part1
def test_oldest_groups_go_first_and_order_is_kept(impl):
    h = history()
    total = toks(impl, h)
    res = impl.fit(h, total - 1, count=C)  # one token short: exactly the oldest droppable group (user "1") goes
    assert [m["content"][0] for m in res.dropped] == ["1"] and res.dropped[0]["role"] == "user"
    assert res.messages == [m for m in h if m not in res.dropped]
    assert res.tokens == toks(impl, res.messages) <= total - 1
    res2 = impl.fit(h, total - 40, count=C)
    kept = res2.messages
    assert kept[0]["role"] == "system" and kept[-1] == h[-1]
    dropped_idx = [h.index(m) for m in res2.dropped]
    assert dropped_idx == list(range(1, 1 + len(dropped_idx)))  # a contiguous run right after the system prompt


@pytest.mark.part1
def test_a_tool_call_and_its_result_are_dropped_together_or_kept_together(impl):
    h = [sysm(), user(10, "1"), call("c1"), result("c1", 30), asst(10, "1"), user(10, "2")]
    tool_pair = toks(impl, [h[2], h[3]])
    # room for the call alone would be enough if pairs could be split; they cannot
    budget = toks(impl, h) - impl.message_tokens(h[1], C) - impl.message_tokens(h[3], C) - 1
    res = impl.fit(h, budget, count=C)
    ids_kept = {m.get("tool_call_id") for m in res.messages if m["role"] == "tool"}
    calls_kept = {c["id"] for m in res.messages for c in m.get("tool_calls") or []}
    assert ids_kept == calls_kept  # never one without the other
    assert tool_pair > 0 and ("c1" not in calls_kept)


@pytest.mark.part1
def test_system_prompt_and_the_last_user_turn_are_never_dropped(impl):
    h = [sysm(), user(10, "1"), asst(10, "1"), user(10, "2"), call("c9"), result("c9", 10), asst(10, "2")]
    pinned = [h[0]] + h[3:]
    res = impl.fit(h, toks(impl, pinned), count=C)  # exactly the pinned part fits
    assert res.messages == pinned and len(res.dropped) == 2
    with pytest.raises(impl.BudgetError) as e:
        impl.fit(h, toks(impl, pinned) - 1, count=C)
    assert e.value.needed == toks(impl, pinned) and e.value.available == toks(impl, pinned) - 1


# ---------------------------------------------------------------- Part 2: reserving room and the property test


@pytest.mark.part1
def test_output_and_tool_definitions_come_out_of_the_budget(impl):
    h = history()
    total = toks(impl, h)
    assert impl.fit(h, total + 300, count=C, reserve_output=300).dropped == []
    res = impl.fit(h, total + 300, count=C, reserve_output=300 + 1)
    assert res.dropped and res.tokens <= total - 1 + 0
    res2 = impl.fit(h, total + 500, count=C, reserve_output=200, tools_tokens=301)
    assert res2.dropped and res2.tokens <= total - 1


@pytest.mark.part1
def test_the_default_estimate_is_on_the_safe_side(impl):
    for text in ["hello world", "x" * 1000, "你好" * 300, "def f(x):\n    return x * 2\n" * 40]:
        assert impl.estimate_tokens(text) >= len(text) / 4
    assert impl.estimate_tokens("a") >= 1


def random_history(rng):
    msgs = [sysm(rng.randint(1, 60))] if rng.random() < 0.9 else []
    n = 0
    for _ in range(rng.randint(1, 12)):
        msgs.append(user(rng.randint(1, 60), "u"))
        for _ in range(rng.randint(0, 3)):
            r = rng.random()
            if r < 0.5:
                cids = [f"c{n}-{k}" for k in range(rng.randint(1, 3))]
                n += 1
                msgs.append({"role": "assistant", "content": "x" * rng.randint(0, 20),
                             "tool_calls": [{"id": c, "name": "t", "args": {"k": "v" * rng.randint(0, 30)}} for c in cids]})
                msgs.extend(result(c, rng.randint(1, 120)) for c in cids)
            else:
                msgs.append(asst(rng.randint(1, 60)))
    if rng.random() < 0.3 and len(msgs) > 2:  # an earlier fit left a summary right after the system prompt
        at = 1 if msgs[0]["role"] == "system" else 0
        msgs.insert(at, {"role": "user", "content": "sum" * rng.randint(1, 10), "summary": True})
    if rng.random() < 0.3 and len(msgs) > 3 and any(i > 0 and m["role"] == "user" for i, m in enumerate(msgs)):  # a system reminder in the middle of the history
        spots = [i for i, m in enumerate(msgs) if i > 0 and m["role"] == "user"]  # between turns, never inside a tool group
        msgs.insert(rng.choice(spots), sysm(rng.randint(1, 20)))
    for i, m in enumerate(msgs):
        m["content"] += f"#{i}"  # every message distinct, so membership tests are exact
    return msgs


def real_users(h):
    return [i for i, m in enumerate(h) if m["role"] == "user" and not m.get("summary")]


def is_subsequence(small, big):
    it = iter(big)
    return all(any(x == y for y in it) for x in small)


@pytest.mark.part2
@pytest.mark.edge
def test_property_the_result_always_fits_keeps_pins_and_stays_consistent(impl):
    rng = random.Random(7)
    fitted = 0
    for _ in range(300):
        h = random_history(rng)
        full = toks(impl, h)
        budget = rng.randint(1, full + 20)
        try:
            res = impl.fit(h, budget, count=C)
        except impl.BudgetError as e:
            assert e.needed > e.available
            continue
        fitted += 1
        out = res.messages
        assert res.tokens == toks(impl, out) <= budget
        assert is_subsequence(out, h)  # order preserved, nothing invented
        assert len(res.dropped) + len(out) == len(h)
        systems = [m for m in h if m["role"] == "system"]
        assert [m for m in out if m["role"] == "system"] == systems  # all of them, wherever they sit
        last_user = real_users(h)[-1]
        assert out[len(out) - (len(h) - last_user):] == h[last_user:]  # the last user turn is whole
        called = {c["id"] for m in out for c in m.get("tool_calls") or []}
        answered = {m["tool_call_id"] for m in out if m["role"] == "tool"}
        assert answered <= called  # no orphan result
        for m in out:
            for c in m.get("tool_calls") or []:
                n_before = sum(1 for x in h if x["role"] == "tool" and x["tool_call_id"] == c["id"])
                n_after = sum(1 for x in out if x["role"] == "tool" and x["tool_call_id"] == c["id"])
                assert n_before == n_after  # a call keeps every one of its results
        if res.dropped:
            idx = sorted(h.index(m) for m in res.dropped)
            non_sys = [i for i, m in enumerate(h) if m["role"] != "system" and i < last_user]
            # (the dropped ones are a prefix of the droppable messages, in order)
            assert idx == non_sys[: len(idx)]  # only the oldest are gone
    assert fitted > 100


def long_turn(n_groups):
    h = [sysm(), user(10, "1"), asst(10, "1"), user(10, "2")]
    for k in range(n_groups):
        h += [call(f"c{k}", 0, {"i": k}), result(f"c{k}", 40)]
    return h


@pytest.mark.part2
def test_one_long_agent_turn_drops_the_oldest_tool_groups_inside_it(impl):
    h = long_turn(30)  # one real user message, thirty tool steps
    budget = toks(impl, h) // 2
    with pytest.raises(impl.BudgetError):
        impl.fit(h, budget, count=C)  # by default the whole current turn is pinned
    res = impl.fit(h, budget, count=C, keep_recent=3)
    assert res.tokens == toks(impl, res.messages) <= budget
    assert res.messages[0]["role"] == "system" and res.messages[1:2] == [h[3]]  # the user message of this turn stays
    assert res.messages[-6:] == h[-6:]  # the last three call/result groups stay whole
    kept_calls = [c["id"] for m in res.messages for c in m.get("tool_calls") or []]
    assert kept_calls == sorted(kept_calls, key=lambda x: int(x[1:])) and kept_calls[-3:] == ["c27", "c28", "c29"]
    assert {m["tool_call_id"] for m in res.messages if m["role"] == "tool"} == set(kept_calls)  # pairs intact
    assert [m for m in h if m in res.dropped] == res.dropped  # dropped in original order, oldest first


@pytest.mark.part2
def test_keep_recent_never_breaks_the_floor(impl):
    h = long_turn(10)
    floor = toks(impl, [h[0], h[3]] + h[-4:])
    assert impl.fit(h, floor, count=C, keep_recent=2).messages == [h[0], h[3]] + h[-4:]
    with pytest.raises(impl.BudgetError) as e:
        impl.fit(h, floor - 1, count=C, keep_recent=2)
    assert e.value.needed == floor


@pytest.mark.part2
@pytest.mark.edge
def test_a_summary_from_an_earlier_fit_is_not_the_last_user_message(impl):
    summary = {"role": "user", "content": "sum" * 3, "summary": True}
    h = [sysm(), summary, asst(10), call("c1"), result("c1", 500), call("c2"), result("c2", 10)]
    last_group = toks(impl, [h[0]] + h[-2:])
    res = impl.fit(h, last_group, count=C)  # no real user message: only the last group (and system) is pinned
    assert res.messages == [h[0]] + h[-2:] and h[1] in res.dropped


@pytest.mark.part2
@pytest.mark.edge
def test_property_with_a_long_turn_window(impl):
    rng = random.Random(11)
    checked = 0
    for _ in range(300):
        h = random_history(rng)
        budget = rng.randint(1, toks(impl, h) + 20)
        try:
            res = impl.fit(h, budget, count=C, keep_recent=2)
        except impl.BudgetError:
            continue
        checked += 1
        out = res.messages
        assert res.tokens == toks(impl, out) <= budget and is_subsequence(out, h)
        assert [m for m in out if m["role"] == "system"] == [m for m in h if m["role"] == "system"]
        assert h[real_users(h)[-1]] in out and out[-1] == h[-1]
        called = {c["id"] for m in out for c in m.get("tool_calls") or []}
        assert {m["tool_call_id"] for m in out if m["role"] == "tool"} <= called
    assert checked > 100


# ---------------------------------------------------------------- Part 3: big tool results become a handle and a summary


def big_log():
    return "ERROR build failed in step 3\n" + "line of log output\n" * 2000


@pytest.mark.part3
def test_a_big_result_is_replaced_by_a_handle_and_a_summary_line(impl):
    store = Store()
    log = big_log()
    h = [sysm(), user(10), call("c1"), result("c1", text=log), asst(10), user(10, "2")]
    res = impl.fit(h, 5000, count=C, max_result_tokens=500, store=store)
    tool = [m for m in res.messages if m["role"] == "tool"][0]
    assert tool["tool_call_id"] == "c1"  # still answers its call
    assert res.replaced == ["res-1"] and store.items["res-1"] == log  # the full text is kept elsewhere
    assert tool["content"] == f"[result stored as res-1: ERROR build failed in step 3 ({len(log)} chars, 2001 lines)]"
    assert impl.placeholder("h", "\n\n  first real line  \nsecond\n") == "[result stored as h: first real line (29 chars, 4 lines)]"
    assert impl.placeholder("h", "") == "[result stored as h:  (0 chars, 0 lines)]"
    assert res.dropped == [] and res.tokens <= 5000  # replacing was enough: nothing had to be dropped
    assert h[3]["content"] == log  # the input is untouched


@pytest.mark.part3
def test_small_results_stay_and_replacement_applies_inside_the_latest_turn(impl):
    store = Store()
    h = [sysm(), user(10), call("c1"), result("c1", 50), call("c2"), result("c2", text=big_log())]  # all after the last user message
    res = impl.fit(h, 10_000, count=C, max_result_tokens=500, store=store)
    contents = {m["tool_call_id"]: m["content"] for m in res.messages if m["role"] == "tool"}
    assert contents["c1"] == "r" * 50 and "res-1" in contents["c2"] and len(store.items) == 1


@pytest.mark.part3
def test_several_big_results_are_stored_in_message_order(impl):
    store = Store()
    h = [sysm(), user(10), call("c1"), result("c1", text="first\n" + "x" * 900), call("c2"), result("c2", text="second\n" + "y" * 900)]
    res = impl.fit(h, 5000, count=C, max_result_tokens=100, store=store)
    assert res.replaced == ["res-1", "res-2"] and store.items["res-1"].startswith("first") and store.items["res-2"].startswith("second")


@pytest.mark.part3
def test_replacing_twice_does_not_store_twice(impl):
    store = Store()
    h = [sysm(), user(10), call("c1"), result("c1", text=big_log())]
    first = impl.fit(h, 5000, count=C, max_result_tokens=500, store=store)
    again = impl.fit(first.messages, 5000, count=C, max_result_tokens=500, store=store)
    assert len(store.items) == 1 and again.messages == first.messages and again.replaced == []
    with pytest.raises(ValueError):
        impl.fit(h, 5000, count=C, max_result_tokens=500)  # a limit without a store has nowhere to put the text


@pytest.mark.part3
@pytest.mark.edge
def test_replacement_comes_before_dropping_and_a_pinned_giant_no_longer_blows_the_budget(impl):
    store = Store()
    h = [sysm(), user(10, "1"), asst(10), user(10, "2"), call("c1"), result("c1", text=big_log())]
    with pytest.raises(impl.BudgetError):
        impl.fit(h, 400, count=C)  # raw, the pinned turn alone is far over budget
    roomy = impl.fit(h, 10_000, count=C, max_result_tokens=100, store=Store())
    budget = roomy.tokens - toks(impl, h[1:3])  # exactly the old exchange has to go
    res = impl.fit(h, budget, count=C, max_result_tokens=100, store=store)
    assert res.tokens <= budget and [m["role"] for m in res.dropped] == ["user", "assistant"]
    assert res.messages[-1]["role"] == "tool" and "res-1" in res.messages[-1]["content"]


# ---------------------------------------------------------------- Part 4: a pluggable summariser for dropped spans


@pytest.mark.part4
def test_the_summariser_sees_exactly_the_dropped_messages_once(impl):
    seen = []

    def summarise(dropped):
        seen.append(list(dropped))
        return "earlier: " + ", ".join(m["role"] for m in dropped)

    h = history()
    res = impl.fit(h, toks(impl, h) - 30, count=C, summarizer=summarise, summary_budget=80)
    assert len(seen) == 1 and seen[0] == res.dropped and res.dropped
    summary = [m for m in res.messages if m.get("summary")]
    assert len(summary) == 1 and summary[0]["content"].startswith("earlier: user")
    assert res.messages[0]["role"] == "system" and res.messages[1] is summary[0]  # right after the system prompt
    assert res.tokens == toks(impl, res.messages) <= toks(impl, h) - 30  # the summary is paid for from the budget


@pytest.mark.part4
def test_the_summary_is_cut_to_its_budget_and_skipped_when_nothing_was_dropped(impl):
    called = []
    h = history()
    ok = impl.fit(h, 10_000, count=C, summarizer=lambda d: called.append(d) or "x")
    assert called == [] and not any(m.get("summary") for m in ok.messages)
    res = impl.fit(h, toks(impl, h) - 30, count=C, summarizer=lambda d: "z" * 5000, summary_budget=60)
    s = [m for m in res.messages if m.get("summary")][0]
    assert impl.message_tokens(s, C) <= 60 and s["content"] == "z" * (60 - impl.PER_MESSAGE)
    assert res.tokens <= toks(impl, h) - 30


@pytest.mark.part4
@pytest.mark.edge
def test_no_room_for_a_summary_means_no_summary_not_an_error(impl):
    h = history()
    pinned = [h[0]] + h[-1:]
    called = []
    res = impl.fit(h, toks(impl, pinned), count=C, summarizer=lambda d: called.append(d) or "anything")
    assert res.messages == pinned and not any(m.get("summary") for m in res.messages)
    assert called == [] and res.dropped  # messages were dropped, but with no room for a summary the summariser is not called


@pytest.mark.part4
def test_a_second_fit_folds_the_old_summary_into_the_new_one(impl):
    sums = []

    def summarise(dropped):
        sums.append([m.get("summary", False) for m in dropped])
        return f"summary #{len(sums)}"

    h = history()
    first = impl.fit(h, toks(impl, h) - 30, count=C, summarizer=summarise, summary_budget=60)
    grown = first.messages + [asst(10, "4"), user(10, "4")]
    second = impl.fit(grown, first.tokens + 5, count=C, summarizer=summarise, summary_budget=60)
    assert any(sums[1])  # the first summary was among the dropped and went into the new summary
    assert sum(1 for m in second.messages if m.get("summary")) == 1
