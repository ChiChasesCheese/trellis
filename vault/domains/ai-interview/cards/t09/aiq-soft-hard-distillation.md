---
id: aiq-soft-hard-distillation
node: t09.knowledge-distillation
type: qa
step: 2
tags: [面试题, aiei::9.31]
---
## Q
**Soft vs hard distillation · 区别、公式与真实模型**｜面试题 · 必会

soft distillation 和 hard distillation 有什么区别？公式是什么？现实中哪些模型用了哪种？

## A
**一句话：** soft 让 student 拟合 teacher 在整个词表上的概率分布（要 logits）；hard 让 student 在 teacher 生成的文本上做普通 SFT（只要输出）。闭源 teacher 只给文本，所以 LLM 里 hard 最常见；soft 信息更多，但要能拿到 logits。

```mermaid
flowchart TD
  A[教师模型] --> B{能拿到 logits 吗}
  B -- 是 --> C[soft 用 KL 加 CE]
  B -- 否 --> D[教师生成回答]
  D --> E[当作 SFT 数据]
  C --> F[学生模型]
  E --> F
```

```
L = α · T² · KL( softmax(z_t / T) ‖ softmax(z_s / T) ) + (1 − α) · CE( y, softmax(z_s) )
z_t, z_s = teacher 和 student 的 logits   T = 温度   α = 两项权重
```

- **温度 T：** 把 logits 除以 T 再 softmax，分布变平，原本接近 0 的概率被「放大」到能产生梯度。例：teacher 给两个错误 token 的概率是 0.001 和 0.0001，差 10 倍（logits 差 ln10 ≈ 2.3）；T=2 时比值变成约 3.2，T=4 时约 1.8。这些「错误答案之间的相对排序」就是 dark knowledge。
- **T² 因子：** softmax 除以 T 后梯度缩小约 1/T²，乘回 T² 才让两项量级可比。
- **hard 的代价：** 看不到 teacher 对备选答案的偏好，只学到「它选了什么」。

**真实模型（只写可核实的）：**
- Llama 3.2 1B / 3B：由 Llama 3.1 8B 剪枝得到，再用 8B 和 70B 的 logits 作为 token 级目标做预训练式恢复，是 soft（并结合了剪枝）。
- Gemma 2 的小模型（2B、9B）：训练中用更大模型的概率分布做蒸馏代替普通 next-token 预测；27B 是从头训的。
- DeepSeek-R1-Distill 系列：用 R1 生成的约 80 万条样本对 Qwen、Llama 基座做 SFT，是 hard。
- Phi-3：主要靠大模型参与生成的高质量合成数据训练，更接近「用教师生成数据」这条路，不是标准的 logit 蒸馏。

**Staff 层：**
- 大词表存全部 logits 不现实（128K 词表 × 数万亿 token），实践里存 top-k 概率（如 k=20）并把其余质量合并，或者在线算。
- hard 蒸馏有 exposure bias：student 只见过 teacher 的完整轨迹，自己生成时偏离后不知道怎么回来；on-policy 蒸馏让 student 自己生成、teacher 打分纠正，是更新的做法。
