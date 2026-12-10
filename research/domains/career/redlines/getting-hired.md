# 禁区研究 · 求职阶段（getting hired）

范围：美国大公司和硅谷，2023–2026。调研日期 2026-11-29。

## 读这份文件前先知道的

- **做法**：约 20 次搜索、12 次抓取。搜索工具返回的是摘要，抓到全文的只有 Anthropic 候选人指引页、Gartner/HR Dive、NBC、The Register、The Hacker News、DOJ 新闻稿、arXiv 论文、Pragmatic Engineer 的 Pulse #146、Wikipedia 的 Roy Lee 条目。**没达到简报要求的 30+30**，原因是预算；没做的部分在最后「没查到的」里列出。
- **来源受限**：Axios 页面 403，Blind 帖子 402，所以 Blind 的内容只来自搜索摘要，一律按 D 级处理。Reddit 和 Blind 的第一手帖子我没有读到原文。
- **等级**：A = 政府或法院文件；B = 多家独立媒体或公司自己的公开声明互相印证；C = 厂商调查、单一媒体或多个论坛说法一致；D = 单一说法或摘要，未核实。厂商调查（Greenhouse、Gartner、interviewing.io）都不公布完整方法，已逐条注明。
- **不写操作细节**：没有写怎么伪造文件、怎么躲检测、注入内容怎么写。
- 法条（各州薪资史禁令）我凭已知法律常识写，本轮没有重新抓取州法原文，标注 D，使用前请查原文。

## 发现

### 1. Google 把「竞争 offer」当成要进审批文件的凭据：书面、近期、姓名对得上、必须是上市公司，所以口头或编造的 offer 过不了关
- 等级：C
- 类别：灰色（如实使用）／红线（伪造）
- 别人在干啥：很多候选人把「有另一家 offer」当成涨薪的主要筹码。levels.fyi 的 Google 薪酬报告（2025 年 12 月，未公布数据采集方法）说竞争 offer 是显著提高（15% 以上）所必需的。
- 公司怎么查：Google 的薪酬团队要的是能放进审批的第三方书面文件：offer 信上有公司徽标或招聘人员的公司邮箱，日期近，姓名与谈判人一致，四个组成部分（基本工资、签字费、年度奖金、股权）都有；初创公司的 offer 不再被接受。详见 `insider/wave2-hiring-leveling.md` 第 13 条。Blind 搜索摘要里有人说 Google 看了截图并追问细节（D）。
- 案例与后果：没找到被公开记录的「Big Tech 因编造 offer 撤回」案例。Blind 上有人自称编过，也有人说招聘人员要证明（D，无法核实）。最可能的后果是 offer 被撤、招聘人员以后不再信你，法律上属于欺诈性陈述的风险在后面第 2 条。
- 正路：只拿真实 offer 去谈；对方不愿出正式 offer 信时，要一封写明四个组成部分的邮件；见第 3 条。
- 证据：levels.fyi「Google Compensation Intelligence」（2025-12）；本仓库 `research/domains/career/insider/wave2-hiring-leveling.md` 第 13 条；Blind 搜索摘要 https://www.teamblind.com/post/do-recruiters-check-whether-you-actually-got-an-offer-from-other-companies-v62thktm （页面 402，仅摘要）。

### 2. 编造或篡改竞争 offer 是红线，被发现的常见结果是 offer 被撤；口头夸大是灰色，但同样容易被一个「能给我看一下吗」拆穿
- 等级：D（行为）／B（专家对性质的判断）
- 类别：红线（伪造文件）／灰色（口头夸大）
- 别人在干啥：Blind 多个帖子（「lying about competing offer」「got offer can i fake a competing one」）里，有人承认编过，一位自称改过 offer 信；也有人说招聘人员要求出示书面 offer 或截图。全部是匿名自述，没有人数或比例，**没有任何统计**。
- 公司怎么查：除了要书面文件，还有一道隐性检查：对方公司招聘人员之间有行业关系，薪酬团队有时会直接按「同级别市场数据」核对数字（后者我没有找到来源，属推断）。
- 案例与后果：Kellogg 的 Leigh Thompson 把「明知而对重要事实作虚假陈述」定义为谎言，并说会损害声誉和以后的谈判；Harvard PON 也把它列为恶意谈判。我没有找到 Big Tech 的具体判例。伪造文件本身可能构成欺诈，一旦入职后发现还可能被以简历/申请材料不实为由解雇（见第 5 条的同类逻辑）。
- 正路：见第 3 条。若真的没有第二个 offer，说真话：「我正在进行的面试有 X 家，预计 Y 日出结果，希望在那之前不被逼着答复」，这是事实，且能创造时间窗口。
- 证据：Kellogg「Negotiation lies」https://www.kellogg.northwestern.edu/news_articles/2014/05122014-negotiation_lies/ ；Harvard PON https://www.pon.harvard.edu/daily/dealing-with-difficult-people-daily/bargaining-in-bad-faith-dealing-with-false-negotiators-nb ；Blind 摘要 https://www.teamblind.com/post/got-offer-can-i-fake-a-competing-one-6lmsdnpq 、https://www.teamblind.com/post/anyone-lied-about-competing-offer-during-negotiation-do1psv4u （仅摘要，未读全文）。

### 3. 合法地创造真实筹码：把面试时间线排在一起、用真实的「流程中」信息、请对方出书面确认
- 等级：C
- 类别：灰色（合法）
- 别人在干啥：interviewing.io 的 Meta 指南建议要用人经理的真实决策时间线，并直接邮件经理请求更多时间；HN 用户 diskzero 说没见过招聘人员因候选人要几天考虑而撤 offer；反例 anonymoushn（2022-08-02）自述 2019 年 Google 给 4 天爆炸 offer，要更多时间后被拉黑（D）。
- 公司怎么查：招聘人员会问你还在面哪些公司，有时提 Google、Netflix 等慢公司来「钓」你否认你有时间压力（interviewing.io Meta 指南，无日期）。
- 案例与后果：没有负面案例；风险是对方不延期。
- 正路：（1）面试一开始就把几家公司的流程拉到同一个收尾日期；（2）拿到第一个 offer 后，告诉其他公司「我已有一个 offer，截止日是 X」，这是事实，能让流程快起来；（3）拿到第二个书面 offer 后按第 1 条的格式给 Google/Meta 用；（4）Google 不接受初创公司 offer 作为筹码，别花力气去拿那种。
- 证据：本仓库 `insider/wave2-hiring-leveling.md`（第 13、15 条）；interviewing.io https://interviewing.io/blog/how-to-negotiate-with-meta ；HN Algolia 搜索（见该文件）。

### 4. 背调（HireRight、Sterling、Checkr）验证的主要是「雇主、起止月份、职称、是否在职、学历」，数据常来自 The Work Number（工资系统数据），大职称夸大靠这条链被发现
- 等级：C
- 类别：灰色（几个月的误差、职称措辞）／红线（编造雇主、学历、职称）
- 别人在干啥：我没有找到「多大比例的简历有水分」的可靠数据。Atlanta News First 和 Yahoo Finance（2026-02）报道了一个案例：HireRight 的报告先因姓名错误验证失败，修正后又标出简历上几处雇佣日期偏差超过六个月，一份六位数的 offer 被搁置。
- 公司怎么查：HireRight 自己的支持页说，雇佣验证通常经 The Work Number 取数；查不到时会向你要工资单或 W-2。LeonStaff 的博客（非权威）说 The Work Number 返回官方职称、首末发薪日、在职状态，所以一个月内的偏差可能是发薪周期造成的。律师页面（Jobcase）说前雇主常不更新数据，所以已离职的人可能显示为在职。我没有找到 Big Tech 专属的背调流程文件，**本轮没查到 Sterling 的具体说明**。
- 案例与后果：见第 5、6 条。FCRA 赋予你查看和争议报告的权利，雇主在不利决定前应给你机会回应；FTC 公开评论记录过 HireRight 处理争议的积压。
- 正路：简历日期写到月份，与工资单一致；职称写你在公司系统里的官方职称，括号里写实际职责（例如「Software Engineer II（担任 tech lead）」）；背调开始前主动告诉招聘人员「我的某段雇主已改名/被收购，系统里名字是 X」，避免「查无此雇主」。
- 证据：HireRight 支持页 https://support.hireright.com/en-US/articles/what-is-in-an-employment-verification ；Atlanta News First 2026-02-05 https://www.atlantanewsfirst.com/2026/02/05/single-mom-loses-six-figure-job-after-alleged-background-check-errors/ ；Yahoo Finance 同案 https://finance.yahoo.com/news/just-cried-screamed-single-mom-233000937.html ；Jobcase 律师页 https://www.jobcase.com/questions/f5d33ef4-a7d7-47c3-a481-d155b4a3f444 ；LeonStaff https://leonstaff.com/blogs/hireright-background-check-employment-dates-off/ ；FTC 评论 https://www.ftc.gov/comment/3253 。

### 5. 简历谎言最有名的几起都是在「入职后」被人举报或翻出来的，不是背调当场发现，后果是辞职或被免
- 等级：B
- 类别：红线（编造学历或履历）
- 别人在干啥：这几起都是旧案，不是 2024–2026 的 Big Tech 案例，**我没有找到 2024–2026 年 Big Tech 工程师因简历造假被解雇并公开的具名案例**，只有 Blind 上的匿名说法（D）。
- 公司怎么查：背调主要在 offer 之后、入职之前；入职后的发现常来自外部举报或媒体。
- 案例与后果：Scott Thompson（Yahoo CEO，2012）：简历写有计算机科学学位，实际只有会计学位，大股东 Daniel Loeb 提出后，他在 2012-05 辞职。Marilee Jones（MIT 招生办主任，2007-04）：被匿名电话举报后承认入职 28 年前就虚报了学位，辞职。George O'Leary（圣母大学橄榄球主教练，2001-12）：履历里的硕士学位和大学球队经历不实，上任五天后辞职。法院方面，Weeks v. Coury（S.D. Tex. 1996）里因申请表造假被解雇的工程师败诉，说明雇主在造假事实清楚时通常赢。
- 正路：把「没读完」如实写成「在读，修满 X 学分」；转行的人写「自学+项目」；真有学历争议先自己问学校出具证明。
- 证据：Computerworld https://www.computerworld.com/article/1484563/yahoo-ceo-resigns-over-resume-cv-error-thompson-fired-by-loeb.html ；MIT 新闻办 https://news.mit.edu/2007/admissions-jones.html ；Chronicle https://www.chronicle.com/article/high-profile-dean-of-admissions-at-mit-quits-over-spurious-credentials/ ；ESPN 2001-12-14 https://insider.espn.com/ncf/news/2001/1214/1295624.html ；Weeks v. Coury https://law.justia.com/cases/federal/district-courts/FSupp/951/1264/1381625/ 。

### 6. 背调出错也会撤 offer，所以「清白但数据乱」的人要自己先对账
- 等级：C
- 类别：灰色（不是候选人的谎言，是流程风险）
- 别人在干啥：Allied Universal 和 Lowe's 被起诉，指控其未让申请人先看背景报告就撤 offer（尚为指控，未判决）。Blind 上有 Google、Microsoft 的候选人称 offer 因就业历史不符被撤（D，无法核实）。
- 公司怎么查：见第 4 条。
- 案例与后果：多数州没有可靠的追偿路径，律师指南说即使起诉，多数州内也很难拿回损失。
- 正路：入职前自己向每家前雇主要一份就业证明；一收到背调通知就问招聘人员报告的哪几项不符，按 FCRA 书面争议；保留 offer 信和日期证据。
- 证据：HCAmag 报道 Allied Universal https://www.hcamag.com/us/specialization/employment-law/applicant-sues-allied-universal-for-pulling-offer-over-flawed-background-check/564903 ；Lowe's https://www.hcamag.com/us/specialization/employment-law/applicant-alleges-lowes-pulled-his-offer-over-an-unseen-background-check/580364 ；Blind 摘要 https://www.teamblind.com/post/google-offer-rescinded-after-background-check-looking-for-advice-on-future-opportunities-c2k8qrhl （仅摘要）。

### 7. 被问薪资史时，在有禁令的州（加州、纽约州、华盛顿州、科罗拉多州）你可以不答，雇主甚至不应该问；「不说」是合法的，「说假数」是另一回事
- 等级：D（我凭法律常识写，本轮未重新抓取州法原文；搜索摘要只印证了加州、纽约、科罗拉多，华盛顿没有结果）
- 类别：灰色（拒答、报期望区间）
- 别人在干啥：招聘表单和招聘人员仍常问「当前薪资」。许多人会把期望薪资当成答案回答。
- 公司怎么查：禁令约束的是雇主：不得询问、不得依据薪资史定薪；薪资数据在 offer 后可通过背调或 The Work Number 取得，但在禁令州，雇主不能用它来压价。搜索摘要说华盛顿的指引允许候选人主动披露后雇主使用，以及在雇主给出含薪酬的 offer 后确认（来自州劳工部文件摘要）。纽约州有一条例外：申请人为支持更高薪资而提供薪资史时，雇主可核实。
- 案例与后果：华盛顿最高法院 2025-09 的 Branson v. Washington Fine Wine & Spirits 裁定任何求职者都可以就薪资透明法起诉（这是招聘广告薪资披露，不是薪资史），2025 年修订后法院按故意程度和公司规模酌情定赔偿。
- 正路：话术：「我更愿意聊这个岗位的范围。我的期望是 X 到 Y，依据是该级别的市场数据。」在没有禁令的州，也同样可以这么说；要点是你**没有被要求作证**，「不回答」不会被当成谎言。
- 证据：FindLaw 综述 https://www.findlaw.com/employment/hiring-process/salary-history-bans-by-state-know-your-rights-and-protections.html ；SHRM 管辖区列表 https://www.shrm.org/topics-tools/employment-law-compliance/jurisdictions-banning-salary-history-inquiries ；Fisher Phillips 华盛顿案 https://www.fisherphillips.com/en/news-insights/washington-supreme-court-allows-any-job-applicant-to-sue-under-pay-transparency-statute.html ；华盛顿 L&I 指引 https://lni.wa.gov/workers-rights/_docs/ese1.pdf 。

### 8. 谎报当前薪资（说高）是灰色偏红：它不违法的程度因州而异，但一旦背调或 W-2 对不上，公司可以以不实陈述为由撤 offer
- 等级：D
- 类别：灰色偏红
- 别人在干啥：Blind 上这类话题常见，但我没有找到数据。
- 公司怎么查：在无禁令的州，雇主可通过背调（The Work Number 在部分雇主返回薪资）、或 offer 后要 W-2/工资单核实；在禁令州，雇主无权用它定薪，所以谎报的实际收益和风险都较小。**本轮没有找到任何「因谎报薪资被撤 offer 或被起诉」的公开案例**（搜索摘要明确说没有找到）。
- 案例与后果：无公开案例。
- 正路：不报当前数，报「期望区间」；若必须回答表单上的必填项，写「不适用/面议」。
- 证据：搜索未发现案例；HireRight 页面说明可要工资单或 W-2 https://support.hireright.com/en-APAC/articles/what-is-in-an-employment-verification 。

### 9. 朝鲜 IT 工人：美国司法部 2024–2026 年的一系列行动证明这是「用盗用或买来的美国身份拿远程工作」，已经是大公司的真实问题，不是传闻
- 等级：A
- 类别：红线（联邦刑事案）
- 别人在干啥：2025-06-30 DOJ 新闻稿：在 14 个州的 21 处场所搜出约 137 台笔记本；马萨诸塞州地区法院起诉 Zhenxing "Danny" Wang 等；乔治亚州北区起诉 4 名朝鲜籍人员，指控电汇欺诈和洗钱；至少 100 家美国公司受害，损失至少 300 万美元；一家加州国防承包商的受 ITAR 管控数据被访问；一家亚特兰大区块链公司被盗超过 90 万美元虚拟币。2026-09-21 至 25 日「Lonestar Roundup」行动：德克萨斯州取缔 40 多个「笔记本农场」，起诉 14 人（The Hacker News 列了 12 个名字，原文未解释差距），扣押约 187 台电脑，两名美国人被捕，涉及 70 多家美国公司，约 300 万美元收入。
- 公司怎么查：新闻稿列出的红旗：盗用或编造身份、别名邮箱、虚假公司网站、企业笔记本被寄到美国居民住址再远程访问（常用 KVM）、代理电脑、数据勒索。CrowdStrike（经 The Hacker News 转述）补充：伪造被盗报警记录来诱使公司补寄、临时改地址、借助劳务外包公司；2026-05 起有人把视频采集卡伪装成摄像头。
- 案例与后果：见第 10 条的量刑。Kejia Wang 和 Zhenxing Wang 在 2026-04-15 被判刑（该套案涉及 80 多个被盗美国身份；刑期我没有读到）。
- 正路：这是写给应聘者的：你是真人，所以只需明白为什么公司现在要你开摄像头、出示证件、做一轮线下面试，这是常态，不是针对你。
- 证据：DOJ 2025-06-30 https://www.justice.gov/opa/pr/justice-department-announces-coordinated-nationwide-actions-combat-north-korean-remote （正文说 14 州、137 台；摘要行写 16 州、29 个农场、约 200 台，两者不一致）；The Hacker News 2026-10 https://thehackernews.com/2026/10/us-shuts-down-over-40-laptop-farms.html ；DOJ 联合行动发布 https://justice.gov/opa/pr/justice-department-announces-coordinated-actions-combat-north-korean-remote-it-worker 。

### 10. 「笔记本农场」主持人 Christina Chapman 被判 102 个月，说明帮忙「代接收电脑」本身就是重罪
- 等级：A
- 类别：红线
- 别人在干啥：Chapman（亚利桑那州）2020-10 至 2023-10 在家运营农场，保管至少 90 台企业寄来的笔记本，另转寄 49 台设备到海外（含中朝边境附近城市），帮朝鲜工人拿到 309 家美国公司的工作，团伙净得超过 1710 万美元；她代收工资并伪造工资支票。
- 公司怎么查：DOJ 的证据来自公司寄出设备的物流记录、银行转账和设备访问日志。
- 案例与后果：她在 2025-02 对共谋电信欺诈、加重身份盗用、共谋洗钱认罪，2025-07-24 由 D.C. 联邦地方法院法官 Randolph Moss 判 102 个月（约 8.5 年）。另一案：DOJ 估计这类案件六年间至少让美国企业损失 8800 万美元（The Register / Fortune 转述，2024-12 起诉书）。
- 正路：对普通人的意义：不要接受「帮人代收笔记本」「借你的身份去面试」之类的工作，这些常以「兼职」「远程助理」形式出现。
- 证据：DOJ https://www.justice.gov/opa/pr/arizona-woman-sentenced-17m-information-technology-worker-fraud-scheme-generated-revenue ；The Register 2025-07-24 https://www.theregister.com/2025/07/24/laptop_farmer_north_korean_it_scam_sentenced/ ；NPR https://www.npr.org/2025/07/25/nx-s1-5479906/north-korea-identity-theft-sentencing 。

### 11. Amazon 说自 2024-04 起拦下 1800 多名疑似朝鲜申请人，2025 年季度环比增加 27%；它用的是「AI 筛查加人工验证」，不是单点检查
- 等级：B
- 类别：红线（对象是冒名申请者）
- 别人在干啥：Amazon 首席安全官 Stephen Schmidt 在 2025-12 的 LinkedIn 帖子里说，疑似朝鲜申请量季度环比增 27%；手段包括劫持沉睡的 LinkedIn 账号、用 AI 编简历和人设、面试用深度伪造。
- 公司怎么查：模型检查与近 200 个高风险机构的联系、申请异常、地理不一致；再加背景调查、学历核实和结构化面试。公开的红旗：美国电话号码写成「+1」而非「1」；学位所在学校不开设所称专业（需与其他线索结合）；击键延迟（Bloomberg 2025-12-17 报道 Amazon 靠击键数据发现一名朝鲜合同工）。我没有找到 Amazon 如何测量延迟的细节。
- 案例与后果：被拦下的人没有公开后果（对象在境外）。
- 正路：同第 9 条。对真人候选人的启示：学历、住址、电话格式要和证件一致，别因为格式怪异触发人工复核。
- 证据：The Register 2025-12-18 https://www.theregister.com/2025/12/18/amazon_blocked_fake_dprk_workers/ ；Tom's Hardware https://www.tomshardware.com/tech-industry/cyber-security/north-korean-applicants-flood-amazon-over-1-800-suspected-illicit-applicants-blocked-by-the-company-since-april-2024 ；NBC https://www.nbcnews.com/world/north-korea/north-korea-agents-amazon-jobs-laptop-farms-ai-rcna250627 。

### 12. 替考、深度伪造候选人和「面试替身」：Gartner 调查里 6% 的候选人承认参与面试欺诈，并预测 2028 年每 4 份候选档案有 1 份是假的
- 等级：C（厂商调查和预测，不是测量值）
- 类别：红线
- 别人在干啥：Gartner 对约 3000 名求职者的调查（HR Dive 2025-08-08 转述）：6% 承认冒充他人或让别人替自己面试；4 成候选人在申请环节使用 AI。「2028 年四分之一档案造假」是 Gartner 2025-07-31 的**预测**。具体案例：Pindrop（2025）：一名自称「Ivan」的候选人，面部表情与话语略不同步，公司后来用自家视频验证软件确认是深度伪造，并发现他的 IP 地址指向离其声称所在地（乌克兰西部）数千英里的位置；KnowBe4 无意中雇了一名朝鲜工程师，他通过四轮视频面试和背调（AI 修改的库存照片加被盗美国身份），公司是在入职后看到账号异常才发现。
- 公司怎么查：视频中看表情与语音同步、IP 地理检查、身份核验厂商（iDenfy、Jumio、Socure 等）、入职后账号监控、更严格的背调、风险型数据监控（Gartner 建议多层防御，并向候选人公开检测手段和法律后果）。
- 案例与后果：见第 9–11 条的刑事案例；对替考者本人（若在美国）的后果没找到公开案例。
- 正路：你是本人就不需要做任何事，只需配合：开摄像头、关虚拟背景、出示政府 ID。
- 证据：HR Dive 2025-08 https://www.hrdive.com/news/fake-job-candidates-ai/757126/ ；NBC https://www.nbcnews.com/tech/security/fake-job-seekers-are-flooding-us-companies-are-hiring-remote-positions-rcna200199 ；Gartner 新闻稿 2025-07-31 https://www.gartner.com/en/newsroom/press-releases/2025-07-31-gartner-survey-shows-just-26-percent-of-job-applicants-trust-ai-will-fairly-evaluate-them 。

### 13. Google、Cisco、McKinsey 因 AI 作弊和造假而恢复线下面试：Google 说「至少一轮线下」，McKinsey 在发 offer 前强制线下见面
- 等级：B
- 类别：灰色（公司反制，不是候选人行为）
- 别人在干啥：Sundar Pichai 在 2025-06 的 Lex Fridman 播客里说：Google 会引入至少一轮线下面试，确保基本功是真的；他还说有人用工具在摄像头开着时自动答题（Axios、Entrepreneur 转述）。Axios 2025-08-12（据 WSJ）说 Google、Cisco、McKinsey 都恢复了某些环节的线下面试；Cisco 的人才负责人 Scott McGuckin 说人的监督比以往更重要；有报道说 McKinsey 在发 offer 前加了强制线下会面。Greenhouse 2025 年 AI 招聘报告（样本 4136 人，美英爱德四国）：39% 的美国招聘经理增加线下面试用于核实；65% 说抓到过申请人以欺骗方式用 AI（读 AI 生成稿、简历藏提示词、深度伪造）。这是厂商调查，不代表整体。
- 公司怎么查：线下轮。Pragmatic Engineer #146（2025-09-18）说 Apple、Microsoft、Google 的面试官预期线下会回归，但「别处是抛硬币」，筛选面试多半仍是远程（成本和后勤）。有来源说 Cisco 和 McKinsey 已重新全线上，说法冲突。
- 案例与后果：没有后果可言：这是流程变化。
- 正路：把「至少一轮线下」当成常态；有签证或搬迁成本的人，提前问招聘人员哪一轮会线下、公司是否报销差旅。
- 证据：Entrepreneur https://www.entrepreneur.com/business-news/google-mckinsey-reintroduce-in-person-interviews-due-to-ai/496041 ；Axios 2025-08-12 https://www.axios.com/2025/08/12/in-person-job-interview-artificial-intelligence （页面 403，只读到搜索摘要）；Pragmatic Engineer https://newsletter.pragmaticengineer.com/p/the-pulse-146 。

### 14. AI 面试作弊有多普遍：没有可靠测量；interviewing.io 对 63 名面试官的调查里 81% 怀疑过，31% 确定抓到过
- 等级：C
- 类别：红线（在禁止 AI 的面试里）
- 别人在干啥：Pragmatic Engineer #146 引用 interviewing.io 的调查：63 名面试官，主要来自 Big Tech，81% 怀疑候选人用 AI 作弊，31% 确定抓到过候选人把 AI 输出当成自己的。样本小、自选，不是普查。有媒体称「超过 50% 的候选人在远程技术面试中作弊」，我没有找到原始来源，当作未证实。Fabric 的研究（经 Proctor360 转述）称覆盖层工具（Cluely、Interview Coder 等）占被标记作弊方式的 45%，也无法核实。趋势：2024 年工具出现，2025 年被媒体放大，2025 年下半年公司开始制度化应对。
- 公司怎么查：面试官的做法：问你推理过程、粒度更细的追问、稍后重复同一问题（AI 答案变，真人一致）、快速问答；58% 的 Big Tech 面试官改了题目：Meta 用开放式、变体和更长的铺垫，Microsoft 用更复杂并要求流利解释，Amazon 用变体而非原样 LeetCode，Google 用多小问、多解的题目，Apple 更偏实际问题，Netflix 没变。Meta 是唯一做公司级改动的：面试官必须标注疑似作弊并写理由，候选人在大多数面试里要共享整个屏幕并关闭背景虚化。Microsoft 部分团队在试检测工具，不是全公司。
- 案例与后果：见第 15 条。
- 正路：想用 AI：只在明确允许的轮次用（第 16 条）；其他轮次把 AI 当成训练对手，不要在场内用。
- 证据：Pragmatic Engineer 2025-09-18 https://newsletter.pragmaticengineer.com/p/the-pulse-146 ；Proctor360 https://proctor360.com/blog/ai-proctoring-online-hiring-exams （转述 Fabric，未核实）。

### 15. Roy Lee 与 Interview Coder/Cluely：公开炫耀作弊的后果是学校停学、可能还有 offer 被撤，而他最后靠它融到了钱
- 等级：B
- 类别：红线（在禁止 AI 的面试里）；但「做工具」本身合法
- 别人在干啥：Roy Lee 在 Columbia 期间与 Neel Shanmugam 做了 Interview Coder（遮挡式「提词器」）。他在 2024 年初的 LinkedIn 帖子里说在 Amazon 面试中用过。公司 2025-04 改名 Cluely；起初宣传「帮你在任何事上作弊」；2025-06 前网站上与面试作弊相关的字眼都被删除。融资：种子轮 530 万美元，a16z 领投的 A 轮 1500 万美元（至 2025-06）。2026-03 他承认之前对 TechCrunch 说的 700 万美元年度经常性收入是不实的。Validia 的 Truely 等对手产品则专门做检测。
- 公司怎么查：Amazon 的发言人立场是候选人不得使用 GenAI 等未授权工具。
- 案例与后果：Columbia 先给学术察看，再停学一年（至 2026-05）；Business Insider 说停学是因为分享了纪律材料，而非做工具本身。**Amazon offer 的结果各方说法冲突**：NBC 报道他自称拒绝了 Amazon，并说其他几家在他公开发帖后撤了 offer；Wikipedia 写 Amazon 撤销了 offer。我没能调和。
- 正路：不要把作弊当品牌。如果想表达「LeetCode 面试过时」，合法渠道是选 Meta 那类允许 AI 的试点轮次，或反馈给公司。
- 证据：NBC https://www.nbcnews.com/tech/tech-news/columbia-university-student-trolls-big-tech-ai-tool-job-applications-rcna198454 ；Wikipedia https://en.wikipedia.org/wiki/Roy_Lee_(entrepreneur) ；OECD AI 事件库 https://oecd.ai/en/incidents/2025-03-27-807e 。

### 16. 公司对「候选人用 AI」的规则各不相同：Amazon 禁止并取消资格，Anthropic 面试和 take-home 默认禁，Meta 在试点里让你用，而且会评分
- 等级：B
- 类别：灰色（规则内用）／红线（违反明文规则）
- 别人在干啥：Amazon（Business Insider 2025-02 披露的内部指引）：抓到使用 AI 的候选人取消资格，要求候选人确认不使用「GenAI 等未授权工具」，并教招聘人员看是否有不自然的阅读和打字模式；可以在面试里讨论你过去工作中如何用 GenAI。Anthropic（候选人指引页，2025-07-10 更新）：申请材料可以让 Claude 帮你润色，但不能用它编造你没有的经历；take-home 默认不用 Claude，除非明说；现场面试不得用 AI，除非公司表示可以；页面没有写违规后果。Anthropic 此前（2025-05）曾要求申请过程完全不用 AI，7 月放宽。Meta（2025 起邀请制试点，404 Media 披露内部消息）：onsite 里有一轮 60 分钟的 CoderPad 环境，里面集成 AI 助手，候选人可选模型；据二手博客，评价维度是问题解决、代码质量、验证、沟通（Meta 官方措辞我没读到，属 C）。Google 也有「AI 辅助编码面试」的 2026 年指南（我只看到标题，未读）。
- 公司怎么查：见第 14 条。
- 案例与后果：Anthropic 页面没写后果；Amazon 是取消资格。
- 正路：面试前把 recruiter 邮件里的 AI 条款逐条读一遍；有疑问直接问「这一轮可以用 AI 吗」，书面留存。在 Meta 那类允许的轮次，练的是「提示、验证、纠错」，不是复制。
- 证据：Anthropic https://www.anthropic.com/candidate-ai-guidance ；ITPro 关于 Amazon https://www.itpro.com/business/careers-and-training/amazon-bans-ai-tools-during-job-interviews ；GeekWire https://www.geekwire.com/2025/is-it-cheating-ai-use-during-job-interviews-sparks-debate-over-whether-to-restrict-emerging-tools/ ；Fortune 2025-07-21 https://fortune.com/2025/07/21/billion-dollar-giant-anthropic-ai-ban-hiring-policy-change-job-seekers-interview-process/ ；TechRadar（Meta）https://www.techradar.com/pro/meta-is-going-to-let-candidates-use-ai-in-job-interviews ；CoderPad 博客（厂商营销）https://coderpad.io/blog/hiring-developers/ai-in-the-interview-is-not-cheating-it-is-the-job-according-to-meta/ 。

### 17. 平台层面的检测（HackerRank、CoderPad）：公开的只有厂商博客，没有独立测试，别信「能完全检测」或「完全检测不到」
- 等级：D
- 类别：灰色（描述公司反制）
- 别人在干啥：作弊工具的卖点是对屏幕共享不可见。
- 公司怎么查：我读到的说法：HackerRank 的桌面应用模式读取进程特征并关闭疑似工具；记录标签切换；CoderPad 标记某些快捷键；Talview 等监考厂商说用锁定浏览器。这些都来自竞品博客（Final Round AI、Linkjob、Talview），**没有 HackerRank 或 CoderPad 官方文档，也没有眼动检测的任何来源**。Proctor360 主张从音频和行为信号入手。简报里提到的「眼动和延迟信号」，我只找到击键延迟（Amazon 在朝鲜案里用，第 11 条），没有候选人作弊场景的来源。
- 案例与后果：无独立测试数据。
- 正路：不要赌检测。更实际的结论是：检测靠的是面试官的追问（第 14 条），工具只是辅助。
- 证据：Final Round AI https://www.finalroundai.com/blog/can-cluely-be-detected ；Talview https://www.talview.com/blog/how-talview-blocks-cluely-cheating-app-in-online-exams-interviews ；Proctor360 https://proctor360.com/blog/ai-proctoring-online-hiring-exams （均为厂商）。

### 18. 简历里藏提示词（白字、极小字）：约 1% 的简历里有，Duke 和 hireEZ 的研究说多数其实是藏关键词而非指令，而且没有证据说它真能影响筛选
- 等级：B（论文）／C（媒体和厂商数字）
- 类别：灰色偏红（欺骗筛选系统；被抓后常被淘汰）
- 别人在干啥：hireEZ 的 arXiv 论文（2026，196,682 份去标识简历，2019-07 到 2025-12）：检出 2030 份含隐藏注入，约 1%（匹配产品 1.19%，ATS 数据 0.91%），作者称这是下限；ATS 数据里比例 2019–2023 年约 0.6–0.8%，2024 年升到约 1.2%，2025 年末降到约 0.67%；超过 90% 的注入内容是隐藏的关键词列表或编造经历，指令式注入是少数；论文没有测量注入是否改变筛选结果。Greenhouse 估计约 1%（媒体转述）；ManpowerGroup 说在自己用 AI 扫描的简历里约 10% 发现隐藏文字（媒体转述，口径不明）；Greenhouse 的另一项调查说 65% 的受访招聘者抓到过 AI 欺骗行为，其中含简历藏提示词（厂商调查）。一个咨询师自称用白字指令后几天内拿到五个面试（逸事）。
- 公司怎么查：渲染后的页面与提取出的文本对比（跨模态校验）、规则检查加 LLM 核对的混合检测器（hireEZ 已用于生产）；通用提示注入检测器在这个任务上表现差，因为它们找的是明确指令。许多 ATS 会抽取纯文本，隐藏文字于是对招聘人员可见（一位英国招聘人员只是把简历字体改成黑色就看到了）。Built In 说招聘人员常把抓到的人直接淘汰。
- 案例与后果：没有公开的具名案例和后果记录；后果是被淘汰，可能被标记。
- 正路：把真实的关键词放进可见的「技能」和项目描述里，对着岗位描述逐条对应；要让 LLM 筛选更好看，改的是内容，不是藏字。
- 证据：arXiv 2605.28999 https://arxiv.org/html/2605.28999v1 ；Built In https://builtin.com/articles/hidden-ai-prompts-in-resume ；Duke Pratt https://pratt.duke.edu/news/thwarting-prompt-injection/ ；Entrepreneur https://www.entrepreneur.com/business-news/job-seekers-try-to-pass-ai-screening-with-white-text-prompts/498109 ；Fortune 2024-12-05 https://fortune.com/2024/12/05/job-applicants-white-font-hack-hr-applications/ 。

### 19. 付费买内推：2020 年 Blind 做的 Rooftop Slushie 以 20–50 美元卖 Google、Facebook 内推，Amazon 明说收钱内推违反公司政策；2025 年 Bloomberg 又报道了地下市场
- 等级：B
- 类别：灰色（免费认识的人内推）／红线（收钱卖内推，违反 Amazon 等公司的合同或政策）
- 别人在干啥：Rooftop Slushie（2020）：员工经验证后以每次 20–50 美元的价格卖内推；Google 和 Facebook 最畅销。Bloomberg 2025-01-09：一个「给陌生人内推」的副业市场，一名员工靠内推奖金约赚 3 万美元（那是公司的合规内推奖金，不是卖给候选人）；平台提到 Refermarket 和 Refer Me。Draftboard（TechCrunch 2024-04）让公司给任何人的内推悬赏。
- 公司怎么查：Amazon 说收内推费违反公司政策，且卖家可能违反合同；Google 的措辞是鼓励员工只推荐其能亲自担保的人。没有找到 Meta 的政策表述。公司内部还有检测内推奖金滥用（同住址、关联账户）的流程，但我没有找到公开的 Big Tech 具体机制。
- 案例与后果：没有找到被解雇的具名内推卖家。
- 正路：找真正认识你的人内推（前同事、校友、开源协作者）；没有熟人时，通过活动、开源贡献、给目标团队工程师写技术邮件建立真实联系；不要付钱给陌生人换内推。
- 证据：TNW 2020-06-30 https://thenextweb.com/insider/2020/06/30/google-facebook-job-paid-referral/ ；Business Insider India https://www.businessinsider.in/tech/news/tech-employees-are-selling-referrals-online-to-job-candidates-for-under-50-to-help-them-get-hired-at-google-facebook-and-other-industry-giants/articleshow/76700920.cms ；Bloomberg 2025-01-09 https://www.bloomberg.com/news/articles/2025-01-09/how-employee-referrals-for-tech-jobs-became-a-side-hustle （付费墙，只看到摘要）；TechCrunch https://techcrunch.com/2024/04/15/draftboard-lets-companies-list-referral-bonuses-for-anyone 。

### 20. 内推奖金套利和「内推陌生人」：除了第 19 条的买卖，我没有找到针对科技公司员工的公开案例；一般的推荐奖励欺诈资料来自风控厂商，不是招聘领域
- 等级：D
- 类别：灰色（按公司政策范围内内推陌生人，合法但看公司规则）／红线（自己推自己、分成给候选人）
- 别人在干啥：搜索结果几乎都是消费类推荐计划的欺诈：自推荐、循环开号、买注册、退货滥用，以及对应的对策（延迟发放、设上限、限制重复）。这不是招聘领域的证据。招聘领域类比：一些奖金计划要求被推荐人入职满一定期限才发放，并禁止与候选人分成，这是我的推断，没有找到来源。
- 公司怎么查：没有查到 Big Tech 内推欺诈的公开机制。
- 案例与后果：无具名案例。
- 正路：内推只推荐你能亲自担保的人，并如实写清你们的关系；不要和候选人分奖金。
- 证据：Persona https://withpersona.com/blog/stop-online-marketplace-referral-fraud ；Alloy https://www.alloy.com/blog/how-to-outsmart-referral-fraud （消费类，非招聘）；美国国防部监察长案例 https://www.dodig.mil/Portals/48/Documents/Components/PO/APO/Fraud-Resources/GenFraudScenarios/MilitaryReferralBonuses.pdf （军队内推奖金滥用，非科技）。

### 21. 对非美国籍的人，「不实陈述」的后果会跨出这家公司：INA 212(a)(6)(C)(i) 对欺诈或故意不实陈述重要事实永久不予入境，除非获得豁免
- 等级：C
- 类别：红线
- 别人在干啥：这是法条，不是行为数据。
- 公司怎么查：移民申请（H-1B、OPT、绿卡）里会对照简历、就业证明和公司提交的材料；执业律师博客称 USCIS 近年对涉及欺诈性 OPT 雇主的绿卡申请发出拒绝意向书（C，只见摘要）。
- 案例与后果：国务院外交事务手册：不实陈述需要有「肯定性行为」，单纯沉默不构成；材料性与申请人的资格相关；与欺诈不同，不实陈述不要求有欺骗意图；被认定后「永久不可入境」，除非豁免；INA 212(i) 的豁免针对移民申请人，非移民（H-1B）要另走其他救济（FAM 和 USCIS 政策手册，条文部分较旧）。**我没有找到「H-1B 因简历造假被撤销」的具体案例**。关于「及时撤回可以消除不实陈述」，FAM 有这一条，但「及时」取决于情形。
- 正路：任何材料，尤其是涉及学历、雇主、职称的，宁可写保守，改不实的最好在被问之前主动更正；有任何疑问先找移民律师。
- 证据：9 FAM 302.9-4 https://fam.state.gov/fam/09FAM/09FAM030209.html ；USCIS 政策手册 https://uscis.gov/policy-manual/volume-8-part-j-chapter-1 ；Messersmith 律所 https://messersmithlaw.com/ina-212a6ci/ （实务博客，非权威）。

## 没查到的（下一轮补）

- Big Tech 背调的具体时点与流程（Google、Meta、Amazon 各自的背调厂商、是 offer 后入职前做，还是入职后补做）：没有找到可靠来源；Sterling 和 Checkr 的说明一条也没有读到。
- 2024–2026 年具名的「Big Tech 工程师因简历造假被解雇」案例：搜索没有找到，只有 Blind 的匿名说法。
- 华盛顿州薪资史禁令（RCW 49.58.100）、加州 Labor Code 432.3、纽约 Labor Law 194-a、科罗拉多 EPEWA 的原文：我写第 7 条时凭法律常识，没有抓到法条。
- Meta、Google 各自内推政策原文；Google 的「AI 辅助编码面试」官方说明；Meta 评分维度的官方措辞。
- 代考（proxy interviewer）的刑事或民事案例：本轮只找到 Gartner 的 6% 调查，没有案例。
- Amazon Business Insider 的原始报道和 Axios 原文（403/付费墙）。
