---
id: aiq-prm-vs-orm
node: t12.prm-orm
type: qa
step: 1
tags: [面试题, aiei::12.5]
---
## Q
**PRM vs ORM · 粒度与成本**｜面试题 · 必会

process reward model（PRM）和 outcome reward model（ORM）有什么区别？各自的代价是什么？现在 reasoning model 的 RL 用哪个？

## A
**一句话：** ORM 对整条解答只给一个分（最终答案对不对）；PRM 对每一步打分。PRM 能指出错在哪一步（credit assignment 更好），但标注贵，而且「一步」在长自由文本里很难定义。

| | ORM | PRM |
|---|---|---|
| 评分对象 | 完整解答 | 每一步 |
| 标签来源 | 对答案即可，可自动 | 步骤级标注，贵 |
| 强项 | 便宜，好扩展 | 定位错误，引导搜索 |
| 弱项 | 十步里错一步，全部一起受罚 | 步骤边界模糊，易被 hack |

**经典结果：** Lightman 等人（"Let's Verify Step by Step"）在 MATH 的一个测试子集上，从同一个生成器采样很多条解答（N 到上千），用 PRM 选最好的一条，正确率 78.2%，用 ORM 选是 72.4%。这是重排序（best-of-N reranking），不是 RL 训练。配套数据集 PRM800K 有约 80 万条人工步骤标注。

**自动化标步骤：** 用蒙特卡洛：从第 k 步之后各 rollout 若干次，看有多少条最后答对，用这个比例当该步骤的分数（Math-Shepherd 一类做法），不用人工。

**Staff 层：**
- DeepSeek-R1 明确没有用 PRM 做 RL：论文列出的原因是通用推理里很难定义「一步」，判断中间步骤对不对既难又需要人，自动标注效果不好，而且引入模型奖励容易 reward hacking，还要额外训练资源。结果是推理 RL 主流用规则的结果奖励，PRM 更多出现在推理时的搜索与重排序。
- PRM 的错误是系统性的：它对「看起来像对的」步骤给高分，所以训练出来的 policy 会学着产出看起来对的步骤。
- 选择：训练期用 ORM 或规则、推理期预算够就加 PRM 重排；要做细粒度诊断（学生解题批改）则只能用 PRM。
