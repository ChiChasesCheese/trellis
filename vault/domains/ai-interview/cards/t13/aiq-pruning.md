---
id: aiq-pruning
node: t13.pruning
type: qa
step: 1
tags: [面试题, aiei::13.14]
---
## Q
**Pruning · 非结构化与结构化**｜面试题 · 追问

unstructured pruning 和 structured pruning 有什么区别？为什么 50% 稀疏的模型在 GPU 上往往不更快？它和 quantization 比，该先做哪个？

## A
**一句话：** unstructured 把单个小权重置零，位置随机；structured 整行、整列、整个 head 或整层删掉。GPU 擅长稠密矩阵乘，零散的零它跳不过去，所以 unstructured 省存储不省时间；structured 保持稠密，能直接变快，但每次删得更粗，质量掉得更快。

```mermaid
flowchart TD
  A[Pruning] --> B[Unstructured 置零]
  A --> C[Structured 删整块]
  A --> D[2:4 半结构化]
  B --> E[存储小 速度几乎不变]
  C --> F[稠密 直接变快 质量降得快]
  D --> G[硬件稀疏核 理论约 2 倍]
```

| | Unstructured | Structured | 2:4 |
|---|---|---|---|
| 粒度 | 单个权重 | 行、列、head、层 | 每 4 个里 2 个为零 |
| 通用 GPU 加速 | 基本没有 | 有 | 需要 Ampere 及之后的稀疏 tensor core |
| 质量代价 | 小 | 大 | 中，要微调恢复 |

**Staff 层：**
- 50% 稀疏、FP16 的模型想靠稀疏格式（索引加非零值）省存储，索引本身要吃掉不少空间，收益远不到一半；而 INT4 量化直接缩到 1/4。所以先做 quantization，pruning 留给量化不够用时叠加使用。
- 2:4 理论上算力翻倍，但 decode 受带宽限制，主要省的是权重字节，实际提速小于理论值；它要配合稀疏微调才不掉点，工程成本比量化高。
- 模型 pruning 不是免费的：删掉的参数也许正好承载长尾能力（罕见语言、边缘任务），在平均分上看不出来，要拿分层评测集看。
- 需要更小更快的模型时，distillation（用大模型教小模型）往往比 pruning 更划算：它能直接得到一个架构更小、稠密的模型。
