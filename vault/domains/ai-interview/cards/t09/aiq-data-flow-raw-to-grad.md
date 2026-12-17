---
id: aiq-data-flow-raw-to-grad
node: t09.training-data-pipeline
type: qa
step: 1
tags: [面试题, aiei::9.1]
---
## Q
**训练数据流水线 · 从原始文本到一次参数更新**｜面试题 · 必会

讲一遍：一段原始文本是怎么变成一次梯度更新的？每一步谁负责什么？

## A
**一句话：** 文本离线清洗并 tokenize 成 id，切成定长序列存盘；训练时 Dataset 按下标取样，DataLoader 负责打乱、分片、预取，collator 拼成 batch；之后是 forward、loss、backward、optimizer step。前半段决定「喂什么」，后半段才是数学。

```mermaid
flowchart TD
  A[原始文本] --> B[清洗 去重 过滤]
  B --> C[tokenize 成 id]
  C --> D[切块 打包成定长]
  D --> E[Dataset 按下标取样]
  E --> F[DataLoader 打乱 预取]
  F --> G[collator 拼 batch]
  G --> H[前向 反向 更新]
```

| 组件 | 回答的问题 |
|---|---|
| Dataset | 第 i 个样本在哪、是什么 |
| DataLoader | 这一步取哪些、谁取、提前取 |
| collator | 怎么拼成张量 |
| optimizer | 梯度怎么变成新权重 |

- **离线做重活：** pretraining 里 tokenize 和打包几乎都在训练前做完，存成二进制 shard；训练时只读 id，CPU 不会成为瓶颈。
- **一个 step 的数学：** logits = model(input_ids)，loss = 交叉熵(logits, labels)，loss.backward() 得到每个参数的梯度，optimizer.step() 更新，scheduler 调学习率（optimizer 和 LR schedule 在别处展开，这里只要知道它们在最后）。

**Staff 层：**
- 数据流的目标是让 GPU 不等数据。tokenized 数据极小：1,024 张卡、每卡 8,000 token/s、每 token 4 字节（词表超过 65,536 要用 uint32），总读取只有约 33 MB/s。所以 pretraining 的数据瓶颈不在带宽，而在**确定性和可恢复**：打乱顺序要由 (seed, step) 决定，才能从 checkpoint 精确续训。
- 真正会卡住的是训练时才做的重活：在线 tokenize、在线解码图片、对象存储小文件。判断方法是看 step 时间里「等数据」占的比例（DataLoader 取一个 batch 的耗时），超过几个百分点就要提前做或加 worker。
- 线上排查数据问题先看最后一环：同一批数据在 collator 之后再解码回文本，肉眼看一眼 labels 和 padding，比查前面所有环节都快。
