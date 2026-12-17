---
id: aiq-other-losses
node: t06.loss-contrastive-kl-divergence-other-loss-functi
type: qa
step: 1
tags: [面试题, aiei::6.11]
---
## Q
**Other losses · contrastive、KL、DPO、reconstruction**｜面试题 · 追问

除 cross-entropy 外，生成式 AI 系统里还有哪些常见的 loss？各自惩罚什么？

## A
**一句话：** Cross-entropy 是“预测的分布和正确答案差多远”；其他 loss 换了要比较的东西：contrastive 比较**样本之间的相似度**，KL 比较**两个分布**，DPO 比较**一对回答被偏好的程度**，reconstruction 比较**重建值和原值**。

| Loss | 惩罚什么 | 用在哪 |
|---|---|---|
| Contrastive | 正例对相似度低、负例对相似度高 | embedding 模型、CLIP |
| KL divergence | 两个分布不一致 | distillation（用大模型的输出训练小模型）、RLHF 的 KL 约束 |
| DPO | 偏好回答的相对概率没高于被拒回答 | 偏好对齐 |
| Reconstruction（MSE） | 输出和目标值的差 | 扩散模型预测噪声、VAE |

**Contrastive（InfoNCE）：** batch 里有 N 对 (a, b)，a 与自己的 b 是正例，与其他 b 都是负例。对 a₁，loss = −ln `exp(s(a₁,b₁)/τ) / Σⱼ exp(s(a₁,bⱼ)/τ)`，s 是 cosine 相似度，τ 是温度。**本质上是在 N 个候选里做分类，正确的那个是自己的配对**，所以也是 cross-entropy。例：τ = 0.05，三个负例的相似度都是 0.2。正例相似度 0.8 时，分数是 16 对 4，loss = ln(1 + 3·e⁻¹²) ≈ 1.8e-5，几乎为零；正例只有 0.3 时，分数是 6 对 4，loss = ln(1 + 3·e⁻²) ≈ 0.34。

**KL divergence：** 分布 P 与 Q 之间 `KL(P‖Q) = Σ P(x)·ln(P(x)/Q(x))`。P = [0.7, 0.2, 0.1]，Q = [0.5, 0.3, 0.2]：KL(P‖Q) = 0.0851，KL(Q‖P) = 0.0920。**不对称，也不是距离。**

**三者的联系：** `CE(P, Q) = H(P) + KL(P‖Q)`。P 是 one-hot 时 H(P) = 0，所以 cross-entropy 就是 KL。Distillation 里的 soft label 目标，是让 student 的分布向 teacher 靠，teacher 的 H(P) 不依赖 student，训练等价于最小化 KL。

**Staff 层：**
- distillation 是用大模型（teacher）的输出分布去训练小模型（student）；RLHF（用人类偏好训练模型）里 KL 约束的是 policy（被训练的模型）不要偏离 reference model，防止为了拿高 reward 而写出怪文本，这叫 reward hacking（钻奖励的空子）。
- DPO loss：`−ln σ(β[(ln π(y_w) − ln π_ref(y_w)) − (ln π(y_l) − ln π_ref(y_l))])`，y_w 被偏好，y_l 被拒，π_ref 是冻结的参考模型，β 控制离参考模型的距离。
- Contrastive 的 batch 越大，负例越多，信号越难；τ 太小会过度放大少数困难负例，把其中的假负例（其实是同义）也推开。
