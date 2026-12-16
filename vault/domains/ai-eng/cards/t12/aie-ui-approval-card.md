---
id: aie-ui-approval-card
node: t12.progress-and-approvals
type: qa
step: 2
tags: [实践]
---
## Q
**审批卡片该写什么 · 一次看懂，还要防止被伪造**｜实践 · 必会

agent 要回滚生产环境的一次部署，需要用户批准。下面两种卡片你选哪一个？为什么？A：「agent 想执行一个操作，是否批准？[是][否]」；B：「回滚 shop-web 的生产部署 dpl_9f2 到 dpl_8e1。影响：当前对外流量切到旧版本，约 1 分钟生效，可再次回滚。需要权限：修改部署。由你本人批准，30 分钟后失效。[批准][取消]」。

## A
**选 B：卡片不点开就写清对象、动作、影响与可逆性、权限、谁能批和失效时间，并由服务端验证批准是真的。** 根因：用户批准的是具体改动不是意图，客户端又可能被篡改。

| 要写什么 | 为什么 |
|---|---|
| **对象**：项目、环境、资源 | "生产"和"预览"的风险差一个数量级 |
| **动作**：从什么改到什么 | 批准的是具体改动 |
| **影响和可逆性**：谁受影响、多久、能否撤回 | 可撤回的敢批，不可撤回的要多看一眼 |
| **需要的权限** | 让用户知道 agent 要的访问比读多了什么 |
| **谁能批、何时失效** | 防线程里别人代批、防过期计划几天后被执行 |
| **批准、取消两个明确按钮** | 拒绝可附原因，原因作为"拒绝执行"的结果交给模型，模型据此改方案 |

**收尾：** 点击后按钮立刻禁用，换成"已批准（某人，时间）"；只能用一次；过期后变成"已过期，已取消"。

**批准后追问不扩大范围：** 批准后用户又说"顺便也回滚预览环境"，要生成新卡片。

**安全：客户端可被篡改。** `useChat` 每轮把整个消息历史发回服务端，被改过的客户端可伪造"已批准"。敏感工具要让服务端**验证这次批准确实是自己发出、且对应这一个调用**：AI SDK 的 `experimental_toolApprovalSecret`（服务端用密钥签名并校验，文档标为实验性，接口可能变）。审批请求帧可带 `approvalDescriptor`：文档说它是**可选的、不透明的、应用自定义的元信息**，客户端可渲染或持久化，**但不能用它决定这次调用是否已被批准**（由谁生成文档未规定；建议服务端生成，是设计选择）。

**自动批准要看得见：** 低风险操作可自动批准，同样走 `approval-requested` 到 `approval-responded`，界面显示"自动批准"和原因，事后看得到哪些动作没人看过。

**批准后继续：** 客户端把结果发回服务端让 agent 继续（`sendAutomaticallyWhen` 配合 `lastAssistantMessageIsCompleteWithApprovalResponses`），否则像"点了批准什么都没发生"。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Chatbot Tool Usage》（ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage，2026-12-15 读：Tool Execution Approval 的客户端界面、拒绝原因进入模型看到的结果、Securing Approvals、Auto-Submit After Approval）；vercel.com/docs/agent/chat/permissions.md 与 vercel.com/docs/agent/chat/slack.md（2026-12-15 读：计划写明目标、操作、权限，批准一次有效，过期取消，追问不得扩大已批准计划）

</details>
