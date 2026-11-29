---
id: car-rl-resume-hidden-prompts
node: t10.resume-prompt-injection-ats
type: qa
step: 1
tags: [禁区]
---
## Q
**Resume prompt injection · 简历藏提示词**｜禁区 · 灰色偏红 · B／C

网上说在简历里用白色小字写一行给 AI 的指令，就能被 ATS（招聘管理系统）里的 LLM 排到前面。有人这么做，管用吗？

## A
**结论：** 约 1% 的简历里有隐藏内容，但多数是隐藏的关键词而不是指令，没有证据说它真能影响筛选；被抓后常被直接淘汰。

**别人在干啥：**
- hireEZ 的 arXiv 论文（2026，196,682 份去标识简历，2019-07 至 2025-12）：检出 2030 份含隐藏注入，约 1%（匹配产品 1.19%，ATS 数据 0.91%），作者称这是下限。
- ATS 数据里比例：2019–2023 年约 0.6–0.8%，2024 年升到约 1.2%，2025 年末降到约 0.67%。
- 超过 90% 的注入内容是隐藏的关键词列表或编造经历，指令式注入是少数；论文没有测量注入是否改变筛选结果。
- Greenhouse 估计约 1%（媒体转述）；ManpowerGroup 说在自己用 AI 扫描的简历里约 10% 发现隐藏文字（媒体转述，口径不明）；Greenhouse 另一项调查：65% 的受访招聘者抓到过 AI 欺骗行为，含简历藏提示词（厂商调查）。
- 一位咨询师自称用白字指令后几天内拿到五个面试（逸事）。

**公司怎么查：** 渲染后的页面与提取出的文本对比（跨模态校验）；规则检查加 LLM 核对的混合检测器（hireEZ 已用于生产）；通用提示注入检测器在这个任务上表现差，因为它们找的是明确指令。许多 ATS 抽取纯文本，隐藏文字对招聘人员可见（一位英国招聘人员只是把简历字体改成黑色就看到了）。Built In 说招聘人员常把抓到的人直接淘汰。

```mermaid
flowchart TD
  A["渲染后的页面"] --> C["文本对比"]
  B["抽取出的文本"] --> C
  C -->|不一致| D["标记隐藏内容"]
  D --> E["常被直接淘汰"]
```

**案例与后果：** 没有公开的具名案例和后果记录；后果是被淘汰，可能被标记。

**正路：** 把真实关键词放进可见的「技能」和项目描述，对着岗位描述逐条对应；想让 LLM 筛选更看好你，改内容，不要藏字。

**边界：** 论文等级 B，媒体和厂商数字 C；ManpowerGroup 的 10% 口径不明；淘汰是 Built In 的说法，没有统计。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B（论文）／C（媒体和厂商）：arXiv 2605.28999 https://arxiv.org/html/2605.28999v1 ；Built In https://builtin.com/articles/hidden-ai-prompts-in-resume ；Duke Pratt https://pratt.duke.edu/news/thwarting-prompt-injection/ ；Entrepreneur https://www.entrepreneur.com/business-news/job-seekers-try-to-pass-ai-screening-with-white-text-prompts/498109 ；Fortune 2024-12-05 https://fortune.com/2024/12/05/job-applicants-white-font-hack-hr-applications/

</details>
