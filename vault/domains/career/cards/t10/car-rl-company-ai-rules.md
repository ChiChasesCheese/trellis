---
id: car-rl-company-ai-rules
node: t10.ai-interview-cheating
type: qa
step: 4
tags: [禁区]
---
## Q
**Candidate AI policy · 面试里能不能用 AI**｜禁区 · 灰色 · B

recruiter 邮件里没提 AI。Amazon、Anthropic、Meta 的面试，各自能不能用 AI？

## A
**结论：** 各家规则不同：Amazon 禁止并取消资格，Anthropic 面试和 take-home 默认禁，Meta 在试点里让你用而且评分；规则内用是灰色，违反明文规则是红线。

**别人在干啥：**

| 公司 | 规则 |
|---|---|
| Amazon | 抓到使用 AI 取消资格；候选人要确认不使用「GenAI 等未授权工具」；可以讨论你过去工作怎么用 GenAI（Business Insider 2025-02 披露的内部指引） |
| Anthropic | 申请材料可让 Claude 润色，但不能编造经历；take-home 默认不用，除非明说；现场面试不得用，除非公司表示可以（指引页 2025-07-10 更新）；此前 2025-05 曾要求申请过程完全不用 AI |
| Meta | 2025 起邀请制试点；onsite 有一轮 60 分钟的 CoderPad 环境，集成 AI 助手，候选人可选模型（404 Media 披露内部消息） |

据二手博客，Meta 评价维度是问题解决、代码质量、验证、沟通；官方措辞没读到（C）。Google 有「AI 辅助编码面试」的 2026 年指南，只看到标题，没读。

**怎么运作：** Meta 的做法是把防御换成题型，不再检测：
- 404 Media（2025-07-29）报道 Meta 内部通知：开发「AI 辅助面试」，称这更接近未来员工的开发环境，让现有员工自愿参加模拟面试。
- interviewing.io 的描述：2025-10 起试点，替换 onsite 两轮代码面试中的一轮；60 分钟，CoderPad 环境内置 AI 助手；题目是可迭代的多文件项目，不是两道算法题。
- 可选模型列表含 GPT-4o mini、GPT-5、Claude Sonnet 4／4.5、Haiku 3.5／4.5、Gemini 2.5 Pro、Llama 4 Maverick；评分四项：解题、代码质量、验证、沟通。
- Meta 官方准备材料说用不用 AI 不影响结果，interviewing.io 的文章写实际并非完全如此。Factory 的 Varin Nair（IEEE）说他们的评分看规划、指挥 AI、调试、解释。
- 推广范围各来源不一致（只后端和运维，还是所有 SWE），不能当事实。

**公司怎么查：** 见 `car-rl-ai-cheating-prevalence`；Amazon 还教招聘人员看是否有不自然的阅读和打字模式。在 Meta 这类面试里「有没有用 AI」不再是检测对象，对象变成：你是否审查了 AI 的输出、是否测了、能否解释。线下轮的防御价值：没有第二块屏幕、没有音频采集、没有叠加窗口，剩下的只有追问。

**案例与后果：** Amazon 是取消资格；Anthropic 页面没写违规后果。

**正路：** 面试前把 recruiter 邮件里的 AI 条款逐条读一遍；有疑问直接问「这一轮可以用 AI 吗」，书面留存。Meta 那类允许的轮次，练的是「提示、验证、纠错」，不是复制。

**边界：** 规则是 2025 年的，可能已变；Meta 评价维度和模型列表来自 interviewing.io 等二手来源（B／C），推广范围未定。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Anthropic https://www.anthropic.com/candidate-ai-guidance ；ITPro https://www.itpro.com/business/careers-and-training/amazon-bans-ai-tools-during-job-interviews ；GeekWire https://www.geekwire.com/2025/is-it-cheating-ai-use-during-job-interviews-sparks-debate-over-whether-to-restrict-emerging-tools/ ；Fortune 2025-07-21 https://fortune.com/2025/07/21/billion-dollar-giant-anthropic-ai-ban-hiring-policy-change-job-seekers-interview-process/ ；404 Media 2025-07-29 https://www.404media.co/meta-is-going-to-let-job-candidates-use-ai-during-coding-tests/ ；interviewing.io https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples ；TechRadar（Meta）https://www.techradar.com/pro/meta-is-going-to-let-candidates-use-ai-in-job-interviews ；CoderPad 博客（厂商营销）https://coderpad.io/blog/hiring-developers/ai-in-the-interview-is-not-cheating-it-is-the-job-according-to-meta/

</details>
