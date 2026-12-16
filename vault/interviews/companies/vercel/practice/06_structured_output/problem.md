# 06 · 结构化输出：从模型文本到带类型的对象，失败时带着错误让模型重试

限时 60 分钟，Python（标准库）。

第一遍先做 Part 1–2（约 32 分钟），跑 `-m \"part1 or part2\"` 的测试；Part 3–4（约 28 分钟）对应面试官的追问，第二遍再做全套。

让大模型"返回 JSON"，在生产里至少有四种出错方式：回答里夹着解释文字或代码块；JSON 语法对但字段缺了、类型不对、值越界；输出被 token 上限截断；模型拒绝回答。这组练习让你写一个小库：从文本里取出 JSON，校验成带类型的冻结对象，失败时把"哪个字段、违反了什么规则"写成一条短消息发回给模型，最多重试几次。模型用一个剧本假模型代替，没有网络。

## 背景：先把几个词说清楚

| 词 | 白话 |
|---|---|
| 结构化输出（structured output） | 要求模型的回答符合某个结构（字段和类型），程序才能直接用 |
| 解析（parse） | 把不可信的文本或字典转成带类型的对象。解析之后的对象才允许进入业务逻辑 |
| 校验错误（validation error） | 某个字段违反了规则。一次要把所有错误都列出来，模型才能一次改完 |
| 修复重试（repair） | 把模型自己的错误回答和一条错误说明追加进对话，让它再答一次 |
| 停止原因（stop reason） | 模型为什么停：`end_turn` 正常说完；`max_tokens` 碰到输出上限被截断；`refusal` 拒绝回答 |
| 截断（truncation） | 回答在中途被切断。切断后的文本可能恰好是合法 JSON，但内容不完整，所以不能用 |
| 冻结数据类（frozen dataclass） | 创建后不能再改字段的 `@dataclass(frozen=True)`。校验过的对象不应该被悄悄改坏 |

## 接口约定

`starter.py` 已经给出异常类、`FieldError`、`ModelReply(text, stop_reason)`、`Result(value, attempts, messages)` 和模型协议 `complete(messages, max_tokens) -> ModelReply`。消息是 `{"role": ..., "content": ...}` 字典。

校验用数据类的类型注解驱动。Part 2 只需要平的字段：`str`、`int`、`float`、`bool`、`Literal[...]`、`list[标量]`、`tuple[标量, ...]`；Part 4 再加上嵌套数据类、`list[数据类]`、`数据类 | None`、`T | None`。其他注解（`int | str`、`dict`、`set` 等）一律报错 `unsupported type`，不猜。约束写在 `field(metadata=...)` 里：`min`、`max`（数值）、`min_len`、`max_len`（字符串和列表长度）。

## 任务

### Part 1：从文本里取出 JSON（约 12 分钟）

`extract_json(text) -> Any`：

- 优先取代码围栏（```` ``` ```` 或 ```` ```json ````）里的第一个能解析的 JSON 对象或数组；没有围栏就在整段文本里找第一个能解析的 `{` 或 `[`。
- 候选解析失败（比如 `{oops}`）就跳过，继续往后找。字符串里的大括号不影响。
- 括号嵌套（双引号字符串之外的 `{` `[`）在文本任何位置超过 `MAX_DEPTH = 64` 层：不去解析，直接当作找不到，抛 `NoJsonFound`。用一遍线性扫描判断，10 万层的 `[` 既不会 `RecursionError`，也不会慢。
- 找不到抛 `NoJsonFound`（`ValueError` 的子类）。`{'a': None}`、`NaN`、`__import__(...)` 这类不是 JSON 的东西一律当作找不到。**不许用 `eval`**，用 `json.JSONDecoder.raw_decode`。顶层是数字或字符串的不算。

### Part 2：校验成带类型的平对象（约 20 分钟）

`parse(cls, data) -> cls 的实例`：

- 缺必填字段、未知字段、类型不对、违反 `Literal` 或范围或长度约束，都要报错；全部问题一次列出，抛 `ValidationError`，其 `errors` 是 `FieldError(path, message)` 列表，信息里要有规则（比如允许的取值、下限）。
- 非有限的数（`1e999` 解出来是 `inf`）不接受，报错。
- 严格类型：字符串 `"12"` 不是 `int`；`True` 不是 `int`；`1.5` 不是 `int`；`float` 字段接受整数并转成 `float`；`null` 不等于"没有这个字段"。
- 未知字段拒绝，不是悄悄丢掉。顶层不是对象时 `path` 是 `""`。
- 有默认值的字段可以缺省；成功时返回数据类实例（`tuple` 注解的字段把 JSON 数组转成元组）。

### Part 3：修复循环（约 15 分钟）

`structured_call(model, messages, cls, *, max_repairs=2, max_tokens=1024) -> Result`：

- 调 `model.complete`，对回复做 `extract_json` 加 `parse`。成功就返回 `Result(value, attempts, messages)`，`messages` 是**最后一次**调用模型时发出去的消息列表（最终被接受的回答不追加进去）。
- 失败（没有 JSON，或校验错误）：把模型自己的回答作为 `assistant` 消息、`feedback(error)` 作为 `user` 消息追加，再调一次。总共最多 `1 + max_repairs` 次调用，用完抛 `StructuredOutputError(attempts, last_error, messages)`。
- `feedback(error, truncated=False)`：一条短消息，逐条列出出错字段和规则，最后要求"只回复修正后的 JSON"；最多列 `MAX_FEEDBACK_ERRORS` 条，多的写成"and N more"。没有 JSON 的情形和截断各有一句自己的说明：没有 JSON 的那句必须含 `JSON`，截断的那句必须含 `cut off`；校验错误的每一行必须含字段路径和规则，并且整条消息少于 600 个字符。
- 不修改调用者传入的 `messages` 列表。
- `stop_reason == "refusal"`：立刻抛 `Refused(text)`，不解析、不重试。
- `stop_reason == "max_tokens"`：**不解析**这条回复（哪怕它看起来是完整的 JSON），按失败处理，反馈里说明被截断，并且下一次调用把 `max_tokens` 翻倍。

### Part 4：嵌套结构、跨字段规则和防护（约 13 分钟）

- 嵌套数据类、`list[数据类]`、`数据类 | None` 都要支持（`None` 只对 `| None` 的字段有效）；错误路径指到里面，比如 `items[1].qty`、`approver.qty`、`items[2].sku`。
- 列表元素类型错、整个字段该是数组却给了对象，路径分别是 `items[0]`、`items`。
- 跨字段规则：数据类可以有一个 `check()` 方法，返回 `[(子路径, 消息)]`（子路径为空表示对象本身）。所有字段都校验通过之后才调用它，返回的每一项成为 `FieldError`，路径是对象路径加子路径，比如 `windows[1].end`；字段本身有错时不调用。
- 一次回答里有很多错误时，反馈仍然是有长度上限的短消息。
- 输入是恶意文本时：不执行任何东西；`__class__` 这类字段名作为普通未知字段被拒绝；10 万层嵌套的 `[` 当作找不到 JSON（Part 1），修复循环照常进行，用完次数得到 `StructuredOutputError`。

## 例子

1. 用户要求把这次故障整理成 JSON。
2. 模型回答 `{"service": "api", "severity": "urgent", "affected_users": -1}`。
3. 校验失败，三个错误：severity 不在 low/medium/high 里，affected_users 小于 0，service 缺失。
4. 追加两条消息：assistant（它自己的回答）和 user（下面的反馈）。

```text
Your JSON did not validate:
- severity: must be one of ['low', 'medium', 'high']
- affected_users: must be >= 0
- service: required field is missing
Reply with the corrected JSON only.
```

5. 模型回答 `{"service": "api", "severity": "high", "affected_users": 12}`，得到 `Result(value=Incident(...), attempts=2)`。

## 边界情况

- 回答里有两个大括号片段，第一个不是 JSON。
- 围栏里是别的语言的代码，JSON 在围栏外。
- `max_tokens` 截断但内容恰好是一个合法 JSON：仍然不能用。
- 重试用完后失败，要带着最后一次错误和完整对话。
- 拒绝不消耗重试次数，也不被当成格式错误。
- 布尔值冒充整数、空字符串、超长字符串、`null`。

## 面试官会追问

| 追问 | 答题要点 |
|---|---|
| 模型层面有哪些办法让输出更可靠？ | 提示里写清格式；JSON 模式；按 schema 约束解码（采样时屏蔽会破坏语法的 token）；工具调用的参数同理。但约束解码只保证语法，不保证语义：一个合法的枚举值仍可能选错 |
| 既然有约束解码，为什么还要自己校验？ | 语义和业务规则（范围、跨字段关系）要自己查；截断和拒绝会产生无效或空输出；不同供应商能力不一样 |
| 为什么把错误发回去而不是直接重试？ | 同样的输入大概率同样的错；告诉它哪个字段违反了什么规则，一两次就能改对。重试次数要小，否则成本和延迟失控 |
| 重试怎么控制成本？ | 次数上限；错误信息短而具体；截断时才加大 `max_tokens`；对同一种错误反复出现的字段，改提示或 schema，而不是加重试 |
| 为什么拒绝和截断要单独处理？ | 拒绝重试没用，应该交给上层（换提示、问人）；截断是容量问题，要给更多空间或缩小请求，不是格式问题 |
| 用 pydantic 和手写有什么区别？ | 手写这一版是为了讲清楚机制；生产里用 pydantic 或 JSON Schema 校验器，错误路径和类型支持更完整，思路一样 |

## 评分看什么

- 解析在边界上完成，业务代码只见到校验过的冻结对象。
- 错误一次列全，带路径和规则；反馈消息短且有上限。
- 截断、拒绝、没有 JSON、校验失败四种情况分别处理，且有测试。
- 没有 `eval`；对恶意输入保守。
- 不修改调用者的数据；重试次数有硬上限。

## 怎么跑

```bash
cd vault/interviews/companies/vercel
uv run --project ../../../.. pytest practice/06_structured_output -q                 # 参考解
IMPL=starter uv run --project ../../../.. pytest practice/06_structured_output -q    # 你的 starter.py
```
