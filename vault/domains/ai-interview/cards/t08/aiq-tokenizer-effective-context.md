---
id: aiq-tokenizer-effective-context
node: t08.tokenizer-fertility-effective-context
type: qa
step: 3
tags: [面试题, aiei::8.26]
---
## Q
**Effective context · tokenizer 决定窗口能装多少**｜面试题 · 必会

tokenization 怎么影响「有效上下文窗口」？比较两个模型的 context 长度时要注意什么？

## A
**一句话：** 窗口按 token 计，不按词或字符计。同一段文本，tokenizer 切得越碎，占的窗口越多；所以「128K context」在不同 tokenizer 和不同语言下装的内容差别很大。

```
有效词数 ≈ 窗口大小 / fertility
128,000 / 1.3 ≈ 98K 词（英文）
128,000 / 3.9 ≈ 33K 词（fertility 3.9 的语言，假设值）
```

**跨模型比较：** 用字符数比，别用 token 数。LLaMA 3 的 tokenizer 在一段英文样本上的压缩率是 3.94 字符每 token，LLaMA 2 的是 3.17：

```
128,000 × 3.94 ≈ 504K 字符
128,000 × 3.17 ≈ 406K 字符
```

同样标「128K」，装的英文内容差约 24%。

**成本也按 token 算（KV cache 为例）：** LLaMA 3 8B 有 32 层、8 个 KV head、head 维度 128，bf16 存储：

```
每 token KV = 2（K 和 V）× 32 × 8 × 128 × 2 字节 = 131,072 字节 = 128 KiB
128K token 的 KV cache = 131,072 × 131,072 字节 = 16 GiB（单个请求）
```

fertility 高 3 倍的语言，同样内容的 KV cache 也大 3 倍；一个请求占的显存、预填充时间、每词费用都按这个倍数涨。

**Staff 层：**
- 做 RAG 切块时要用目标 tokenizer 的 token 数算 chunk 大小，不要用字符数，也不要用别家模型的 tokenizer 估算；换模型要重算。
- 预算接口时也一样：按 token 计费的 API，英文和高 fertility 语言的每词价格相差同样的倍数。
