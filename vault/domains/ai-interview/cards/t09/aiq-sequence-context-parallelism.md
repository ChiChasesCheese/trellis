---
id: aiq-sequence-context-parallelism
node: t09.hybrid-parallelism
type: qa
step: 3
tags: [讲解]
---
## Q
**Sequence vs context parallelism · 切序列的两种做法**｜讲解 · 追问

sequence parallelism 和 context parallelism 都是沿序列维度切分，分别解决什么问题？通信代价怎么算？

## A
**一句话：** SP 是 tensor 并行的补丁：只切 TP 组里被重复存放的那部分 activation，几乎不增加通信；CP 切整条序列包括 attention 本身，为超长上下文服务，代价是卡间交换 K/V。

**SP：** TP 只切矩阵乘，LayerNorm、dropout、残差在 t 张 TP 卡上都是完整副本。SP 把这些沿序列切成 t 份：每个 TP 卡只负责 s/t 个 token 的这些算子，在进出矩阵乘的位置用 all-gather / reduce-scatter 取代原来的 all-reduce（总通信量相同，因为 all-reduce = reduce-scatter + all-gather）。

每层 activation（16 位，FlashAttention，不含 attention 分数）：

```
只用 TP： s·b·h · (10 + 24/t)
TP + SP ： s·b·h · (34/t)
```

例（h=4,096，s=4,096，b=1，t=8）：只用 TP 每层约 218 MB，TP+SP 约 71 MB，32 层从 7.0 GB 降到 2.3 GB。

**CP：** 把序列切给 c 张卡，每卡存 s/c 个 token 的 Q、K、V。attention 要让每个 Q 看到前面所有 K、V，所以卡间交换 K/V：
- ring attention：K/V 块沿环传递，每传一块就算一块 attention，传输和计算重叠。
- all-gather K/V：先把 K/V 凑齐再算，实现简单，GQA 下 K/V 小所以代价可接受。

数字（128K 序列，GQA：8 个 KV head，head 维度 128，BF16）：每层全部 K/V 共 128K × 4 KB = 512 MB；c=8 时每卡 16K token，环上每步传 64 MB。

**Staff 层：**
- causal attention 里靠后的 token 要看更多的 K，朴素地按连续块切会让后面的卡算得多。常见做法是把序列切成 2c 块，每卡拿首尾对称的两块（zigzag），让工作量均衡。
- SP 在 TP 的基础上免费，只要开了 TP 就应该开；CP 要付出 K/V 通信，只有序列长到 activation 或 attention 装不下时才用，且 CP 度尽量小。
- 两者管的是不同的显存：SP 管 norm/dropout 的重复存储，CP 管随序列长度增长的整体 activation 与 attention。
