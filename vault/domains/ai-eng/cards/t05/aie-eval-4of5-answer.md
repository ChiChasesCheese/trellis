---
id: aie-eval-4of5-answer
node: t05.eval-statistical-power-sample-size-confidence-in
type: qa
step: 3
tags: [面试]
---
## Q
**面试 · 五次通过四次，可靠吗**｜面试 · 必会

面试官：「你的 agent 在同一个任务上跑了 5 次，通过 4 次。可靠吗？解释 pass@k 和 pass^k（k 次尝试全部成功的概率）。」

## A
**口头回答：**
1. **先说两个指标回答不同的问题。** pass@k 是 k 次里至少成功一次的概率，答"它到底能不能做到"；pass^k 是 k 次全部成功的概率，答"我能不能每次都靠它"。
2. **算一下。** 单次成功率按 0.8 估，pass@5 = 1 − 0.2^5 ≈ 99.97%，pass^5 = 0.8^5 ≈ 33%。如果取 0.75，pass^4 = 0.75^4 ≈ 32%。同一个 agent，一个数接近 100%，一个只有三分之一。
3. **选哪个看失败代价。** 用户每天用、没有重来机会（订咖啡、执行变更）：看 pass^k。有测试反馈、能自己重试的 coding agent：看 pass@k。用户会先检查再用的草稿：看成功率就够。
4. **样本太小，4/5 的区间很宽。** 5 次只能给出"大概率不到 100%"的结论；要决定上线要加 trial 数。
5. **按任务看，别看平均。** 平均 80% 可能是某个任务总失败。
6. **成本要算上失败的 trial（一次尝试）。** 每次成功的成本 = 总花费 ÷ 成功数。

**面试官可能追问：**
- **"5 次全过呢？"** 只说明没看到失败；单侧 95% 置信时失败率上界仍约 45%。
- **"trial 独立吗？"** pass@k 和 pass^k 的公式假设独立；有共享环境状态或缓存的话不成立，所以每次 trial 从干净环境开始。
- **"怎么知道新版本比旧版本好？"** 同一批任务各跑足够多次，比较每个任务的变化和区间，而不是总分差 2 个点。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Agents are users, so your software needs evals》（vercel.com/blog/agent-evals，2026-12-15 读：pass@k、pass^k 的定义与按失败代价选指标）；pass@k 出自 Chen 等的代码生成评测论文，pass^k 出自 τ-bench 论文（arxiv.org/abs/2406.12045）

</details>
