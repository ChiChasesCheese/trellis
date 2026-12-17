---
id: aiq-llm-basics
node: t01.genai-genai-landscape
type: qa
step: 1
tags: [讲解]
---
## Q
**LLM · 它到底是什么、三种架构各一句**｜讲解 · 必会

用最直白的话说：LLM 是什么？encoder-only、decoder-only、encoder-decoder 三种架构各适合做什么？

## A
**一句话：** LLM 是一个很大的神经网络，核心能力是**给定前面的 token（模型读写文字的最小单位：常见英文单词多是 1 个 token，长词、罕见词会切成几个），预测下一个 token 的概率分布**；其他能力（问答、写代码、总结）都是在这个能力上长出来的。今天说「LLM」，几乎都指 decoder-only（只有解码部分）的 transformer（几十层相同的块堆起来的网络；每块的核心是 attention：让每个位置按相关程度去读取其他位置的信息）。

**怎么生成文本：** 模型每次只输出「下一个 token 的概率」，从中取一个，接到输入后面，再预测下一个。这叫 autoregressive generation，一次一个 token，所以输出越长越慢。

```mermaid
flowchart TD
  A[输入 prompt] --> B[模型算下一个 token 的概率]
  B --> C[按概率取一个 token]
  C --> D[接到输入末尾]
  D --> B
```

| 架构 | 一句话 | 典型用途 |
|---|---|---|
| encoder（编码器） | 一次读完整段文字，给每个 token 一个向量，不生成 | 分类、实体识别、embedding 检索 |
| decoder（解码器） | 从左到右，只看前文，逐 token 生成 | 对话、写作、代码、通用 LLM |
| encoder-decoder（两者都有） | encoder 读完输入，decoder 据此生成输出 | 翻译、摘要（T5、BART） |

**能力从哪来：** 参数（模型里要学出来的数字，决定它的行为）的规模和训练数据都够大之后，模型会出现没有专门训练过的能力。例如 in-context learning：在 prompt 里放几个例子，模型就能照着做，不需要改权重。

**Staff 层：**
- decoder-only 胜出的原因是工程上的：一套结构、一个训练目标（next-token prediction）、数据不需要标注，规模容易往上推；不是 encoder 或 encoder-decoder 做不好。
- encoder 并没有消失：做检索用的 embedding 模型、reranker 仍多是 encoder 或由它改造而来，因为它能双向看上下文，且每条文本只算一遍，成本低。
- 「只会预测下一个 token」不等于「只会背」：为了预测准，模型必须在内部学会语法、事实和一些推理；但它优化的目标是**像训练数据**，不是**正确**，幻觉（hallucination，模型一本正经地编出不存在的事实）的根源就在这里。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么 decoder 只能看前文？** 训练时每个位置都要预测下一个 token，如果能看到后文就等于看到答案。实现上用 causal mask（只许看前文的遮罩）把后文的 attention 分数屏蔽掉。
- **encoder 能用来生成吗？** 原生不行，它没有「下一个」的训练目标；硬做需要额外设计，效果和成本都不如直接用 decoder。

</details>
