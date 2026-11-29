---
id: car-rl-amazon-dprk-screening
node: t10.fake-identities-proxy-interviews
type: qa
step: 3
tags: [禁区]
---
## Q
**Applicant screening · 大公司怎么筛冒名申请者**｜禁区 · 红线 · B

Amazon 说拦下了上千名疑似朝鲜申请人。它是靠哪一道检查？

## A
**结论：** 不是单点检查，而是 AI 筛查加人工验证；公开的红旗里连电话格式都算。

**别人在干啥：** Amazon 首席安全官 Stephen Schmidt 在 2025-12 的 LinkedIn 帖子里说：自 2024-04 起拦下 1800 多名疑似朝鲜申请人，疑似申请量 2025 年季度环比增 27%；手段包括劫持沉睡的 LinkedIn 账号、用 AI 编简历和人设、面试用深度伪造。

**公司怎么查：** 来源只列出这些环节，没有说先后顺序；下图的顺序是示意。

```mermaid
flowchart TD
  A["申请进入"] --> B["模型检查<br/>异常信号"]
  B --> C["背景调查"]
  C --> D["学历核实"]
  D --> E["结构化面试"]
  E --> F["人工验证"]
```

- 模型：与近 200 个高风险机构的联系、申请异常、地理不一致。
- 公开红旗：美国电话号码写成「+1」而非「1」；学位所在学校不开设所称专业（需与其他线索结合）；击键延迟（Bloomberg 2025-12-17 报道 Amazon 靠击键数据发现一名朝鲜合同工）。
- 没找到 Amazon 怎么测量延迟的细节。

**怎么运作：** 其他公司的做法同样是层层加摩擦，没有一个单点能挡住：
- Google 建议入职前提交公证过的身份证明，背景检查加生物特征比对。
- Greenhouse 与 CLEAR 的自拍加证件核验、Ashby 的设备／IP／邮箱／电话四类信号（见 `car-rl-mech-ats-fraud-signals`）、Persona 的候选人核验。
- FBI 2026 年建议：E-Verify、美国护照要求、多种证件或实时身份核验（指标见 `car-rl-mech-fbi-psa-indicators`）。
- FBI 同时给了反向警告：这些工人会买核验服务商的账号来预先测试被盗信息；Gartner 预测到 2026 年 30% 的企业将不再认为人脸生物识别核验「单独可靠」（HackerRank 页面转述，预测）。所以趋势是「申请时核验、入职时核验、入职后抽查」的多点组合，而不是更强的单次核验。

**案例与后果：** 被拦下的人没有公开后果（对象在境外）。

**正路：** 学历、住址、电话格式要和证件一致，别因为格式怪异触发人工复核；其余同 `car-rl-dprk-it-workers`。

**边界：** 数字是 Amazon 自己的说法，没有独立核验；单个红旗不能说明问题，来源也强调要与其他线索结合。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：Google 2024-09-23 https://cloud.google.com/blog/topics/threat-intelligence/mitigating-dprk-it-worker-threat ；Greenhouse FAQ https://support.greenhouse.io/hc/en-us/articles/44505045713819-Identity-verification-with-CLEAR-Security-Privacy-FAQ ；FBI 2026-10-13 https://www.ic3.gov/PSA/2026/PSA261013 ；The Register 2025-12-18 https://www.theregister.com/2025/12/18/amazon_blocked_fake_dprk_workers/ ；Tom's Hardware https://www.tomshardware.com/tech-industry/cyber-security/north-korean-applicants-flood-amazon-over-1-800-suspected-illicit-applicants-blocked-by-the-company-since-april-2024 ；NBC https://www.nbcnews.com/world/north-korea/north-korea-agents-amazon-jobs-laptop-farms-ai-rcna250627

</details>
