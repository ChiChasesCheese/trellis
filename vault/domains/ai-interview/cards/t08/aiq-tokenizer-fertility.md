---
id: aiq-tokenizer-fertility
node: t08.tokenizer-fertility-effective-context
type: qa
step: 1
tags: [面试题, aiei::8.24]
---
## Q
**Fertility · 一个词要几个 token**｜面试题 · 必会

什么是 tokenizer fertility？它为什么对多语言模型重要？怎么度量，又怎么改善？

## A
**一句话：** fertility 是 tokenizer 在某种语言上平均每个词（或每个字符、每个字节）用多少个 token。数值越高，同样内容占的序列越长，成本越高，窗口里装得越少，每个训练样本里的语义单元也越少。

**度量：**

| 指标 | 说明 | 适用 |
|---|---|---|
| tokens per word | 最直观 | 有空格的语言 |
| tokens per character | 不依赖分词 | 中日文等 |
| bytes per token | 压缩率，越大越好 | 跨语言通用 |
| parity | 同一内容的平行文本，token 数除以英文的 | 看公平性 |

度量必须用平行语料（同一内容的各语言译文，如 FLORES 一类的平行句），否则语言本身的信息密度差异会混进来。

**例子（数字是假设，只用来算账）：** 英文 1.3 tokens per word，某语言 3.9，比值 = 3.9 / 1.3 = 3.0。后果：

```
同样内容的 token 数   × 3
API 费用              × 3
128K 窗口能装的词数    98K（英文）vs 33K（该语言）
```

**改善：**
- 在多语言配比合理的语料上训练 tokenizer，为低资源语言分配足够的词表空间。
- 扩词表，专门补该语言的高频词和词缀。
- byte-level 保证能表示，但不保证高效：没有那种语言的合并规则，就退化成接近 1 个字节 1 个 token。

**Staff 层：**
- 训练也受影响：token 预算固定时，高 fertility 的语言每个样本里的内容更少，同样的算力换来的语言覆盖更少；这是隐性的不公平，要靠配比和词表补。
- 要把 tokens per word 和 per character 都量一遍：词的切分本身因语言而异，只看一个指标会得出相反结论。
- 新语种上线前先量 fertility 和 parity，再决定是扩词表，还是接受那个倍数的成本。

<details class="pt" markdown="1"><summary>追问</summary>

- **fertility 高就一定效果差吗？** 不一定，但在同样数据量下通常更差，而且推理成本和延迟直接乘以倍数。

</details>
