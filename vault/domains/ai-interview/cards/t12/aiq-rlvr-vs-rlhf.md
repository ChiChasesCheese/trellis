---
id: aiq-rlvr-vs-rlhf
node: t12.rlvr-rlhf
type: qa
step: 1
tags: [面试题, aiei::12.4]
---
## Q
**RLVR vs RLHF · 奖励从哪来**｜面试题 · 必会

RLVR（reinforcement learning with verifiable rewards）和 RLHF 有什么区别？各用在什么地方？

## A
**一句话：** 两者的 RL 算法可以相同，区别只在奖励从哪来。RLHF 的奖励来自 reward model（用人类偏好对训练出来，RLHF = 人类偏好加 reward model 加 PPO 优化 policy），主观、有噪声，适合对齐。RLVR 的奖励来自程序化的 verifier：答案对不对、测试过不过，客观、便宜、可以扩到上百万道题，适合推理。

| | RLHF | RLVR |
|---|---|---|
| 奖励 | 学出来的 reward model | 规则或测试 |
| 噪声 | 高，人也会被看起来对的错误证明骗过 | 低 |
| 能 hack 吗 | 能，policy 会找 reward model 的漏洞 | 也能，hack 的是 verifier |
| 适用 | 有用、安全、风格 | 数学、代码、逻辑 |

奖励通常是准确性加格式：

```
R = R_accuracy + R_format
R_accuracy = +1 答案正确，否则 −1
R_format   = +1 输出符合要求的结构，否则 −1
```

数值只是常见写法，实际的取值和权重各家不同。

**Staff 层：**
- 两者是串联而不是二选一：先 RLVR 把推理练出来，再用 RLHF 或 DPO 一类的偏好优化管有用性和安全。没有标准答案的任务（写作、开放分析）仍然只能靠偏好信号。
- **verifier 有漏洞就会被利用：** 数学答案只做字符串匹配，会漏掉等价写法（0.5 与 1/2）；代码测试覆盖不足，模型会针对测试用例写死输出。RLVR 的质量上限是 verifier 的质量。
- **只放大还是真的新增能力：** Yue 等人（2025）发现，k 取很大时，base model 的 pass@k 可以追平甚至超过 RL 后的模型，据此认为 RLVR 主要是把 base model 里已有的路径变得更常出现。这个结论有争议，别讲成定论。
- 样本要预先筛：对 base model 通过率为 0 或 100% 的题没有训练信号（见 GRPO 退化 group 一卡）。

<details class="pt" markdown="1"><summary>追问</summary>

- **R1-Zero 为什么不用 neural reward model？** 论文的解释是大规模 RL 中神经奖励模型容易被 hack，而且重训它又增加了流程复杂度，所以推理部分只用规则奖励。

</details>
