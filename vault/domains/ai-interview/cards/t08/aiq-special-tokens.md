---
id: aiq-special-tokens
node: t08.special-tokens
type: qa
step: 1
tags: [面试题, aiei::8.25]
---
## Q
**Special tokens · 控制符与它的工程陷阱**｜面试题 · 必会

什么是 special token？tokenizer 怎么处理它们？用错了会出什么问题？

## A
**一句话：** special token 是词表里预留的、有固定 ID 的控制符，不来自语料合并：它们表示结构（序列开头结尾、padding、角色切换），而不是语言内容。tokenizer 在文本里按字面精确匹配它们，不拆开，也不参与 BPE 合并。

| 符号 | 用途 |
|---|---|
| BOS（`<s>`） | 序列开头 |
| EOS（`</s>`） | 序列结束，生成时遇到就停 |
| PAD | 补齐 batch 里较短的序列 |
| UNK | 词表外 token（byte-level 里基本不出现） |
| MASK、CLS、SEP | BERT 一类 encoder 的遮盖、整句表示、分段，如 CLS = 101、SEP = 102 |

对话模型用一组 special token 表示角色。ChatML 一类模板：

```
<|im_start|>user
Hi<|im_end|>
<|im_start|>assistant
```

```mermaid
flowchart TD
  A[messages 列表] --> B[chat template]
  B --> C[带控制符的字符串]
  C --> D[匹配 special token]
  D --> E[token ID 序列]
  E --> F[模型生成到 EOS 停止]
```

**Staff 层：**
- 注入风险：如果用户文本里有 `<|im_end|>` 之类的字符串，而 tokenizer 把它当成真正的 special token 编码，用户就能伪造角色边界。服务端要把用户内容当普通文本编码（tiktoken 的 disallowed_special，HF 的 split_special_tokens 一类开关），只让模板自己插入控制符。
- 双 BOS：模板已经带了 BOS，tokenizer 又默认再加一个，导致序列开头出现两个。看起来无害，实际上和训练时的分布不一致，是微调后效果莫名变差的常见原因。
- 微调时常把 PAD 设成 EOS：要保证 loss mask 只遮掉 padding，不遮掉真正的 EOS，否则模型学不会在该停的地方停（输出停不下来）。
- 新增 special token 就是新增词表行：要 resize embedding 并训练新行；只加 token 不训练，模型把它当随机向量。
- 模板是模型的一部分：同一个 base 模型的 instruct 版换一套模板，输出质量会明显下降，所以模板要随模型版本保存。
