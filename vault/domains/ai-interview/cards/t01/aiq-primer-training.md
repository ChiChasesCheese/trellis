---
id: aiq-primer-training
node: t01.genai-genai-landscape
type: qa
step: 3
tags: [讲解]
---
## Q
**模型怎么学出来 · 训练的最小词汇**｜讲解 · 必会

一个模型从一堆随机数变成能对话的助手，要经过哪几步？loss、gradient、pretraining、SFT、RLHF、LoRA 各是什么？

## A
**一句话：** 模型就是几十亿个参数（weights：可调的数字）；训练就是反复做两件事：算出错了多少，再把每个参数往「错得更少」的方向挪一点。

**一步训练（「今天天气」后面正确的字是「很」）：**
- loss（损失：衡量错了多少的一个数）：正确答案是「很」，模型给它 0.571 的概率，cross-entropy（交叉熵）loss = −ln 0.571 ≈ 0.56；如果给到 0.9，loss ≈ 0.11。正确答案的概率越高，loss 越低。
- gradient（梯度）：对每个参数，往哪边调、调多少能让 loss 降得最快。backpropagation（反向传播）是从 loss 往回一层层算出所有参数梯度的方法。
- gradient descent（梯度下降）：参数 ← 参数 − learning rate（学习率）× 梯度。learning rate 是每步走多大；实际用的 optimizer（更新参数的算法）多是 AdamW（带权重衰减的自适应优化器），它给每个参数单独调步长。
- batch：一次更新用多少条样本；epoch：把全部数据过一遍。
- perplexity（困惑度）= e^loss，可以读成「平均在几个候选之间犹豫」：loss 0.56 → perplexity 1.75。

**三个阶段：**

| 阶段 | 数据 | 产出 |
|---|---|---|
| pretraining（预训练） | 数万亿 token 的网页、书和代码，不需要标注 | base model：语言和知识都有，但只会续写 |
| SFT（supervised fine-tuning，监督微调） | 几万到几百万条「指令 → 示范回答」 | instruct model：会听指令、按格式回答 |
| 偏好训练（RLHF 等） | 人在两个回答里选更好的那个 | 更有用、更安全的回答 |

- fine-tuning（微调）：在训好的模型上继续训练，SFT 和偏好训练都算。
- RLHF：先训一个 reward model（给回答打分的模型）学会人的偏好，再用强化学习把模型往高分推，最常用的算法是 PPO（Proximal Policy Optimization）。DPO（Direct Preference Optimization）直接拿偏好对训练，不需要单独的 reward model。
- LoRA：全量微调要更新所有参数，显存很贵；LoRA 冻结原参数，只训练旁边加的两个小矩阵（adapter，适配器），可训练参数常不到 1%。

**Staff 层：**
- 知识主要来自 pretraining；SFT 和偏好训练主要改的是行为：格式、语气、什么时候拒答。所以「要新知识先考虑 RAG，要稳定的新行为才考虑微调」是第一个判断。
- 训练一次性花钱，按 GPU 小时算；推理按 token 持续花钱。用量越大，推理越占总成本的大头，这会反过来影响模型选多大、训多久。
