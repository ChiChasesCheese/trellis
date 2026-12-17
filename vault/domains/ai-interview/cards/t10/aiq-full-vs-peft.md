---
id: aiq-full-vs-peft
node: t10.full-fine-tuning-vs-peft
type: qa
step: 1
tags: [面试题, aiei::10.4]
---
## Q
**Full fine-tuning vs PEFT · 怎么选**｜面试题 · 必会

full fine-tuning 和 PEFT（parameter-efficient fine-tuning，冻结底座、只训练少量新增或少量原有参数）怎么选？

## A
**一句话：** 默认 PEFT（通常是 LoRA：给冻结的权重矩阵旁加一个低秩增量）：便宜、体积小、可回滚、漂移小。只有当 PEFT 在加大容量后仍达不到目标质量，而且有足够的高质量数据和回归测试时，才上 full fine-tuning。

| | Full | PEFT |
|---|---|---|
| 训练的参数 | 全部 | 约 0.1% 到 1% |
| 训练显存 | 梯度加优化器状态 | 只为新增参数存 |
| 每个变体的存储 | 整份模型 | 几十 MB 的 adapter |
| 通用能力遗忘 | 风险高 | 风险低 |
| 质量上限 | 高 | 容量有限 |
| 回滚 | 换整份模型 | 换一个文件 |

中间还有 selective fine-tuning：只解冻最后几层、输出层或 norm 参数，处于两者之间，没有 PEFT 那样标准化的工具链。

**升级路径：** 先 PEFT，eval 显示到顶后，按成本递增往上走：加大 rank、扩大 adapter 覆盖的层和模块，再解冻一小部分原有参数，最后才 full fine-tuning。

**Staff 层：**
- "PEFT 一定比 full 差"并不准确，要看数据量和任务。对 7B 到 13B 的代码和数学数据做 continual pretraining 与大量 SFT，full fine-tuning 明显更好，LoRA 学得少、也忘得少（Biderman 等人，2024）；而在数据量不大的 SFT 上，只要 adapter 容量够（覆盖所有线性层，学习率单独调），LoRA 可以追平 full（Thinking Machines 2025 年的系统对比）。两个结论并不矛盾：差别出在数据量是否超过 adapter 容量。
- 选择由约束决定：只有一张卡，PEFT 是唯一能训的；要同时服务上百个变体，PEFT 是唯一能存的；要把模型推到一个新领域的上限，才轮到 full。
- 把 PEFT 的"便宜"拆开：省的是优化器状态显存和存储，不是前向和反向的计算，一次训练的 FLOPs 只减少权重梯度那一部分，大约省三分之一。

<details class="pt" markdown="1"><summary>追问</summary>

- **同样的数据，full 和 LoRA 的学习率一样吗？** 不一样。LoRA 的最优学习率通常高出 full fine-tuning 约一个数量级（典型 1e-4 到 3e-4，对比 full 的 1e-5 到 2e-5），直接沿用 full 的学习率会欠拟合。

</details>
