# 禁区研究：在职与离职（on the job and leaving）

研究日期 2026-11-29。范围：美国大厂与硅谷，2023–2026 优先。等级 A–D 见 `research/agents/career-redlines-research.md`
（A：法院/DOJ/检察官等官方记录；B：大媒体报道的公开文件或公司声明；C：多个独立来源一致；D：单一来源或不给数据）。
本文只描述公开报道层面的行为，不写规避检测的做法。凡是我没能打开原文（403）的地方，都在条目里写明。

---

### 认识人确实有用，但没有哪家大厂公布过"内推占多少"

- 等级：B
- 类别：灰色
- 别人在干啥：内推是大厂招人的主要通道之一，但谷歌、Meta、亚马逊、微软都没有公布内推占比；网上"谷歌 45% 来自内推"的数字出自不给来源的统计聚合站，不可用（D）。能引用的两个数：INFORMS 2026 年报告（约 80 万候选人）称被内推者拿到 offer 的比例约 60%，但报告自己说这里混着"内推本身的优势"和"内推带来的人本来就更强"，分不开；纽约联储 staff report 566/568（sr568）研究单一公司，发现内推对学历要求较低的岗位面试/offer 概率有显著正相关，被内推者离职率明显更低。Meta 对部分应届岗位据说不再收内推（求职站转述，D）。
- 公司怎么查：内推只让简历进入面试流程，仍要过同一套面试和 hiring committee；内推人一般要在系统里登记与候选人的关系，内推奖金多为每人 $数千（Meta 约 $5k，Blind 帖，D）。这些是机制层面的常识，我没找到公司官方文件逐条核实。
- 案例与后果：无"因为内推而被处罚"的案例；风险在于内推人声誉，不在法律。
- 正路：找真正共事过、能说出具体工作的人内推；内推时附上一段"我和他做过什么"，而不是转发链接。内推只解决"简历被看到"，面试表现决定结果。
- 证据：INFORMS Analytics 2026-11 https://pubsonline.informs.org/do/10.1287/LYTX.2026.03.20/full/（搜索摘要，原文 403，未打开）；NY Fed sr568 https://www.newyorkfed.org/medialibrary/media/research/staff_reports/sr568.html（摘要）；Benzinga 转述 LinkedIn 数据 2023-11 https://benzinga.com/z/36020670

### 亲属与有权力关系：规则写得严，但公开案例极少

- 等级：C
- 类别：红线
- 别人在干啥：谷歌/Alphabet 的行为准则把"为自己、朋友或家人谋取个人利益而损害公司"定义为利益冲突，并有"朋友和亲属、同事关系"一节；一份第三方镜像的谷歌 HR 规则写明，员工不得进入存在直接或间接管理权的恋爱、亲属或其他亲密关系（镜像文本，未对照官方原文，所以只算 C）。谷歌 2019 年起先劝阻后明文禁止直属汇报线内的恋爱关系（Blakely 本人的叙述）。亚马逊的相关条款我没有查到。
- 公司怎么查：入职和关系变化时自我披露；一旦有汇报线或评估关系，一方要调岗；供应商要披露与员工的亲属关系。
- 案例与后果：没找到"工程师因招亲属进自己汇报线被解雇"的公开案例，别用这条给人下结论。能说的只是规则存在、违规不披露属于违反行为准则，可因此被解雇。
- 正路：只要亲属/伴侣要进同一团队或汇报线，先向 HR 和你的经理书面披露，并退出该人的面试、定级、调薪和绩效评估；让别的团队去招。
- 证据：Alphabet Code of Conduct https://abc.xyz/investor/board-and-governance/code-of-conduct/ （搜索摘要）；HR 规则镜像 https://huggingface.co/datasets/AI-Secure/PolyGuard/blob/main/hr/Google/rules_refine_structured.json （非官方）；Blakely 叙述见 Fortune 2023-01-30 https://fortune.com/2023/01/30/former-google-executive-claims-fired-rejecting-advances-female-colleague-lawsuit/

### 裙带指控多以"举报后被报复"的诉讼形式浮出水面，结果未知

- 等级：D
- 类别：红线
- 别人在干啥：2024-05，谷歌企业工程部前高级经理 Leilei Shan（近 14 年资历）在圣塔克拉拉县高等法院起诉，称自己举报上级利用谷歌学徒项目谋私后被解雇；被点名的两位上级是 Ying Liu 和 Jannie Affeld。我能打开的文字没有说清涉及哪些亲属，也没有裁决。这是原告单方指控。
- 公司怎么查：见上一条；举报渠道是行为准则热线和 HR，被报复后可告 Labor Code 1102.5 类的举报人保护（法条属常识，我没抓到原文）。
- 案例与后果：未报道结果。
- 正路：看到上级把亲友塞进项目，保留书面证据，走公司举报渠道，同时找雇佣律师；不要只在 Blind 上发帖。
- 证据：Bloomberg Law 2024-05-22 https://news.bloomberglaw.com/litigation/fired-google-employees-suit-claims-nepotism-in-mentor-program ；Law360 https://law360.com/articles/1839747（仅标题）

### 内推奖金"薅羊毛"：给陌生人内推，灰色，与招聘经理分成则是欺诈

- 等级：D
- 类别：灰色
- 别人在干啥：Bloomberg 2025-01 报道，一名科技员工 18 个月内向几十家公司推荐了上千名几乎全是陌生人的候选人，有几人入职，赚到约 $30,000 奖金。招聘软件厂商（RippleHire，营销内容）把"为领奖金内推不认识的人"和"与招聘经理/招聘人员分成"都列为内推欺诈。
- 公司怎么查：单个员工内推量异常、同一来源重复入职、内推归属争议、招聘经理自己内推（厂商列出的预警信号，不是大厂披露的内部做法）。
- 案例与后果：没找到有人因此被解雇或被起诉的公开案例。
- 正路：只内推你能为其背书的人；奖金归属按公司条款走，不与任何参与评估的人分成。
- 证据：The Star 转载 Bloomberg 2025-01-13 https://www.thestar.com.my/tech/tech-news/2025/01/13/how-employee-referrals-for-tech-jobs-became-a-side-hustle ；RippleHire https://www.ripplehire.com/blog/how-to-prevent-and-detect-employee-referral-fraud

### 两份全职：真正做到的人是少数，民调数字被问法夸大

- 等级：B
- 类别：灰色
- 别人在干啥：r/overemployed 把"同时拿两份以上全职薪水"变成了一种流派。数据差得很远：Monster 2025 民调称 12% 的人做不止一份全职（2023 年同家民调为 37%，差别主要来自问法）；LendingTree 用 CPS 数据算出 2025-05 有 5.3% 的美国劳动者有两份以上工作（包含兼职）；Indeed 经济学家称有两份全职的人数一年增 18%（起点很低）。可靠的底数：两份全职是多重就业里最少见的形态，大概占劳动者几个百分点以内。St. Louis Fed 2025-03 文章用 CPS 定义研究"过度就业"。以上我只看到搜索摘要，没逐篇打开。
- 公司怎么查：见 Equifax 条、Parekh 条。大多数公司的"外部工作"政策要求披露并获批，尤其是同行业或使用公司资源时。
- 案例与后果：见后两条。法律上：只要不违反合同的排他条款、不泄露保密信息、不占用工作时间，纯粹"有两份工"在加州不一定违法（见 CA 条），但绩效和出勤出问题可以合法解雇。
- 正路：想要第二份收入，向雇主披露并拿到书面批准（开源项目、教学、非竞争领域的咨询通常能批），或谈四天制/合同工；不要靠隐瞒。
- 证据：Monster 2025 https://www.monster.com/career-advice/research/polyworking-poll-2025 ；LendingTree https://www.lendingtree.com/debt-consolidation/multiple-jobs-study/ ；St. Louis Fed 2025-03 https://www.stlouisfed.org/on-the-economy/2025/mar/beyond-9-5-decoding-overemployment-trend ；Fortune 2023-02-13 https://fortune.com/2023/02/13/overemployed-workers-juggling-full-time-jobs/

### Soham Parekh（2025）：靠面试和 GitHub 骗过十几家创业公司，最后被"创始人圈子互通消息"抓到

- 等级：C
- 类别：红线
- 别人在干啥：2025-07-02，Playground AI 的 Suhail Doshi 在 X 上说一名工程师同时在 3–4 家 YC 创业公司上班。Pragmatic Engineer 2025-07-03 整理出 23 家雇用或差点雇用他的公司（13 家雇用、10 家面试），时间线从 2022 年（Antimetal）到 2025-06（ComfyUI 做了 3 周）。他事后承认自 2022 年起同时做多份工作，称一周工作约 140 小时是迫于生计。简历上有佐治亚理工硕士一项，Doshi 贴出了简历。
- 公司怎么查：各家发现的方式很零碎：Create 发现他"生病"当天的白天有 GitHub 提交；Sync Labs 的团队视频里有他；Reworkd 在 Zoom 链接上放了 IP 记录，显示他在孟买而他自称在美国；Digger 的背景调查出红旗（但是入职之后才做，创始人称是有意识的冒险）；Graphite 靠严格的推荐人核查挡住了他。关键漏洞是：远程入职、不核实所在地、背调晚于入职、创业公司之间不互通消息，直到 YC 创始人在群里对账。
- 案例与后果：被多家解雇；我没找到任何刑事指控或民事起诉的报道（这是"没找到"，不是"没有"）。责任基础是简历虚假陈述和违反雇佣合同；他在多家的工作质量与出勤问题才是被解雇的直接原因。
- 正路：想要多份收入，做合同/兼职并披露；入职后给 manager 清楚的工作时间和可联系时段。想挡这类事的雇主：入职前做推荐人核查和身份核实，试用期设短周期产出检查。
- 证据：Pragmatic Engineer 2025-07-03 https://newsletter.pragmaticengineer.com/p/the-10x-overlemployed-engineer ；TechCrunch 2025-07-03 https://techcrunch.com/2025/07/03/who-is-soham-parekh-the-serial-moonlighter-silicon-valley-startups-cant-stop-hiring/ ；Fortune 2025-07-04 https://fortune.com/2025/07/04/soham-parekh-engineer-multiple-jobs-suhail-doshi/（Doshi 的说法多为他自述）

### 雇主能用 The Work Number 对账工资单：Equifax 2022 年用自己的产品开掉 24 人

- 等级：B
- 类别：红线
- 别人在干啥：2022-10，Business Insider 报道 Equifax 查了 1,000 多名员工和合同工，发现 25 人有重叠的第二份工作，24 人被解雇。Equifax 的做法是：用 The Work Number（自家产品，数据来自约 250 万家雇主和薪资处理方，每次发薪周期更新）；看 VPN 使用量（周使用少于 13 小时的被标记）；与经理谈话；检查工作日是否"消失"；面试时发现有人在别的工作场所接入。CEO Begor："我们期望团队全力投入 EFX，只有一份工作。"
- 公司怎么查：Equifax 现在把 Talent Report Employment Monitoring 作为产品卖给雇主（入职背调之后持续监测员工是否有别的雇主）。局限：只覆盖愿意向 TWN 报送数据的雇主；小公司和合同工收入经常看不到；使用须符合 FCRA 并要员工同意（Work Inform 版本）。这里 2025 年的博客说法没有来源，不可信（D）。
- 案例与后果：24 人被解雇，理由是违反行为准则和外部工作政策。
- 正路：看公司的 outside employment policy，要披露的就披露；用同一份政策判断你的副业是否同行业、是否使用公司设备。
- 证据：Entrepreneur 2022-10-14 https://www.entrepreneur.com/business-news/equifax-fires-24-workers-with-secret-second-jobs/437263 ；tech.co https://tech.co/news/equifax-fires-overemployed-second-job ；Equifax 产品页 https://workforce.equifax.com/solutions/talent-report-work-inform ；CFPB 对 The Work Number 的说明 https://consumerfinance.gov/consumer-tools/credit-reports-and-scores/consumer-reporting-companies/companies-list/work-number

### 加州：第二份工作本身受保护，但冲突、占用工时和绩效问题可以合法解雇

- 等级：B
- 类别：灰色
- 别人在干啥：很多人以为"加州随便兼职"。实际：Labor Code 96(k) 让劳工专员能为"合法的下班后、不在雇主场所的行为"被处分的员工追讨工资损失，98.6 配套禁止报复（二手来源转述，法条原文网站 403，我没读到）。但 CalChamber 等雇主方来源指出：雇主可以禁止与公司核心利益直接冲突的行为，也可以因第二份工作造成的绩效/出勤问题处分员工；对"一刀切禁止兼职"法院通常不买账，但我没有找到判例确认这一点（来源说明）。Labor Code 2870 另有一条：雇主不能要求员工转让完全用自己时间、自己设备做出的、与雇主业务无关的发明（我按已知法条写，这次抓取失败，未核实原文）。
- 公司怎么查：见 Equifax 条；管道是外部工作披露、利益冲突审查、发明转让协议。
- 案例与后果：没找到把 96(k) 用于"隐瞒第二份全职"的公开判例。
- 正路：兼职项目前先读合同里的发明转让条款和 outside activities 条款；做完全无关的项目、不用公司设备、不占上班时间；仍然书面披露。
- 证据：Fox Rothschild 2015 https://californiaemploymentlaw.foxrothschild.com/2015/03/articles/wageandhour/can-california-employers-prohibit-moonlighting/ ；CalChamber 2022-05-27 https://calchamberalert.com/2022/05/27/moonlighting-ok-but-not-job-performance-attendance-issues/ ；Justia 98.6 https://law.justia.com/codes/california/code-lab/division-1/chapter-4/section-98-6

### 返岗打卡（RTO）已是绩效数据：亚马逊把刷卡时长做成看板，"咖啡打卡"被堵

- 等级：B
- 类别：灰色
- 别人在干啥：亚马逊自 2023-10-20 起允许经理对每周不到岗三天的员工卡晋升、甚至解雇；2024-07 Fortune 报道亚马逊"一对一"联系到岗时间不足的员工，并有 Slack 泄露显示部分团队要求每次到岗至少 2 小时、有的 6 小时才算数；2024-12 起的 badge 看板按滚动 8 周统计到岗天数、在场时长和所在楼栋（BI 转述）。谷歌 2023 年起把到岗纳入绩效评估（首席人事官 Cicconi），并与戴尔一起被报道正式追踪刷卡（Fortune 2024）。Meta 2023 年起要求三天到岗，我没找到公开说它把刷卡数据并入绩效的报道。"咖啡打卡"（刷卡后很快离开）是对此的反应；雇主回应是设最低在场时长、单独监测刷卡。
- 公司怎么查：门禁刷卡数据、最低在场时长、经理谈话；部分公司另有 VPN、Wi-Fi 连接数据（报道零散，我没找到大厂的具体做法）。
- 案例与后果：亚马逊的升级处分是公司公开的政策；个人被解雇的具体案例没有大媒体的署名报道。刷卡造假在刑事案里出现过：见下面 Ding 案（起诉书称他让一名实习生替他刷谷歌工牌）。
- 正路：达不到到岗要求，就去谈一份书面的远程/混合例外并抄送 HR；到岗那天就真的待满要求的时长，把它变成见到决策人和 sponsor 的时间。
- 证据：Fortune 2024-07-19 https://fortune.com/2024/07/19/amazon-crackdown-rto-holdouts-speaking-employees-not-enough-time-in-office/ ；eWeek（BI 转述，日期不明）https://www.eweek.com/news/amazon-tracks-office-time-with-badge-dashboard/ ；Fortune 2025-08-06 https://fortune.com/2025/08/06/what-is-coffee-badging-remote-work-return-to-office-revolt-millennials/

### 鼠标晃动器：Wells Fargo 2024 年因"模拟键盘活动"开除十几人，大厂没有同级别的公开案例

- 等级：B
- 类别：红线
- 别人在干啥：2024-05 富国银行财富与投资管理部门开除一打以上员工；FINRA 披露表上的理由是"在审查涉及模拟键盘活动、制造在工作印象的指控后被解雇"，其中至少一人在行已超过七年。鼠标晃动器售价约 $4–40，疫情后流行。注意：这是受 FINRA 监管的银行，员工有披露记录要背；披露表没说他们是否在家办公。富国没回答是怎么发现的。
- 公司怎么查：公开报道没有披露富国的方法；JPMorgan、高盛据报道追踪刷卡，JPMorgan 还追踪 Zoom/邮件时长。监测工具市场很大：ExpressVPN 2025 年调查被引用为 74%/78% 的美国雇主用监测工具（两个转述数字不一致，D）；GAO 2025-09 报告梳理了好处和风险。我没找到谷歌、Meta 开除员工的鼠标晃动器案例，不要假设"大厂也这么做过"。
- 案例与后果：被解雇；在金融行业因 FINRA 披露表留下记录，之后求职受影响。
- 正路：如果真有"在线状态"压力，直接和经理约定可衡量的产出（交付、PR、on-call 指标），而不是在线状态。
- 证据：Banking Dive 2024-06-14 https://www.bankingdive.com/news/wells-fires-employees-faking-productivity-finra/719033/ ；Bloomberg 2024-06-13 https://www.bloomberg.com/news/articles/2024-06-13/wells-fires-over-a-dozen-for-simulation-of-keyboard-activity（付费墙，未读）；The Register 2025-11-23 https://www.theregister.com/2025/11/23/bossware_monitor_remote_employees/ ；APA 2026 https://www.apa.org/monitor/2026/11-12/hidden-costs-workplace-surveillance

### 晋升材料和"影响力"夸大：机制与激励都在，但公开的抓包案例几乎没有

- 等级：D
- 类别：灰色
- 别人在干啥：能证实的是激励：Meta 2026 年新绩效平台 Checkpoint，把员工分成四档，内部文件预测约 20% Outstanding、70% Excellent、7% Needs Improvement、3% Not Meeting Expectations，一年两次，最高奖金可达 300%（BI 经 Fortune 2026-01-13）；Meta 内部备忘录把"AI 驱动的影响"列为 2026 年起的核心期望；亚马逊新体系要求列 3–5 项成果；微软要求员工量化使用 AI。这些让"写大影响"的动机变强。
- 公司怎么查：公开报道里没有谈夸大怎么被抓。通常的机制（校准会议、同行评价、经理跨团队质询、数据对账）是行业常识，我没找到大厂的官方文件，也没找到有人因"夸大晋升材料"被解雇的署名案例。Blind 上有经理谈校准策略的帖子（单一匿名，D）。
- 案例与后果：无可引用的案例。
- 正路：每一条影响写成"做了什么、谁能证明、前后数字"，附链接；归功别人的部分写上别人的名字，因为校准会上别人的经理会反驳。
- 证据：Fortune 2026-01-13 https://fortune.com/2026/01/13/meta-is-changing-its-performance-review-to-reward-output-over-effort-taking-a-page-from-amazon-and-x/ ；eWeek（Meta AI 绩效）https://www.eweek.com/news/meta-ai-performance-reviews/ ；Blind https://www.teamblind.com/post/calling-all-managers-tales-from-performance-calibration-dwda5zvx

### Linwei Ding（谷歌）：起诉 2024、陪审团 2026-01 定罪，但经济间谍罪名 2026-08 被法官撤销，量刑不到一年

- 等级：A
- 类别：红线
- 别人在干啥：Ding 2019 年进谷歌，2022-05 至 2023-04 把 2,000 多页 AI 基础设施机密（TPU、GPU 系统、SmartNIC 与相关软件）上传到个人谷歌云账号，同时秘密与中国两家公司往来，2023 年在中国创办自己的 AI 公司并任 CEO，2023-12 在辞职前不到两周把文件下载到私人电脑。起诉书称他曾让一名实习生替他刷谷歌工牌，造成他在办公室的假象（KQED 转述检方）。
- 公司怎么查：谷歌 DLP 在 2023-12 抓到他在中国时试图再上传文件（法庭文件）；TechTarget 报道他此前曾避开 DLP，谷歌没有说明细节。我没找到起诉书确认他是怎么被首次发现的（DOJ 新闻稿没写）。
- 案例与后果：2024-03 起诉；2025-02 补充起诉；2026-01-29 陪审团认定 7 项经济间谍罪（18 U.S.C. §1831，每项最高 15 年）和 7 项窃取商业秘密罪（§1832，每项最高 10 年）成立。2026-08 法官 Chhabria 以"证据不足以让理性陪审团认定他知道或意图让中国政府受益"为由撤销经济间谍罪。2026-09-01 判刑 12 个月减一天（略低于一年），两年监督释放，赔偿超过 $189,000，罚款 $25,000。DOJ 曾称这是首例 AI 相关经济间谍定罪；这一说法在撤销后需要加注。
- 正路：想带走的是"自己的技能和经验"，不是文件。离职前只整理自己的职责清单、公开可发的成果；创业想法与现职业务相关时，走书面披露和离职谈判，而不是先拷贝。
- 证据：DOJ 新闻稿 2026-01 https://www.justice.gov/opa/pr/former-google-engineer-found-guilty-economic-espionage-and-theft-confidential-ai-technology ；KQED 2026-09 https://www.kqed.org/news/12097760 ；TechTarget 2024-03 https://www.techtarget.com/cybersecurity/news/366572637/Former-Google-engineer-charged-with-stealing-AI-trade-secrets ；Washington Times 2026-01-30 https://m.washingtontimes.com/news/2026/jan/30/chinese-software-engineer-convicted-stealing-ai-trade-secrets-google/

### Levandowski/Waymo（2017–2021）：下载 14,000 份文件，刑事 18 个月后被特赦，民事 $1.79 亿照付

- 等级：B
- 类别：红线
- 别人在干啥：他在离开谷歌前下载约 14,000 份 Waymo 文件，随后创办的公司被 Uber 收购；最初面对 33 项指控，认罪一项窃取商业秘密。
- 公司怎么查：谷歌在他离职后发现下载记录，这是通过后续诉讼披露的，我没读到原始细节，不展开。
- 案例与后果：Alsup 法官判 18 个月（因疫情延后执行）、赔偿 $756,499.22、罚款 $95,000；2021-01-20 被特赦；特赦不触及民事部分，他欠谷歌 $1.79 亿并申请了破产。时间在 2023 年以前，作为"后果的上限案例"引用。
- 正路：同 Ding 条。
- 证据：CNBC 2021-01-20 https://www.cnbc.com/2021/01/20/anthony-levandowski-pardoned-after-stealing-trade-secrets-from-google.html ；TechCrunch 2021-01-19 https://techcrunch.com/2021/01/19/former-google-engineer-anthony-levandowski-among-list-of-last-minute-trump-pardons

### 苹果诉前 Apple Watch 工程师与 Oppo（2025-08）：63 份文件、U 盘、一场面向数百人的内部演讲（指控）

- 等级：B
- 类别：红线
- 别人在干啥：2025-08-21 苹果在北加州联邦法院起诉前 Apple Watch 传感工程师 Chen Shi、Oppo 与其前雇主 InnoPeak，称他离职前下载 63 份机密文件、存入 U 盘；2025-10 苹果在文件中称 Oppo 一名工程师向数百名同事做了含这些数据的演讲，Oppo 否认。依据 Defend Trade Secrets Act。
- 公司怎么查：苹果的取证是在诉状里披露的（离职前的下载记录），公开报道没说明哪个系统触发的。
- 案例与后果：全部是指控，没有判决；这类案常以禁令加和解收场。
- 正路：离职时把自己的作品集限定在公开成果和自己写的文档；要引用工作内容，用描述而不用附件。
- 证据：MacRumors 2025-08-22 https://www.macrumors.com/2025/08/22/apple-watch-trade-secret-theft-oppo/ ；MacRumors 2025-10-28 https://www.macrumors.com/2025/10/28/apple-oppo-trade-secrets-lawsuit-presentation/ ；Bloomberg 2025-08-22 https://www.bloomberg.com/news/articles/2025-08-22/apple-claims-ex-employee-china-s-oppo-stole-trade-secrets

### AI 实验室之间的"挖人"官司：招人本身不违法，必须证明有人真的拿了文件

- 等级：B
- 类别：灰色
- 别人在干啥：xAI 2025-08 起诉前工程师 Xuechen Li（称他离职前在卖出约 $700 万 xAI 股票后拷走 Grok 相关文件、去 OpenAI），2025-09 又起诉 OpenAI 本身，称其通过招聘获取代码。Scale AI 2025-09-03 起诉 Mercor 和前员工 Eugene Ling（称他带走 100 多份客户策略文件）。Palantir 2025-10 起诉前工程师 Radha Jain、Joanna Cohen（后加 Hirsh Jain），称其带文件创办仿制公司 Percepta（General Catalyst 支持）；诉状称其中一人在提出辞职后一天把机密文件通过 Slack 发给自己，另引用一封"down to pillage the best devs at palantir"的邮件。
- 公司怎么查：离职前后的文件访问和外发记录（诉状引用，哪个工具没公开）。
- 案例与后果：xAI v. OpenAI 2026-02 被驳回（可重新起诉），2026-06-15 Judge Rita Lin 以不得再修改为由驳回（with prejudice），理由是诉状没有指出 OpenAI 诱导前员工窃密或前员工入职后使用了机密；她还警告不能让"被动收到商业秘密"就产生责任。xAI v. Li 仍在进行。Palantir v. Jain 在纽约南区联邦法院，被告称其非竞争条款过宽、是"吓阻人离开"，案件在 2026-01 时尚无裁决，之后的进展我没有查到。
- 正路：从对手那里被招进来，入职前书面确认自己没有带任何文件、不做对方的内部项目；任何旧邮件和笔记都不要导入新环境。新公司应该有"干净入职"声明。
- 证据：Al Jazeera 2026-06-15 https://www.aljazeera.com/economy/2026/6/15/us-judge-dismisses-musks-xai-trade-secret-lawsuit-against-openai ；Bloomberg Law 2026-02-24 https://news.bloomberglaw.com/ip-law/openai-defeats-x-ai-trade-secrets-lawsuit-over-ex-staff-code ；CTV/BNN 2025-08-29 https://www.bnnbloomberg.ca/business/2025/08/29/musks-xai-sues-engineer-for-allegedly-taking-secrets-to-openai/ ；TechCrunch 2025-09-03 https://techcrunch.com/2025/09/03/scale-ai-is-suing-a-former-employee-and-rival-mercor-alleging-they-tried-to-steal-its-biggest-customers ；Claims Journal 2026-01-15 https://amp.claimsjournal.com/news/national/2026/01/15/335103.htm

### 加州竞业禁止无效、员工互不挖角条款也多半无效；但换州法律、保密和商业秘密诉讼是替代

- 等级：B
- 类别：灰色
- 别人在干啥：加州 B&P 16600 使竞业禁止无效，16600.5（2024-01-01 起）规定无效的竞业条款无论在哪里、何时签署都不可执行。但 DraftKings v. Hermalyn（第一巡回）按马萨诸塞州法律执行了竞业条款，认为加州没有"明显更大"的利益；Poer v. FTI Consulting 认为 16600.5 不保护非加州公司的非加州员工；加州上诉法院尚未解释 16600.5（Fisher Phillips 2025）。员工互不挖角条款：AMN Healthcare v. Aya（2018）认为无效，Barker v. Insight Global（N.D. Cal. 2019）跟进，但加州最高法院没有定论（评论一致认为不确定）。Palantir 案显示，雇主转而在纽约起诉。谷歌 DeepMind 据报道对部分英国研究员实行 6–12 个月竞业期、期间照发工资（Axios 转述，是英国合同，不是加州）。
- 公司怎么查：入职合同里的法律选择条款、保密条款、对离职人员的商业秘密诉讼威胁。
- 案例与后果：见 AI 挖人诉讼一条。
- 正路：签约前看法律适用条款和仲裁条款；在加州工作且合同选择别州法律时，签约前找律师确认，别靠"加州都无效"自己判断。
- 证据：Fisher Phillips https://www.fisherphillips.com/en/insights/insights/one-year-of-californias-new-non-compete-law ；Davis Wright Tremaine 2018-11 https://www.dwt.com/blogs/employment-labor-and-benefits/2018/11/california-court-limits-use-of-employee-nonsolicit ；Littler https://www.littler.com/news-analysis/asap/second-california-court-adopts-position-employee-non-solicitation-clauses-are ；Axios 2026-08-03 https://axios.com/2026/08/03/ai-talent-wars-openai-google-meta-anthropic

### 竞业禁止无效，不等于你能开口：离职协议里的 non-disparagement 可以用仲裁把人封口（Meta / Wynn-Williams）

- 等级：B
- 类别：灰色
- 别人在干啥：Meta 前政策高管 Sarah Wynn-Williams 2025 年出版《Careless People》。Meta 依据她被解雇时签的离职协议的互不贬低条款申请仲裁，2025-03 紧急仲裁员 Nicholas Gowen 裁定暂时禁止她宣传该书；联邦法官后来准许强制仲裁并中止诉讼；2026-06 她起诉，称仲裁令无效，依据《终止强制仲裁法》（9 U.S.C. §402），要求撤销离职协议。
- 公司怎么查：不是"查"，是用合同强制执行。
- 案例与后果：截至我查到的最新报道，仲裁令仍在，她的 2026-06 诉讼未见裁决。
- 正路：签离职协议前，把 non-disparagement 的范围、是否有"法律允许披露"例外、仲裁条款和违约赔偿读清楚，找律师谈修改。
- 证据：Fortune 2025-03-13 https://fortune.com/2025/03/13/meta-former-employee-memoir-careless-people-legal-battle/ ；Fortune 2026-06-26 https://fortune.com/2026/06/26/meta-wynn-williams-surveillance-gag-order-lawsuit-2026/ ；Courthouse News 起诉状 https://www.courthousenews.com/wp-content/uploads/2026/06/complaint-wynnwilliams-Meta.pdf

### 泄密：Meta 2025-02 开除约 20 人，并说"还会有更多"

- 等级：B
- 类别：红线
- 别人在干啥：2025-02-27 Meta 发言人确认"约 20 名员工"因向外泄露机密信息被解雇，称已调查并预计还有。CISO Guy Rosen 在备忘录里警告，泄露的后果不止安全层面；公司说政策是"不管动机如何，泄露内部信息都违反政策"。CTO Bosworth 此前据称说公司"正在抓到人"。背景：2025-01 Zuckerberg 在全员大会上抱怨"我说的每句话都泄露"；2025-02-10 公司已按绩效裁了约 5%。
- 公司怎么查：公司没有公布方法。
- 案例与后果：被解雇；是否另有法律后果未报道。
- 正路：想反映问题，走官方渠道（内部热线）或受法律保护的举报渠道（SEC、加州劳工专员），不要私发给记者。
- 证据：TechCrunch 2025-02-27 https://techcrunch.com/2025/02/27/meta-fires-around-20-employees-for-leaking-confidential-information/ ；Entrepreneur 2025-02-27 https://www.entrepreneur.com/business-news/meta-fires-20-employees-for-leaking-information-to-the-press/487718

### Meta 洛杉矶"$25 餐补"案：因反复挪用被开除，数字和细节主要来自 Blind

- 等级：C
- 类别：红线
- 别人在干啥：2024-10 FT 报道 Meta 洛杉矶办公室约 24 人被开除，原因是把晚餐餐补（晚 6 点后加班可用 $25 Grubhub 额度）用来买家用品，如牙膏、茶、红酒杯、洗衣液，或在不在办公室时点外卖、把额度转给同事。一名年薪约 $40 万的员工在 Blind 说自己用额度买了牙膏、茶，向 HR 承认后被解雇。
- 公司怎么查：Fortune 的稿件说明没有披露审计方法；Fortune 引 Blind 称被开除的是"少数几人"，另一处称约 20–30 人被裁，与 FT 的 24 不完全对应，Meta 没有回应 Fortune。所以人数不确定，且 Meta 同期还在重组。
- 案例与后果：解雇。分类：偶尔误用是灰色，长期反复挪用被当作不诚实，是开除理由。
- 正路：福利按条款用；弄错了，立刻向 HR 说明并补缴，不要等审计。
- 证据：Fortune 2024-10-17 https://fortune.com/2024/10/17/meta-staff-layoffs-meal-credits/ ；Quartz https://qz.com/meta-25-meal-credits-fired-1851675050 ；Vice https://vice.com/en/article/meta-layoffs-free-meal-voucher-abuse

### 苹果匹配捐赠欺诈：六名前员工被刑事起诉，约 $15.2 万

- 等级：A
- 类别：红线
- 别人在干啥：2018-07 至 2021-04，一批苹果员工把捐款捐给两家儿童慈善机构，苹果按 1:2 匹配（每人每年上限 $10,000），其中一人是这些慈善机构的高管，扣下苹果的匹配款并把员工捐款退回，员工又把"捐款"用于报税抵扣。
- 公司怎么查：苹果与圣塔克拉拉县检察官合作查出；公开报道没说苹果内部是靠什么发现的。
- 案例与后果：检察官起诉六名前员工，罪名包括重大盗窃、共谋、伪证和税务欺诈，约 $152,000 从项目中套出，约 $100,000 被夸大申报为抵税捐款。被解雇人数各媒体不一（有的说 185，有的说约 50），检察官说被告在调查开始时都已不在苹果，因此是否因此被解雇也不确定。
- 正路：福利、报销、匹配这类项目没有灰色，只能按条款用；要问规则问 HR 或 compliance。
- 证据：9to5Mac 2025-01-08 https://9to5mac.com/2025/01/08/multiple-apple-employees-fired-for-matching-grants-fraud-six-charged-so-far/ ；CBS SF https://www.cbsnews.com/sanfrancisco/news/apple-6-former-employees-accused-charity-scam ；HR Dive https://www.hrdive.com/news/apple-employees-fraud-charity-scheme-california/734917/

---

## 没有覆盖或没有查到的

- 亚马逊亲属/利益冲突条款原文；谷歌和 Meta 的内推占比；大厂因招亲属被解雇的署名案例。
- 晋升材料被校准抓出夸大的公开案例；Meta/Google 开除鼠标晃动器使用者的公开案例。
- Labor Code 96(k)、2870 的法条原文（网站 403），以及判例对"禁止兼职条款"的明确裁决。
- 各大厂的 DLP 和离职监控具体做法：公开材料只有诉状和新闻稿里的零星描述，没有厂商自己的说明。
- Palantir v. Jain 2026-01 之后的进展；Ding 案的上诉。
