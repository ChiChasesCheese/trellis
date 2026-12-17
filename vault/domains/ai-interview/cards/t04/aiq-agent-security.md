---
id: aiq-agent-security
node: t04.agent-security-guardrails-sandboxing
type: qa
step: 1
tags: [面试题, aiei::4.25]
---
## Q
**Agent security · guardrails 与 sandboxing**｜面试题 · 必会

tool-using agent 有哪些独有的安全威胁？guardrails 和 sandboxing 分别怎么防？

## A
**一句话：** agent 把模型输出、外部内容和工具执行连在了一起，所以有普通应用没有的风险。防御是分层的：guardrails 在**行动前后检查**，sandboxing 在**出错时限制损失**，两者缺一不可。

| 威胁 | 说明 | 防御 |
|---|---|---|
| Prompt injection | 用户输入里的指令企图覆盖系统行为 | 指令层级，校验工具参数，输出过滤 |
| Indirect injection | 指令藏在被检索的文档、网页、工具输出里 | 外部内容当**数据**不当指令；隔离 |
| Tool misuse | agent 被诱导调用不该调的工具，或参数不安全 | schema 校验，权限范围，执行前策略检查 |
| 数据外泄 | 敏感信息通过输出或某个工具传了出去 | 访问控制，输出过滤，按工具的数据策略，最小权限凭证 |
| 资源耗尽 | 触发昂贵或无限的工具循环 | 限流，token 预算，超时，单任务成本上限 |

```mermaid
flowchart TD
  U[用户输入] --> I[输入 guardrail]
  I --> A[agent 提出动作]
  A --> M[执行前 guardrail]
  M --> S[沙箱里执行工具]
  S --> O[输出 guardrail]
  O --> R[返回用户]
```

**Guardrails 三个位置：** 输入（识别注入、违规话题、限流）；执行中、工具调用前（校验参数、拦截对生产库的写、标记异常大的请求）；输出（PII、幻觉、违规，可以脱敏、重新生成或升级）。实现可以是规则（正则、黑名单）、训练好的分类器，或用小模型审大模型。

**Sandboxing：** 限制文件访问、凭证、网络出口、执行时间和资源。模型可以提议，执行环境决定允许什么。

**Staff 层：**
- guardrail 里的模型检查是**概率性**的，会被绕过；真正硬的边界是确定性的：权限、网络白名单、只读凭证、人工审批。不要把安全押在「提示里写了不许」上。
- 工具权限用**调用者的身份**，而不是 agent 的万能服务账号，否则 agent 变成越权的跳板。
- 日志和审计：所有被拦截和被放行的动作都记录，用来发现新的攻击模式，也用于事后追查。
