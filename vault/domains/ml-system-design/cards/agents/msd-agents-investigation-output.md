---
id: msd-agents-investigation-output
node: agents.investigation
type: qa
step: 4
---
## Q
**深挖 · 输出：流式展示、带证据的结论、可信度、续聊**｜事故排查 agent

面试官：「排查要跑好几分钟，用户盯着页面。怎么让他边看边有进展？最终报告长什么样才可信？用户接着问『那回滚呢』，怎么接上？」

## A
**结论。** 用户盯着页面，所以每步完成就往事件日志追加一条带序号的事件，页面用 SSE（服务器单向推送的 HTTP 长连接）订阅、刷新凭最后序号续上；最终报告是结构化对象，每条结论必须引用可重新取回的证据；续聊以同一会话 ID 打开，上下文是账本和报告而非原始记录。

```mermaid
sequenceDiagram
  autonumber
  participant A as agent 工作流
  participant L as 事件日志
  participant P as 告警页
  A->>L: 追加 step_started seq 12
  L-->>P: SSE 推送 seq 12
  A->>L: 追加假设更新 seq 13
  P->>L: 刷新 带 seq 12 重连
  L-->>P: 补发 seq 13 起
  A->>L: 追加 report_ready
  P->>A: 追问 同一会话 id
```

- **流里放什么。** `step_started`（一句话说在查什么）、`evidence_found`、`hypothesis_updated`、`report_ready`；用户第 5 秒就看到"正在对比最近一次部署前后的错误指纹"，不是转圈 4 分钟。事件持久，刷新、换设备都能回放。
```json
{"summary": "...",
 "causes": [{"claim": "...", "confidence": "high|medium|low",
   "evidence": [{"kind": "log|metric|deploy|diff", "ref": "link",
                 "query": "...", "window": "...", "quote": "..."}]}],
 "ruled_out": ["..."],
 "next_steps": [{"action": "...", "risk": "...", "needs_approval": true}]}
```
- **证据是引用不是转述。** `ref` 是带查询和时间窗的深链接，点开就是同一份数据；`report_ready` 前服务端逐条校验：必须是本次运行取回过的数据、引文真实出现，校验不过的结论不放行。
- **可信度由规则给。** 两类以上独立信号一致且排除替代假设为高；预算耗尽时只有一类信号为中（写明缺哪类）；只靠推理为低；没证据就是"未找到"。模型自报的"90% 把握"不可校准。
- **下一步带风险与是否需审批。** 回滚、改配置只是建议，执行走审批。
- **写明没查到什么。** 日志过保留期、某数据源无权限都列出，免得用户以为"查过了没问题"。
- **续聊。** 加载账本和报告摘要作上下文（不是 25 步原始输出），agent 可继续调工具，新证据追加到同一报告并带版本号；"重新排查"是新运行，旧报告保留。
- **故障。** SSE 断线：重连带 `Last-Event-ID` 补发，不丢不重。用户中途离开：排查继续在服务端跑，结果留在告警页，可选推 Slack。
