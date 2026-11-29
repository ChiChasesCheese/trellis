---
id: car-in-google-hc
node: t09.hiring-committees-leveling
type: qa
step: 1
tags: [内幕]
---
## Q
**Hiring committee · Google 的录用委员会**｜内幕 · C

Google 的面试你觉得每轮都不错，可最后拍板录用和级别的，是面试你的人、用人经理，还是别人？

## A
**结论：** 是一个没面过你的委员会（HC，hiring committee）。评价你的人和决定你的人是两拨人，用人经理被设计成不参与。

```mermaid
flowchart TD
  A["面试官写反馈"] --> B["招聘人员装<br/>材料包"]
  B --> C["HC 4–5 人<br/>没面过你"]
  C --> D["录用 + 级别"]
  D --> E["团队匹配"]
```

**数字：**
- Laszlo Bock（Google 前人力负责人，2015）：经理不能自己招人；面试官写反馈，交给与候选人无关的委员会，委员会只负责守住质量线，决定时不带经理的意见。
- interviewing.io 的 Google 指南：HC 由 4–5 名没面过你的工程师或经理组成，需要共识才通过，同一个委员会也定级别。
- 反馈量表七档（Strong No-Hire 到 Strong Hire）；五个 Leaning Hire 常常仍是 No Hire；Strong Hire 可能多拿到一轮加面。

**机制：** 招聘人员装配材料包（简历、推荐人说明、电话记录、从电话面试到现场的全部反馈），委员会只看这个包，不看你本人。所以你的简历、反馈措辞和面试官写下的证据句就是全部输入；一个面试官写得含糊，整个包就弱。

**怎么用：**
1. 面试中让每个面试官拿到可引用的具体行为：你做的取舍、你主动提出的风险，而不是笼统的「沟通很好」。
2. 通过面试后问招聘人员能否换成最新版简历（interviewing.io 说有招聘人员允许，且这份简历可能是委员会唯一看到的）。

**边界：** Bock 的说法是 2015 年的；interviewing.io 指南没标日期，并说 Google 在试验「用人经理面试前选定候选人、跳过团队匹配」的分散招聘，不是全公司做法；该页还说评分通常异步，没有现场 debrief（评审会）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：Laszlo Bock《Work Rules!》（2015）及 HR Magazine 问答；interviewing.io Google 指南；https://weforum.org/agenda/2016/02/googles-4-rules-for-hiring-the-best-employees ；https://interviewing.io/guides/hiring-process/google

</details>
