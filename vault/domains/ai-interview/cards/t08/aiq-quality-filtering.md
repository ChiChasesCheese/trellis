---
id: aiq-quality-filtering
node: t08.quality-classifier-perplexity-filtering
type: qa
step: 1
tags: [面试题, aiei::8.9]
---
## Q
**质量过滤 · classifier 与 perplexity**｜面试题 · 必会

规则过滤之后，还要怎么用 quality classifier 和 perplexity filtering 挑出高质量文档？各自的原理和风险是什么？

## A
**一句话：** classifier 是学「像参考集的文档」，perplexity 是用一个只见过好文本的语言模型给文档打「意外程度」。两者都是用代理定义质量，所以会继承参考集的偏好。

```mermaid
flowchart TD
  A[参考好文本] --> B[训练打分器]
  C[随机网页] --> B
  B --> D[给每篇文档打分]
  D --> E{分数过阈值吗}
  E -->|是| F[进入语料]
  E -->|否| G[丢弃或降权]
```

| | Classifier | Perplexity |
|---|---|---|
| 训练 | 正例：好文本；负例：随机网页 | 在 Wikipedia 一类文本上训语言模型 |
| 打分 | 属于正例的概率 | 文档在该模型下的 perplexity |
| 例子 | DCLM（fastText）、FineWeb-Edu | CCNet（KenLM n-gram） |
| 风险 | 学到参考集的风格偏好 | 偏爱像 Wikipedia 的文体 |

**三个代表做法：**
- FineWeb-Edu：先让一个强 LLM 对一批样本按「教育价值」打 0 到 5 分，再训练一个小模型复现这个分数，对全库打分，保留分数 ≥ 3 的部分。
- DCLM：用 fastText 二分类，正例是指令数据（OpenHermes 2.5）和 r/ExplainLikeImFive 的高赞帖，负例是随机网页，只保留分数最高的约 10%；对比实验里这个简单分类器胜过 perplexity 过滤等更复杂的打分器。
- CCNet：KenLM 在 Wikipedia 上训练，按 perplexity 把文档分成 head、middle、tail 三档，使用时取低 perplexity 的 head。

**Staff 层：**
- 过滤强度要看下游：质量分数越高的子集越小。FineWeb-Edu 的分类器让教育类和 MMLU 一类知识基准上升，但会压低其他类型文本的占比；只看知识类基准会高估收益。
- perplexity 有两端的失败：特别高的多是乱码或非目标语言；特别低的常是重复模板和样板文字，不一定是好文本。只留低端会放进重复内容。
- 小语言模型的 perplexity 和「质量」不是一回事：它测的是像不像它训练的文本，与 Wikipedia 文体差异大的文本（口语、方言、代码）也会被判成「高」。
- 保留比例用消融定：同样的算力下比较保留 10%、30%、50% 的结果，不凭直觉取「越严越好」。
