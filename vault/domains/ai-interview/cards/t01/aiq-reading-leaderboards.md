---
id: aiq-reading-leaderboards
node: t01.leaderboard-performance-landscape
type: qa
step: 1
tags: [讲解]
---
## Q
**Leaderboard · 怎么读模型榜单**｜讲解 · 必会

公开的模型榜单有哪几类？pretrained 和 instruction-tuned 模型的分数能直接比吗？今天还能信哪些榜？

## A
**一句话：** 榜单分两类：固定题库的 **benchmark**（有标准答案，打分便宜，但会被刷满、被污染）和人类偏好投票的 **arena**（贴近真实使用，但有风格偏差）。榜单只能用来**缩小候选**，不能用来选定模型。

| 类型 | 例子 | 主要风险 |
|---|---|---|
| 知识与推理 | MMLU（57 个学科的选择题）一类 | 顶部挤在一起，分不出差别 |
| 代码与 agent | SWE-bench（修真实代码库的 bug）一类 | 顶部饱和；题目与测试有缺陷 |
| 人类偏好 | Chatbot Arena（后更名 LMArena，再改称 Arena） | 偏爱长而排版漂亮的回答 |

**2026 年的现状：**
- 老 benchmark 大多已饱和（顶部分数接近满分，分不开前沿模型）：GPQA（研究生级科学选择题）和 MATH（竞赛数学）基本触顶；SWE-bench Verified（修真实代码库的 bug）也已接近天花板，并有题目缺陷与训练数据污染的质疑。新模型改报更难的变体。
- Hugging Face 的 Open LLM Leaderboard 已在 2025 年 3 月退役，不要再把它当「开源模型排名」引用。
- arena 类榜单做过 style control，校正回答长度和格式的影响，但不能消除，且投票用户不代表你的用户。

**pretrained 与 instruction-tuned 不能直接比：** base model 用 few-shot 续写式 prompt 测，instruct model 用对话格式测，评测方式不同。同样大小，instruct 在遵循指令类任务上通常高出一截，所以一个调得好的小 instruct 模型可以在这类任务上超过更大的 base model。这反映的是**训练阶段的差别**，不是参数的差别；规模相同才能比阶段，阶段相同才能比规模。

**Staff 层：**
- 参数量能不能「放进一张卡」要算：权重显存 ≈ 参数量 × 每参数字节数。70 亿参数用 bf16（每参数 2 字节）约 14 GB；720 亿参数 4-bit 约 36 GB，还没算 KV cache（缓存已算过的 attention 中间结果）和激活，一张 24 GB 的消费级显卡放不下。常见说法「72B 量化后单卡能跑」不成立，除非卡显存更大或再压缩或卸载到内存。
- 榜单分数不带成本。同一个任务要对比的是**每个正确答案的成本**与 p95 延迟（95% 的请求快于这个值），不是平均分。
- 用榜单做第一轮筛选，然后在自己的评测集上跑，这才是最终依据。

<details class="pt" markdown="1"><summary>追问</summary>

- **怎么判断一个 benchmark 是否饱和？** 看顶部模型之间的分差是否小于评测本身的误差，以及分数是否已接近题目标注的错误率上限。
- **MoE（mixture of experts，每个 token 只激活一部分参数）模型怎么比大小？** 总参数决定显存，每 token 激活的参数决定计算量和速度。比较时两个数都要给。

</details>
