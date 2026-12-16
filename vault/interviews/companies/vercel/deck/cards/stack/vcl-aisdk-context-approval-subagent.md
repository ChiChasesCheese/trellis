---
id: vcl-aisdk-context-approval-subagent
node: stack.ai-sdk
type: qa
step: 3
---
## Q
AI SDK 里怎么把 API key 这类值送进工具又不进 prompt？工具审批有几种结果？子 agent 的上下文怎么隔离？

## A
**两种 context，都不会自动进 prompt：**
- **`runtimeContext`：** 整个循环共享的服务端状态（租户、功能开关、请求 id、任务进度）。在 `prepareStep`、生命周期回调和审批函数里可读，步骤之间可以更新。
- **`toolsContext`：** 按工具名索引的 map。每个工具用自己的 `contextSchema` 校验，`execute` 只拿到属于它的那份 `context`（API key、作用域）。AI SDK 7 的说明是这样设计，防止第三方工具读到它不需要的上下文。
- 作用：模型和其他工具都看不到 key。注意这只管"不进 prompt、不给别的工具"，不能防工具自己的代码泄露 key。

**工具审批 `toolApproval`：** 每条规则返回四种状态之一：
- `not-applicable`（默认，直接执行）
- `approved`（记一条自动批准再执行）
- `denied`（记一条自动拒绝，返回被拒绝的输出，可带 reason）
- `user-approval`（发出 `tool-approval-request`，停下等明确回应）

规则可以是按工具的 map，也可以是看输入的函数，还可以是对所有工具统一的函数。文档示例：非 admin 的付款一律 `denied`，金额超过 1000 才 `user-approval`，其余直接执行。只对 AI SDK 自己执行的工具生效，provider 侧执行的工具不走它。

**往返机制（面试官接着会问的）：**
1. 模型调用工具，规则返回 `user-approval`，这次调用**不执行**，应用收到 `tool-approval-request`。
2. 应用向人收集决定，带着 `tool-approval-response` 再调一次；批准则工具在第二次调用里运行；拒绝则模型收到"被拒绝"的输出，可以不靠这个工具结果直接回答。
3. 被拒绝后要在指令里写"工具执行未获批准时不要重试"，否则模型可能反复请求同一个调用。
4. 批准是客户端回传的，会被伪造：服务端会按当前工具的 schema 重新校验输入、重新评估审批策略，策略拒绝的调用即使客户端带了"批准"也不会执行；要防篡改还要给批准签名（`experimental_toolApprovalSecret`，HMAC 绑定工具名、调用 id 和输入，伪造或改动的批准会被拒绝，每个服务实例要用同一个密钥）。

**子 agent（subagent）：** 父 agent 的一个工具，`execute` 里调用另一个 agent。
- 子 agent 有自己的上下文窗口，可能读几十万 token，只回给父 agent 一个摘要（文档举例约 1,000 token）；`toModelOutput` 控制父模型看到什么。
- 适合：要探索大量 token、要并行研究、上下文会超限、要按能力隔离工具。
- 不适合：任务简单、顺序执行够用。文档明说子 agent 增加延迟和复杂度。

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
