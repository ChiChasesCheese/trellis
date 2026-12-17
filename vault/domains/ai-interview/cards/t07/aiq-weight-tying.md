---
id: aiq-weight-tying
node: t07.weight-tying-parameter-counting
type: qa
step: 1
tags: [面试题, aiei::7.19]
---
## Q
**Weight tying · 输入输出 embedding 共享**｜面试题 · 必会

什么是 weight tying？什么时候用，什么时候不用？

## A
**一句话：** 输入端的 embedding 表（token id → 向量）和输出端的 LM head（隐状态 → 每个词的 logit）形状正好互为转置。weight tying 就是让两者用同一份参数，省下一份 V×d 的矩阵。

```mermaid
flowchart TD
  T[token id] --> E[embedding 表 E]
  E --> B[L 个 block]
  B --> H[最后的隐状态 h]
  H --> O[logits 用 E 转置]
  O --> P[softmax 选词]
```

不绑时，LM head 是另一个独立的 d×V 矩阵 W。绑定后 logits = h·Eᵀ：每个词的 logit 就是 h 和这个词输入向量的点积。直觉是：「词 w 作为输入的表示」和「预测下一个是 w 时的方向」本来就该接近。

**省多少：** 词表 128,256、d = 4096 时 E 有 525M 个参数。不绑要两份，共 1.05B，占 8B 模型总量的约 13%；绑定省掉一份（约 6.5%）。词表固定时，模型越小占比越大：d = 2048 的 1B 级模型，E 就有约 263M，占总量约五分之一。

**用不用：**

| 情况 | 倾向 |
|---|---|
| 小模型（embedding 占比大） | 绑：GPT-2、Gemma、LLaMA 3.2 的 1B/3B |
| 大模型（占比小） | 不绑：LLaMA 7B、70B |
| 训练和并行 | 不绑更灵活 |

**Staff 层：**
- 输入和输出的角色不完全一样：输入表只需要让「词义」可读，输出头要让 softmax 把正确词顶上去。绑定强迫它们折中，模型够大时这点收益被损失抵消。
- 并行的代价：流水线并行时，E 放在第一个 stage，LM head 放在最后一个，绑定后两端要同步这份权重的梯度（要多一次通信）；不绑就没有这个问题。
- 词表并行（把 V×d 沿词表切到多张卡）时，输入查表和输出矩阵乘的切法需要对齐，绑定更麻烦。
- 不要凭「大模型都不绑」的印象回答：PaLM 就共享了输入输出 embedding。是否绑定要看具体模型的配置。
