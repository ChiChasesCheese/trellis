---
id: aiq-foundation-model
node: t02.pretraining-foundation-model
type: qa
step: 2
tags: [面试题, aiei::2.5]
---
## Q
**Foundation model · 和 pretrained model 的关系**｜面试题 · 必会

Foundation model 和 pretrained model 是什么关系？一个在 ImageNet 上预训练的 ResNet 算 foundation model 吗？

## A
**一句话：** Pretrained 描述**怎么来的**（先在别处训练过），foundation model 描述**用来干什么**：在广泛数据上大规模训练，能被适配到很多下游任务，当作共享底座。Foundation model 一定是 pretrained，反过来不一定。

| 模型 | Pretrained | Foundation |
|---|---|---|
| Llama base | 是 | 是 |
| 只为情感分类微调的 BERT | 是 | 通常不算 |
| 针对单一任务从头训练 | 否 | 否 |

**判断标准有三条：**
- **数据广：** 不限定单一任务或领域。
- **规模大：** 重新训练一次，普通团队承担不起。
- **可适配：** 同一份权重通过 prompt、微调、检索服务许多应用。

ImageNet 上的 ResNet 靠监督标签训练、只做图像分类，一般叫 pretrained backbone，不叫 foundation model。像 CLIP 这类用海量图文对训练、能零样本迁移的才算。

**Staff 层：**
- **产生的分工：** 少数机构做一次昂贵的预训练，其余团队在上面做适配。风险也跟着集中：底座的偏见、版权问题、安全缺陷会被所有下游继承。
- **「Foundation」不等于「base」：** 工程上 base 指没做过 post-training 的 checkpoint；闭源厂商的 foundation model 只以 post-trained 的形态出现，你拿不到 base。
- **术语边界：** 面试里别把 foundation model 和 LLM 画等号，视觉、语音、多模态、时序模型都有 foundation model。
