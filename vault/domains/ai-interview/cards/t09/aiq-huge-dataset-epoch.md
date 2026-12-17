---
id: aiq-huge-dataset-epoch
node: t09.training-data-pipeline
type: qa
step: 2
tags: [面试题, aiei::9.2]
---
## Q
**超大数据集 · 放不进内存与「epoch」的含义**｜面试题 · 必会

语料有几十 TB，内存放不下。你怎么读数据？在这个规模下「一个 epoch」还有意义吗？

## A
**一句话：** 数据预先 tokenize 成二进制 shard，按偏移量读（memory-map）或流式读，每个 rank 只拿自己那份 shard；epoch 在这个规模下只是约定，进度按「已见 token 数」记。

| 做法 | 适用 | 代价 |
|---|---|---|
| memory-map 的 shard | 数据在本地盘或网络盘 | 随机读靠页缓存，冷启动慢 |
| 流式读（对象存储） | 数据比本地盘还大 | 受网络和小文件影响，打乱只能在窗口内 |
| 本地 NVMe 缓存 | 多 epoch 反复读 | 要管版本和失效 |

- **分片：** 把 shard 列表按 rank 切开，每个 rank 读不同的 shard，再在 shard 内打乱；每轮用「seed + epoch」重新排 shard 顺序，保证各 rank 不重复、不遗漏。
- **打包：** 长文档 tokenize 后拼成一条长 id 流，再切成固定长度（如 4,096）的块，不用把整篇文档载入内存。
- **epoch：** 万亿 token 级的预训练常常只过一遍数据，甚至不到一遍。把「一个 epoch」定义成固定 token 数或固定 step 数，监控、LR schedule、checkpoint 都按 token 或 step 计。

**Staff 层：**
- 打乱质量要量化：流式读只能在 shuffle buffer 里打乱，buffer 太小时相邻文档仍然成簇，loss 曲线会出现周期性起伏。做法是先在离线阶段把 shard 内容打散，再用大 buffer 读。
- 多 epoch 的收益会递减：对同一份数据重复约 4 个 epoch 以内，loss 和只见新数据时几乎一样，再多就开始过拟合（Muennighoff 等人做过受限数据下的 scaling 研究）。数据不够时，重复高质量数据比补低质量数据更值。
- 恢复要连数据位置一起：记下每个 rank 已消费的 shard 和偏移量，否则续训后会重复读最早的数据，或者漏掉一段。

<details class="pt" markdown="1"><summary>追问</summary>

- **某个 worker 读到坏 shard 怎么办？** 读时校验长度或 checksum，坏的 shard 记日志后跳过，不要让整个作业挂掉；跳过的数量要有告警，否则会悄悄丢数据。

</details>
