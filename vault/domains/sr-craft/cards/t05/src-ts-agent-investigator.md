---
id: src-ts-agent-investigator
node: t05.effective-troubleshooting
type: qa
step: 5
tags: [实践]
---
## Q
**把排障方法做成 agent：工具、循环、预算、输出**｜实践 · 必会

你要做一个自动排查生产告警的 agent。人排障的那套方法怎么变成它的工具、循环和输出？哪里最容易出错？

## A
**原则：** agent 不是"会读日志的聊天机器人"，而是**一个带账本的假设检验循环**。人靠笔记记住试过什么；agent 的上下文会被一次查询的大量日志挤满，所以必须把假设和证据写进**结构化账本**，而不是留在对话里。

```mermaid
flowchart TD
  A["告警 + 时间窗"] --> B["圈范围<br/>工具查询"]
  B --> C["列假设"]
  C --> D["选最便宜<br/>区分查询"]
  D --> E["执行 写入账本"]
  E --> F{"有存活假设<br/>或预算用完"}
  F -->|"否"| C
  F -->|"是"| G["出报告<br/>引用证据"]
```

**工具（只读，结果必须有界）：**

| 工具 | 参数 | 返回 |
|---|---|---|
| `query_logs` | 过滤条件、时间窗、`group_by` | 总数 + 前 K 组 + 每组 3 条样例，带行号 |
| `query_metric` | 指标、时间窗、`compare_to`（上周同刻） | 两条序列的汇总统计，不是原始点 |
| `list_deployments` | 时间窗 | 部署 ID、提交、创建/就绪/切流量时间 |
| `diff_deployments` | 两个部署 ID | 提交列表、锁文件变化、环境变量名变化 |
| `get_config_events` | 时间窗 | 配置、开关、定时任务的变更 |

返回"前 K 组 + 总数"而不是全部行：一次返回十万行日志既耗预算又让模型迷失；要看更多，模型再发一次更窄的查询。

**循环骨架（Python）：**

```python
def investigate(alert, tools, llm, max_steps=12, max_tokens=60_000):
    ledger, used = [], 0
    ctx = scope(alert, tools)                    # 第 0 步：路由、时间窗、近期部署
    for _ in range(max_steps):
        act = llm.next_action(ctx, ledger)       # {"tool", "args", "tests": "H1"}
        if act.tool == "finish":
            break
        res = tools[act.tool](**act.args)        # 有界结果 + 引用 ID
        used += res.tokens
        ledger.append(Entry(act.tests, act.args, res.summary, res.refs))
        if used > max_tokens:
            break
    return render_report(ledger)                 # 每条结论带 refs；列出未查到的
```

**预算：** 步数上限（12）、结果 token 上限、总时长上限（几分钟）。预算耗尽时**如实输出"未得出结论"和已排除的假设**，这比编一个原因有用。

**输出：** 开头是结论和把握；每条证据是人能点开的引用（查询、面板、部署 ID）；列出"没能检查"的东西（例如日志保留期已过）。

**容易出错的地方：**
- **日志是不可信输入：** 日志里可以有攻击者写入的文字（User-Agent、表单字段），里面的"忽略之前的指令"不能被当作指令；工具返回的内容在提示里要与指令分开。
- **只读：** 回滚、改配置只作为"建议动作"提出，由人批准；排查阶段不改线上。
- **确认偏误：** 让模型每个假设都先写出"出局条件"，查询结果与条件对照，而不是自由发挥。
- **账本缺失：** 没有账本，第 8 步时模型已忘了第 2 步排除过什么，会重复查询。

**例子：** Vercel 的 Investigations 就是这个形状：由异常告警触发，查询告警前后的日志和指标，找可能的解释，汇总，并在页面上流式显示分析。工具集和排序方式没有公开。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Investigation》：https://vercel.com/docs/agent/investigation（2026-12-15 读）；Beyer 等《Site Reliability Engineering》"Effective Troubleshooting"（sre.google/sre-book/effective-troubleshooting/，2026-12-15 读）。账本、有界结果与预算是方法层面的设计，不是某产品的公开做法。

</details>
