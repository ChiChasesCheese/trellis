---
id: car-rl-ai-lab-poaching-suits
node: t10.leaving-with-code-data-or-people
type: qa
step: 4
tags: [禁区]
---
## Q
**Poaching suits · AI 实验室之间的挖人官司**｜禁区 · 灰色 · B

xAI 告前员工去了 OpenAI，又告 OpenAI 本身。「被挖走」本身违法吗？这些案子结果如何？

## A
**结论：** 招人本身不违法；原告必须证明有人真的拿了文件、新公司真的用了。xAI 告 OpenAI 的案子最终以不得再修改的驳回收场。

**别人在干啥：**

| 案件 | 指控 |
|---|---|
| xAI v. Xuechen Li（2025-08） | 他离职前在卖出约 $700 万 xAI 股票后拷走 Grok 相关文件、去 OpenAI |
| xAI v. OpenAI（2025-09） | OpenAI 通过招聘获取代码 |
| Scale AI v. Mercor 与前员工 Eugene Ling（2025-09-03） | 他带走 100 多份客户策略文件 |
| Palantir v. Radha Jain、Joanna Cohen（后加 Hirsh Jain），2025-10 | 带文件创办仿制公司 Percepta（General Catalyst 支持）；诉状称其中一人在提出辞职后一天把机密文件通过 Slack 发给自己，另引用一封「down to pillage the best devs at palantir」的邮件 |

**公司怎么查：** 离职前后的文件访问和外发记录（诉状引用，哪个工具没公开）。

**案例与后果：**

```mermaid
flowchart TD
  A["xAI v. OpenAI"] --> B["2026-02 驳回<br/>可重新起诉"]
  B --> C["2026-06-15<br/>再次驳回"]
  C --> D["不得再修改"]
```

- Judge Rita Lin 的理由：诉状没有指出 OpenAI 诱导前员工窃密，或前员工入职后使用了机密；她还警告不能让「被动收到商业秘密」就产生责任。
- xAI v. Li 仍在进行。
- Palantir v. Jain 在纽约南区联邦法院；被告称其非竞争条款过宽、是「吓阻人离开」；2026-01 时尚无裁决，之后的进展我没有查到。

**正路：** 从对手那里被招进来，入职前书面确认自己没有带任何文件，不做对方的内部项目；旧邮件和笔记都不要导入新环境。新公司应该有「干净入职」声明。

**边界：** 除 xAI v. OpenAI 外都是指控或进行中；Palantir 案以 2026-01 为准。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Al Jazeera 2026-06-15；Bloomberg Law 2026-02-24；TechCrunch 2025-09-03；Claims Journal 2026-01-15；https://www.aljazeera.com/economy/2026/6/15/us-judge-dismisses-musks-xai-trade-secret-lawsuit-against-openai ；https://news.bloomberglaw.com/ip-law/openai-defeats-x-ai-trade-secrets-lawsuit-over-ex-staff-code ；https://techcrunch.com/2025/09/03/scale-ai-is-suing-a-former-employee-and-rival-mercor-alleging-they-tried-to-steal-its-biggest-customers ；https://amp.claimsjournal.com/news/national/2026/01/15/335103.htm

</details>
