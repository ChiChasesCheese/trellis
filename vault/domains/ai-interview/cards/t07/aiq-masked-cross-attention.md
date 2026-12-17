---
id: aiq-masked-cross-attention
node: t07.masked-self-attention-cross-attention-attention
type: qa
step: 1
tags: [面试题, aiei::7.6]
---
## Q
**Attention variants · self、masked、cross**｜面试题 · 必会

self-attention、masked（causal）self-attention 和 cross-attention 有什么区别？各用在哪里？

## A
**一句话：** 三者的计算完全一样，区别只在两件事：**Q、K、V 从哪来**，以及**谁允许看谁**。（编码器 encoder 先读完整个输入；解码器 decoder 一个一个生成输出。）

| 类型 | Q 来自 | K、V 来自 | 能看到 |
|---|---|---|---|
| Self | 本序列 | 本序列 | 全部（双向） |
| Masked | 本序列 | 本序列 | 自己和之前 |
| Cross | 解码器 | 编码器输出 | 输入的全部 |

```mermaid
flowchart TD
  I[输入文本] --> E[编码器]
  E --> K[K 和 V]
  G[已生成的词] --> D[解码器状态]
  D --> Q[Q]
  Q --> W[Q 与 K 打分]
  K --> W
  W --> O[加权取 V]
```

Cross-attention：问的是解码器（Q），被查的是输入（K、V）。

**Causal mask 的样子（4 个 token，✓ 表示能看）：**

```
      t1 t2 t3 t4
t1    ✓
t2    ✓  ✓
t3    ✓  ✓  ✓
t4    ✓  ✓  ✓  ✓
```

实现：softmax 之前，把不允许看的位置（j > i）的分数设成 −∞，softmax 后它们的权重严格为 0，其余位置的权重重新归一化。

**用在哪里：** self（双向）用在 BERT 这类编码器，每个 token 看整句；masked 用在 GPT、LLaMA 这类生成模型，保证第 i 个位置的预测只依赖前 i 个 token；cross 用在编码器–解码器（T5、翻译），解码器每一步用自己的状态做 query，去编码后的输入里取信息。

**Staff 层：**
- mask 的价值在**训练**：一次前向里 n 个位置同时算「预测下一个 token」的 loss，每个位置只看到自己的过去，相当于 n 个独立训练样本，不需要一个一个生成。去掉 mask，模型直接读到答案，loss 掉到 0 却什么都没学到。
- 推理时没有显式的 mask：新 token 的 query 只和 KV cache 里已有的 K 做点积，天然只能看过去。
- 实现坑：用 −∞ 时，如果某一行全被遮住（padding 行），softmax 得到 NaN；工程上要保证每行至少一个可见位置，或者用一个很大的负数。
- 两种混合：prefix-LM 让前缀部分双向、后面生成部分 causal；cross-attention 在今天出现在 Whisper 的解码器、Stable Diffusion 的文本条件、视觉语言模型的适配层里。
- Cross-attention 的成本是 O(m·n)（m 是输出长度，n 是输入长度），而且编码器的 K、V 只需算一次就能整个生成过程复用。
