---
id: aid-sdd-trust-ai-spec
node: t09.proposal-md
type: qa
step: 3
tags: [追问]
---
## Q
**proposal.md · AI 写的 spec｜追问 · 必会**

AI 替你写了一份很全、很专业的 spec。你怎么知道它没漏、没瞎编？

## A
AI 在 SDD 里是评审员，不是权威。spec 到你手上先过三道筛：

| 筛 | 查什么 | 做法 |
|---|---|---|
| 具体数字 | "p99 低于 100ms"出自 SLA 还是随手写的？ | 让它给依据，否则改成 `TBD · 压测后填` |
| 不做什么 | AI 倾向"都能做"，这段常是空的 | 反问"第一版应该**不**做什么" |
| 验证方法 | "每周人工 review"是许愿 | 每条要对应一条 CI 命令或具体测试步骤 |

**反向 grill：** grill-me（一份约六行的 `SKILL.md`，让 agent 先追问你再动手）默认是 AI 拷问你。反过来，让 AI 拷问它自己的 spec：

```text
这是你刚给我的 spec。请从质疑者的角度，
列出五个这份 spec 三个月后可能让我后悔的地方。
```

**信多少：** 结构（二级标题、bullet）可信；内容看你懂不懂这个领域；数字不信；"不做什么"基本不信。三个月后爆雷，被问责的是你。

<details class="pt" markdown="1"><summary>出处</summary>

week1/advance/05-AI给的spec我该信多少.md；week1/advance/02-四层金字塔.md

</details>
