from __future__ import annotations

import dataclasses
from dataclasses import dataclass, field
from typing import Literal

import pytest


@dataclass(frozen=True)
class Incident:
    service: str = field(metadata={"min_len": 1, "max_len": 40})
    severity: Literal["low", "medium", "high"]
    affected_users: int = field(metadata={"min": 0})
    summary: str = field(default="", metadata={"max_len": 200})
    confidence: float = field(default=0.5, metadata={"min": 0, "max": 1})
    tags: tuple[str, ...] = ()


@dataclass(frozen=True)
class Item:
    sku: str
    qty: int = field(metadata={"min": 1})


@dataclass(frozen=True)
class Order:
    id: str
    items: list[Item]
    note: str | None = None
    approver: Item | None = None


@dataclass(frozen=True)
class Window:
    start: int
    end: int

    def check(self):
        return [("end", "must be greater than start")] if self.end <= self.start else []


@dataclass(frozen=True)
class Plan:
    name: str
    windows: list[Window]


GOOD = {"service": "api", "severity": "high", "affected_users": 12}


class FakeModel:
    """Scripted: each entry is a ModelReply or a plain string (an ordinary end_turn answer)."""

    def __init__(self, impl, script):
        self.impl, self.script = impl, list(script)
        self.calls = []  # (messages copy, max_tokens)

    def complete(self, messages, max_tokens):
        self.calls.append(([dict(m) for m in messages], max_tokens))
        item = self.script.pop(0)
        return item if not isinstance(item, str) else self.impl.ModelReply(item)


def j(d):
    import json

    return json.dumps(d)


USER = [{"role": "user", "content": "Summarise the incident as JSON."}]


# ---------------------------------------------------------------- Part 1: extract JSON from model text


@pytest.mark.part1
def test_extracts_plain_fenced_and_chatty_output(impl):
    assert impl.extract_json('{"a": 1}') == {"a": 1}
    assert impl.extract_json('Sure! Here you go:\n```json\n{"a": [1, 2]}\n```\nAnything else?') == {"a": [1, 2]}
    assert impl.extract_json('```\n{"a": 1}\n```') == {"a": 1}
    assert impl.extract_json('The answer is {"a": {"b": "}"}} - done.') == {"a": {"b": "}"}}  # a brace inside a string
    assert impl.extract_json('Result: [1, 2, 3]') == [1, 2, 3]


@pytest.mark.part1
@pytest.mark.edge
def test_skips_broken_candidates_and_prefers_a_fenced_block(impl):
    assert impl.extract_json('I tried {oops} and {"a": 1} worked') == {"a": 1}
    assert impl.extract_json('first {"a": 1}\n```json\n{"b": 2}\n```') == {"b": 2}
    assert impl.extract_json('```python\nprint(1)\n```\nthen {"c": 3}') == {"c": 3}


@pytest.mark.part1
@pytest.mark.edge
def test_no_json_and_non_json_literals_are_rejected_without_eval(impl):
    for text in ["", "no braces here", "{'a': None}", '{"a": NaN}', '{"a": 1', "__import__('os').system('true')", "42", '"just a string"']:
        with pytest.raises(impl.NoJsonFound):
            impl.extract_json(text)
    with pytest.raises(ValueError):  # NoJsonFound is a ValueError
        impl.extract_json("x")


# ---------------------------------------------------------------- Part 2: validate into typed objects


@pytest.mark.part2
def test_parse_builds_a_frozen_typed_object_with_defaults(impl):
    inc = impl.parse(Incident, GOOD)
    assert isinstance(inc, Incident) and inc.service == "api" and inc.confidence == 0.5 and inc.tags == ()
    with pytest.raises(dataclasses.FrozenInstanceError):
        inc.service = "x"
    full = impl.parse(Incident, {**GOOD, "tags": ["a", "b"], "confidence": 1, "summary": "s"})
    assert full.tags == ("a", "b") and full.confidence == 1.0 and isinstance(full.confidence, float)


def paths(impl, cls, data):
    with pytest.raises(impl.ValidationError) as e:
        impl.parse(cls, data)
    return {x.path: x.message for x in e.value.errors}


@pytest.mark.part2
def test_every_problem_is_reported_at_once_with_field_and_rule(impl):
    got = paths(impl, Incident, {"severity": "urgent", "affected_users": -3, "confidence": 2, "extra": 1})
    assert set(got) == {"service", "severity", "affected_users", "confidence", "extra"}
    assert "high" in got["severity"] and "0" in got["affected_users"] and "1" in got["confidence"]
    assert all(m for m in got.values())


@pytest.mark.part2
@pytest.mark.edge
def test_type_strictness(impl):
    assert set(paths(impl, Incident, {**GOOD, "affected_users": "12"})) == {"affected_users"}  # no silent coercion
    assert set(paths(impl, Incident, {**GOOD, "affected_users": True})) == {"affected_users"}  # bool is not an int
    assert set(paths(impl, Incident, {**GOOD, "affected_users": 1.5})) == {"affected_users"}
    assert set(paths(impl, Incident, {**GOOD, "service": ""})) == {"service"}
    assert set(paths(impl, Incident, {**GOOD, "service": "x" * 41})) == {"service"}
    assert set(paths(impl, Incident, {**GOOD, "tags": "a"})) == {"tags"}
    assert set(paths(impl, Incident, {**GOOD, "tags": ["a", 2]})) == {"tags[1]"}
    assert set(paths(impl, Incident, [1, 2])) == {""}  # the top level must be an object
    assert set(paths(impl, Incident, {**GOOD, "confidence": None})) == {"confidence"}  # null is not "absent"


@pytest.mark.part2
def test_unknown_fields_are_rejected_not_dropped(impl):
    got = paths(impl, Incident, {**GOOD, "severity_note": "x"})
    assert list(got) == ["severity_note"]


# ---------------------------------------------------------------- Part 3: the repair loop


@pytest.mark.part3
def test_valid_first_answer_costs_one_call_and_leaves_the_input_alone(impl):
    m = FakeModel(impl, ["Here:\n```json\n" + j(GOOD) + "\n```"])
    msgs = [dict(x) for x in USER]
    res = impl.structured_call(m, msgs, Incident)
    assert isinstance(res.value, Incident) and res.attempts == 1 and len(m.calls) == 1
    assert msgs == USER  # the caller's list is not mutated


@pytest.mark.part3
def test_validation_error_goes_back_to_the_model_and_the_second_answer_wins(impl):
    bad = {**GOOD, "severity": "urgent", "affected_users": -1}
    m = FakeModel(impl, [j(bad), j(GOOD)])
    res = impl.structured_call(m, USER, Incident)
    assert res.attempts == 2 and res.value.severity == "high"
    seen = m.calls[1][0]
    assert [x["role"] for x in seen] == ["user", "assistant", "user"]
    assert seen[1]["content"] == j(bad)  # its own bad answer is in the conversation
    fb = seen[2]["content"]
    assert "severity" in fb and "affected_users" in fb and "high" in fb  # fields and rules, not just "invalid"
    assert len(fb) < 600
    assert res.messages == seen  # the messages as sent for the last call; the accepted answer is not appended


@pytest.mark.part3
def test_text_without_json_is_also_repaired(impl):
    m = FakeModel(impl, ["I could not find any incident.", j(GOOD)])
    assert impl.structured_call(m, USER, Incident).attempts == 2
    assert "JSON" in m.calls[1][0][-1]["content"]


@pytest.mark.part3
def test_gives_up_after_max_repairs_with_the_history(impl):
    bad = j({"severity": "x"})
    m = FakeModel(impl, [bad] * 5)
    with pytest.raises(impl.StructuredOutputError) as e:
        impl.structured_call(m, USER, Incident, max_repairs=2)
    assert len(m.calls) == 3 and e.value.attempts == 3  # 1 try + 2 repairs
    assert isinstance(e.value.last_error, impl.ValidationError)
    m0 = FakeModel(impl, [bad])
    with pytest.raises(impl.StructuredOutputError):
        impl.structured_call(m0, USER, Incident, max_repairs=0)
    assert len(m0.calls) == 1


@pytest.mark.part3
def test_a_refusal_is_not_retried_and_not_parsed(impl):
    m = FakeModel(impl, [impl.ModelReply("I can't help with that.", "refusal"), j(GOOD)])
    with pytest.raises(impl.Refused) as e:
        impl.structured_call(m, USER, Incident)
    assert "can't help" in e.value.text and len(m.calls) == 1


@pytest.mark.part3
def test_truncated_output_is_never_parsed_and_the_retry_gets_more_room(impl):
    cut = impl.ModelReply(j(GOOD), "max_tokens")  # looks complete, but the model was stopped: do not trust it
    m = FakeModel(impl, [cut, j(GOOD)])
    res = impl.structured_call(m, USER, Incident, max_tokens=100)
    assert res.attempts == 2
    assert [c[1] for c in m.calls] == [100, 200]
    assert "cut off" in m.calls[1][0][-1]["content"]
    m2 = FakeModel(impl, [impl.ModelReply('{"service": "ap', "max_tokens")] * 3)
    with pytest.raises(impl.StructuredOutputError):
        impl.structured_call(m2, USER, Incident, max_repairs=2, max_tokens=10)
    assert [c[1] for c in m2.calls] == [10, 20, 40]


# ---------------------------------------------------------------- Part 4: nested types, error paths, hardening


@pytest.mark.part4
def test_nested_objects_lists_and_optionals(impl):
    o = impl.parse(Order, {"id": "o1", "items": [{"sku": "a", "qty": 2}, {"sku": "b", "qty": 1}]})
    assert isinstance(o.items[1], Item) and o.note is None and o.approver is None
    o2 = impl.parse(Order, {"id": "o1", "items": [], "note": "hi", "approver": {"sku": "z", "qty": 5}})
    assert o2.note == "hi" and isinstance(o2.approver, Item)


@pytest.mark.part4
def test_error_paths_point_into_nested_data(impl):
    got = paths(impl, Order, {"id": 7, "items": [{"sku": "a", "qty": 1}, {"sku": "b", "qty": 0, "color": "red"}, {"qty": 1}],
                              "approver": {"sku": "z"}})
    assert set(got) == {"id", "items[1].qty", "items[1].color", "items[2].sku", "approver.qty"}
    assert set(paths(impl, Order, {"id": "o", "items": {"sku": "a"}})) == {"items"}
    assert set(paths(impl, Order, {"id": "o", "items": [3]})) == {"items[0]"}


@pytest.mark.part4
def test_feedback_names_nested_paths_and_is_capped(impl):
    many = {"id": "o", "items": [{"sku": 1, "qty": 0}] * 20}
    with pytest.raises(impl.ValidationError) as e:
        impl.parse(Order, many)
    text = impl.feedback(e.value)
    assert "items[0].sku" in text and "more" in text
    assert text.count("\n") <= impl.MAX_FEEDBACK_ERRORS + 3  # a bounded repair message, not 40 lines
    m = FakeModel(impl, [j(many), j({"id": "o", "items": [{"sku": "a", "qty": 1}]})])
    assert impl.structured_call(m, USER, Order).value.items[0].sku == "a"


@pytest.mark.part4
def test_cross_field_rules_run_after_the_fields_are_valid(impl):
    ok = impl.parse(Plan, {"name": "p", "windows": [{"start": 1, "end": 5}]})
    assert ok.windows[0].end == 5
    got = paths(impl, Plan, {"name": "p", "windows": [{"start": 1, "end": 5}, {"start": 7, "end": 7}]})
    assert list(got) == ["windows[1].end"] and "greater" in got["windows[1].end"]
    assert set(paths(impl, Plan, {"name": "p", "windows": [{"start": 9}]})) == {"windows[0].end"}  # a missing field: check() never runs
    assert "required" in paths(impl, Plan, {"name": "p", "windows": [{"start": 9}]})["windows[0].end"]


@pytest.mark.part2
@pytest.mark.edge
def test_non_finite_numbers_are_rejected(impl):
    data = impl.extract_json('{"service": "a", "severity": "low", "affected_users": 1, "confidence": 1e999}')
    assert set(paths(impl, Incident, data)) == {"confidence"}


@pytest.mark.part4
@pytest.mark.edge
def test_hostile_text_cannot_reach_business_logic_or_execute(impl, tmp_path):
    marker = tmp_path / "pwned"
    evil = f'__import__("pathlib").Path("{marker}").write_text("x")'
    with pytest.raises(impl.NoJsonFound):
        impl.extract_json(evil)
    got = impl.extract_json('{"service": "api", "severity": "high", "affected_users": 1, "__class__": "x"}')
    assert set(paths(impl, Incident, got)) == {"__class__"}  # reaches parse as data, and parse rejects it
    assert not marker.exists()
    deep = "[" * 100_000 + "]" * 100_000
    with pytest.raises(impl.NoJsonFound):  # nesting the decoder cannot handle counts as "not JSON", never RecursionError
        impl.extract_json(deep)
    m = FakeModel(impl, [deep, j(GOOD)])
    assert impl.structured_call(m, USER, Incident).attempts == 2  # and the repair loop carries on
    m2 = FakeModel(impl, ["[" * 100_000] * 3)
    with pytest.raises(impl.StructuredOutputError):
        impl.structured_call(m2, USER, Incident)
