---
id: aiq-prompt-rag-ft
node: t10.prompting-rag-fine-tuning
type: qa
step: 1
tags: [面试题, aiei::3.2, aiei::10.1]
---
## Q
**Prompting vs RAG vs fine-tuning · 怎么选**｜面试题 · 必会

一个团队想让 LLM 在自己的业务上表现更好。prompting、RAG（retrieval-augmented generation，检索外部文档塞进 prompt）和 fine-tuning（用示例继续训练模型权重）三条路，你怎么决定先做哪个？

## A
**一句话：** 先诊断瓶颈再选手段：说清楚任务就能做对是**指令问题**，用 prompting；缺私有或会变的事实是**知识问题**，用 RAG；模型有能力但输出不稳定是**行为问题**，才考虑 fine-tuning。顺序永远是从便宜的往贵的走。

```mermaid
flowchart TD
  A[效果不够好] --> B{写清任务就能做对}
  B -->|是| C[改 prompt]
  B -->|否| D{缺私有或会变的事实}
  D -->|是| E[加 RAG]
  D -->|否| F{格式风格不稳定}
  F -->|是| G[fine-tuning]
  F -->|否| H[换更强的模型]
```

| | Prompting | RAG | Fine-tuning |
|---|---|---|---|
| 改的是 | 指令 | 上下文 | 权重 |
| 迭代速度 | 分钟 | 小时到天 | 天到周 |
| 更新知识 | 手动塞 | 改文档 | 要重训 |
| 新增成本 | 无 | 检索延迟 | 训练、评测、维护 |

三者可以叠加：prompt 定接口约定，RAG 供事实，fine-tuning 让格式、风格、tool call 成为默认行为。

**Staff 层：**
- 做决定前先建 eval set，再用最好的 prompt 跑出 baseline。没有 baseline 就无法证明后面的投入值得。
- "prompt tax"（长 system prompt 加几十个示例，每条请求都要付输入 token）是 fine-tuning 的常见理由，但现在要打折扣：提供商的 prefix caching 让重复前缀的价格和延迟都大降，只有缓存命中率低、或前缀长到挤占上下文时，tax 才真的成立。
- Fine-tuning 的另一个正当理由是让小模型替代大模型：用大模型的输出做训练数据，把一个窄任务蒸馏到小模型上，降单价和延迟。这要用 eval 证明小模型在目标任务上不输。
- 会变的东西不要进权重：权重里的知识没有版本号，也不能按用户权限过滤。

<details class="pt" markdown="1"><summary>追问</summary>

- **三个都要用，顺序怎么上线？** 先 prompting 上线并收集真实日志；日志里暴露出缺知识的失败就加 RAG；剩下的格式和一致性失败，筛选成训练数据再 fine-tune。
- **三个手段看起来都有效，怎么比？** 同一份 eval、同样的解码设置，比目标指标，再加成本和延迟。

</details>
