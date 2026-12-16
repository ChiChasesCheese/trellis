---
id: vcl-aisdk-context-approval-subagent
node: stack.ai-sdk
type: qa
step: 3
---
## Q
AI SDK 里怎么把 API key 这类值送进工具又不进 prompt？工具审批有几种结果？子 agent 的上下文怎么隔离？

## A
**根本约束：prompt 里的东西模型都看得到，所以密钥走 context；有副作用的调用走审批；大量读取走子 agent。**

**两种 context，都不自动进 prompt：**
- **`runtimeContext`：** 整个循环共享的服务端状态（租户、功能开关、请求 id、任务进度）；`prepareStep`、生命周期回调、审批函数里可读，步骤间可更新。
- **`toolsContext`：** 按工具名索引的 map，每个工具用自己的 `contextSchema` 校验，`execute` 只拿自己那份 `context`（API key、作用域），第三方工具读不到别人的。
- 模型和其他工具看不到 key；但防不了工具自己的代码泄露。

**工具审批 `toolApproval`，每条规则返回四种状态之一：**
- `not-applicable`（默认，直接执行）
- `approved`（记一条自动批准再执行）
- `denied`（记一条自动拒绝，返回被拒输出，可带 reason）
- `user-approval`（发 `tool-approval-request`，停下等明确回应）

规则可按工具的 map，或看输入的函数，或对所有工具统一的函数。文档例：非 admin 的付款一律 `denied`，金额超 1000 才 `user-approval`，其余直接执行。只对 AI SDK 自己执行的工具生效，provider 侧工具不走它。

**往返机制：**
1. 规则返回 `user-approval`，该调用**不执行**，应用收到 `tool-approval-request`。
2. 应用收集人的决定，带 `tool-approval-response` 再调一次；批准则在第二次调用里运行；拒绝则模型收到"被拒绝"输出，可不靠它直接回答。
3. 指令里要写"工具执行未获批准时不要重试"，否则模型可能反复请求。
4. 批准由客户端回传，可被伪造：服务端按当前工具 schema 重校验输入、重评审批策略，策略拒绝的即使带"批准"也不执行；要防篡改再给批准签名（`experimental_toolApprovalSecret`，HMAC 绑定工具名、调用 id 和输入，每个服务实例同一密钥）。

**子 agent：** 父 agent 的一个工具，`execute` 里调另一个 agent。
- 有自己的上下文窗口，可读几十万 token，只回父 agent 一个摘要（文档例约 1,000 token）；`toModelOutput` 控制父模型看到什么。
- 适合：要探索大量 token、并行研究、上下文会超限、按能力隔离工具。任务简单或顺序够用就不用，它增加延迟和复杂度。

```mermaid
flowchart TD
  P["父 agent"] -->|"调用工具"| S["子 agent"]
  S --> R["读大量文件"]
  R --> S
  S -->|"约1000 token 摘要"| P
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://ai-sdk.dev/docs/ai-sdk-core/runtime-and-tool-context；https://ai-sdk.dev/docs/agents/tool-approvals；https://ai-sdk.dev/docs/agents/subagents；https://vercel.com/blog/ai-sdk-7（2026-12-15 读）

</details>
