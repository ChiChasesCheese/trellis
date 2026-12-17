---
id: aiq-three-axes-families
node: t02.model-families-and-frontier
type: qa
step: 1
tags: [讲解]
---
## Q
**Model families · 三个独立维度**｜讲解 · 必会

介绍模型家族时，怎么避免把 base、架构、开放程度混在一起？这些家族的演进有哪些不随版本过时的规律？

## A
**一句话：** 谈任何模型都分开说三件事：**训练阶段**（base 还是 post-trained）、**架构**（encoder-only、decoder-only、encoder-decoder，稠密还是 MoE）、**获取方式**（权重可下载还是只有 API）。三者互相独立。

```mermaid
flowchart TD
  A[一个模型] --> B[训练阶段]
  A --> C[架构]
  A --> D[获取方式]
  B --> B1[base 或 post]
  C --> C1[稠密 或 MoE]
  D --> D1[权重 或 API]
```

**常见错误：** 说「下载 base GPT-4」或「Claude 的 base 权重」。闭源厂商只提供 post-trained 的产品。

**演进脉络：**

| 节点 | 带来什么 |
|---|---|
| BERT 2018 | 双向预训练，理解任务大幅提升 |
| GPT-2 2019 | decoder-only 能生成连贯长文 |
| GPT-3 2020 | In-context learning，一个模型做多种任务 |
| 开源家族 | 可下载的 base 模型，催生社区微调 |
| MoE | 总参数大、每 token 只激活一部分 |
| Reasoning 模型 | RL 后训练出「先想再答」，多了推理时算力这个轴 |

**不过时的规律：**
- 纯文本 LLM 以 decoder-only 自回归为默认；多模态是视觉或音频 encoder 接到 decoder 上。
- 越大的开源模型越多是 MoE，名字里常直接写总参数和 active 参数，比如「235B-A22B」。
- 效率技术（MoE、低精度训练、注意力优化）压住成本增长。
- 后训练（alignment、reasoning RL）占的算力和价值在上升。

**Staff 层：**
- **MoE 的显存按总参数算，算力按 active 算：** 235B-A22B 的权重要装下 235B（FP8 约 235 GB，4-bit 约 118 GB），但每 token 只算 22B。所以 MoE 的吞吐好看，部署门槛看显存。
- **Mixtral 8x7B 的参数不是 56B：** 专家之间共享 attention 等部分，总数约 46.7B、active 约 12.9B。
