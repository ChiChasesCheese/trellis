---
id: car-rl-ai-cheating-prevalence
node: t10.ai-interview-cheating
type: qa
step: 2
tags: [禁区]
---
## Q
**AI cheating prevalence · 面试 AI 作弊有多普遍**｜禁区 · 红线 · C

新闻说「超过一半的候选人在远程技术面试里作弊」。面试官自己怎么说，又是怎么识破的？

## A
**结论：** 没有可靠测量。唯一有数的是一份小样本面试官调查：63 人里 81% 怀疑过，31% 确定抓到过。

**别人在干啥：**
- Pragmatic Engineer #146 引用 interviewing.io 的调查：63 名面试官，主要来自 Big Tech；81% 怀疑候选人用 AI 作弊，31% 确定抓到过候选人把 AI 输出当成自己的。样本小、自选。
- 「超过 50% 的候选人作弊」的说法没找到原始来源，当作未证实。
- Fabric 的研究（经 Proctor360 转述）称覆盖层工具（Cluely、Interview Coder 等）占被标记作弊方式的 45%，无法核实。
- 趋势：2024 年工具出现，2025 年被媒体放大，2025 年下半年公司开始制度化应对。

**公司怎么查：** 面试官的做法：问推理过程、更细的追问、稍后重复同一问题（AI 答案会变，真人一致）、快速问答。58% 的 Big Tech 面试官改了题目：
- Meta：开放式、变体、更长的铺垫
- Microsoft：更复杂，并要求流利解释
- Amazon：用变体，而非原样 LeetCode
- Google：多小问、多解的题目
- Apple：更偏实际问题
- Netflix：没变

最可靠的「检测」是追问，不是发现工具。Karat（面试外包平台，2026-03-11 页面，称看过 50 万场以上技术面试，自报）列出六个信号，几乎都是「答案和理由对不上」：
1. 频繁看屏幕外或切窗口
2. 一次写完整段解法、没有迭代
3. 不讨论思路就直接给最优解
4. 解释和代码对不上，追问后答案前后不一
5. 大段代码一次性出现，缩进或命名风格突变
6. 对边界情况、失败场景、测试毫无意识

Karat 强调没有单个信号是决定性的，最强的指标是候选人能否为自己的决定辩护。追问套路：问为什么选这个数据结构；输入规模扩大十倍会怎样；改一个假设后哪里要改；怎么测试。把要求改一点点，看他能不能在现有代码上改。这些让「把题目读给模型」露馅，因为模型给的是最终答案，不是能被现场改题的理解。Karat 面试官还会开录像、去背景滤镜、让候选人做核验手势。IEEE Spectrum（2026-07-13）转述 AI 语音招聘公司 Ginger 的信号：眼动、持续的回答延迟、切标签、语音听起来像 AI，加上预设问题和实时生成的追问。

Meta 是唯一做公司级改动的：面试官必须标注疑似作弊并写理由，候选人在大多数面试里要共享整个屏幕并关闭背景虚化。Microsoft 部分团队在试检测工具，不是全公司。

**案例与后果：** 见 `car-rl-roy-lee-cluely`。

**正路：** 想用 AI，只在明确允许的轮次用（见 `car-rl-company-ai-rules`）；其他轮次把 AI 当训练对手，不要在场内用。

**边界：** Karat 的信号是厂商自述，没有误判率；63 人自选样本；对 Meta 做法的描述在来源里没有逐条核实；「红线」仅指在禁止 AI 的面试里。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：Pragmatic Engineer 2025-09-18 https://newsletter.pragmaticengineer.com/p/the-pulse-146 ；Karat 2026-03-11 https://karat.com/detect-ai-use-technical-interviews/ ；IEEE Spectrum 2026-07-13 https://spectrum.ieee.org/technical-interview-ai-arms-race ；Proctor360（转述 Fabric，未核实）https://proctor360.com/blog/ai-proctoring-online-hiring-exams

</details>
