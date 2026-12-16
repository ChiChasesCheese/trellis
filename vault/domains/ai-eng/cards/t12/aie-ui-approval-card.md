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
**选 B。** 一张审批卡片要在**不点开任何东西**的情况下回答六个问题：

| 要写什么 | 为什么 |
|---|---|
| **对象**：哪个项目、哪个环境、哪个资源 | "生产"和"预览"的风险差一个数量级 |
| **动作**：到底改什么（从什么到什么） | 用户批准的是具体的改动，不是一个意图 |
| **影响和可逆性**：谁会受影响、多久、能不能撤回 | 可撤回的操作用户敢批，不可撤回的要多看一眼 |
| **需要的权限** | 让用户知道 agent 要的访问比读多了什么 |
| **谁能批准、何时失效** | 防止线程里别人代批、防止几天后过期的计划被执行 |
| **两个明确的按钮：批准、取消（或拒绝）** | 拒绝时可附原因，原因会作为"拒绝执行"的结果交给模型，模型据此改方案 |

**状态收尾：** 点击后按钮立刻禁用，换成"已批准（某人，时间）"；批准只能用一次；过期后卡片变成"已过期，已取消"，不能再点。

**批准之后的追问不能偷偷扩大范围：** 如果用户在批准后又说"顺便也回滚预览环境"，不能沿用这次批准，要生成一张新卡片。批准只对卡片上写的对象、动作和范围有效。

**安全：客户端可以被篡改。** `useChat` 每轮把整个消息历史发回服务端，一个被改过的客户端可以伪造"已批准"。对敏感工具要让服务端**验证这次批准确实是自己发出、且对应这一个调用**：AI SDK 提供 `experimental_toolApprovalSecret`（服务端用密钥给批准请求签名并校验）。审批请求帧可以带 `approvalDescriptor`：文档说它是**可选的、不透明的、应用自定义的元信息**，客户端可以渲染或持久化它，**但不能用它来决定这次调用是否已被批准**。（它由谁生成文档没有规定；卡上建议由服务端生成，是设计选择。）`experimental_toolApprovalSecret` 在文档里标为实验性（experimental），接口可能变。

**自动批准要看得见：** 低风险操作可以自动批准，但同样走 `approval-requested` 到 `approval-responded`，界面显示"自动批准"和原因，而不是悄悄执行；这样事后能看到哪些动作没有人看过。

**批准后继续：** 用户点批准后，客户端要把结果发回服务端让 agent 继续（`sendAutomaticallyWhen` 配合 `lastAssistantMessageIsCompleteWithApprovalResponses`），否则看起来"点了批准什么都没发生"。

<details class="pt" markdown="1"><summary>出处</summary>

AI SDK 文档《Chatbot Tool Usage》（ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage，2026-12-15 读：Tool Execution Approval 的客户端界面、拒绝原因进入模型看到的结果、Securing Approvals、Auto-Submit After Approval）；vercel.com/docs/agent/chat/permissions.md 与 vercel.com/docs/agent/chat/slack.md（2026-12-15 读：计划写明目标、操作、权限，批准一次有效，过期取消，追问不得扩大已批准计划）

</details>
