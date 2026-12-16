"""Parse a streamed model response delivered in arbitrary byte chunks: SSE, NDJSON, tool-call deltas, resume."""
from __future__ import annotations

import codecs
import json
from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, Iterator

# ------------------------------------------------------------------ Part 1: SSE frames


@dataclass
class SSEEvent:
    data: str
    event: str = "message"
    id: str | None = None  # the stream's last-event-id as of this event (it persists across events)
    retry: int | None = None


class SSEParser:
    """Incremental server-sent-events parser. feed() takes bytes in any split and returns the events completed so far."""

    def __init__(self) -> None:
        self._decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
        self._buf = ""
        self._first = True  # a byte order mark at the very start of the stream is not part of the first field name
        self._data: list[str] = []
        self._event = ""
        self._retry: int | None = None
        self._pending_id: str | None = None  # an id: line counts only once its frame is dispatched
        self.last_event_id: str | None = None

    def feed(self, chunk: bytes) -> list[SSEEvent]:
        self._buf += self._text(self._decoder.decode(chunk))
        out: list[SSEEvent] = []
        buf = self._buf
        pos = 0
        n = len(buf)
        while pos < n:
            # a line ends at \n, \r\n or a lone \r; a trailing \r may be the first half of \r\n: wait for more
            i = pos
            while i < n and buf[i] not in "\r\n":
                i += 1
            if i == n:
                break
            if buf[i] == "\r" and i + 1 == n:
                break
            line = buf[pos:i]
            pos = i + 2 if buf[i] == "\r" and buf[i + 1] == "\n" else i + 1
            ev = self._line(line)
            if ev is not None:
                out.append(ev)
        self._buf = buf[pos:]
        return out

    def _text(self, s: str) -> str:
        if self._first and s:
            self._first = False
            if s.startswith("\ufeff"):
                s = s[1:]
        return s

    def close(self) -> list[SSEEvent]:
        """End of stream: a last line without newline and a last frame without blank line still count."""
        out: list[SSEEvent] = []
        self._buf += self._text(self._decoder.decode(b"", final=True))
        if self._buf:
            line, self._buf = self._buf.rstrip("\r"), ""
            ev = self._line(line)
            if ev is not None:
                out.append(ev)
        ev = self._dispatch()
        if ev is not None:
            out.append(ev)
        return out

    def _line(self, line: str) -> SSEEvent | None:
        if line == "":
            return self._dispatch()
        if line.startswith(":"):
            return None  # comment / keep-alive
        name, sep, value = line.partition(":")
        if sep and value.startswith(" "):
            value = value[1:]
        if name == "data":
            self._data.append(value)
        elif name == "event":
            self._event = value
        elif name == "id":
            if "\0" not in value:
                self._pending_id = value
        elif name == "retry":
            if value.isdigit():
                self._retry = int(value)
        return None  # unknown fields are ignored

    def _dispatch(self) -> SSEEvent | None:
        data, event, retry = self._data, self._event, self._retry
        self._data, self._event, self._retry = [], "", None
        if self._pending_id is not None:
            self.last_event_id = self._pending_id
        if not data:
            return None  # no data lines: nothing to dispatch
        return SSEEvent("\n".join(data), event or "message", self.last_event_id, retry)


# ------------------------------------------------------------------ Part 2: NDJSON and tool-call deltas


class NDJSONParser:
    def __init__(self) -> None:
        self._decoder = codecs.getincrementaldecoder("utf-8")(errors="replace")
        self._buf = ""
        self.errors: list[tuple[str, str]] = []  # (line, message) of lines that were not valid JSON

    def feed(self, chunk: bytes) -> list[Any]:
        self._buf += self._decoder.decode(chunk)
        *lines, self._buf = self._buf.split("\n")
        return [o for o in (self._parse(l) for l in lines) if o is not _SKIP]

    def close(self) -> list[Any]:
        self._buf += self._decoder.decode(b"", final=True)
        tail, self._buf = self._buf, ""
        o = self._parse(tail)
        return [] if o is _SKIP else [o]

    def _parse(self, line: str) -> Any:
        line = line.strip()
        if not line:
            return _SKIP
        try:
            return json.loads(line)
        except json.JSONDecodeError as e:
            self.errors.append((line, e.msg))
            return _SKIP


_SKIP = object()


@dataclass
class ToolCall:
    index: int
    id: str
    name: str
    arguments: dict


class ArgumentsError(ValueError):
    def __init__(self, index: int, raw: str, reason: str):
        super().__init__(f"tool call {index}: arguments are not valid JSON ({reason}): {raw!r}")
        self.index, self.raw = index, raw


class ToolCallAssembler:
    """Collects tool-call deltas. The first delta of a call carries id and name; later ones only index and a
    fragment of the arguments JSON text."""

    def __init__(self) -> None:
        self._calls: dict[int, dict[str, str]] = {}

    def add(self, delta: dict) -> None:
        c = self._calls.setdefault(delta["index"], {"id": "", "name": "", "args": ""})
        if delta.get("id"):
            c["id"] = delta["id"]
        fn = delta.get("function") or {}
        if fn.get("name"):
            c["name"] = fn["name"]
        c["args"] += fn.get("arguments") or ""

    def raw_arguments(self, index: int) -> str:
        return self._calls[index]["args"]

    def complete(self) -> list[ToolCall]:
        """Parse every call, ordered by index. Raises ArgumentsError for text that is not (yet) valid JSON."""
        out = []
        for i in sorted(self._calls):
            c = self._calls[i]
            raw = c["args"] or "{}"
            try:
                args = json.loads(raw)
            except json.JSONDecodeError as e:
                raise ArgumentsError(i, c["args"], e.msg) from None
            if not isinstance(args, dict):
                raise ArgumentsError(i, c["args"], "not an object")
            out.append(ToolCall(i, c["id"], c["name"], args))
        return out


# ------------------------------------------------------------------ Part 3: a whole chat stream


@dataclass
class StreamError:
    message: str
    code: str | None = None


@dataclass
class StreamResult:
    text: str = ""
    tool_calls: list[ToolCall] = field(default_factory=list)
    finish_reason: str | None = None
    done: bool = False  # saw [DONE]
    error: StreamError | None = None  # an `error` event arrived mid-stream
    skipped: int = 0  # data frames that were not valid JSON
    last_event_id: str | None = None


class ChatStreamReader:
    """Folds SSE events of a chat completion stream into one result.

    data frame: {"choices": [{"delta": {"content": "..", "tool_calls": [{...}]}, "finish_reason": null}]}
    """

    def __init__(self) -> None:
        self.sse = SSEParser()
        self.result = StreamResult()
        self._asm = ToolCallAssembler()
        self._text: list[str] = []
        self._finished = False  # [DONE] or error seen: later events are ignored

    @property
    def finished(self) -> bool:
        return self._finished

    def feed(self, chunk: bytes) -> None:
        self._events(self.sse.feed(chunk))

    def end(self) -> None:
        """The connection ended cleanly: a last frame without its blank line still counts."""
        self._events(self.sse.close())

    def close(self) -> StreamResult:
        self.end()
        r = self.result
        r.text = "".join(self._text)
        r.last_event_id = self.sse.last_event_id
        try:
            r.tool_calls = self._asm.complete()
        except ArgumentsError:
            if r.error is None and r.done:
                raise
            r.tool_calls = []  # an interrupted stream leaves half-written arguments: do not pretend they parse
        return r

    def _events(self, events: list[SSEEvent]) -> None:
        r = self.result
        for ev in events:
            if self._finished:
                return
            if ev.event == "error":
                r.error = StreamError(*self._error_fields(ev.data))
                self._finished = True
            elif ev.event != "message":
                continue  # unknown event types are tolerated
            elif ev.data.strip() == "[DONE]":
                r.done = self._finished = True
            else:
                parsed = self._parse_frame(ev.data)
                if parsed is None:
                    r.skipped += 1
                    continue
                content, tool_deltas, finish = parsed
                if content:
                    self._text.append(content)
                for td in tool_deltas:
                    self._asm.add(td)
                if finish:
                    r.finish_reason = finish

    @staticmethod
    def _parse_frame(data: str):
        """(content, tool deltas, finish_reason) of a well-formed chunk, [] / None parts allowed; None when the frame is
        malformed in ANY way (then none of it is applied). A chunk with an empty `choices` list (a usage frame) is fine."""
        try:
            obj = json.loads(data)
        except json.JSONDecodeError:
            return None
        if not isinstance(obj, dict) or not isinstance(obj.get("choices"), list):
            return None
        if not obj["choices"]:
            return "", [], None
        choice = obj["choices"][0]
        if not isinstance(choice, dict):
            return None
        delta = choice.get("delta")
        if delta is None:
            delta = {}
        content = delta.get("content") if isinstance(delta, dict) else 0
        finish = choice.get("finish_reason")
        calls = delta.get("tool_calls") if isinstance(delta, dict) else 0
        if not isinstance(delta, dict) or content is not None and not isinstance(content, str):
            return None
        if finish is not None and not isinstance(finish, str):
            return None
        if calls is None:
            calls = []
        if not isinstance(calls, list):
            return None
        for c in calls:
            if not isinstance(c, dict) or not isinstance(c.get("index"), int) or isinstance(c["index"], bool) or c["index"] < 0:
                return None
            if c.get("id") is not None and not isinstance(c["id"], str):
                return None
            fn = c.get("function")
            if fn is not None:
                if not isinstance(fn, dict):
                    return None
                if fn.get("name") is not None and not isinstance(fn["name"], str):
                    return None
                if fn.get("arguments") is not None and not isinstance(fn["arguments"], str):
                    return None
        return content or "", calls, finish

    @staticmethod
    def _error_fields(data: str) -> tuple[str, str | None]:
        try:
            obj = json.loads(data)
        except json.JSONDecodeError:
            return data, None
        if not isinstance(obj, dict):
            return data, None
        err = obj.get("error", obj)
        if isinstance(err, str):
            return err, None
        if not isinstance(err, dict):
            return data, None
        code = err.get("code")
        return str(err.get("message", data)), (None if code is None else str(code))


def parse_chat_stream(chunks: Iterable[bytes]) -> StreamResult:
    reader = ChatStreamReader()
    for ch in chunks:
        reader.feed(ch)
        if reader.finished:
            break
    return reader.close()


# ------------------------------------------------------------------ Part 4: resume


def read_with_resume(
    connect: Callable[[str | None], Iterator[bytes]],
    max_reconnects: int = 3,
) -> StreamResult:
    """connect(last_event_id) opens the stream (None the first time) and returns an iterator of byte chunks that may
    raise ConnectionError. On a drop, or on a stream that ends without [DONE] or an error, open it again with the
    last event id seen. A half-received frame is thrown away: the server resends it. Text and tool-call deltas
    of all connections add up."""
    reader = ChatStreamReader()
    last_id: str | None = None
    attempts = 0
    while True:
        try:
            for chunk in connect(last_id):
                reader.feed(chunk)
                if reader.finished:
                    break
            reader.end()
            if reader.finished:
                break
        except ConnectionError as e:
            if attempts >= max_reconnects:
                raise ConnectionError(f"stream dropped {attempts + 1} times; last event id {last_id!r}") from e
        else:
            if attempts >= max_reconnects:
                raise ConnectionError(f"stream ended without [DONE] {attempts + 1} times; last event id {last_id!r}")
        attempts += 1
        last_id = reader.sse.last_event_id
        reader.sse = _carry(reader.sse)  # fresh parser: the id survives, the half frame does not
    return reader.close()


def _carry(old: SSEParser) -> SSEParser:
    new = SSEParser()
    new.last_event_id = old.last_event_id
    return new
