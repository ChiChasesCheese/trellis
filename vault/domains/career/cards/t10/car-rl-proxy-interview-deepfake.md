---
id: car-rl-proxy-interview-deepfake
node: t10.fake-identities-proxy-interviews
type: qa
step: 4
tags: [禁区]
---
## Q
**Proxy interview · 替身面试与深度伪造候选人**｜禁区 · 红线 · C

「2028 年四分之一的候选档案是假的」这个数字，是测出来的吗？

## A
**结论：** 不是测量值：6% 是调查里承认的比例，四分之一是 Gartner 的预测。

**别人在干啥：**
- Gartner 对约 3000 名求职者的调查（HR Dive 2025-08-08 转述）：6% 承认冒充他人或让别人替自己面试；4 成候选人在申请环节用 AI。
- 「2028 年四分之一档案造假」是 Gartner 2025-07-31 的预测。
- Pindrop（2025）：自称「Ivan」的候选人面部表情与话语略不同步，公司用自家视频验证软件确认是深度伪造，并发现他的 IP 地址指向离其声称所在地（乌克兰西部）数千英里的位置。
- KnowBe4 无意中雇了一名朝鲜工程师，他通过四轮视频面试和背调（AI 修改的库存照片加被盗美国身份），公司入职后看到账号异常才发现。

**怎么运作：** 公开的案例几乎都是公司自己讲的：
- Vidoc Security（波兰，Pragmatic Engineer 与 Fortune 2025-04）：第一个可疑候选人声称住在波兰、有华沙大学学历，却不会说波兰语，最终面试时背景故事越来越不可信；第二个与 LinkedIn 低分辨率照片不像，面试官要求把手在脸前挥过，对方拒绝，面试官结束通话，这次有录像；员工事后怀疑两人是同一个操作者。Pragmatic Engineer 摘要写「2023 年 2 月首次被盯上」，但文章是 2025 年 4 月，这个年份存疑，日期以原文为准，没有核实。
- Pindrop 另说：自家检测软件在视频面试中标出三个红旗；对一个职位的 300 份档案做深度分析，发现超过 100 份是完全编造的（公司自述）。
- Unit 42（Palo Alto，2025-04-21）：一名没有图像处理经验的研究员用免费工具、一块 2020 年底买的 GTX 3070，约 70 分钟做出可用的实时换脸。
- FBI 2025-01 公告说观察到朝鲜工人在视频面试里使用 AI 和换脸。
- 除朝鲜工人案里「协助者替人面试」一项（见 `car-rl-dprk-it-workers`）外，没有公开的代面试者被起诉的案例。

**公司怎么查：** 具体的核验步骤和「手在脸前挥一下」测试为什么过时，见 `car-rl-mech-deepfake-verification`。以下是更早读到的：视频里看表情与语音同步、IP 地理检查、身份核验厂商（iDenfy、Jumio、Socure 等）、入职后账号监控、更严格的背调、风险型数据监控。Gartner 建议多层防御，并向候选人公开检测手段和法律后果。

**案例与后果：** 刑事案例见 `car-rl-dprk-it-workers`；对替考者本人（若在美国）的后果，没找到公开案例。

**正路：** 你是本人就不需要做什么，只需配合：开摄像头、关虚拟背景、出示政府 ID。

**边界：** Vidoc 的事件日期没有核实；厂商调查和预测，不是测量值；6% 是调查里的自述承认（冒充他人或让别人替自己面试），不是核实过的事件数。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C：Pragmatic Engineer https://newsletter.pragmaticengineer.com/p/ai-fakers ；Fortune 2025-04-11 https://fortune.com/2025/04/11/job-applicants-deepfake-ai-imposters-how-to-bust-imposters-hiring-managers-hr-leaders/ ；Unit 42 2025-04-21 https://unit42.paloaltonetworks.com/north-korean-synthetic-identity-creation/ ；FBI 2025-01-23 https://www.ic3.gov/PSA/2025/PSA250123 ；HR Dive 2025-08 https://www.hrdive.com/news/fake-job-candidates-ai/757126/ ；NBC https://www.nbcnews.com/tech/security/fake-job-seekers-are-flooding-us-companies-are-hiring-remote-positions-rcna200199 ；Gartner 新闻稿 2025-07-31 https://www.gartner.com/en/newsroom/press-releases/2025-07-31-gartner-survey-shows-just-26-percent-of-job-applicants-trust-ai-will-fairly-evaluate-them

</details>
