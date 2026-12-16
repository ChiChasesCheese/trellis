# Review: unit `coding` (30 new cards)

Reviewer method: every Python block was extracted and run on Python 3.14.8 (httpx 0.28.1) in a scratch dir; each card was then attacked with 2 or more inputs of my own. Docs fetched: Python asyncio-task, httpx timeouts and exceptions, aiohttp client_quickstart, Anthropic streaming and token-counting (platform.claude.com, the docs.claude.com redirect target), Temporal workflows, WHATWG SSE. The OpenAI streaming reference page could not be read (the fetch returned only non-streaming schema), so that shape is unverified.

Result: all reference code runs and every printed output in the cards reproduces, except the token-budget numbers (see findings). Every "示例通过" claim holds. The failures are in adversarial cases and in prose that the code does not honour. Plain style/phone diagrams: no problems seen (phone_diagrams ok on all three folders); every card carries a mermaid diagram.

## Coverage table (unit file point -> card)

| Leaf | Point | Card |
|---|---|---|
| P1 gather-wait-timeout | result object per call (ok/error) | `fan-out-outcome-object-semaphore-timeout` (code, runs), `fan-out-spoken-answer` |
| P3 streams-protocols | reusable client, context manager | `httpx-reuse-client-split-timeouts-status-map` |
| P3 | split timeouts, limits, raise_for_status mapping | same card (limits and 4 timeouts correct vs httpx docs; transport errors not mapped in code, see F9) |
| P3 | stream lines/chunks | `httpx-stream-lines-and-test-without-network` |
| P3 | MockTransport tests | `httpx-mock-transport-test-statuses-and-timeouts`, stream card |
| P3 | auth from provider | `httpx-auth-from-credential-provider` |
| P3 | spoken | `httpx-spoken-answer` |
| P4 input.structured | buffer / tail / final frame | `cc-input-struct-stream-frames` (CRLF broken, F1) |
| P4 | data lines, comments, [DONE], unknown events | same card, `cc-input-struct-stream-spoken-answer` |
| P4 | tool-call args concatenated per id, parse at end, tolerant preview | `cc-input-struct-tool-call-deltas`, `cc-input-struct-tool-call-preview` (OpenAI shape only, F12) |
| P4 | every-cut property, malformed frame | `cc-input-struct-chunk-boundary-property`, `...-mutation` |
| P5 durable runner | non-determinism detection | `craft-append-only-log-derived-state-6-step-journal-replay` (hole F3) |
| P5 | crash-at-every-step test | `...-7-crash-at-every-step-test` (correct, strongest) |
| P5 | spoken | `...-8-spoken-durable-runner` |
| T3 agent loop | skeleton, tool execution, scripted fake, seams | `ai-agent-loop-skeleton-and-seams`, `-execute-tool-calls`, `-scripted-model-tests`, `-spoken-answer` (F5, F14) |
| P7 validated-construction | error feedback + retry | `craft-validated-construction-6-retry-with-validation-feedback`, `-8-parse-model-json-collect-all-problems`, `-7-spoken-structured-output` |
| P8 seams-for-testing | transcript assertions, live smoke outside CI | `craft-seams-for-testing-6/7/8` |
| P10 bounded-containers | token count + reserve, property test | `craft-bounded-containers-...-6-message-list-token-budget`, `-7-budget-property-test` (no spoken card; W3 so none required) |
| P9 dependency-graph | pure scheduler, async shell | `craft-dependency-graph-cycle-detection-6`, `-7` |

No point is missing a card. Two sub-points are taught only in a spoken line, not in code: `to_thread` for blocking libraries (P1) and the "finish tool"/token-budget stop in the agent loop (existing card `ai-agent-loop-budgets` covers it).

## Findings

Format: card id | severity | what is wrong | what it should say, with the source.

### wrong

F1. `cc-input-struct-stream-frames` | wrong | The card says `\r\n` endings "are legal too: hold back a trailing `\r`", but the reference `SSE` class does neither. `parse([b"data: a\r\n\r\ndata: b\r\n\r\n"])` returns `['a\r\nb\r']` (one wrong event, two frames merged, stray `\r`); with the `\r` cut off (`b"data: a\r"`, `b"\n\r"`, `b"\ndata: b\n\n"`) it returns `['a\r\nb']`. It silently produces wrong output, and a follow-up ("what if the server sends CRLF?") breaks the answer. Also `close()` raises `UnicodeDecodeError` if the stream ends in the middle of a character, which contradicts the unit property "a malformed frame does not crash the stream". | WHATWG SSE (read 2026-12-15): end-of-line = CRLF / CR / LF. Normalize first: keep a pending trailing `\r`, then replace `\r\n` and lone `\r` with `\n` before splitting. In `close()` use `decode(b"", final=True)` inside a try and report the truncation. Add the CRLF case to the every-cut test, which would then cover it.

F2. `craft-append-only-log-derived-state-6-step-journal-replay` | wrong | The card says results must be copied before and after journal write ("流程代码改它不能改到日志"), but the code stores and returns the same object. Verified: a workflow that does `r["items"].append(2)` on a step result changes the journal (`result: {'items': [1, 2]}`), and the next replay returns `{'items': [1, 2, 2]}`. State corruption with no error. | Return `copy.deepcopy(result)` on first execution and on replay (or store `json.dumps(result)` and `json.loads` it on every return, which also enforces "JSON-serialisable"). Add one line to the test.

F3. `craft-bounded-containers-every-dict-has-an-exit-6-message-list-token-budget` | wrong | `cost(m)` does `m["content"].encode(...)`. It raises `AttributeError: 'NoneType'...` for an assistant tool-call message with `content: None` (the OpenAI shape) and would raise for Anthropic messages, whose `content` is a list of blocks. The card cites the Claude count endpoint, so the reader will reach for exactly that shape. | Make `cost` accept str / None / list of blocks (`json.dumps` the non-str case), or state in the card that it assumes `content` is a str. The property test only generates str content, so it cannot catch this.

F4. `httpx-mock-transport-test-statuses-and-timeouts` | wrong | "`HTTPStatusError` 不是 `TransportError` 的子类 ... 所以 `except` 的顺序无所谓". The code is right but the prose is not: `TimeoutException` IS a subclass of `TransportError` (httpx exceptions docs: HTTPError > RequestError > TransportError > TimeoutException), so the `TimeoutException` clause must come before `TransportError`. Swapping them sends every timeout to `Unreachable`. | Say: HTTPStatusError is separate; `TimeoutException` is a child of `TransportError`, so catch it first.

F5. `ai-agent-loop-execute-tool-calls` | wrong | Title promise: "三种失败都返回带 is_error 的数据，不抛异常 ... 循环不崩". `check()` runs outside the `try`, so: a schema property of type `array`/`object`/`boolean` raises `KeyError: 'array'` (the `types` table has 3 entries); `arguments` that is not a dict (a JSON string, a list, `None`) raises `AttributeError`. Both escape `execute`, kill `run_agent` and lose the whole run. The `check` comment admits only required/type support, but the crash is not mentioned. | Move `check` into the `try`, or have it treat an unknown type as "accept" and a non-dict `arguments` as an error observation `arguments must be an object`. Add the non-dict case to the three tests.

F6. `craft-dependency-graph-cycle-detection-7-async-shell-over-scheduler` | wrong | Cancellation. (a) Cancelling the outer `run()` leaves the child tasks running: after `t.cancel()` on `run({"a":[],"b":[]}, slow)` two tasks were still alive. The unit asks for clean cancellation; the card has no `finally` that cancels `running`. (b) The bullet says "先判断 `t.cancelled()`" but the code calls `t.exception()` directly; a work function that raises `CancelledError` makes `t.exception()` raise inside `run`, which aborts the whole scheduler instead of marking that task failed. | Wrap the loop in `try/finally: for t in running: t.cancel()` then `await asyncio.gather(*running, return_exceptions=True)`; use `fail(k)` if `t.cancelled() or t.exception()`.

### missing

F7. `craft-append-only-log-derived-state-6-step-journal-replay` | missing | Non-determinism is detected only when the code makes a call that differs from the journal. If the new code makes FEWER calls (an `if` removed), replay finishes silently and leaves journal records unconsumed (verified: journal of 2, code with 1 step returns normally). The unit point "if the call sequence differs from the journal, fail loudly" is half taught. | After `workflow(step)` returns, `if pos < len(recs): raise NonDeterminism(...)`. Temporal also flags history that code no longer produces.

F8. `cc-input-struct-tool-call-deltas` | missing | Only the OpenAI chunk shape is assembled. The Anthropic shape is only named in the source fold (`input_json_delta` / `partial_json`). It differs in ways an interviewer using the Anthropic SDK will probe: the key is the content block `index` (counted over all blocks, text included), the tool `id`/`name` come in `content_block_start`, the first `partial_json` is `""`, you parse at `content_block_stop`, and for fine-grained streaming (`eager_input_streaming`) the JSON may be invalid if `max_tokens` cuts it. All confirmed in the Anthropic streaming doc (platform.claude.com, 2026-12-15). | Add a 5-line adapter turning `content_block_start/delta/stop` events into the same `ToolCalls.add` calls, or a sentence that the assembler is shape-agnostic once keyed by block index.

### unverified

F9. `craft-append-only-log-derived-state-6-step-journal-replay` and `-8-spoken-durable-runner` | unverified | The fold says Temporal docs (https://docs.temporal.io/workflows) show "不一致时 non-determinism error". The fetched page covers determinism, replay and history but does not use that error term or describe its report. The behaviour is real in Temporal, but this source does not show it. | Cite the Temporal determinism / "Workflow Definition" page or the SDK docs that name the non-determinism error, or drop the quote.

F10. `fan-out-spoken-answer` | unverified | "`to_thread` 里的线程不能被取消". True in practice (a thread cannot be interrupted), but the asyncio docs page says nothing about it. Cited source cannot back it. | Cite `loop.run_in_executor` / concurrent.futures notes, or say "the docs do not promise cancellation; in practice the thread runs to completion".

F11. `craft-bounded-containers-...-6` | unverified | "22 条消息、估算 2338 ... 8 条换成 `[omitted]`，估算降到 796" cannot be reproduced: the card does not give the generator. With 10 rounds of 200-byte results I get 22 messages, 2253, 7 omitted, 916. Numbers on a card should be derivable from the card. | Put `mk(10)` in the card or drop the numbers.

F12. `cc-input-struct-tool-call-deltas` | unverified | The OpenAI `delta.tool_calls[].index/id/function.arguments` shape is cited to an old URL that now redirects, and I could not confirm the streaming schema on the current reference page. It matches what the API is known to send, but I could not check it against the primary doc. | Re-read the Chat Completions streaming section and cite the new URL.

F13. Tokenizer claim in `craft-bounded-containers-...-6` ("每个 token 至少 1 个字节，token 数不会超过字节数") | unverified (partly true) | For plain text and byte-level BPE tokenizers (each token decodes to at least one byte) byte count is an upper bound on the text's token count, so it is a safe overestimate for CONTENT. It is not a bound on the REQUEST: chat templates add special/role tokens that are not text bytes, tool definitions and tool-call JSON are re-serialised, images and documents are tokenised differently, and the card's fixed `+4` is a guess. A non-byte-level tokenizer (word-piece, sentencepiece without byte fallback) gives no guarantee at all. Anthropic's docs call `count_tokens` an estimate and say newer models (4.7 and later) tokenize about 30 percent more than older ones, so even a counted number goes stale across models. | Safe statement: "for byte-level BPE tokenizers, the UTF-8 byte length of the text is an upper bound on its token count; add a margin for message framing and tool definitions, and prefer the provider's count endpoint when exactness matters; recount on a model change." Say that English text is about 3 to 4 times over-estimated and Chinese about 1.5 to 3 times, so the budget will compact early.

### weak

F14. `ai-agent-loop-spoken-answer` and `-skeleton-and-seams` | weak | Both say the clock is an injected seam ("三个接缝：模型、工具表、时钟"; "时钟、网络都不在循环里直接出现"), but `execute` uses the real `asyncio.timeout` and nothing is injected. A follow-up "show me the clock seam" has no answer. Also at the last step the loop executes the tool calls and stops without letting the model see the results; the card should say so (the limit means "N model calls", and results of the last calls are discarded). | Drop the clock claim or pass `timeout_ctx` / `sleep` as a parameter; add one line on the last-step behaviour.

F15. `httpx-reuse-client-split-timeouts-status-map` | weak | The spoken card says network errors "也各映射一类", but `Api.get_json` maps only status codes: an `httpx.ReadTimeout`, `ConnectError` and a 200 with a non-JSON body (`JSONDecodeError`, verified) all leak out as library exceptions. A 3xx also surfaces as a generic `ApiError(302)` because `follow_redirects` is off (default in httpx 0.28), which is not mentioned. | Wrap `get_json` in the same try/except classes the mock-transport card uses, and map `.json()` failures (httpx `DecodingError` is a different thing) to an `Upstream`-like error; mention redirects.

F16. `fan-out-outcome-object-semaphore-timeout` | weak | `error=type(e).__name__` throws the message away (`Outcome(False, error='ValueError')`), so the caller cannot log why; keep `repr(e)` or the exception. If `fn` itself raises `CancelledError`, that slot stays `None` and `fan_out` returns `[None]` (verified), contradicting "每个条目一个结果". Blocking-library handling (`to_thread`) is only a sentence in the spoken card, with no code, although it is a bullet in the unit file. | Store the exception; document or handle the `None` slot; add a 4-line `to_thread` example and the "the thread is not cancelled" caveat.

F17. `cc-input-struct-stream-frames` | weak | Flushing a final frame without a blank line is taught as correct and the card cites WHATWG as its source, but WHATWG says the opposite for browsers: "Once the end of the file is reached, any pending data must be discarded" (read 2026-12-15). Flushing is a reasonable choice for LLM streams and NDJSON (the unit file asks for it), but the card should say it is a deliberate deviation, otherwise an interviewer who knows the spec will call it wrong. A bare `data` line (no colon) is also ignored here, while the spec treats it as an empty data line. | Add one line: "the spec drops it; for model streams I flush, because a truncated last frame is better surfaced than lost".

F18. `cc-input-struct-tool-call-preview` | weak | The completion strategy returns `None` for many ordinary prefixes: after a comma (`{"a":1,`, `[1,2,`... the second returns a value only by inserting a fake `None`), after a half literal (`tr`, `nul`), `1.`, `-`, a dangling backslash, `\u00`. A live preview therefore flickers to "loading" often, and `[1,2,` previews as `[1, 2, None]`, a value that is not in the stream. The card says `None` means "still arriving", which is fine, but it should say the preview is lossy by design and show a trailing-comma case. | Strip a trailing comma/colon before closing, and test those prefixes.

F19. `cc-input-struct-tool-call-deltas` | weak | `done()` raises on the first bad call, so one truncated call hides the good ones; `arguments` may parse to a non-object (`[1]` is accepted); a call whose first chunk never arrived has `id=None`. The spoken answer says "失败表示 incomplete call" but the class cannot report which calls are complete. | Return per-call results (`ok`/`incomplete`), validate that arguments is an object and that id and name are set.

F20. `craft-append-only-log-derived-state-8-spoken-durable-runner` | weak | Says a failed step is recorded and replays as the same failure; the reference runner in card 6 records only successes (a step that raises is re-executed on the next run, verified: journal stays empty). It also builds the digest with `json.dumps`, so a non-JSON argument raises `TypeError` before the step runs. The follow-up "show me" would not have an implementation. | Either add the 4-line failed-step record or say it is a design extension. Mention the digest limit.

F21. `craft-dependency-graph-cycle-detection-6/7` | weak | The unit asks for "a pure function over state"; `Scheduler` is a mutable class, which is acceptable but not named so. An unknown dependency name (`{"a":["zzz"]}`) crashes with a bare `KeyError`. A cycle is reported as "deadlock ... (cycle?)" without the cycle (the existing card 1 teaches reporting it; this card should point out the order: run it before the shell). | Validate dependencies up front; one line linking the shell to the existing cycle report.

F22. `craft-validated-construction-8-parse-model-json-collect-all-problems` | weak | Duplicate JSON keys are accepted silently (`{"title":"a","priority":1,"title":"b"}` becomes title "b"). Models can emit this. A reference that claims to "reject unknown fields" should say what it does with duplicates. | Use `object_pairs_hook` to reject duplicates, or note the limit.

### style

None. `plain_style` could not be run on the whole list through one shell variable; the writer's gate covers it, and `phone_diagrams.py` is clean on the three card folders.

## Judgement of the spoken-answer cards (interviewer view)

- `fan-out-spoken-answer`: survives. The ordering (failure semantics first, then each primitive with its reason) is right and the `wait_for` versus `timeout` point is accurate against the docs. Weak spot: no `to_thread` code (F16).
- `httpx-spoken-answer`: survives; the aiohttp comparison matches the aiohttp docs (`total`, `connect`, `sock_connect`, `sock_read`, default total 300 s). Gap: it claims error mapping the reference does not do (F15).
- `craft-seams-for-testing-8-spoken-test-agent-loop`: survives. The mutation answer ("did you ever see the test red?") is the strongest follow-up in the unit.
- `craft-validated-construction-7-spoken-structured-output`: survives; pydantic and truncation follow-ups are on point.
- `craft-append-only-log-derived-state-8-spoken-durable-runner`: survives the common follow-ups, falls on "show me the failed-step record" (F20) and "what if the code now has fewer steps" (F7).
- `cc-input-struct-stream-spoken-answer`: mostly survives, but "CRLF?" is the obvious follow-up and the reference breaks (F1).
- `ai-agent-loop-spoken-answer`: good follow-ups (repeated call, to_thread, big results) but the clock seam is not real (F14) and the executor crashes on a non-dict argument (F5).

## Read these 5 first (strongest)

1. `craft-append-only-log-derived-state-7-crash-at-every-step-test` (correct, exhaustive, with a verified mutation story).
2. `cc-input-struct-chunk-boundary-property` (74 cuts plus seeded random, reproduces exactly; the mutation card's "4 of 74" also reproduces).
3. `fan-out-outcome-object-semaphore-timeout` (layering is right, semaphore outside timeout, outputs reproduce, peak 3 verified).
4. `httpx-mock-transport-test-statuses-and-timeouts` (fix the F4 sentence; the MockTransport-ignores-timeout claim is true: a 0.3 s handler with `timeout=0.05` returned 200 after 0.3 s).
5. `craft-seams-for-testing-6-scripted-model-clock-sleep-rng` (runs clean, interval assertions, `side_effect` list semantics).

## 5 weakest (fix first)

1. `cc-input-struct-stream-frames` (CRLF broken while claimed handled; crash on truncated stream; spec deviation unstated: F1, F17).
2. `ai-agent-loop-execute-tool-calls` (crashes outside the promised "no exception" contract: F5).
3. `craft-dependency-graph-cycle-detection-7-async-shell-over-scheduler` (cancellation leaks tasks, self-cancel aborts: F6).
4. `craft-append-only-log-derived-state-6-step-journal-replay` (aliasing corruption, fewer-calls hole, unverified Temporal quote: F2, F7, F9).
5. `craft-bounded-containers-every-dict-has-an-exit-6-message-list-token-budget` (None/list content crash, unreproducible numbers, tokenizer claim needs the safe wording: F3, F11, F13).

## Counts

wrong 6, missing 2, unverified 5, weak 9, style 0 (total 22).
