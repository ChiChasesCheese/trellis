---
id: aiq-escalation-ladder
node: t03.escalation-ladder-technique-escalation
type: qa
step: 2
tags: [面试题, aiei::3.30]
---
## Q
**技术选择 · escalation ladder**｜面试题 · 必会

拿到一个新任务，你怎么决定用哪种 prompting 技术？说一下你的升级阶梯。

## A
**一句话：** 从最简单的开始，只在**测量到的失败**要求时才往上走。每一级都有一个「该升级」的信号。

```mermaid
flowchart TD
  A[1 示例与 role] --> B[2 CoT 与 PoT]
  B --> C[3 投票或拆分]
  C --> D[4 验证 CoVE 与自评]
  D --> E[5 自动优化 DSPy]
```

| 级 | 手段 | 升级信号 |
|---|---|---|
| 1 | 指令、few-shot、role | 格式或风格不对：加示例；缺推理：去第 2 级 |
| 2 | CoT；概念性问题用 step-back；歧义用 RaR；算术用 PoT | 有时对、不稳定 |
| 3 | Self-consistency 投票；Least-to-Most 或 chaining 拆分 | 错误代价高，需要自己交叉检查 |
| 4 | CoVE；自评加路由 | 错误很贵，且有东西可核对 |
| 5 | DSPy、APE 等自动搜索 | 迭代频繁且有评测数据 |

**不属于这条阶梯的失败：**
- 缺知识（私有、最新）：加 RAG，不是更复杂的 prompt。
- 行为在大规模上不稳定：考虑 fine-tuning。
- 能力不够：换更强的模型。

**Staff 层：**
- 每一级前后用同一份测试集，记录 **准确率、token、延迟** 三项，才能算出每提高 1 个点花了多少钱。
- 阶梯的顺序近似按成本递增，但不是绝对：任务本身是算术时，直接跳到 PoT 比在 CoT 上花时间更合理。
- 推理模型出现后，第 2、3 级的多数技巧已内置在模型里，起点常常应当是换成推理模型，再看是否还需要往上走。
- 避免跳级：跳级会让你分不清是哪个技术起了作用。
