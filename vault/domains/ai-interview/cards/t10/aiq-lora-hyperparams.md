---
id: aiq-lora-hyperparams
node: t10.lora-rank-lora-hyperparameters
type: qa
step: 1
tags: [面试题, aiei::10.12]
---
## Q
**LoRA 超参 · 有哪些、adapter 挂在哪**｜面试题 · 必会

LoRA 的主要超参有哪些？adapter 通常挂在 Transformer 的哪些位置？

## A
**一句话：** 五个旋钮：rank r（容量）、alpha α（更新强度，缩放 α/r）、target modules（挂在哪些矩阵上）、layer coverage（哪些层）、dropout。容量由 r 和 target modules 一起决定，后者常和 r 一样重要。

**挂载位置（Llama 风格的 Transformer 块里的线性层）：**

| 位置 | 层名 | 作用 |
|---|---|---|
| 注意力 | q_proj k_proj v_proj o_proj | 生成 Q、K、V 与合并输出 |
| MLP | gate_proj up_proj down_proj | 前馈网络的升维、门控、降维 |

| 超参 | 作用 | 常见起点 |
|---|---|---|
| r | 增量的秩，决定容量 | 8 到 64，常用 16 |
| α | 增量缩放 α/r，像音量旋钮 | 等于 r 或 2r |
| target modules | 哪些矩阵有 adapter | 全部线性层；显存紧才只挂 attention |
| layer coverage | 全部层还是一部分 | 默认全部 |
| dropout | adapter 路径上的 dropout | 0 到 0.1 |

**典型配置：** 默认：r = 16，α = 32，挂全部线性层。显存或存储很紧时退到只挂 q_proj 和 v_proj（原论文的最小配置），容量会明显低。

**训练侧：**
- 学习率比 full fine-tuning 高，常见 1e-4 到 3e-4，因为只训很少的参数，需要更大的步长。
- 新增的特殊 token 对应的 embedding 以及输出层，不在 adapter 里，需要时单独设为可训练并随 adapter 一起保存。

**Staff 层：**
- 缩放 α/r 带来的实际效果：r 变大时若 α 同比例变大，增量强度不变；若 α 固定，增量随 r 变小。另有 rsLoRA 主张缩放用 α/√r，高 rank 时训练更稳。
- 调参顺序：先定 target modules 和 r，再调学习率，α 和 dropout 最后。α 与学习率有耦合，同时调是在搜两个互相抵消的旋钮。
- 部署时 adapter 文件要记录 base 模型版本、r、α、target modules，缺一项就无法正确加载或合并。
