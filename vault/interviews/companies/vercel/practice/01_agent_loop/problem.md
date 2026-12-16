# 01 · Agent 循环：工具注册、并发调用与停止条件

限时 60 分钟，Python（标准库 + `asyncio`）。

第一遍先做 Part 1–2（约 28 分钟），跑 `-m \"part1 or part2\"` 的测试；Part 3–4（约 32 分钟）对应面试官的追问，第二遍再做全套。

AI agent（能自己决定"下一步调用哪个工具"的程序）的核心是一个循环：把对话发给大模型，模型要么直接给出最终答案，要么要求调用若干工具；程序执行工具，把结果作为新消息追加到对话里，再问模型，直到模型不再要工具。这个循环里最容易出事的地方不是模型，而是工具这一侧：参数是模型生成的，可能缺字段、类型不对；工具可能抛异常、可能卡死；模型可能陷入死循环。你要写的是一个**不依赖真实模型**也能完整测试的循环：模型被换成一个"剧本"（按顺序吐出预先写好的回复），测试断言的是消息记录（transcript），不是模型说了什么话。

## 背景：先把几个词说清楚

| 词 | 白话 |
|---|---|
| 工具（tool） | 模型可以要求程序执行的一个函数，带名字和参数的 schema（描述每个参数叫什么、什么类型、哪些必填） |
| 工具调用（tool call） | 模型的一次请求："用这些参数调用这个工具"，每个调用有一个 `id` |
| 观察（observation） | 工具执行的结果，作为一条 `role="tool"` 的消息放回对话，用 `tool_call_id` 指回它回答的那个调用 |
| 一轮（turn） | 模型的一次回复；同一轮里可以有多个工具调用 |
| 剧本模型（scripted model） | 测试替身：构造时给一列回复，每次被调用按顺序返回下一条，并记下自己每次看到的消息（公开属性 `seen`，每次调用一份深拷贝）；剧本用完还被调用就抛 `RuntimeError("scripted model ran out of responses")` |
| 消息记录（transcript） | 整个 `messages` 列表。断言它，比断言模型的"话"稳定得多 |
| 只读工具（read-only） | 不改外部状态的工具，多次同时调用没有副作用冲突；有副作用的工具（写文件、发邮件）同一时刻只能跑一个 |

## 数据结构

起始文件 `starter.py` 已经给出 `ToolCall`、`ModelResponse`、`ScriptedModel`、`Tool`。消息是普通字典：

| role | 字段 |
|---|---|
| `system` / `user` | `content` |
| `assistant` | `content`（可以是空串）、`tool_calls`：`[{"id", "name", "arguments"}]`（没有调用就是空列表） |
| `tool` | `tool_call_id`、`name`、`content`（字符串）、`is_error`（布尔） |

参数 schema 用 JSON Schema 的一个小子集：`{"type": "object", "properties": {名字: {"type": ..., "enum": [...]}}, "required": [...]}`，类型只有 `string`、`integer`、`number`、`boolean`、`array`、`object`。

## 任务

### Part 1：参数校验和单个调用（约 15 分钟）

- `validate_args(schema, args) -> list[str]`：返回错误信息列表，空列表表示合法。顺序固定：先是缺少的必填参数（`missing required argument: city`），然后按参数名排序，逐个给出 `unknown argument: zip`、`city: expected string, got integer`、`unit: must be one of ['c', 'f']`。`args` 不是字典时返回 `["arguments must be an object"]`。`True` 不是 `integer` 也不是 `number`；`integer` 不接受 `2.5`；`number` 接受 int 和 float。每个参数最多报一个错：类型不对就不再检查 `enum`。`array` 和 `object` 只检查类型，不检查里面的内容。类型名在错误里用 `null / boolean / integer / number / string / array / object`。
- `render(result)`（字符串原样返回，其他值用 `json.dumps(sort_keys=True, default=str)`）和 `tool_message(call, content, is_error)`（按上表组出 `tool` 消息）已经在 `starter.py` 里给出。
- `ToolRegistry`：`register`（重名抛 `ValueError`）、`get`、`specs()`（给模型看的 `name / description / parameters` 列表，按注册顺序）、`async execute(call, default_timeout) -> dict`。`execute` **不抛异常**（取消除外），所有失败都变成 `is_error=True` 的消息：
  - 工具不存在：`unknown tool: <名字>; available: [...]`，列出现有工具，模型下一轮才有机会改正；
  - 参数不合法：`invalid arguments: ` 加上校验错误，用 `; ` 连接，**工具函数不会被调用**；
  - 工具抛异常：`tool <名字> failed: <异常类名>: <信息>`（工具自己抛出的 `TimeoutError`，比如数据库套接字超时，也属于这一类，不能说成"我们的超时"）；
  - 超时：`tool <名字> timed out after <秒数>s`，秒数按 Python 的 `{timeout}` 原样格式化（`0.01`、`5.0`）。工具自己的 `timeout` 优先，没有就用 `default_timeout`。
  - 工具函数可以是 `async def`，也可以是普通函数（普通函数放进线程里跑，这样超时才管用，卡住的同步工具也不会拖住事件循环）。

### Part 2：循环本体（约 13 分钟）

`async run_agent(model, registry, prompt, *, system=None, max_steps=8, token_budget=None, repeat_limit=3, default_timeout=5.0) -> RunResult`

- 消息记录以（可选的）`system`、然后 `user` 开头。每次调用模型传入消息列表的拷贝；模型可以是普通函数，也可以是 `async` 函数（返回值是可等待的就等它）；模型回复追加为一条 `assistant` 消息。
- 回复里没有工具调用：结束，`stop_reason="final"`，`text` 是回复的文字。
- 否则执行工具，把观察追加到记录里，继续。工具的任何失败都是观察，循环继续。
- `max_steps` 限制**模型调用次数**；到了上限，不再调用模型，`stop_reason="max_steps"`。**所有提前结束**（步数、预算、期限、重复调用）的 `text` 都是模型最后说过的非空文字，没有就是空串。`max_steps=0` 时一次也不调用。每次调用模型之前依次检查：`max_steps`，然后 `token_budget`，然后 `deadline`；同时满足时报靠前的那个。
- `RunResult` 的字段：`stop_reason`（`final`、`max_steps`、`token_budget`、`deadline`、`repeated_call`）、`text`、`messages`、`steps`（模型调用次数）、`tokens`（各次回复 `tokens` 之和）、属性 `completed`（只有 `final` 为真）。

### Part 3：同一轮多个调用，与其他停止条件（约 20 分钟）

- 同一轮里的多个调用**并发执行**，每个调用有自己的超时；一个调用失败、超时都不影响兄弟调用。观察追加到记录里的顺序**等于调用的顺序**，不管谁先完成；靠 `tool_call_id` 对应。
- 有副作用的工具（`read_only=False`）：对它的调用一个接一个按调用顺序执行，互不重叠；只读调用照常并发，也可以和这条串行链同时进行。
- 重复调用检测：整次运行里，名字和参数都相同的调用（参数按键排序后比较，所以 `{"a":1,"b":2}` 和 `{"b":2,"a":1}` 相同）累计出现第 `repeat_limit` 次时（**按调用计数，不是按轮**：同一轮里三个相同的调用就是三次；失败的、不存在的工具的调用也计数），**不执行**这一轮的任何调用，给这一轮每个调用追加一条 `is_error` 观察（`not executed: ...`），然后以 `stop_reason="repeated_call"` 结束。这样记录里每个调用仍然都有回答。
- token 预算：每次**调用模型之前**检查，已用 token 数 `>= token_budget` 就以 `stop_reason="token_budget"` 结束（`token_budget=0` 时一次也不调用）。已经返回的回复里的工具调用照常执行；最后一次回复本身就是最终答案时，超预算也算 `final`。
- 期限：`run_agent` 多接受 `deadline`（绝对时间）和 `clock`（缺省 `time.monotonic`）；每次调用模型之前 `clock() >= deadline` 就以 `stop_reason="deadline"` 结束。
- 结束工具：`finish_tool="finish"` 时，只要某一轮里有叫这个名字的调用，这一轮**不执行任何工具**：结束调用的观察是 `content="finished"`、`is_error=False`，同轮其他调用各得一条 `not executed: the run finished`（`is_error=True`），`stop_reason="final"`，`text` 是结束调用的 `answer` 参数（不是非空字符串就用这次回复的文字）。不给 `finish_tool` 时，这个名字没有任何特殊含义。

### Part 4：对消息记录做断言（约 10 分钟）

- `tool_trace(messages) -> [(工具名, 参数, 是否成功)]`：按调用顺序列出记录里所有工具调用，没有回答的算失败。
- `check_transcript(messages) -> list[str]`：结构问题的列表（空 = 合法），每条是一个字符串，必须包含下面的词：没有 `user` 消息（`no user message`）；调用没有结果（`call <id> has no result`）；结果指向不存在的调用（`unknown call id`）；同一个调用有多个结果（`call <id> has 2 results`）；调用 id 重复（`duplicate call id`）；上一轮的调用还没回答就出现了新的 `assistant` 消息（任意说明）。循环产生的所有记录，包括因为各种限制提前结束的，都必须通过这个检查。

## 例子

```python
reg = ToolRegistry([Tool("add", "sum", {"type": "object", "properties": {"a": {"type": "number"}, "b": {"type": "number"}},
                                        "required": ["a", "b"]}, add_fn)])
model = ScriptedModel([
    ModelResponse("", [ToolCall("c1", "add", {"a": 2, "b": 3})], tokens=10),
    ModelResponse("5", tokens=4),
])
r = await run_agent(model, reg, "2+3?", system="calc")
```

`r.messages` 恰好是：

| # | 消息 |
|---|---|
| 0 | `{"role": "system", "content": "calc"}` |
| 1 | `{"role": "user", "content": "2+3?"}` |
| 2 | `{"role": "assistant", "content": "", "tool_calls": [{"id": "c1", "name": "add", "arguments": {"a": 2, "b": 3}}]}` |
| 3 | `{"role": "tool", "tool_call_id": "c1", "name": "add", "content": "5", "is_error": False}` |
| 4 | `{"role": "assistant", "content": "5", "tool_calls": []}` |

`r.stop_reason == "final"`，`r.steps == 2`，`r.tokens == 14`。

## 边界情况

- 模型要求不存在的工具、参数类型错、参数多出一个字段：观察告诉模型错在哪，循环继续。
- 三个调用，第一个最慢：记录里仍是 1、2、3 的顺序。
- 一个工具永远不返回：超时后变成错误观察，同轮其他调用的结果照常收回。
- 同一个调用连续出现，或者隔了几轮又出现：都累计。只出现两次、`repeat_limit=3` 不触发。
- 剧本用完还被调用：测试应当失败，不要在循环里吞掉这个异常。
- 工具自己抛出 `TimeoutError`：是工具失败，不是超时；同步的、会睡 0.3 秒的工具配 0.01 秒超时：超时后观察立刻返回，同轮其他调用不受拖累。
- 同一轮三个相同调用且 `repeat_limit=3`：一个都不执行。

## 面试官会追问

| 追问 | 答题要点 |
|---|---|
| 为什么工具错误要返回给模型，而不是抛出去？ | 模型生成的参数本来就会出错；把"错在哪"作为观察放回去，模型下一轮通常能自己改正。抛异常等于一个坏参数就让整次运行失败 |
| 并发调用什么时候不安全？ | 调用之间有数据依赖（B 要用 A 的结果）时不能放在同一轮，模型应当分两轮；同一资源上的写操作要串行或直接拒绝；这里用 `read_only` 标记区分 |
| 用 `gather` 还是 `TaskGroup`？ | 这里要的是"兄弟不受影响"，所以每个任务内部自己捕获异常、返回错误数据；`TaskGroup` 默认一个失败就取消其他。取消（`CancelledError`）必须原样往上抛 |
| 超时在哪一层加？ | 每个调用自己的 `wait_for`，让卡死的工具不占住整轮；另外还应有整次运行的总期限 |
| 怎么防止死循环？ | 步数上限、token 预算、重复调用检测三层；任何一层触发都要返回已有的部分结果并说明停在哪一条，而不是抛异常 |
| 为什么不 patch 全局，而是传入模型？ | 模型、工具、时钟是三个接缝，各自可以换成替身；剧本模型让测试不联网、不睡觉、每次结果相同 |
| 真实模型的测试怎么做？ | 少量冒烟测试放在持续集成之外手动跑，只检查"能完成一次带工具的往返"；行为细节全靠剧本测试 |

## 评分看什么

- 模型、工具、循环是分开的三块，各自能单独替换和测试。
- 每个工具调用在记录里都有且只有一个回答，id 对得上；这一点在所有提前结束的路径上也成立。
- 每条失败路径（未知工具、坏参数、异常、超时、步数、重复、预算）都有一个测试，断言的是记录，不是文字。
- 能讲清并发调用的取舍：什么时候并发、什么时候串行、一个失败为什么不能拖垮其他。

## 怎么跑

```bash
cd vault/interviews/companies/vercel
uv run --project ../../../.. pytest practice/01_agent_loop -q                 # 参考解
IMPL=starter uv run --project ../../../.. pytest practice/01_agent_loop -q    # 你的 starter.py
```

超时测试用 0.01 秒的真实超时（`asyncio` 的超时走事件循环自己的时钟），其余测试不睡觉。
