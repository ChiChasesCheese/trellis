---
id: aiq-tree-of-thought
node: t03.self-consistency-tree-of-thought-multi-path-reas
type: qa
step: 2
tags: [面试题, aiei::3.14]
---
## Q
**Tree-of-thought · 提前剪枝**｜面试题 · 加分

Self-consistency 要跑完整条路径再投票。有没有办法在中途就把差的路径剪掉？它和 self-consistency 差在哪？

## A
**一句话：** Tree-of-thought (ToT) 把推理当成搜索：每一步生成几个候选，让模型**评估**哪些有希望，只展开最好的，其余剪掉，需要时回退。

```mermaid
flowchart TD
  A[起点] --> B[想法 A 评分高]
  A --> C[想法 B 评分低]
  A --> D[想法 C 评分高]
  C -.剪掉.-> X[丢弃]
  B --> E[继续展开]
  D --> F[继续展开]
```

| | Self-consistency | Tree-of-thought |
|---|---|---|
| 选择发生在 | 路径走完之后 | 每一步 |
| 单位 | 整条路径 | 部分状态 |
| 实现 | 采样加计数 | 分支、评估、回溯的控制代码 |
| 适合 | 单一答案的推理题 | 早期选择限制后面的题：谜题、规划、组合优化 |

**成本估算：** 每步分支 b、深度 d、每个状态再调一次评估。保留 k 个状态时，调用次数约 d × (k·b 次生成 + k·b 次评估)。b = 3、k = 2、d = 4 就是约 48 次调用，远多于 5 条 self-consistency。

**Staff 层：**
- 它的效果取决于**评估器**：评估不准，剪掉的反而是对的分支。能用确定性的检查（规则、单元测试）就不要让模型打分。
- 多数产品里 CoT 加 self-consistency 就够了，ToT 在结构确实适合搜索时才值得。
- 今天这类搜索大多被推理模型内部的长思考（以及外部的代码搜索，例如生成多个候选再用测试筛）取代。ToT 的价值更多在于它的思想：中间状态也要评估。
