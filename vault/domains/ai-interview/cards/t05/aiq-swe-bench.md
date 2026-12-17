---
id: aiq-swe-bench
node: t05.code-evaluation-pass-k-swe-bench
type: qa
step: 2
tags: [讲解]
---
## Q
**SWE-bench · 怎么评一个 coding agent**｜讲解 · 追问

SWE-bench 和 HumanEval 比，评的是什么？一个 resolve 是怎么判定的？

## A
**一句话：** HumanEval 评「写一个独立函数」；SWE-bench 评「在真实代码库里修一个真实 issue」：读代码、定位、改多个文件、不破坏原有功能。

```mermaid
flowchart TD
  A[issue 加代码快照] --> B[agent 读码与定位]
  B --> C[生成 patch]
  C --> D[应用到代码库]
  D --> E[跑指定测试]
  E --> F{两类测试都过?}
  F -->|是| G[resolved]
  F -->|否| H[failed]
```

**判定规则：** 每个实例带两组测试。**FAIL_TO_PASS**：patch 之前失败、修好之后应通过，证明 issue 真的解决了；**PASS_TO_PASS**：原本通过的测试必须继续通过，证明没有改坏别处。两组都过才算 resolved。

**Verified 子集：** 原始集里有题目描述含糊、测试过严或环境难复现的实例，人工筛选后得到 500 题的 SWE-bench Verified，分数更可信，因此成了常用口径。前沿模型已把它刷得很高，区分度在下降，新的更难、更抗污染的变体因此出现。

**Staff 层：**
- 分数评的是**系统**而不是模型：scaffold（工具、检索、重试、上下文管理）不同，同一个模型能差很多。比较时要固定 scaffold，或明确写出。
- 题目全部来自少数几个公开 Python 项目，容易被训练数据覆盖，也不代表你的语言和代码库；公开分数再高，也要在自己代码库的历史 issue 上重跑。
- 成本也是指标：同样 resolve 率，平均每题消耗的 token 和时间相差几倍很常见，要和分数一起报告。
