---
id: vcl-lessons-sweet-spot
node: agent.lessons
type: qa
step: 2
---
## Q
Vercel 自己做内部 agent 时怎么选题？销售线索、滥用检测这两个例子的流程和结果是什么？

## A
**选题原则：** 当前一代 agent 成功率最高的是"认知负荷低、重复度高"的人类工作：对传统自动化来说太动态，对 AI 来说又足够可预测。典型是数据录入、调研、资格判断、分流。找法：问团队"你的工作里哪部分你最讨厌""哪些任务你再也不想做"。方法是先**跟着最熟练的人看他怎么做**，再自动化。

**销售线索 agent：** 原来 10 个人处理官网来的线索，初步资格判断里最枯燥的是手工调研。现在一个人做原来 10 人的活，另外 9 人转去做更复杂的销售工作。流程：深度调研 → 资格判断（用 `generateObject` 分类）→ 起草后续邮件 → **发到 Slack 由人审批** → 捕获审批 webhook 后发送。

**滥用检测 agent：** 安全团队处理钓鱼、垃圾内容、版权等举报，误报会导致错误下架，漏报会让有害内容留在线上。流程：URL 接入 → 视觉和文本分析 → 汇总并提出处置方案 → **发给安全工程师最终判断** → 记录决定并关单。第一版就让关单时间缩短 **59%**。

```mermaid
flowchart TD
  A["线索进来"] --> B["深度调研"]
  B --> C["结构化分类"]
  C --> D["起草邮件"]
  D --> E["Slack 人审"]
  E -->|"批准"| F["发送"]
```

**共同点：** 两个都是线性流水线，最后接一个人的关卡；错了代价高的判断留给人。

**其他数字（注意口径不同）：**
- 客服 agent："处理 87% 的初次提问"（2026-02 的文章）；eve 发布文章（2026-06）说 Vertex 解决 92% 的工单；Ship 2026 的演讲摘要说客服 agent Vertex "自动化 91% 的工单、每月节省 5,000 个工程师小时"。三个数字口径（初次提问、工单）和日期都不同，不是矛盾，也都是 Vercel 自己的数字，没有第三方验证。
- d0："一个人用 20% 的时间在几周内做成"；Ship 2026 的摘要说 d0 现在 45% 的问题来自其他 agent，而不是人。
- 内部还有：内容 agent（把 Slack 线程变成博客草稿）；产品侧：v0 是代码生成 agent，Vercel Agent 在同样的基础原语上运行。

**对这个岗位的含义：** 公开资料没有给 Vercel Agent 本身的解决率。这些数字说明 Vercel 的文化是：先挑重复的活、把人留在关键判断上、自己用自己的平台、写文章公开经验。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/introducing-eve；https://vercel.com/blog/what-we-learned-building-agents-at-vercel；https://vercel.com/blog/anyone-can-build-agents-but-it-takes-a-platform-to-run-them；https://vercel.com/blog/vercel-ship-2026-recap（2026-12-15 读）

</details>
