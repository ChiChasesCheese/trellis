---
id: aiq-eval-axes
node: t05.evaluation-axes
type: qa
step: 2
tags: [面试题, aiei::5.1]
---
## Q
**Evaluation axes · 评什么**｜面试题 · 必会

怎么判断一个 LLM 好不好？具体测哪些维度？

## A
**一句话：** 没有单一分数。至少五个维度：quality、robustness、calibration（说的把握与实际正确率相符）、efficiency、safety；每个产品先决定哪两三个是红线，再为它们各选测量方法。

| 维度 | 问什么 | 怎么测 |
|---|---|---|
| 质量 | 输出对不对、完整吗 | 参考答案、judge、人评 |
| 鲁棒 | 换种问法还对吗 | 改写、扰动、跨领域输入 |
| 校准 | 说 90% 把握时对 90% 吗 | ECE（预期校准误差） |
| 效率 | 同样质量花多少钱 | latency、cost/query |
| 安全 | 会不会被诱导出有害输出 | red-teaming |

- **Robustness 例：**「法国首都是哪」答对，「哪座城市是法国的行政中心」答错，就是鲁棒性缺口。测法：对同一批题做多种改写，看**最差改写**的准确率，而不是平均值。
- 开放式生成的质量要再拆：fluency、coherence、informativeness、faithfulness（忠于给定来源），分开打分才能定位问题。

**Staff 层：**
- 维度之间是**取舍**：安全拒绝更多会掉 helpfulness；换小模型省钱会掉质量。所以要在质量–成本曲线上选点，不是各自最大化。
- 先排优先级：医疗问诊 calibration 和 safety 最重；内部代码助手更看 quality 和 latency。「只盯一个 benchmark 分数」是最常见的弱答案。
- 每个维度都要有**可重复的测量**和**阈值**，否则只是口号：例如「改写后准确率下降不超过 3 个点」。

<details class="pt" markdown="1"><summary>追问</summary>

- **用户指标（点赞、重新生成）算哪个维度？** 它们是线上对 quality 的间接信号，噪声大、有偏（不满意的人更少点反馈），只做趋势监控，不替代离线测试集。

</details>
