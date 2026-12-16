from __future__ import annotations

import json
import random

import pytest


def sse_all(impl, data: bytes, chunks=None):
    p = impl.SSEParser()
    out = []
    for c in (chunks if chunks is not None else [data]):
        out += p.feed(c)
    out += p.close()
    return out, p


def split_at(data: bytes, cuts):
    cuts = sorted(set(cuts))
    return [data[a:b] for a, b in zip([0] + cuts, cuts + [len(data)])]


def every_split(data: bytes):
    """All two-way splits, byte-at-a-time, and a few seeded random chunkings."""
    yield [data]
    for i in range(1, len(data)):
        yield [data[:i], data[i:]]
    yield [data[i:i + 1] for i in range(len(data))]
    rnd = random.Random(7)
    for _ in range(25):
        yield split_at(data, [rnd.randrange(1, len(data)) for _ in range(rnd.randrange(1, 8))])


def ev(e):
    return (e.event, e.data, e.id)


# ---------------------------------------------------------------- Part 1: SSE


@pytest.mark.part1
def test_basic_frames(impl):
    evs, _ = sse_all(impl, b"data: hello\n\ndata: world\n\n")
    assert [ev(e) for e in evs] == [("message", "hello", None), ("message", "world", None)]


@pytest.mark.part1
def test_event_name_id_and_retry(impl):
    evs, p = sse_all(impl, b"event: ping\nid: 7\nretry: 1500\ndata: x\n\ndata: y\n\n")
    assert [(e.event, e.data, e.id, e.retry) for e in evs] == [("ping", "x", "7", 1500), ("message", "y", "7", None)]
    assert p.last_event_id == "7"  # the id sticks until another one arrives


@pytest.mark.part1
def test_multi_line_data_is_joined_with_newline(impl):
    evs, _ = sse_all(impl, b"data: a\ndata: b\ndata:\ndata: d\n\n")
    assert [e.data for e in evs] == ["a\nb\n\nd"]


@pytest.mark.part1
def test_comments_and_unknown_fields_and_empty_frames_are_skipped(impl):
    raw = b": keep-alive\n\nfoo: bar\n\ndata: a\n: another comment\n\n\n\nevent: x\n\n"
    evs, _ = sse_all(impl, raw)
    assert [e.data for e in evs] == ["a"]  # a frame with no data line dispatches nothing


@pytest.mark.part1
def test_only_one_leading_space_is_removed_and_colon_is_optional(impl):
    evs, _ = sse_all(impl, b"data:no space\n\ndata:  two spaces\n\ndata\n\ndata: a:b\n\n")
    assert [e.data for e in evs] == ["no space", " two spaces", "", "a:b"]


@pytest.mark.part1
def test_all_line_endings(impl):
    for nl in (b"\n", b"\r\n", b"\r"):
        evs, _ = sse_all(impl, b"data: a" + nl + b"data: b" + nl + nl + b"data: c" + nl + nl)
        assert [e.data for e in evs] == ["a\nb", "c"], nl


@pytest.mark.part1
def test_an_incomplete_frame_waits_for_the_rest(impl):
    p = impl.SSEParser()
    assert p.feed(b"data: hel") == []
    assert p.feed(b"lo\n") == []
    assert [e.data for e in p.feed(b"\n")] == ["hello"]


@pytest.mark.part1
@pytest.mark.edge
def test_multibyte_characters_split_across_chunks(impl):
    data = "data: 你好，世界 🙂\n\n".encode()
    cut = data.index("好".encode()) + 1  # inside a 3-byte character
    evs, _ = sse_all(impl, data, [data[:cut], data[cut:]])
    assert [e.data for e in evs] == ["你好，世界 🙂"]


@pytest.mark.part1
@pytest.mark.edge
def test_crlf_split_between_the_cr_and_the_lf(impl):
    evs, _ = sse_all(impl, b"data: a\r\n\r\n", [b"data: a\r", b"\n\r", b"\n"])
    assert [e.data for e in evs] == ["a"]  # not two blank lines


@pytest.mark.part1
@pytest.mark.edge
def test_final_frame_without_the_closing_blank_line(impl):
    evs, _ = sse_all(impl, b"data: a\n\ndata: b")
    assert [e.data for e in evs] == ["a", "b"]
    evs, _ = sse_all(impl, b"data: a\n\ndata: b\n")
    assert [e.data for e in evs] == ["a", "b"]
    assert sse_all(impl, b"")[0] == []


@pytest.mark.part1
def test_every_chunk_boundary_gives_the_same_events(impl):
    raw = ("event: delta\nid: 1\ndata: {\"a\": 1}\n\n: ping\n\nid: 2\ndata: 你好\ndata: 🙂\r\n\r\n"
           "event: x\ndata: [DONE]\n\n").encode()
    want, _ = sse_all(impl, raw)
    assert len(want) == 3
    for chunks in every_split(raw):
        got, p = sse_all(impl, raw, chunks)
        assert got == want, chunks
        assert p.last_event_id == "2"


@pytest.mark.part1
@pytest.mark.edge
def test_byte_order_mark_retry_and_id_corner_cases(impl):
    evs, _ = sse_all(impl, b"\xef\xbb\xbfdata: a\n\n")
    assert [e.data for e in evs] == ["a"]  # a leading BOM is dropped, the first event is not lost
    for chunks in ([b"\xef", b"\xbb\xbfdata: a\n\n"], [b"\xef\xbb\xbf", b"data: a\n\n"]):
        assert [e.data for e in sse_all(impl, b"", chunks)[0]] == ["a"]
    evs, _ = sse_all(impl, b"retry: abc\ndata: x\n\nretry: 250\ndata: y\n\n")
    assert [e.retry for e in evs] == [None, 250]  # a non-numeric retry is ignored
    evs, p = sse_all(impl, b"id: 1\ndata: a\n\nid: bad\x00id\ndata: b\n\n")
    assert [e.id for e in evs] == ["1", "1"] and p.last_event_id == "1"  # an id with NUL is ignored
    p = impl.SSEParser()
    assert p.feed(b"id: 9\n\n") == [] and p.last_event_id == "9"  # a frame with only an id still moves the id


@pytest.mark.part1
def test_an_id_counts_only_once_its_frame_is_complete(impl):
    p = impl.SSEParser()
    p.feed(b"id: 1\ndata: a\n\n")
    p.feed(b"id: 2\ndata: b")  # cut off before the blank line
    assert p.last_event_id == "1"


# ---------------------------------------------------------------- Part 2: NDJSON, tool-call deltas


def nd_all(impl, raw: bytes, chunks=None):
    p = impl.NDJSONParser()
    out = []
    for c in (chunks if chunks is not None else [raw]):
        out += p.feed(c)
    out += p.close()
    return out, p


@pytest.mark.part2
def test_ndjson_lines_across_chunks(impl):
    raw = b'{"a": 1}\n\n{"b": [1, 2]}\r\n{"c": "\xe4\xbd\xa0"}'
    want = [{"a": 1}, {"b": [1, 2]}, {"c": "你"}]
    for chunks in every_split(raw):
        assert nd_all(impl, raw, chunks)[0] == want


@pytest.mark.part2
@pytest.mark.edge
def test_ndjson_bad_line_is_recorded_not_fatal(impl):
    out, p = nd_all(impl, b'{"a": 1}\nnot json\n{"b": 2}\n{"half": \n')
    assert out == [{"a": 1}, {"b": 2}]
    assert [l for l, _ in p.errors] == ["not json", '{"half":']


def delta(index, id=None, name=None, args=None):
    d = {"index": index}
    if id:
        d["id"] = id
    fn = {}
    if name:
        fn["name"] = name
    if args is not None:
        fn["arguments"] = args
    if fn:
        d["function"] = fn
    return d


@pytest.mark.part2
def test_assembler_concatenates_argument_text_per_index(impl):
    a = impl.ToolCallAssembler()
    for d in [delta(0, "call_a", "get_weather", ""), delta(1, "call_b", "add", '{"x": 1'),
              delta(0, args='{"city": "S'), delta(1, args=', "y": 2}'), delta(0, args='F"}')]:
        a.add(d)
    assert a.raw_arguments(0) == '{"city": "SF"}'
    calls = a.complete()
    assert [(c.index, c.id, c.name, c.arguments) for c in calls] == [
        (0, "call_a", "get_weather", {"city": "SF"}), (1, "call_b", "add", {"x": 1, "y": 2})]


@pytest.mark.part2
def test_assembler_orders_by_index_and_handles_no_arguments(impl):
    a = impl.ToolCallAssembler()
    a.add(delta(2, "c2", "ping"))
    a.add(delta(0, "c0", "now", "{}"))
    assert [(c.index, c.arguments) for c in a.complete()] == [(0, {}), (2, {})]  # missing text means no arguments


@pytest.mark.part2
def test_assembler_does_not_parse_until_asked_and_reports_bad_json(impl):
    a = impl.ToolCallAssembler()
    a.add(delta(0, "c0", "t", '{"a": '))
    with pytest.raises(impl.ArgumentsError) as e:
        a.complete()
    assert e.value.index == 0 and e.value.raw == '{"a": '
    a.add(delta(0, args="1}"))
    assert a.complete()[0].arguments == {"a": 1}  # the same text, finished, now parses
    b = impl.ToolCallAssembler()
    b.add(delta(0, "c", "t", "[1, 2]"))
    with pytest.raises(impl.ArgumentsError):
        b.complete()  # valid JSON but not an object


@pytest.mark.part2
def test_assembler_survives_a_fragment_that_splits_a_json_string_escape(impl):
    a = impl.ToolCallAssembler()
    for frag in ['{"q": "line1', '\\', 'nline2 \\"x', '\\""}']:
        a.add(delta(0, "c", "search", frag) if frag.startswith("{") else delta(0, args=frag))
    assert a.complete()[0].arguments == {"q": 'line1\nline2 "x"'}


# ---------------------------------------------------------------- Part 3: a chat stream


def frame(obj=None, *, event=None, id=None, raw=None):
    s = ""
    if event:
        s += f"event: {event}\n"
    if id is not None:
        s += f"id: {id}\n"
    s += "data: " + (raw if raw is not None else json.dumps(obj)) + "\n\n"
    return s


def chunk_obj(content=None, tool_calls=None, finish=None):
    d = {}
    if content is not None:
        d["content"] = content
    if tool_calls:
        d["tool_calls"] = tool_calls
    return {"choices": [{"delta": d, "finish_reason": finish}]}


def stream_bytes(*frames) -> bytes:
    return "".join(frames).encode()


TEXT_STREAM = stream_bytes(
    frame(chunk_obj("Hel"), id=1), frame(chunk_obj("lo "), id=2), ": ping\n\n", frame(chunk_obj("你好"), id=3),
    frame(chunk_obj(None, finish="stop"), id=4), frame(raw="[DONE]", id=5))

TOOL_STREAM = stream_bytes(
    frame(chunk_obj("Checking. "), id=1),
    frame(chunk_obj(tool_calls=[delta(0, "call_a", "get_weather", "")]), id=2),
    frame(chunk_obj(tool_calls=[delta(1, "call_b", "add", "")]), id=3),
    frame(chunk_obj(tool_calls=[delta(0, args='{"city": "S')]), id=4),
    frame(chunk_obj(tool_calls=[delta(1, args='{"x": 1, ')]), id=5),
    frame(chunk_obj(tool_calls=[delta(0, args='F"}'), delta(1, args='"y": 2}')]), id=6),
    frame(chunk_obj(None, finish="tool_calls"), id=7), frame(raw="[DONE]", id=8))


@pytest.mark.part3
def test_text_stream(impl):
    r = impl.parse_chat_stream([TEXT_STREAM])
    assert (r.text, r.finish_reason, r.done, r.error, r.skipped) == ("Hello 你好", "stop", True, None, 0)
    assert r.tool_calls == [] and r.last_event_id == "5"


@pytest.mark.part3
def test_tool_calls_are_assembled_by_index(impl):
    r = impl.parse_chat_stream([TOOL_STREAM])
    assert r.text == "Checking. " and r.finish_reason == "tool_calls" and r.done
    assert [(c.index, c.id, c.name, c.arguments) for c in r.tool_calls] == [
        (0, "call_a", "get_weather", {"city": "SF"}), (1, "call_b", "add", {"x": 1, "y": 2})]


@pytest.mark.part3
def test_any_chunking_of_a_whole_stream_gives_the_same_result(impl):
    for raw in (TEXT_STREAM, TOOL_STREAM):
        want = impl.parse_chat_stream([raw])
        for chunks in every_split(raw):
            assert impl.parse_chat_stream(chunks) == want


@pytest.mark.part3
def test_done_ends_the_stream_and_later_bytes_are_ignored(impl):
    raw = TEXT_STREAM + stream_bytes(frame(chunk_obj("LATE")))
    r = impl.parse_chat_stream([raw])
    assert r.text == "Hello 你好" and r.done


@pytest.mark.part3
def test_unknown_event_types_are_tolerated(impl):
    raw = stream_bytes(frame(chunk_obj("a")), frame({"x": 1}, event="metrics"), frame(chunk_obj("b")), frame(raw="[DONE]"))
    r = impl.parse_chat_stream([raw])
    assert r.text == "ab" and r.error is None and r.skipped == 0


@pytest.mark.part3
@pytest.mark.edge
def test_malformed_frames_are_counted_and_skipped(impl):
    raw = stream_bytes(frame(chunk_obj("a")), frame(raw="{not json"), frame({"choices": []}), frame([1, 2]),
                       frame({"x": 1}), frame(chunk_obj("b")), frame(raw="[DONE]"))
    r = impl.parse_chat_stream([raw])
    assert r.text == "ab" and r.skipped == 3 and r.done  # an empty `choices` list (a usage frame) is fine, not skipped


MALFORMED = [
    {"choices": [{"delta": "oops"}]},  # delta is a string
    {"choices": [{"delta": {"content": 5}}]},  # content is not a string
    {"choices": [{"delta": {"content": ["a"]}}]},
    {"choices": [{"delta": {"tool_calls": [{"id": "c", "function": {"name": "t", "arguments": "{}"}}]}}]},  # no index
    {"choices": [{"delta": {"tool_calls": [{"index": "0", "function": {"arguments": "{}"}}]}}]},  # index not an int
    {"choices": [{"delta": {"tool_calls": [None]}}]},  # null entry
    {"choices": [{"delta": {"tool_calls": "x"}}]},
    {"choices": [{"delta": {"tool_calls": [{"index": 0, "function": "f"}]}}]},
    {"choices": [{"delta": {"tool_calls": [{"index": 0, "function": {"arguments": 12}}]}}]},
    {"choices": [{"delta": {"content": "BAD"}, "finish_reason": 7}]},  # a good part must not leak out of a bad frame
    {"choices": ["x"]}, {"choices": "x"}, {"choices": None}, 42, "str", None, [],
]


@pytest.mark.part3
@pytest.mark.edge
def test_every_malformed_but_valid_json_frame_is_skipped_not_fatal(impl):
    good = [frame(chunk_obj("a"), id=1), frame(chunk_obj(tool_calls=[delta(0, "c0", "t", '{"k":')]), id=2),
            frame(chunk_obj("b", tool_calls=[delta(0, args=' 1}')], finish="tool_calls"), id=3)]
    want = impl.parse_chat_stream([stream_bytes(*good, frame(raw="[DONE]"))])
    assert want.text == "ab" and want.tool_calls[0].arguments == {"k": 1}
    for bad in MALFORMED:
        raw = stream_bytes(good[0], frame(bad), good[1], frame(bad), good[2], frame(bad), frame(raw="[DONE]"))
        r = impl.parse_chat_stream([raw])
        assert (r.text, r.tool_calls, r.finish_reason, r.done) == (want.text, want.tool_calls, "tool_calls", True), bad
        assert r.skipped == 3 and r.error is None, bad


@pytest.mark.part3
@pytest.mark.edge
def test_malformed_frames_anywhere_and_any_chunking(impl):
    rnd = random.Random(11)
    good = [frame(chunk_obj(f"w{i} ")) for i in range(12)]
    for trial in range(15):
        frames, bad_count = [], 0
        for g in good:
            for _ in range(rnd.randrange(0, 3)):
                frames.append(frame(rnd.choice(MALFORMED)))
                bad_count += 1
            frames.append(g)
        frames.append(frame(raw="[DONE]"))
        raw = stream_bytes(*frames)
        want = impl.parse_chat_stream([raw])
        assert want.text == "".join(f"w{i} " for i in range(12)) and want.skipped == bad_count and want.done
        for chunks in (split_at(raw, [rnd.randrange(1, len(raw)) for _ in range(rnd.randrange(1, 40))]),
                       [raw[i:i + 1] for i in range(0, len(raw), 1)] if trial == 0 else [raw]):
            assert impl.parse_chat_stream(chunks) == want


@pytest.mark.part3
def test_stream_endings_and_tool_arguments(impl):
    full = chunk_obj(tool_calls=[delta(0, "c", "t", '{"a": 1}')])
    half = chunk_obj(tool_calls=[delta(0, "c", "t", '{"a": ')])
    err = frame({"error": {"message": "x"}}, event="error")
    done = frame(raw="[DONE]")
    # ending x arguments: done / error / connection just ended
    assert impl.parse_chat_stream([stream_bytes(frame(full), done)]).tool_calls[0].arguments == {"a": 1}
    assert impl.parse_chat_stream([stream_bytes(frame(full), err)]).tool_calls[0].arguments == {"a": 1}  # kept
    assert impl.parse_chat_stream([stream_bytes(frame(full))]).tool_calls[0].arguments == {"a": 1}
    assert impl.parse_chat_stream([stream_bytes(frame(half), err)]).tool_calls == []
    assert impl.parse_chat_stream([stream_bytes(frame(half))]).tool_calls == []
    with pytest.raises(impl.ArgumentsError):
        impl.parse_chat_stream([stream_bytes(frame(half), done)])


@pytest.mark.part3
def test_mid_stream_error_event_is_surfaced_with_the_partial_output(impl):
    raw = stream_bytes(frame(chunk_obj("par"), id=1), frame(chunk_obj("tial"), id=2),
                       frame({"error": {"message": "overloaded", "code": "overloaded_error"}}, event="error", id=3),
                       frame(chunk_obj("NEVER")))
    r = impl.parse_chat_stream([raw])
    assert r.text == "partial" and not r.done
    assert (r.error.message, r.error.code) == ("overloaded", "overloaded_error")
    assert r.finish_reason is None


@pytest.mark.part3
@pytest.mark.edge
def test_error_event_payload_shapes(impl):
    shapes = [({"error": {"message": "m", "code": "c"}}, "m", "c"), ({"message": "m", "code": "c"}, "m", "c"),
              ({"error": "just text"}, "just text", None), ({"message": "m"}, "m", None)]
    for obj, msg, code in shapes:
        r = impl.parse_chat_stream([stream_bytes(frame(obj, event="error"))])
        assert (r.error.message, r.error.code) == (msg, code), obj
    r = impl.parse_chat_stream([stream_bytes(frame(raw="[1, 2]", event="error"))])
    assert r.error.message == "[1, 2]" and r.error.code is None


@pytest.mark.part3
@pytest.mark.edge
def test_error_event_with_a_plain_text_payload(impl):
    r = impl.parse_chat_stream([stream_bytes(frame(raw="upstream closed", event="error"))])
    assert r.error.message == "upstream closed" and r.error.code is None


@pytest.mark.part3
@pytest.mark.edge
def test_final_frame_without_trailing_newline_still_counts(impl):
    raw = stream_bytes(frame(chunk_obj("a"))) + b"data: [DONE]"
    r = impl.parse_chat_stream([raw[:5], raw[5:]])
    assert r.done and r.text == "a"


@pytest.mark.part3
def test_truncated_tool_call_arguments_are_not_returned_as_if_complete(impl):
    raw = stream_bytes(frame(chunk_obj(tool_calls=[delta(0, "c", "t", '{"a": ')])))
    r = impl.parse_chat_stream([raw])  # the connection just ended: no [DONE], no error
    assert not r.done and r.tool_calls == []
    raw2 = raw + stream_bytes(frame(raw="[DONE]"))
    with pytest.raises(impl.ArgumentsError):  # the server says it is finished but the JSON is not
        impl.parse_chat_stream([raw2])


# ---------------------------------------------------------------- Part 4: resume


class Server:
    """Keeps the whole stream as (id, frame text); connect(last_id) serves what comes after that id, optionally
    dropping the connection in the middle of a frame."""

    def __init__(self, impl, frames, drops=()):
        self.frames = frames
        self.drops = list(drops)  # per connection: how many bytes to send before the drop (None = no drop)
        self.connects: list = []

    def connect(self, last_id):
        self.connects.append(last_id)
        start = 0 if last_id is None else int(last_id)
        body = "".join(f for i, f in enumerate(self.frames, 1) if i > start).encode()
        n = len(self.connects) - 1
        limit = self.drops[n] if n < len(self.drops) else None
        return self._iter(body, limit)

    @staticmethod
    def _iter(body, limit):
        if limit is not None:
            yield body[:limit]
            raise ConnectionError("reset by peer")
        for i in range(0, len(body), 11):
            yield body[i:i + 11]


def numbered(frames_obj):
    out = []
    for i, f in enumerate(frames_obj, 1):
        out.append(f.replace("data:", f"id: {i}\ndata:", 1))
    return out


FRAMES = numbered([
    frame(chunk_obj("Hel")), frame(chunk_obj("lo ")), frame(chunk_obj(tool_calls=[delta(0, "c0", "get", "")])),
    frame(chunk_obj(tool_calls=[delta(0, args='{"a":')])), frame(chunk_obj(tool_calls=[delta(0, args=' 1}')])),
    frame(chunk_obj("world", finish="tool_calls")), frame(raw="[DONE]")])


@pytest.mark.part4
def test_no_drop_means_one_connection(impl):
    s = Server(impl, FRAMES)
    r = impl.read_with_resume(s.connect)
    assert s.connects == [None] and r.done and r.text == "Hello world" and r.tool_calls[0].arguments == {"a": 1}


@pytest.mark.part4
def test_reconnects_with_the_last_event_id_and_joins_the_parts(impl):
    whole = impl.parse_chat_stream(["".join(FRAMES).encode()])
    cut_mid_frame = len("".join(FRAMES[:3]).encode()) + 7  # three frames and a bit of the fourth
    s = Server(impl, FRAMES, drops=[cut_mid_frame])
    r = impl.read_with_resume(s.connect)
    assert s.connects == [None, "3"]  # the half frame has no id yet: resume after the last complete one
    assert r.text == whole.text and r.tool_calls == whole.tool_calls and r.done and r.last_event_id == "7"


@pytest.mark.part4
def test_a_half_frame_is_dropped_not_glued_to_the_next_connection(impl):
    # the cut leaves 'data: {"choices"' dangling; the replay must not append to it
    s = Server(impl, FRAMES, drops=[len(FRAMES[0].encode()) + 20])
    r = impl.read_with_resume(s.connect)
    assert r.skipped == 0 and r.text == "Hello world"


@pytest.mark.part4
def test_several_drops_in_a_row(impl):
    s = Server(impl, FRAMES, drops=[10, len(FRAMES[0].encode()) + 3, len("".join(FRAMES[:4]).encode())])
    r = impl.read_with_resume(s.connect)
    assert r.done and r.text == "Hello world" and r.tool_calls[0].arguments == {"a": 1}
    assert s.connects == [None, None, "1", "4"]  # the first drop came before any frame was complete


@pytest.mark.part4
def test_a_connection_that_ends_early_without_done_is_resumed_too(impl):
    s = Server(impl, FRAMES[:4])  # the server closes after four frames and no [DONE]
    calls = []

    def connect(last):
        calls.append(last)
        return s.connect(last) if len(calls) == 1 else Server(impl, FRAMES).connect(last)

    r = impl.read_with_resume(connect)
    assert calls == [None, "4"] and r.done and r.text == "Hello world"


@pytest.mark.part4
def test_gives_up_after_max_reconnects(impl):
    s = Server(impl, FRAMES, drops=[5, 5, 5, 5, 5, 5])
    with pytest.raises(ConnectionError):
        impl.read_with_resume(s.connect, max_reconnects=2)
    assert len(s.connects) == 3  # the first connection and two reconnects


@pytest.mark.part4
def test_an_error_event_ends_the_stream_without_reconnecting(impl):
    frames = numbered([frame(chunk_obj("a")), frame({"message": "boom", "code": "x"}, event="error")])
    s = Server(impl, frames)
    r = impl.read_with_resume(s.connect)
    assert s.connects == [None] and r.error.message == "boom" and r.text == "a" and not r.done


@pytest.mark.part4
@pytest.mark.edge
def test_a_stream_whose_final_frame_has_no_blank_line_is_not_reconnected(impl):
    body = "".join(FRAMES).encode().rstrip(b"\n")
    connects = []

    def connect(last):
        connects.append(last)
        return iter([body[:30], body[30:]])

    r = impl.read_with_resume(connect)
    assert connects == [None] and r.done
