---
id: aiq-hybrid-why
node: t14.hybrid-ssm-attention-hybrid-architectures
type: qa
step: 1
tags: [面试题, aiei::14.21]
---
## Q
**Hybrid 架构 · 为什么存在**｜面试题 · 追问

hybrid SSM-attention 架构是什么？除了 SSM，还有哪些 linear-attention 一类的替代，为什么它们没有取代 Transformer？

## A
**一句话：** 纯 SSM 擅长高效传递长程状态，但精确检索弱；纯 attention 检索强，但平方成本和 KV cache 压力大。hybrid 把两者按层交错：大部分层用 SSM 或线性 attention 搬运信息，少数层用完整 attention 做精确查找。

```mermaid
flowchart TD
  A[输入] --> B[SSM 层 x7]
  B --> C[attention 层 x1]
  C --> D[重复 4 次]
  D --> E[MoE 的 FFN]
```

**常见做法：**
- **Jamba 式交错：** 每 8 层里 1 层 attention、7 层 Mamba，FFN 层部分换成 MoE（mixture of experts：FFN 拆成多个专家，每个 token 只激活其中几个）。
- **周期插入：** 线性 attention 或 SSM 为主，每隔 k 层放一层完整 attention，周期性地获得精确的 token 对 token 匹配，平均每层成本仍低。
- **设计哲学：** attention 做尖锐检索，SSM 做高效的上下文传播。摘要整份长文档（SSM 强项）和引用具体段落（attention 强项）都能做。

**其它线性替代：**

| 名字 | 思路 |
|---|---|
| RWKV | 线性 attention 式时间混合加衰减，可递归推理 |
| RetNet | 带指数衰减的线性递归 |
| GLA | 带门控的线性 attention |

它们和 Mamba 共同的目标：保留 attention 的生成质量和 in-context learning，同时做到亚二次成本。RWKV 早期版本（v4、v5）的衰减只与位置有关、与内容无关，所以比 Mamba 的内容相关选择表达力弱。

**Staff 层：**
- 为什么没取代：在最难的检索和推理基准上，纯亚二次模型至今没有全面追上最强的 attention 模型；加上 attention 的工具链（FlashAttention、vLLM、量化）极成熟，迁移成本高，所以实际中 hybrid 是更稳妥的折中。
- hybrid 的关键超参是 attention 层占比：占比越高，检索越好、KV cache 越大；所以 KV cache 近似按 attention 层数线性缩小（1/8 的层是 attention，KV 就缩到约 1/8）。
- 评估 hybrid 要专测检索类长文任务（多针、aggregation），否则 perplexity 好看会掩盖检索的缺陷。
