---
id: aiq-perplexity
node: t05.intrinsic-extrinsic-reference-based-metrics-text
type: qa
step: 1
tags: [面试题, aiei::5.3]
---
## Q
**Perplexity · intrinsic vs extrinsic**｜面试题 · 必会

Intrinsic 和 extrinsic 指标的区别是什么？为什么说给聊天模型报 perplexity 没有意义？

## A
**一句话：** Intrinsic 测模型本身对文本的拟合（perplexity）；extrinsic 测它在真实任务上的表现（MMLU、pass@k、人类偏好）。Perplexity 在 base model 之间可比，但指令微调和 RLHF 之后它和有用程度脱钩。

```
PPL = exp( −(1/N) · Σᵢ log P(xᵢ | x₍<ᵢ₎) )
```

即每个 token 的平均负对数似然（NLL）取指数。等价理解：模型每一步平均在 PPL 个等概率选项里犹豫。

**算一下：** 4 个 token 的真实概率分别是 0.5、0.25、0.125、0.5，用 bit 计的 NLL 是 1、2、3、1，均值 1.75，PPL = 2^1.75 ≈ 3.36。全对（概率都是 1）PPL = 1。

**为什么聊天模型的 PPL 没意义：** 指令微调把输出分布改成「按指令回答」，在通用网页文本上的 PPL 通常反而升高；但这个模型更好用。分数变了方向，指标就失效了。

**Perplexity 仍然适合：** 同一 held-out 语料上比较 base model、监控训练、用 PPL 过滤噪声训练数据、发现 domain shift。

**Staff 层：**
- **不同 tokenizer 之间不能比 PPL**：词表更大的模型每个 token 承载更多信息，PPL 天然偏高。跨 tokenizer 比较用 bits-per-byte（每字节的 NLL）。
- 低 PPL 也可能是**记住了**：测试集泄漏进训练集时 PPL 异常低，这正是 contamination（测试题混进了训练数据）检测的一个信号。
- PPL 只看下一个 token 的概率，测不到事实正确、推理链、指令遵循，也测不到长度控制。

<details class="pt" markdown="1"><summary>追问</summary>

- **PPL 比 extrinsic 好在哪？** 便宜、确定、不需要标注，且对小的模型变化敏感，适合训练期每隔几千步看一次；extrinsic 评测贵且噪声大。

</details>
