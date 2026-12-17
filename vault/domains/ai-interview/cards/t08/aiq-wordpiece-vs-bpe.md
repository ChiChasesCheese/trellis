---
id: aiq-wordpiece-vs-bpe
node: t08.wordpiece-unigram
type: qa
step: 1
tags: [面试题, aiei::8.18]
---
## Q
**WordPiece · 与 BPE 的区别**｜面试题 · 必会

WordPiece 和 BPE 都是自底向上合并，区别在哪里？编码未知词时怎么处理？

## A
**一句话：** BPE 选「出现次数最多」的一对合并；WordPiece 选「合并后让训练语料似然提升最多」的一对，实际打分是 count(ab) / (count(a) × count(b))，偏爱「两部分很少单独出现」的一对。

**用 BPE 同一个小语料对比**（hug×10、pug×5、pun×12、bun×4、hugs×5）：

| 候选对 | 对次数 | 左 × 右次数 | 打分 |
|---|---|---|---|
| (u, g) | 20 | 36 × 20 | 0.028 |
| (g, s) | 5 | 20 × 5 | 0.050 |

BPE 先合并 (u, g)，因为 20 次最多；WordPiece 先合并 (g, s)，因为 s 几乎只跟在 g 后面，「绑在一起」的证据更强。打分形式就是 pointwise mutual information（PMI）里的比值（取对数后差一个常数）：高频的 u 到处出现，所以 (u, g) 的得分被稀释。

**编码：**
- 贪心最长匹配：从词首起，取词表里能匹配的最长片段，剩余部分带 `##` 前缀继续匹配，如 playing → play + ##ing。
- 没有任何合法切分时，BERT 的实现把**整个词**变成 `[UNK]`，不是只替换匹配不上的尾巴。

**Staff 层：**
- 实际差异很小：两者在同样规模下压缩率和下游成绩接近。选择多半由模型家族决定（BERT、DistilBERT、ELECTRA 用 WordPiece），不是性能原因。
- `##` 前缀让词边界在 token 上可见，detokenize 时去掉 `##` 并拼接即可；但它依赖预先按空格和标点切词，所以不适合无空格语言。
- 整词变 `[UNK]` 的行为是个陷阱：一个罕见字符就把整个词（甚至整个 URL）丢掉，BERT 一类模型处理含 emoji 或生僻字的文本时会无声地丢信息。
- WordPiece 的训练过程官方没有完整开源，社区实现（如 Hugging Face tokenizers）按上面的打分公式重现。

<details class="pt" markdown="1"><summary>追问</summary>

- **BERT 的词表多大？** 30,522（英文 uncased 版），远小于今天常见的 100K 以上。

</details>
