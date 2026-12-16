# 05 · 可持久化的步骤执行器：日志、重放、幂等键和审批

限时 60 分钟，Python（标准库）。

第一遍先做 Part 1–2（约 30 分钟），跑 `-m \"part1 or part2\"` 的测试；Part 3–4（约 30 分钟）对应面试官的追问，第二遍再做全套。

一个智能体（agent）任务可能跑几十分钟：调模型、调 API、等人批准。进程随时可能被杀，部署也会打断它。要让它"断了能接着跑，而且已经做过的事不再做第二次"，常见做法是重放（replay）：把每一步的结果写进日志，崩溃后从头重新执行工作流函数，已经有记录的步骤直接返回记录，第一个没有记录的步骤才真正执行。这组练习让你写一个迷你版：日志、重放、非确定性检测、重试、休眠和审批。测试里没有真实的等待和线程，时间全部来自注入的时钟。

## 背景：先把几个词说清楚

| 词 | 白话 |
|---|---|
| 工作流（workflow） | 一个普通函数 `wf(ctx, ...)`，只负责"编排"：按顺序调用 `ctx.step`、`ctx.sleep`、`ctx.wait_for_approval`。它自己不碰外部世界 |
| 步骤（step） | 真正产生副作用的一次调用（调模型、扣款、发消息）。结果写进日志 |
| 日志（journal） | 每个运行（run）一个记录列表，只追加；唯一的例外是 `update`，它把休眠或审批的记录标记为完成并写入结论，第 `i` 条对应工作流里第 `i` 次 `ctx` 调用 |
| 重放（replay） | 崩溃后重新从头执行工作流函数；前面有记录的调用直接返回记录，局部变量因此被重建 |
| 非确定性（non-determinism） | 重放时工作流函数走了和日志不一样的路：调用顺序、名字或输入变了。结果不可信，必须立刻报错 |
| 至少一次（at-least-once） | 步骤可能在"副作用已发生、结果还没写进日志"时崩溃，重放时会再执行一次。所以步骤必须能被重复执行而不产生第二次效果 |
| 幂等键（idempotency key） | 同一个逻辑操作每次都带同一个键，下游据此去重。这里是 `"<run_id>:<调用下标>"` |
| 休眠（sleep） | 暂停到某个时刻。暂停期间不占任何计算资源：运行直接结束，到点再重放 |
| 审批（approval） | 暂停到有人批准、拒绝，或超时。批准通过一个带令牌（token）的事件送进来 |
| 令牌（token） | 只用来把事件送到正确的等待点，**不证明发送者是谁** |

## 接口约定

`starter.py` 已经给出异常类、`Record`、`digest`（对任意可序列化的值求稳定短哈希）、`Approval`、`RunResult`。你要实现 `Journal`、`Ctx`、`Runner`。

- `Runner(journal, clock, wait=time.sleep)`：`clock()` 返回当前时间，`wait(秒)` 是重试之间的等待，测试里换成记录器。三个都是公开属性：`runner.journal`、`runner.clock`、`runner.wait`。
- `Runner.run(run_id, workflow, *args) -> RunResult`：新建 `Ctx` 并调用 `workflow(ctx, *args)`。正常返回得 `RunResult("completed", value)`；工作流抛出 `Suspended` 得 `RunResult("suspended", wake_at=..., token=...)`。`Suspended` 是 `BaseException`，工作流里的 `except Exception` 拦不住它。
- 步骤函数的签名是 `fn(idempotency_key, *args)`，返回值必须能转成 JSON。

## 任务

### Part 1：日志、重放、幂等键（约 15 分钟）

- `Journal`：`records(run_id)`、`append(run_id, rec)`、`update(run_id, index, **fields)`、`add_event(...)`、`events(...)`。纯内存，只追加。
- `ctx.step(name, fn, *args)`：
  - 第 `i` 次调用如果日志里已有第 `i` 条记录，直接返回它的 `result`，**不调用** `fn`。
  - 否则以 `f"{run_id}:{i}"` 为幂等键调用 `fn(key, *args)`，把结果经过一次 JSON 往返（`json.loads(json.dumps(...))`）后写入日志再返回；这样首次运行和重放看到的是同一个值（元组变成列表）。
  - 记录里存 `kind`、`name`、`input_hash`（`digest(list(args))`）和 `result`。
- 返回给工作流的是结果的深拷贝（首次和重放都是）：工作流改动它不能改到日志里的那一份。
- 再次 `run` 同一个 `run_id`：已完成的步骤一个都不再执行，日志不增长。不同 `run_id` 互不影响。

### Part 2：非确定性检测和重试（约 15 分钟）

- 重放时，第 `i` 次调用的（`kind`、`name`、`input_hash`）必须和第 `i` 条记录一致，否则抛 `NonDeterminismError`，信息里带下标、日志里的名字和代码里的名字。
- 工作流返回时，如果日志里还有代码没走到的记录，同样抛 `NonDeterminismError`。
- 在工作流里直接读时钟或随机数再传给步骤，下一次重放输入就变了，会被上一条抓住；正确做法是把"读时钟"本身做成一个步骤。
- 步骤失败的重试：`retries=3`（共 4 次尝试），用**同一个**幂等键；每次重试前调 `runner.wait(delay)`，默认依次等 1、2、4、8…秒（`min(2**n, 30)`，`n` 从 0 开始）；抛 `RetryAfter(delay)` 时用它指定的 `delay`；抛 `FatalError` 立刻放弃，不重试。耗尽重试后原异常继续往外抛，**失败的步骤不写日志**，下一次 `run` 会再试。进程崩溃（`BaseException`）不能被重试逻辑吞掉。

### Part 3：休眠和审批（约 20 分钟）

- `ctx.sleep(name, seconds)`：第一次到达时记录 `deadline = clock() + seconds`（只记一次）。`clock() < deadline` 就抛 `Suspended(deadline)`；`clock() >= deadline`（恰好等于也算到点）就标记完成并返回，之后的重放直接通过。
- `ctx.wait_for_approval(name, request, timeout, approvers) -> Approval`：
  - 第一次到达时记录截止时间和令牌 `f"{run_id}:{i}"`，并挂起：`RunResult` 里带着 `token` 和 `wake_at`（截止时间）。
  - `runner.deliver(run_id, token, payload)` 把事件存进日志的事件区（与步骤记录分开），返回 `True`；令牌不存在或这个审批已经有了结论返回 `False`。`payload` 形如 `{"approver": "alice", "approved": True, "request_hash": digest(request)}`。
  - 恢复时按顺序找第一个**有效**事件：发送时间不晚于截止时间（`at <= deadline`，恰好等于也有效）、`approver` 在 `approvers` 里、`request_hash` 等于当前请求的哈希（批准的必须是眼前这件事）。找到就得 `approved` 或 `rejected`（有多个有效事件时第一个胜出，哪怕它是拒绝）；没有有效事件且 `clock() >= deadline` 得 `timed_out`；否则继续挂起。
  - 结论写进日志，之后无论再来什么事件、时间过去多久，重放返回的都是同一个结论。超时和拒绝时调用方不应执行动作。
  - 请求内容、超时、审批人集合在重放时变了，算非确定性；`sleep` 的秒数变了同样算。数字按它的 JSON 文本比较。

### Part 4：调度循环和崩溃矩阵（约 10 分钟）

- `runner.drive(run_id, workflow, *args, on_suspend, crash_types=(), max_rounds=50) -> RunResult`：反复调用 `run`，直到完成。`run` 抛出 `crash_types` 里的异常表示进程死了，直接再跑一次；挂起了就把 `RunResult` 交给 `on_suspend`（它负责推进时钟或送出审批事件，它自己抛出崩溃异常也算进程死了，忽略后继续下一轮），然后再跑。超过 `max_rounds` 轮仍未完成抛 `RuntimeError`。
- 用 `drive` 通过崩溃矩阵：一个"步骤、休眠、步骤、审批、步骤"的工作流，日志有 8 次写入（5 次 `append`、休眠完成和审批结论各一次 `update`、一次 `add_event`）；在每一次写入之前和之后各杀一次进程，另外在每个步骤"副作用已发生、结果还没记录"的位置杀一次。每个下游副作用（按幂等键去重）恰好发生一次，崩溃的那一步被尝试两次，两次用同一个键。
- 上面各条里标出的边界：恰好等于的比较、多个有效事件、`sleep` 秒数变化、深拷贝。

## 例子

工作流 `checkout`：reserve、charge、`sleep(3600)`、审批、ship。

| 步骤 | 做了什么 | 结果 |
|---|---|---|
| 第一次 `run("r1", ...)` | 执行 reserve、charge；写入休眠记录，唤醒时间 `t+3600` | `suspended`，`wake_at = t+3600` |
| 时钟推进到 `t+3600`，再 `run` | reserve、charge 直接取日志，不执行；休眠到点通过；审批挂起 | `suspended`，`token = "r1:3"` |
| `deliver("r1", "r1:3", payload)` | `payload` 是 `{"approver": "alice", "approved": True, "request_hash": ...}` | 返回 `True` |
| 再 `run` | ship 以幂等键 `"r1:4"` 执行 | `completed` |

## 边界情况

- 步骤返回元组或带整数键的字典：首次运行和重放必须得到同一个值。
- 重试耗尽后失败的步骤没有记录；重试用同一个幂等键，不是每次新键。
- 事件在截止时间之前（或恰好在截止时刻）到达，但运行在截止之后才恢复：事件有效。
- 令牌被别人拿到：不是审批人、或批准的是另一个请求的事件被忽略，之后真正的批准仍然有效。
- 审批已有结论后又来重复事件，以及投给不存在的令牌或运行。
- 时钟在两次重放之间走了很远：休眠的唤醒时间不能被重新计算。

## 面试官会追问

| 追问 | 答题要点 |
|---|---|
| 工作流代码里为什么不能读时间、用随机数、遍历无序集合？ | 重放要走同一条路径；这些值每次不同，调用顺序或输入就会变，日志对不上。放进步骤，结果被记录，重放时取记录 |
| 为什么步骤是"至少一次"而不是"恰好一次"？ | 副作用和写日志不能在同一个原子操作里；崩溃在两者之间就会重做。恰好一次的效果靠幂等键加下游去重得到 |
| 步骤超时、结果未知怎么办？ | 用同一个幂等键重试，或先去下游查询这个键的状态再决定；不要生成新键 |
| 部分成功怎么办（扣了款、发货失败）？ | 补偿（saga）：为每个有副作用的步骤准备反向操作，失败时倒序执行，补偿本身也要幂等 |
| 日志要多大？代码升级后怎么办？ | 只存结果和哈希，大结果放对象存储、日志里存引用；进行中的运行按旧版本代码重放，或给工作流加版本号，新运行用新版本 |
| 审批令牌泄露了怎么办？ | 令牌只路由，不认证；恢复时校验发送者身份和权限、校验请求内容没变，并把审批和执行分开记录以便审计 |
| 和 Temporal 的信号比？ | 同一类机制：外部事件进入历史，工作流等待它；要处理重复信号、已结束的工作流收到信号、事件与超时竞争 |

## 评分看什么

- 先说清楚"重放"的模型：工作流函数从头再跑，调用下标就是日志下标。
- 非确定性有检测、有明确的报错信息，而且有测试。
- 幂等键由运行和下标派生，重试和重放都不变。
- 审批的三个检查（时间、身份、请求内容）和"结论只记录一次"。
- 崩溃测试覆盖每一个写入点，而不是只测一个。

## 怎么跑

```bash
cd vault/interviews/companies/vercel
uv run --project ../../../.. pytest practice/05_durable_runner -q                 # 参考解
IMPL=starter uv run --project ../../../.. pytest practice/05_durable_runner -q    # 你的 starter.py
```
