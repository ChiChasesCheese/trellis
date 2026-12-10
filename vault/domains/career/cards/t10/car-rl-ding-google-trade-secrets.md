---
id: car-rl-ding-google-trade-secrets
node: t10.leaving-with-code-data-or-people
type: qa
step: 1
tags: [禁区]
---
## Q
**Trade secret theft · Linwei Ding 案**｜禁区 · 红线 · A

有人在辞职前把设计文档拷到私人账号，想着「反正是我自己写的、以后创业用得上」。谷歌前工程师 Linwei Ding 的案子是什么结局？

## A
**结论：** 陪审团 2026-01 认定罪名成立，量刑不到一年；但最重的经济间谍罪名 2026-08 被法官撤销。

**别人在干啥：** Ding 2019 年进谷歌。2022-05 至 2023-04，他把 2,000 多页 AI 基础设施机密（TPU、GPU 系统、SmartNIC 与相关软件）上传到个人谷歌云账号；同时秘密与中国两家公司往来，2023 年在中国创办自己的 AI 公司并任 CEO；2023-12 在辞职前不到两周把文件下载到私人电脑。起诉书称他曾让一名实习生替他刷谷歌工牌，造成他在办公室的假象（KQED 转述检方）。

**公司怎么查：** 谷歌的 DLP（data loss prevention，在文件外发时拦截或告警的系统）在 2023-12 抓到他在中国时试图再上传文件（法庭文件）。TechTarget 报道他此前曾避开 DLP，谷歌没有说明细节。起诉书里他是怎么被首次发现的，我没找到（DOJ 新闻稿没写）。

**案例与后果：**

```mermaid
flowchart TD
  A["2024-03 起诉"] --> B["2025-02 补充起诉"]
  B --> C["2026-01-29<br/>陪审团定罪"]
  C --> D["2026-08 撤销<br/>经济间谍罪"]
  D --> E["2026-09-01<br/>判刑一年内"]
```

- 陪审团认定 7 项经济间谍罪（18 U.S.C. §1831，每项最高 15 年）和 7 项窃取商业秘密罪（§1832，每项最高 10 年）成立。
- 法官 Chhabria 以「证据不足以让理性陪审团认定他知道或意图让中国政府受益」为由撤销经济间谍罪。
- 量刑：12 个月减一天，两年监督释放，赔偿超过 $189,000，罚款 $25,000。
- DOJ 曾称这是首例 AI 相关经济间谍定罪；撤销之后，这一说法需要加注。

**正路：** 想带走的是自己的技能和经验，不是文件。离职前只整理自己的职责清单和公开可发的成果；创业想法与现职业务相关时，走书面披露和离职谈判，而不是先拷贝。

**边界：** 量刑被报道为略低于一年，是在经济间谍罪被撤销之后；Ding 案的上诉我没有查到。

<details class="pt" markdown="1"><summary>出处</summary>

证据 A：DOJ 新闻稿 2026-01；KQED 2026-09；TechTarget 2024-03；Washington Times 2026-01-30；https://www.justice.gov/opa/pr/former-google-engineer-found-guilty-economic-espionage-and-theft-confidential-ai-technology ；https://www.kqed.org/news/12097760 ；https://www.techtarget.com/cybersecurity/news/366572637/Former-Google-engineer-charged-with-stealing-AI-trade-secrets

</details>
