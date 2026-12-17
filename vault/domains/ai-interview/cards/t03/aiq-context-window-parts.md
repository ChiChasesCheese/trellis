---
id: aiq-context-window-parts
node: t03.context-window
type: qa
step: 1
tags: [面试题, aiei::3.3]
---
## Q
**Context window · 七个组成**｜面试题 · 必会

模型每次请求实际看到的输入包含哪些部分？它们怎么共用同一个 token 预算？

## A
**一句话：** 七个部分：system prompt、user message、few-shot examples、retrieved context、tool definitions、conversation history、output schema。它们被拼成一个序列，**输入和输出共用同一个窗口**。

```mermaid
flowchart TD
  A[System prompt] --> G[拼成一个 token 序列]
  B[Tool definitions] --> G
  C[Few-shot 示例] --> G
  D[Retrieved 文档] --> G
  E[对话历史] --> G
  F[User message] --> G
  G --> H[输出占剩余空间]
```

| 部分 | 变不变 | 典型问题 |
|---|---|---|
| System prompt | 不变 | 越写越长，互相矛盾 |
| Tools | 基本不变 | 几十个工具的 schema 占几千 token |
| 示例 | 可固定可动态 | 顺序和质量影响结果 |
| 检索文档 | 每次变 | 塞太多，噪声变多 |
| 历史 | 越来越长 | 挤掉指令，需要截断或摘要 |
| 输出格式 | 不变 | 限制过死会伤推理 |

**预算算术：** 128K 窗口，输入 100K，输出最多剩 28K；多数 API 还对输出另设上限，两个限制取小者。

**Staff 层：**
- 把不变的部分（system、tools、固定示例）放在最前面，变化的放后面：这样 prompt caching 的前缀能命中，重复的那部分输入计费和 TTFT（首 token 延迟，请求发出到第一个字出来的时间）都明显下降（各家折扣不同）。
- 窗口塞满不等于都用得上：关键指令放开头或结尾，中间的内容更容易被忽略。
- 历史是增长最快的一块：用滑动窗口、摘要或把事实抽成结构化记忆，并给它设预算。

<details class="pt" markdown="1"><summary>追问</summary>

- **某个组成拿掉会怎样？** 没有 system prompt 就没有行为护栏；没有 output schema 下游解析随时会坏；工具描述写得含糊，模型就选错工具。

</details>
