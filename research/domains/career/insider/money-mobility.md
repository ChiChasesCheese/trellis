# 钱与流动：硅谷 / 美国科技大厂的 offer、股票、反 offer（insider 研究）

范围：Google、Meta、Amazon、Microsoft、Apple、Nvidia、Netflix 及 Stripe / Airbnb / OpenAI 等同类。研究日期 2026-11-29。
证据来源多为 levels.fyi、Pragmatic Engineer、公司公开文件和记者引用的内部备忘录。大厂不公开 offer 规则，所以 C 级偏多；每条都标了来源强度。
抓取失败记录：Bloomberg（403）、levels.fyi Meta 谈判页（403）、Justia 的 Meta 奖金计划（403）、Carta（403）、Atlanta Fed 页面（内容被截断）。Atlanta Fed 的数据改从 FRED 取。

## 一行背景（全经济数据，不是大厂数据；只因没有大厂专属序列才放）

- Atlanta Fed Wage Growth Tracker（3 个月移动中位数小时工资增长，全美，FRED 序列 FRBATLWGT3MMAUMHWGJMJST / …JMJSW，我自己算的年均值）：换工作者比留任者多涨的幅度 2022 年 2.06 个百分点、2023 年 1.03、2024 年 0.29、2025 年 0.18、2026 年 1–9 月 0.93。换工作溢价随劳动力市场周期大幅波动，2024 到 2025 年中几乎为零（2025 年 5–7 月换工作者还低于留任者）。ADP Pay Insights 用另一个口径（换工作者 6.4% vs 留任者 4.5%，2026 年 1 月，https://mediacenter.adp.com/2026-02-04-ADP-National-Employment-Report-Private-Sector-Employment-Increased-by-22,000-Jobs-in-January-Annual-Pay-was-Up-4-5），两个序列的口径不同，不能相减对比。等级 A（行政数据）。https://fred.stlouisfed.org/series/FRBATLWGT3MMAUMHWGJMJST
- 早期职业生涯的学术证据（全经济）：Topel & Ward（QJE 1992，约 1 万名年轻男性，最多追 15 年）发现前十年平均换 7 个雇主，约占一生总数的三分之二；换工作带来的涨薪至少占早期工资增长的三分之一。等级 A。https://www.nber.org/papers/w2649
- 频繁换工作是否扣分（全经济，不是大厂）：Cohn 等人的田野实验（JEEA 第 19 卷；简历只改雇主数）里，列 1 个雇主的简历回电约 22%，列 4 个约 16%（Chicago Booth Review 转述的图值，样本量和国家我没查到）。我没有找到大厂专属的“几次跳槽算红旗”证据。https://www.chicagobooth.edu/review/why-frequent-job-hopping-can-harm-your-employment-prospects

## 正文：大厂 offer 与钱的运行方式

### 1. 级别（level）是最大的杠杆：一级的台阶比谈判能拿到的任何数字都大
- 等级：B
- 证据：Levels.fyi 2025 年终报告，美国软件工程师中位总包：Entry $155,000、Software Engineer $226,000、Senior $312,587、Staff $457,500（2024 年 Senior $300,000、Staff $425,500）。相邻两级差 38%–46%（Senior/SWE = 1.38，Staff/Senior = 1.46；我自己算）。报告里最大的单笔谈判成果是四年总包增加 $1.5M+。https://levels.fyi/2025/report.md
- 机制：薪资带（band）按级别划定，招聘人员只能在带内移动；级别一旦定下，后面谈的只是带内位置。
- 怎么用：先搞清楚自己被评在哪一级，再谈数字；把“提到上一级”当作主要目标，而不是在同一级里多要 5%。
- 边界：这是所有公司混合的中位数，不是单个大厂的级别表；Principal 级 2025 年中位反而下降 6.58%（$590,000 到 $551,151），高级别样本少、波动大。

### 2. 级别在谈钱之前就定了，之后几乎改不了；要在被评级之前争
- 等级：C
- 证据：匿名前 Amazon 招聘人员（Levels.fyi 博客，作者身份未验证，页面同时推销 Levels.fyi 的谈判服务）：级别取决于年限和面试表现；最终阶段一般不能改级，应在录音电话面试前提出；Amazon 上调级“罕见，不到 1%”（该数字无出处）。匿名前 Google 招聘人员：如果被告知“L5，有潜力到 L6”，你大概率会被聘为 L5；薪资带有上下限，招聘人员很少越界。https://www.levels.fyi/blog/amazon-salary-negotiation.html ；https://www.levels.fyi/blog/google-salary-negotiation.html
- 机制：级别由面试官反馈 / 委员会（hiring committee）决定，招聘人员只执行；给的是一个带，不是一个数。
- 怎么用：面试前就确认目标级别和你的经验年限是否匹配；系统设计轮是 L5 以上的主要判级轮。被降级后主动要求再加一轮评估上一级（有 Blind 帖子称有人这样拿回了 L5，属个案，D 级）。
- 边界：匿名作者，页面带商业动机；“<1%”只能当作“很少”理解。

### 3. Meta 的降级很常见，且常在团队匹配（team match）阶段才出现
- 等级：C
- 证据：interviewing.io 创始人称其用户调查里“约 55% 的 Meta 候选人被降级”，泛化 SWE 更多，ML 更少；页面没有给样本量和方法，是用户自选样本。https://interviewing.io/blog/how-to-negotiate-with-meta 。Pragmatic Engineer 2025 年 4 月：降级“似乎是新趋势”；一个 Meta 候选人通过了 senior 面试，offer 被撤并改为 mid-level，原因是新政策要求 senior 至少 6 年经验；Staff 候选人常被给 Senior，恢复原级别要“2–3 年”。https://newsletter.pragmaticengineer.com/p/the-reality-of-tech-interviews
- 机制：通过面试只代表过线，offer 级别要看委员会和团队匹配；市场上候选人多，公司没有动力往上给级。
- 怎么用：不要把“面试过了”当成“级别稳了”；手里留一个同级别的备选 offer，再决定是否接受降级。
- 边界：55% 没有可复核的方法，不要引用成 Meta 的真实比例；2024–2025 买方市场的结论，市场紧时会变。

### 4. Meta 把团队匹配变成了谈判前置步骤：拖几个月，其他 offer 会过期
- 等级：C
- 证据：Pragmatic Engineer（2025 年 4 月）：Meta 在 2024 年改流程，删掉大部分 bootcamp，最终 offer 前必须团队匹配；一位 Staff 候选人通过全部技术轮后等了四个月，其他 offer 过期；纽约尤其慢。Levels.fyi（2025 年 6 月，Meta）：候选人先报薪资数据，初始 offer 会更低，Meta 常把团队匹配收窄到一两个团队。interviewing.io 建议把和招聘经理的通话错开几天（拖节奏）。https://newsletter.pragmaticengineer.com/p/the-reality-of-tech-interviews ；https://www.levels.fyi/blog/meta%27s-compensation-philosophy.html
- 机制：匹配前候选人没有实际谈判筹码，拖延时间在公司一侧是免费的，在候选人一侧是 offer 过期。
- 怎么用：把别家 offer 的截止日期放进你的时间线；匹配期间别暴露薪资，也别把单一团队当成唯一出路。
- 边界：流程每年在变；上述为 2024–2025 的情况。

### 5. offer 是“带内的一个点”：Amazon 把带分成三份，你报的期望决定落在哪份
- 等级：C
- 证据：匿名前 Amazon 招聘人员：总包由基础工资、签字费（sign-on）和 RSU 构成；招聘人员在分成三份（tertile）的薪资带里工作，通常不会一上来给到上限；若早先报过期望，offer 大概率落在对应那一份；基础工资自 2022 年起封顶 $350,000（此前很少超过 $160,000），Amazon 招聘人员无法突破，而 Google 和 Facebook 的财务团队可以逐案批准例外；越过带需要 HR 介入。https://www.levels.fyi/blog/amazon-salary-negotiation.html
- 机制：带内位置由“你的锚”和“你的备选 offer”共同决定；Amazon 的现金部分被封顶，所以弹性集中在签字费和股票。
- 怎么用：在确认级别之前不要报数字；谈“总包”，让招聘人员自己拆分成基础、签字费和股票；基础工资低的时候，要更大的签字费来补。
- 边界：匿名作者；$350,000 封顶是其口述，我没有交叉验证；Amazon 的带可能每年调整。

### 6. 竞争 offer 是唯一能让大厂“去委员会批例外”的筹码；来源要能出示、要同档次
- 等级：C
- 证据：interviewing.io（Meta 谈判）：招聘人员说“我可以拿去薪酬委员会，但需要一个有力的理由（另一家 offer）”；披露竞争 offer 后，首年总包往往上调 $50k–$150k，$100k 以上也常见（该页没有样本量，作者自己的观察）。Levels.fyi 谈判服务自己的公开评价：93 条 Meta 客户评价的中位涨幅 $85,000（四分位 $50,000–$100,000），这是自选的付费客户，不是总体。前 Google 招聘人员：竞争 offer 是最强杠杆，Google 可能要求书面证明，创业公司股票通常只按约 70% 估值。前 Google 资深招聘人员（principal recruiter）Bob See（2015 年访谈，转述）：Google 一般不就已发出的 offer 来回议价，但有新数据（竞争 offer、现薪）时会重新评估。https://interviewing.io/blog/how-to-negotiate-with-meta ；https://www.levels.fyi/services/Meta/ ；https://www.levels.fyi/blog/google-salary-negotiation.html ；https://www.theregister.com/2015/07/13/google_makes_new_hires_one_job_offer_they_cant_refuse/
- 机制：招聘人员的带有上限，超出需要走例外审批；审批需要“市场证据”，竞争 offer 是最硬的证据。
- 怎么用：谈判开始前至少拿到一份同档次的别家 offer（interviewing.io 建议两份）；让多家在差不多同一周出 offer；邮件谈，不电话谈；不要提前说出你在面谁。
- 边界：这些数字来自卖谈判服务或卖面试的机构，存在选择偏差；没有找到中立的大样本竞争 offer 数据集（见“没查实的”）。

### 7. Amazon 的股票是后置的（5/15/40/40），签字费是填前两年的洞；平均 2 年就走的人拿不到大头
- 等级：C
- 证据：匿名前 Amazon 招聘人员：RSU 按 5%、15%、40%、40% 归属，$100,000 的授予即 $5,000 / $15,000 / $40,000 / $40,000；签字费分前两年发放，第一年通常更大，可能是一次性或按月发放，一次性发放在第一年内离职需要部分退回。作者称平均任期“约两年”且该设计让 Amazon 省钱（该说法无出处）。https://www.levels.fyi/blog/amazon-salary-negotiation.html
- 机制：前两年现金（基础 + 签字费）补不了股票，实际“主薪”在第 3、4 年；离开越早，吃到的股票越少。
- 怎么用：比较 offer 时按“四年总包 ÷ 实际会待的年数”算，不要拿四年均值；$400k 四年授予第一年只有 $20k 股票，换算成年化。想在两年内离开就别接 Amazon 的股票大头。想谈就谈更大的签字费和第三年之前归属的部分。
- 边界：作者匿名；Levels.fyi 在不同页面称 Amazon 将改为季度归属，具体归属频率以 offer letter 为准。

### 8. Google 是前置的（新入职 38/32/20/10，每月归属，无 cliff）：第 3、4 年的洞靠刷新授予（refresher）填，所以“第四年悬崖”在 Google 是真的
- 等级：B
- 证据：Levels.fyi Google Compensation Intel（2025 年 12 月，更新到 2025 年 10 月）：主流新入职归属 38/32/20/10，之前是 33/33/22/12 和 25/25/25/25，GSU 每月归属无 cliff；刷新授予 25/25/25/25 四年、每年 1 月发放；刷新金额与新入职授予挂钩（初始授予低，刷新就成比例低）。奖金目标：L3–L5 15%，L6 20%，L7 25%，L8 30%，L9 40%。https://www.levels.fyi/reports/google-compensation-intel.html 。Levels.fyi 2022 年文章：2021 年夏起多数 offer 为 33/33/22/12，作者明说第 3、4 年的下降由年度刷新来补；刷新由算法给建议值，经理可上下调整；新人入职满一年有资格但很少拿到；GSU 数量 = 目标美元 ÷ 授予前一个月 GOOG 平均收盘价。https://www.levels.fyi/blog/understanding-googles-compensation.html
- 机制：起薪看上去高是因为前两年归属多；之后能否维持总包取决于刷新，而刷新是经理预算和评级的函数，不是工龄的函数。
- 怎么用：评估 Google offer 时把第 3、4 年按“新授予衰减到 10–22%，要靠刷新”来算；在入职第 2 年的 12 月前后把成果和评级对齐，因为刷新由年底薪酬规划定。
- 边界：首条 2025 年 12 月报告与 2022 年文章对“当前主流方案”的说法不同（38/32/20/10 vs 33/33/22/12），以 offer letter 为准；刷新金额没有找到可靠的中位数。

### 9. 刷新授予是预算控制工具，大厂 2025–2026 在收紧它并向高评级集中
- 等级：B（财经媒体 + 公司内部备忘录经二手转述）
- 证据：Financial Times（经 Irish Times 转载，2026 年 2 月）：Meta 在 2026 年把多数员工的年度股票授予再减约 5%，上一年约 10%，连续第二年；Meta 2026 年资本支出可能达 $130B，同时改绩效评估以奖励高绩效者。https://www.irishtimes.com/business/2026/02/20/meta-cuts-staff-stock-awards-for-a-second-straight-year 。Business Insider 获得的 Meta 内部备忘录（Mediaweek 2026-01-14 转述）：新评级四档，奖金乘数 Outstanding（约 20%）200%、Excellent（约 70%）115%、Needs improvement（约 7%）50%、Not Meeting Expectations（约 3%）0%，另设少数 300% 的 Meta Award；一年两次评估，刷新仍每年一次但按两次评级的平均。https://www.mediaweek.com.au/meta-revamps-reviews-with-bigger-bonuses-for-top-staff 。Google（Business Insider，2025-04-29 备忘录，HR Brew 转述）：把更多可自由支配预算给高评级者，低评级者奖金和股票“略减”；Amazon（BI，2025-05-05）：连续四年拿最高评级的人拿到薪资带的 110%，首次拿最高评级只到 70%（原 80%）。https://www.hr-brew.com/stories/2025/05/19/compensation-performance-changes-amazon-google
- 机制：大厂总人力预算被 AI 资本支出压住，只能重新分配；奖励集中在“连续被评为顶档”的人。
- 怎么用：想拿到大额刷新，要在一年里至少有一个明确的顶档评级信号，并且尽早让经理知道；长期“稳定 meets”在这些公司等于逐年相对贬值。
- 边界：这些是 2025–2026 的当前做法；二手转述，具体乘数和百分比以内部文件为准；Amazon 的 110% 在不同转述中表述不一。

### 10. 股价让“同一份 offer”的实际价值差几倍：授予冻结的是价格还是股数，决定谁承担波动
- 等级：C
- 证据：Pragmatic Engineer（2026-08-20）记录的 Meta 股价：2022 年 3 月和 2023 年 3 月约 $200，2024 年 3 月约 $500，2025 年 3 月约 $580，近期约 $540；作者的结论是低价期授予的股票大幅升值，工龄长的人总包会因此高于同级新入职者，但如果后续刷新不够大，旧授予归属完后总包会下降。https://blog.pragmaticengineer.com/the-pulse-metas-self-inflicted-resignation-wave/ 。Google 的授予股数用授予前一个月平均价换算（Levels.fyi 2022，见发现 8）。Nvidia：公司公布的整体离职率 FY2025 为 2.5%，FY2026 为 3.7%（FY2026 10-K，我已核对 FY2026 原文），FY2024 报告中为 2.7%，对比半导体行业 17.7%（Fortune 引用 FY2024 可持续发展报告）。https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm ；https://fortune.com/2024/08/27/nvidia-employees-stress-pressure-work-place-stock-grants-wealth/
- 机制：RSU 授予日把美元换成股数；之后股价涨落全部由员工承担；股价涨得多的公司，在职员工被股票“锁住”（Nvidia 的低离职率是同一个机制）。
- 怎么用：评估 offer 时把 RSU 按“授予日价格”和“你判断的合理价”各算一遍；看跳槽时间，别让旧的低价授予在大部分未归属时被放弃，换到的新授予是按当前高价折算的；离职率低的公司，换进去要付出“没有股票红利”的代价。
- 边界：Nvidia 低离职率的因果（股价锁人）来自媒体，数字是公司披露；2.5% 的 FY2025 值我只通过搜索摘要看到（SEC FY2025 10-K 未打开）。

### 11. Meta 已经开始给“离职触发”的反 offer（retention grant）：受访的 7 人全是 IC6/IC7，金额 $400K–$1M+，一般三年归属（Anthropic 反 offer 为四年）
- 等级：C（已复核 2026-11-29）
- 证据：Pragmatic Engineer（2026-08-20）：作者访谈了 7 位已提出辞职的 IC6/IC7 工程师，称 Meta 过去基本不做反 offer，这个做法已被放弃；大部分递交辞职的 IC6 拿到了 $400K 到 $1M+ 的 retainer，三年归属；$1M+ 给了手里有 Anthropic 或 OpenAI offer 的人；三位拿到 Anthropic offer 的工程师被给了 $1M+、四年归属，两人拒绝后离职，一人接受后一个月就去了 Anthropic（放弃了授予）；两位只表示要走、没出示 offer 就拿到了 retainer；没有听说过 IC4/IC5 拿到。https://blog.pragmaticengineer.com/the-pulse-metas-self-inflicted-resignation-wave/
- 机制：补救一个高级工程师的离职，比重新招聘并给对手开出的价便宜；授予在归属期内放弃，对公司来说没有成本。
- 怎么用：这只对稀缺的高级、AI 相关工程师成立；要拿到这类授予，需要真实的外部 offer 和愿意走的态度；接受后别指望放弃别家 offer 的价格差。
- 边界：免费节选，只有 7 个匿名样本，Meta 未置评；仅限 IC6 以上，且为 AI 人才战期间。

### 12. 大厂的 AI 溢价是真的，而且集中在少数人身上；普通 SWE 的总包两年内只涨 2–4%
- 等级：B
- 证据：Levels.fyi 2025 报告：美国软件工程师中位总包 $192,500（+2.6%–3.5%，报告中两个数字并存且未调和）；OpenAI 中位 $875,000，Coupang $552,000，Airbnb $511,000，Netflix $475,000，Citadel $455,000；研究类岗位同比 +15.38%；Principal 级的 Facebook 最高记录 $3.4M。https://levels.fyi/2025/report.md 。Pragmatic Engineer（2025 年 4 月）：一位 Google AI 基础设施 Staff 工程师拿到 Meta 同级 offer“超过 $1M 总包”，这样的数字以前只留给 Google 的 Senior Staff；作者称门槛整体高了约一个标准差。https://newsletter.pragmaticengineer.com/p/the-reality-of-tech-interviews
- 机制：AI 人才在招聘端定价是争夺战，在留任端被 retention grant 保护；普通后端不在这个市场里。
- 怎么用：想吃到溢价，要把当前项目变成可被识别的 AI 基础设施、训练或推理方向的经历，再用竞争 offer 谈；不要用“行业总包涨了”去给自己加薪。
- 边界：Levels.fyi 是自愿提交数据，高薪者更爱提交；$875,000 是 OpenAI 少数提交者的中位数。

### 13. 日期是钱：Google 奖金要在 12 月 31 日在职；Meta 奖金要在发放日（约 3 月底）在职
- 等级：C
- 证据：Google：Levels.fyi（2022）：公司奖金计划需在 12 月 31 日在职，部分年份按比例；晋升生效日是 5 月 1 日（年中）和 11 月 1 日（年终），年度调薪在 Q4 谈、1 月 1 日生效。https://www.levels.fyi/blog/understanding-googles-compensation.html 。Meta：搜索摘要显示 Meta 奖金计划（2025 年修订，2022 年版相同）规定年度奖金一次性发放，通常在 3 月 31 日前，员工需在发放日仍在职；我没能打开计划原文（403）。https://contracts.justia.com/companies/facebook-504/contract/1324730
- 机制：奖金是“留到发放日”的留任工具，不是已赚到的工资。
- 怎么用：想换工作时把离职日排在奖金发放日之后，把新公司入职日往后挪几周，成本通常小于损失的奖金；Google 的月度无 cliff 归属意味着中途离开只损失未归属的月份。
- 边界：Meta 条款来自搜索摘要而非原文；计划每年修订；国家和岗位不同。

### 14. OpenAI 在 2025 年底取消了新员工的 vesting cliff；同类公司正在把“第一年留任”变成过去式
- 等级：C
- 证据：WSJ（经 Bloomberg Law / GMX 转述，2025-12）：OpenAI 通知员工新员工不用再等六个月才开始归属，此前已从行业标准的 12 个月缩到 6 个月；投资者文件显示 2025 年 OpenAI 预计股权激励支出 $6B，接近预计收入的一半。https://news.bloomberglaw.com/insurance/openai-to-end-equity-vesting-period-for-employees-wsj-says
- 机制：为了抢人，把“前几个月被辞退或离职会一无所得”的风险从候选人转到公司。
- 怎么用：评估创业公司和 AI 实验室 offer 时，把有没有 cliff 写进谈判清单；这是容易要的条款。
- 边界：只有 OpenAI 一家的公开记录；来自二手转述；OpenAI 的 PPU / 现金流条款和流动性（tender offer）才是真正的价值所在，我没有核对到原文。

### 15. 招聘人员的 KPI 是“签下来”，不是“给你最高价”；他们在带内按你的信号定价，并会制造时间压力
- 等级：C / D（来源是卖课程的机构，作者的观察）
- 证据：interviewing.io（Meta）：Meta 招聘人员“按成交数评估”，每天约 5 通电话，常用约两天的截止期，可能制造稀缺感；在你亮出竞争 offer 后，会用“系统自动算出的数字”解释先前偏低的报价；低球 offer 经常比 Levels.fyi 平均总包低 $50k 以上。前招聘人员（经转述的 Blind / dev.to 帖，D 级）：招聘人员事先拿到预批准区间，越过需要更高层批准。https://interviewing.io/blog/how-to-negotiate-with-meta
- 机制：招聘人员的权限是“预批的区间”，不是“你的最高价值”；他们的价值在速度和成交，而不是价差。
- 怎么用：把截止日当成谈判的变量，要求延期一周通常不是问题；先问带的上限和这一级的可批例外路径，而不是问“能不能再加”。
- 边界：没有找到公开的招聘人员奖金结构（见“没查实的”）；该页没有样本量。

## 流传但站不住的说法

### “接受反 offer 的人，80% 六个月内会离开”
- 等级：D（一个被反复转述的数字）
- 证据：可追到的来源是 Hunt Scanlon 把这个数字归于 Eclipse Software；其他网站转述时没有原始调查。最像样的调查数据是 Robert Half 澳大利亚（2021-07-12，样本量未披露）：接受反 offer 的人中 52% 一年内离开，其中约 19% 不到六个月；新西兰同类调查是 37%；SHRM 的一个条目说 65% 的人至少再留两年。这些都不是大厂数据。https://www.roberthalf.com/au/en/about/press/bosses-beware-counteroffers-dont-achieve-retention ；https://huntscanlon.com/the-rise-of-the-great-counteroffer/
- 机制：数字多半来自招聘中介和猎头（他们靠你跳槽收费）的口径。
- 怎么用：别用这个数字说服自己或别人；真正的问题是：反 offer 是不是解决了你想走的原因（评级、团队、级别），而不是价格。
- 边界：大厂的反 offer 现在是 Meta 的 retention grant（发现 11），其任期结果只有少数个案：一位拿到 $1M+ 的 Anthropic offer 持有者接受后一个月就走了。

### “Meta 不做反 offer，递辞职没用”
- 等级：C
- 证据：Pragmatic Engineer（2026-08）：这个做法已被放弃，retainer 现在是新常态（发现 11）。https://blog.pragmaticengineer.com/the-pulse-metas-self-inflicted-resignation-wave/
- 机制：AI 人才战让“基本不还价”的内部文化被打破。
- 怎么用：对 IC6 以上有真实 offer 的人，递交辞职是流程的一部分，不是终点。
- 边界：对 IC4/IC5 没有证据。

### “刷新授予是对留任的奖励，待得久自然会有”
- 等级：B（多方公开报道）
- 证据：Google 的刷新由算法推荐、经理上下调整，与评级挂钩，且金额与新入职授予挂钩（Levels.fyi 2022 和 2025）；Meta 的刷新在 2025 和 2026 年连续被削减，2026 年改为按两次评级平均（发现 9）。
- 机制：刷新是预算分配，不是工龄奖。
- 怎么用：别用“我在这里五年了”谈刷新；用最近两个周期的评级和影响力。
- 边界：大厂各家的具体公式未公开。

### “大厂薪资靠谈，谈判通常能涨 20%–30%”
- 等级：D
- 证据：流传的数字（如 Levels.fyi 谈判服务宣传的“+21% / +23%”，一个博客案例“+30%”）都来自卖谈判服务的机构，页面文本也被截断，无法确认口径；dev.to 上引用“Levels.fyi 2024 数据集”的 22%、3.2 倍等数字看起来是生成内容，不可信。Levels.fyi 自己公布的 93 个 Meta 客户评价的中位涨幅是 $85,000，约合基准总包的一部分，而不是百分比。https://www.levels.fyi/services/Meta/
- 机制：付费客户自选，且“被谈判涨幅”常含级别提升和签字费。
- 怎么用：以美元区间想，不以百分比想；$50k–$150k 是 Big Tech 常见的实际量级（发现 6）。
- 边界：没有中立数据集。

### “Amazon 薪水低”
- 等级：C
- 证据：Amazon 基础工资自 2022 年起封顶 $350,000（此前很少超 $160,000），总包的差别来自 RSU 的后置和签字费（发现 5、7）；Levels.fyi 2025 年报告里 Amazon 是美国和加拿大数据最多的公司，且 Principal 级的 Amazon 最高记录 $1.397M。
- 机制：基础工资低、股票后置，只是“把钱放在第 3、4 年”。
- 怎么用：Amazon 的比较单位是“你会待满几年”，不是“基础多少”。
- 边界：Amazon 在 2025 年把加薪向多年顶档集中（发现 9），长期待的人要靠评级；对待不到两年的人这个说法反而是对的。

## 没查实的

- 大厂“新入职者比同级老员工拿得多”（pay compression）的大厂数据：没找到。Syndio（经 WorldatWork / HR Dive）报告高薪职位组中 83% 的情况下资深员工拿得与新人相同或更少，30% 的情况更少，但这是全经济，不是大厂，我没有打开原报告。Pragmatic Engineer 的 Meta 股价数据只说明机制（低价期授予升值），没有给出比较。
- 大厂回流员工（boomerang）是否以更高级别、更高薪回来：没找到大厂数据。找到的是全行业研究：Purdue 研究 8,546 名管理人员回流后的评级没有提升，其表现增长慢于内部和外部新聘；University College Dublin 一项研究认为回流者比留任同事高约 $10,000；Dayforce 数据中长间隔回来的人只比原薪高 4%，Visier 称 25%。互相矛盾，且都不是大厂。
- 大厂招聘季节性（预算何时开、哪个月 offer 最强）：只找到泛科技建议（1–3 月新预算、12 月最慢），没有 Meta / Google / Amazon 专属的 headcount 周期证据；Pragmatic Engineer 称 2025 年大厂招聘量同比约增 40%（平台数据）只说明周期，没有月度模式。
- 签字费退还（clawback）在 Google / Amazon / Meta 的具体条款：只有 Blind 个案；有人称 Amazon 按月发放的签字费离职不用还，一次性发放需要部分退回（匿名招聘人员，见发现 7）；原始 offer letter 条款没有找到。
- 大厂招聘人员（公司内部）的奖金结构：搜到的是猎头公司按首年薪资收费（行业共识）和 Blind 个案，没有 Google / Meta 内部招聘人员 KPI 的可靠来源。
- Levels.fyi 谈判服务“中位涨幅百分比”的原始口径：2025 报告里有“Median compensation boost achieved through negotiation coaching”图（+21% 与 +23%），但文本被抓成乱码，我无法确认哪个数对应哪个群体。
- Amazon 刷新授予规则、上调级比例（“<1%”）、平均任期“两年”：均来自匿名前招聘人员，没有第二个来源。
- 对冲基金 / 多策略基金（Millennium、Citadel）薪酬结构：按协调人的范围变更不在本次研究范围。
- 大厂内部多少次跳槽、间隔多久才变成红旗：没有大厂专属证据，只有上面全行业的 Cohn 等人实验。
