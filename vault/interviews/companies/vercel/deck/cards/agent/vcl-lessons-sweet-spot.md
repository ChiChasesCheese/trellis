---
id: vcl-lessons-sweet-spot
node: agent.lessons
type: qa
step: 2
---
## Q
Vercel 自己做内部 agent 时怎么选题？销售线索、滥用检测这两个例子的流程和结果是什么？

## A
**挑认知负荷低、重复度高的活，做成线性流水线，最后接人审。**

**选题：** 现在 agent 成功率最高的是这类人类工作：对传统自动化太动态，对 AI 又足够可预测（数据录入、调研、资格判断、分流）。找法：问团队"哪部分你最讨厌"；先**跟着最熟练的人看他怎么做**，再自动化。

**销售线索 agent：** 原来 10 个人处理官网线索，初筛里最枯燥的是手工调研；现在一人做 10 人的活，另 9 人转去更复杂的销售工作。流程：深度调研 → 资格判断（`generateObject` 分类）→ 起草后续邮件 → **发 Slack 由人审批** → 捕获审批 webhook 后发送。

**滥用检测 agent：** 安全团队处理钓鱼、垃圾内容、版权举报，误报会错误下架，漏报会让有害内容留着。流程：URL 接入 → 视觉和文本分析 → 汇总并提处置方案 → **安全工程师最终判断** → 记录并关单。第一版关单时间缩短 **59%**。

```mermaid
flowchart TD
  A["线索进来"] --> B["深度调研"]
  B --> C["结构化分类"]
  C --> D["起草邮件"]
  D --> E["Slack 人审"]
  E -->|"批准"| F["发送"]
```

**其他数字（注意口径不同）：**
- 客服 agent："处理 87% 的初次提问"（2026-02 文章）；eve 发布文章（2026-06）说 Vertex 解决 92% 的工单；Ship 2026 演讲摘要说 Vertex "自动化 91% 的工单、每月节省 5,000 个工程师小时"。口径（初次提问、工单）和日期不同，不矛盾；都是 Vercel 自己的数字，无第三方验证。
- d0："一个人用 20% 的时间在几周内做成"；Ship 2026 摘要说 d0 现在 45% 的问题来自其他 agent。
- 内部还有内容 agent（Slack 线程变博客草稿）；v0 是代码生成 agent，Vercel Agent 在同样的原语上运行。公开资料没给 Vercel Agent 本身的解决率。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/what-we-learned-building-agents-at-vercel；https://vercel.com/blog/anyone-can-build-agents-but-it-takes-a-platform-to-run-them；https://vercel.com/blog/vercel-ship-2026-recap（2026-12-15 读）

</details>
