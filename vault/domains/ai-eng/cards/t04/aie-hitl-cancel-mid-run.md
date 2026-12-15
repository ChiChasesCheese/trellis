---
id: aie-hitl-cancel-mid-run
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 8
tags: [实践]
---
## Q
**Human-in-the-loop · 用户中途说"停"：agent 该怎么停？**｜实践 · 必会

agent 正在依次执行"读日志，改配置 A，改配置 B"。用户在改配置 A 的过程中发了"停"。直接杀掉任务会怎样？正确的停法是什么？

## A
**直接杀会留下半成品：** 配置 A 写了一半，状态不一致，没人知道它改到了哪里。取消要做到**协作式（cooperative）**：agent 主动在安全点检查停止信号并收尾，而不是被外力打断。

**规则：**
- **立刻停止发起新的工具调用：** 每个步骤边界先检查 `stop` 标志；
- **在途调用按安全性区别对待：** 只读调用可以取消（丢弃结果即可）；**写调用不要中途取消**，等它完成并记录结果，或者用事务/幂等键保证它要么完整做完要么没做。绝不让一个写入被放弃在半途；
- **快：** 用户说停后，延迟应该是"当前这一步的剩余时间"，所以长步骤也要有内部检查点和超时；
- **把做过的事存下来：** 已完成哪些步骤、各步结果、停在哪一步，写入持久状态。这样用户接着说"继续"或"撤销刚才的"时，agent 有上下文，知道哪些已生效。

```python
async def agent_run(steps, stop: asyncio.Event, log: list):
    for i, step in enumerate(steps):
        if stop.is_set():                       # 步骤边界检查
            log.append(("stopped_before", i)); return "stopped"
        if step["write"]:
            task = asyncio.ensure_future(step["fn"]())
            try:
                await asyncio.shield(task)      # 外层被取消时，内部的写不会被打断
            except asyncio.CancelledError:
                await task                      # 等写做完
                log.append(("write_done", i))   # 记录之后再把取消传出去
                raise
            log.append(("write_done", i))
        else:
            await step["fn"]()
            log.append(("read_done", i))
    return "finished"
```

验证两种停法，步骤都是 `[读, 写, 写]`：（1）在第一个写入进行时 `stop.set()`，日志是 `read_done 0, write_done 1, stopped_before 2`；（2）在同一时刻直接 `task.cancel()`，日志是 `read_done 0, write_done 1`，任务随后以 `CancelledError` 结束。两种情况下第一个写入都完整落地并被记录，第二个写入没有开始。只用 `shield` 而不捕获 `CancelledError` 会让写在后台做完却没有记录，这正是"半记录的写"。

```mermaid
stateDiagram-v2
  [*] --> 运行
  运行 --> 收到停止: 用户说 stop
  收到停止 --> 收尾: 在途读取丢弃，在途写入做完
  收尾 --> 已停止: 记录已完成与未做的步骤
  已停止 --> 运行: 用户说 继续
  已停止 --> [*]: 用户说 撤销（按记录反向补偿）
```

**撤销要靠记录：** "撤销"只能撤销已记录的写，且需要每个写工具有对应的补偿操作（如改回旧值，旧值要在写之前存下）。不可逆的写（发邮件）无法撤销，所以前面才要审批。

**与 durable workflow 的关系：** 工作流引擎里取消通常只改变 run 的状态、不再调度后续步骤；已经在执行的函数不一定被强行终止（Temporal 的 activity 要靠心跳才能收到取消），所以长任务仍要在内部自己检查停止信号。聊天里发一句"stop"就是这类用户触发的中断入口。

<details class="pt" markdown="1"><summary>出处</summary>

协作式取消与补偿为通用工程做法；asyncio 代码在本机跑通（含 `task.cancel()` 的情形）

</details>
