---
id: car-rl-mech-fcra-process
node: t10.background-checks-titles
type: qa
step: 31
tags: [禁区]
---
## Q
**FCRA rights · 背调出问题时候选人的法定权利**｜禁区 · 灰色 · A

收到「预不利通知」，说背调报告可能让 offer 作废。法律上你有哪些权利？有没有一个法定的 15 天？

## A
**结论：** 事前书面通知加授权、不利决定前给你报告副本和权利摘要、决定后 60 天内可要免费副本、对错误可争议并要求 30 天内重查；没有法定的「15 天」等待期，「申辩解释」本身也不是法定权利。

**别人在干啥：** 对象是被背调的候选人；这是约束雇主，不是检测。

**怎么运作：** FCRA（联邦公平信用报告法）的流程，来自 FTC 雇主指南：

```mermaid
flowchart TD
  A["取报告前<br/>单独书面通知"] --> B["书面许可"]
  B --> C["不利决定前<br/>给副本和权利摘要"]
  C --> D["决定后通知"]
  D --> E["60天内免费副本<br/>可争议"]
```

- 取报告前，必须单独书面通知（不能塞在申请表里）并得到书面许可。
- 不利决定前，必须给报告副本和《FCRA 权利摘要》。
- 决定后必须通知（可口头、书面或电子）：报告公司的名称、地址、电话；报告公司没做决定，也说不出具体原因；你有权争议，并在 60 天内要免费副本。
- 等待期：法条没规定。FTC 1997 年的 Weisberg 咨询意见说五个工作日「看似合理」，视情况而定，所以不存在法定的「15 天」。
- 重查：第 611 条，报告公司收到争议后 30 天内免费重查；你在期间补充材料可延长最多 15 天；若发现不准或不能核实，要删除或修改。

**公司怎么查：** Checkr 的流程：预不利通知里写明可能影响决定的信息和回复期限；在候选人门户点「File a dispute」；信息准确时用「candidate stories」工具补充说明。

**案例与后果：** 第八巡回法院 2022-05-03（SC Data Center 案，SHRM 2022-05-24 报道）：FCRA 不赋予「对准确的负面信息进行申辩」的权利；雇主技术上违反了「撤销前给副本」的义务但仍胜诉，且原告因无具体损害而没有诉讼资格；其他巡回法院结论不同。Allied Universal、Lowe's 被诉的案例，只见到标题，没读（见 `car-rl-background-check-errors`）。

**正路：** 收到预不利通知后：
1. 当天要求报告副本（如果没给）。
2. 逐项标出错误（姓名、日期、职称）。
3. 同时向报告公司（争议）和雇主招聘专员（书面，附工资单、W-2、前雇主 HR 邮件）。
4. 写明截止日期。
5. 保留所有邮件。

真正违规的编造不能靠这条路救，这条只救数据错误。

**边界：** 法条查证日期 2026-11-29，使用前请再核原文；判决只读到 SHRM 的报道，没读判决原文；各巡回法院的结论不同；这是一般性信息，不是法律意见。

<details class="pt" markdown="1"><summary>出处</summary>

证据 A（FTC 指南、法院判决）：FTC https://www.ftc.gov/business-guidance/resources/using-consumer-reports-what-employers-need-know ；FTC Weisberg 1997 https://www.ftc.gov/legal-library/browse/advisory-opinions/advisory-opinion-weisberg-06-27-97 ；FCRA 全文（2018-09 修订）https://www.ftc.gov/system/files/documents/statutes/fair-credit-reporting-act/545a_fair-credit-reporting-act-0918.pdf ；SHRM 2022-05-24 https://www.shrm.org/mena/topics-tools/news/talent-acquisition/court-rules-job-applicants-dont-right-to-explain-accurate-background-checks-fcra ；Checkr https://checkr.com/blog/failed-background-check-after-job-offer

</details>
