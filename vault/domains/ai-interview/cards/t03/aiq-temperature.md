---
id: aiq-temperature
node: t03.prompt-edge-cases-prompt-elements
type: qa
step: 2
tags: [讲解]
---
## Q
**Temperature · 控制随机性**｜讲解 · 必会

Temperature 对输出分布做了什么？什么任务调低，什么任务调高？调到 0 就完全确定吗？

## A
**一句话：** 采样前把 logits 除以 T 再做 softmax。T 小，分布变尖，倾向最高概率的 token；T 大，分布变平，低概率 token 更有机会。

```
p_i = exp(z_i / T) / Σ_j exp(z_j / T)
```

三个 token 的 logits = [2, 1, 0]：

| T | 概率 |
|---|---|
| 0.5 | 0.867 / 0.117 / 0.016 |
| 1 | 0.665 / 0.245 / 0.090 |
| 2 | 0.506 / 0.307 / 0.186 |

**怎么选：**
- 低（0–0.3）：抽取字段、分类、生成 JSON、固定流程。
- 高（0.7 以上）：头脑风暴、改写、创意写作，以及 self-consistency（采样多条思路，取多数答案）需要多样的路径。
- T → 0 等价于每步取 argmax（greedy）。

**Staff 层：**
- **T = 0 不保证每次相同：** GPU 上浮点加法顺序随 batch 变化，并行度不同会有微小数值差，两个 token 概率接近时就会选到不同的。要可复现只能近似：固定 seed（若支持）、缓存结果、让下游容忍小差异。
- Top-p / top-k 和 T 一起限制采样范围，通常调一个就够，两个同时大改很难解释结果。
- 部分推理模型的 API 固定或不开放 temperature，这时稳定性只能靠 prompt、输出 schema 和重试。
- 调低 T 压不住「内容错」，只压「措辞飘」。事实错误要靠检索和验证。
