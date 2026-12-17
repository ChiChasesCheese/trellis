---
id: aiq-sentencepiece
node: t08.byte-level-bpe-sentencepiece
type: qa
step: 2
tags: [面试题, aiei::8.21]
---
## Q
**SentencePiece · 和别的 tokenizer 的区别**｜面试题 · 必会

SentencePiece 和其他 tokenizer 有什么不同？它的关键设计是什么？

## A
**一句话：** 多数 tokenizer 先按空格切词再在词内做 subword；SentencePiece 把整段原始文本当成字符流，空格也是普通字符（显示成 ▁），不依赖任何语言的分词规则，并且切分可以完全还原。

```mermaid
flowchart TD
  A[原始句子] --> B[归一化 NFKC]
  B --> C[空格换成 ▁]
  C --> D[BPE 或 Unigram 切分]
  D --> E[token 和 ID]
  E --> F[拼接再把 ▁ 换回空格]
```

**例子：** `Hello world` → `▁Hello ▁world`。去掉 ▁ 换回空格就得到原文：detokenize 无损，不需要「是否在词中间」的额外规则。

**关键设计：**

| 设计 | 作用 |
|---|---|
| 不预切词 | 中文、日文、泰文不用先分词 |
| ▁ 代表空格 | 词边界编码进 token，可无损还原 |
| 内置归一化 | NFKC 等规则随模型文件一起保存 |
| byte fallback | 词表外的字符拆成字节 token，避免 UNK |
| split_digits | 数字逐位切开 |
| character_coverage | 保留多大比例的字符，CJK 常设 0.9995 |

**Staff 层：**
- tokenizer 的所有选项（归一化规则、byte fallback、数字规则）存在一个模型文件里，部署时必须随模型一起带走；只带词表会和训练时的切分不一致。
- 归一化是双刃剑：NFKC 把全角半角、连字统一，简化了词表，但也不可逆地改写了文本；做代码或需要精确空白的任务时，要关闭或换成不改写的归一化。
- 想要 byte-level 的「永不 UNK」又用 SentencePiece，就打开 byte fallback：LLaMA 1/2 就是这样，词表里有 256 个字节 token，词表外字符走字节。
- 它对中日文友好，但对「空格重要」的场景（代码缩进）要注意连续空格是否被折叠，需要在训练前检查。
