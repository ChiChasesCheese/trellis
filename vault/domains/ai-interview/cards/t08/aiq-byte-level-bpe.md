---
id: aiq-byte-level-bpe
node: t08.byte-level-bpe-sentencepiece
type: qa
step: 1
tags: [面试题, aiei::8.20]
---
## Q
**Byte-level BPE · 为什么 GPT-2 以后都用它**｜面试题 · 必会

byte-level BPE 是什么？为什么 GPT-2 之后的模型普遍采用？它有什么代价？

## A
**一句话：** 普通 BPE 的起点是 Unicode 字符，字符表要覆盖全世界的文字；byte-level BPE 的起点是 UTF-8 的 256 个字节值。任何文本都是字节序列，所以永远没有 UNK，基础词表固定只有 256 个。

**UTF-8 一个字符占几个字节：**

| 字符 | 字节数 | 例 |
|---|---|---|
| ASCII | 1 | a |
| 带音标的拉丁字母 | 2 | é = C3 A9 |
| 汉字 | 3 | 你 = E4 BD A0 |
| emoji | 4 | 😀 = F0 9F 98 80 |

没被合并的汉字最坏要 3 个 token（3 个字节）；训练语料里常见的汉字，合并规则会把它们并回 1 个 token。所以代价不是固定的，取决于 tokenizer 训练时见过多少这种文字。

**GPT-2 的小细节：** 把 256 个字节映射成一组可打印的 Unicode 字符再做合并（避开空白和控制符），是为了让词表文件能当文本存。词表 50,257 = 256 个字节 + 50,000 次合并 + 1 个 `<|endoftext|>`。

**Staff 层：**
- 一个 token 可能只是某个字符的一部分字节。流式生成时，两个 token 的字节合起来才是合法的 UTF-8；服务端 detokenize 要缓冲不完整的字节序列，等凑齐再输出，否则客户端会收到乱码（�）。
- 模型可能生成非法的字节序列（比如多出一个孤立的续字节），解码时要有容错策略（替换字符，或拒绝采样）；做受限解码（grammar、JSON）时，约束要处理 token 内部的字节边界。
- 纠正一个常见说法：LLaMA 1/2 用的是 SentencePiece 的 BPE，只有遇到词表外字符才回退到字节（byte fallback），不是 GPT-2 式的纯 byte-level；LLaMA 3 换成了基于 tiktoken 的 byte-level BPE，词表 128,256。
- 对非拉丁文字，byte-level 的「保底」不等于「高效」：效率取决于词表里有多少这类文字的合并，所以关键仍是 tokenizer 的训练语料配比。

<details class="pt" markdown="1"><summary>追问</summary>

- **byte-level 是不是浪费？** 基础词表只占 256 行，几乎免费；浪费在于罕见文字被拆成多个字节 token，这是序列长度的代价，不是词表的代价。

</details>
