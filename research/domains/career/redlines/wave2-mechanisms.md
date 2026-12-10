# 禁区研究 · 第二轮：机制与检测细节（wave 2 mechanisms）

范围：美国大公司和硅谷，2024–2026。调研日期 2026-11-29。接在 `getting-hired.md`、`on-the-job.md` 之后，只补深度，不重复它们的结论（重复处只给交叉引用）。

## 读这份文件前先知道的

- **做法**：约 24 次搜索、约 30 次抓取。抓到全文的：FBI IC3 三份公告（2024-05-16、2025-01-23、2026-10-13）、DOJ 两份新闻稿（2025-06-30、2025-07-24）、Google 威胁情报博客（2024-09-23）、Palo Alto Unit 42（2025-04-21）、arXiv hireEZ 论文（前 100,000 字符）、FTC 雇主指南、Karat、IEEE Spectrum、CoderPad 文档、HackerRank 与 Interview Coder 的厂商页面、Ashby 与 Greenhouse 文档、Equifax 产品页与博客。
- **没抓到的**：Blind 帖子（402）、Penn State HR FAQ（403）、Equifax 的 PDF 产品单（图像型 PDF，无文字）、KnowBe4 原博客（404，只有搜索摘要和二手报道）、CISA 公告原文（本轮没抓）。凡来自搜索摘要的，我在条目里写明。
- **等级**：A = 政府或法院文件；B = 多家独立来源互相印证，或公司自己公开的声明；C = 厂商文档或单一媒体；D = 论坛、匿名、搜索摘要未核实。**厂商的检测准确率、"无法检测"的说法一律是自报，没有独立测试。**
- **不写操作细节**：下面写的是公开资料怎么描述这些手法，目的是看懂每种防御对着什么。没有写怎么躲检测、怎么伪造、注入内容怎么写。厂商自称的原理只写到官方页面的层次。
- **与第一轮不一致的地方**：Equifax 2022 的"VPN 每周少于 13 小时被标记"这一细节，第一轮写入了，本轮抓到的 tech.co 报道里没有这句，我无法再次证实，请当 D 级对待（见第 17 条）。

## 一、AI 面试助手（Interview Coder、Cluely 等）

### 1. 厂商自己说它们靠三件事工作：屏幕读取、音频转写、对屏幕共享不可见的窗口；这些说法全是自报，没有独立测试
- 等级：C（厂商页面）／D（评测博客）
- 类别：红线（在明令禁止 AI 的面试里使用，会被取消资格；公开案例见第一轮第 15 条）
- 别人在干啥：Interview Coder 2026-06-05 的页面（2026-06-12 更新）说自己是 Windows 和 Mac 的原生桌面应用，不是浏览器插件；用"系统级窗口排除"，使窗口不出现在屏幕采集、Dock 和 Activity Monitor 里；读取屏幕上的题目，用 Claude Sonnet 4.6 生成解答和解释；页面没提音频。它自称"10 万+用户、零已记录的检测案例"，同时标题写"100% Undetectable"，正文又说不声称在所有平台和配置下都查不到。Cluely 的功能由评测文章描述：用 OCR 读屏，系统音频转文字，送进大模型，答案叠加在当前窗口上；评测文章（来源多为竞品或评测博客）说"对 Zoom、Meet、Teams 隐身"是付费附加项，并提到 2025 年中据报道有 8.3 万用户数据泄露（单一评测，D）。"靠 GPU 底层渲染实现隐身"这个说法我找不到独立技术来源，视为未证实。开源仿制品（OpenCluely 等）说自己靠屏幕共享过滤，部分平台（Linux）不支持。
- 公司怎么查：这一条说的是被防御的"对象"，每个部分对应的防御见第 2–5 条。对照表：屏幕读取 → 面试官追问（让他解释代码为何这样写）；音频转写 → 响应延迟和"念稿式"语速；隐身窗口 → 面试平台只能看到浏览器内部事件，看不到桌面；所以防御落在"行为"和"线下"而不是"发现软件"。
- 案例与后果：见第一轮第 15 条（Roy Lee）。本轮没有找到新的具名处罚案例。
- 正路：想用 AI 就去 AI 允许的面试（第 5 条），或在准备阶段用 AI 讲题、出追问，面试时自己讲。
- 证据：Interview Coder 页面 https://www.interviewcoder.co/blog/hackerrank-coderpad-ai-detection （2026-06-05，厂商自述）；Analytics Vidhya 2025-04 https://www.analyticsvidhya.com/blog/2025/04/cluely-ai/ ；tl;dv 评测 https://tldv.io/blog/cluely-review/ ；Talview 博客（竞品，自报）https://www.talview.com/blog/how-talview-blocks-cluely-cheating-app-in-online-exams-interviews ；OpenCluely https://github.com/TechyCSR/OpenCluely 。

### 2. 面试官最可靠的"检测"是追问：Karat 列出的六个信号几乎都是"答案和理由对不上"，而不是"发现了工具"
- 等级：C（厂商）
- 类别：—（检测机制）
- 别人在干啥：Karat（2026-03-11 页面，称看过 50 万场以上技术面试，自报）列出六个信号：频繁看屏幕外或切窗口；一次写完整段解法、没有迭代；不讨论思路就给出最优解；解释和代码对不上、追问答案前后不一；大段代码一次性出现、缩进或命名风格突变；对边界情况、失败场景、测试毫无意识。页面强调"没有任何单个信号是决定性的，最强的指标是候选人能否为自己的决定辩护"。IEEE Spectrum（2026-07-13）转述 Ginger（AI 语音招聘公司）的信号：眼动、持续的回答延迟、切标签、语音听起来像 AI；加上预设问题和实时生成的追问。
- 公司怎么查：具体的追问套路（来自 Karat 的面试官培训要点）：问"为什么选这个数据结构"、"如果输入规模扩大十倍"、"改变一个假设后哪里要改"、"你会怎么测"；把要求改一点点再看他能否在现有代码上改。Karat 面试官会开录像、去背景滤镜、让候选人做核验手势。这些让"把题目读给模型"的做法露馅，因为模型给的是最终答案，不是一个能被现场改题的理解。
- 案例与后果：没有公开的具名案例；interviewing.io 对 63 名面试官的调查（81% 怀疑过、31% 确定抓到过，第一轮第 14 条已记，方法未公开）是唯一的量化。
- 正路：不是"怎么不被抓"，而是对任何答案都能讲出两个替代方案和取舍；面试里先说思路再写。
- 证据：Karat 2026-03-11 https://karat.com/detect-ai-use-technical-interviews/ ；IEEE Spectrum 2026-07-13 https://spectrum.ieee.org/technical-interview-ai-arms-race 。

### 3. 平台自己公布的完整性功能：CoderPad 记录粘贴、离开编辑器和逐键回放；HackerRank 的 Proctor Mode 每 15 秒截屏并用模型分析；两家都说不了"桌面上有什么"
- 等级：C（厂商文档，准确率自报）
- 类别：—（检测机制）
- 别人在干啥：对象是任何用 CoderPad / HackerRank 的雇主和候选人。
- 公司怎么查：**CoderPad**（官方文档）：对面试官实时提示"从外部粘贴代码"和"离开 IDE（例如切标签）"；回放时间线记录代码编辑、运行、光标移动、复制粘贴、离开 IDE 事件；摄像头和音频在会话开启时录制；用 AI Assist 产生的所有 AI 交互留在平台内。文档没有列出盲区，但建议"怀疑 pad 外活动时让候选人共享屏幕"，等于承认默认看不到 pad 外。**HackerRank**（帮助中心和 2025 年博客）：Proctor Mode 是 2025 年 7 月发布后创建的测试才有；每 15 秒截屏并由自动模型判断是否有未授权工具；摄像头里检测手机和平板；规则类检查包括退出全屏、切标签；最终给"高/中"完整性结果；还有桌面应用模式做系统级锁定；声称对未授权 AI 使用和抄袭检测准确率 93%（自报，无独立验证）；"AI 代码行为特征"分三类：编码行为、提交行为、题目特征。Interview Coder 的页面反过来说：HackerRank 里唯一会暴露原生工具的是可选的桌面应用模式（厂商视角，同样未独立验证）。
- 案例与后果：公开的只有厂商博客；没有独立测试，也没有被处罚的具名案例。Blind 上有人说"测试过 CoderPad 没抓到"（D，一条）。
- 正路：把这些功能当作"留下证据"而不是"阻止"：面试里你的编辑过程会被回放，所以一次性粘贴大段代码本身就是信号，而你自己逐步写、边写边说则是最好的证明。
- 证据：CoderPad 文档 https://coderpad.io/resources/docs/cheating-prevention-in-interview/ ；HackerRank Proctor Mode 帮助页 https://hackerrank-knowledge-base.help.usepylon.com/articles/5663779659-proctor-mode ；HackerRank 2025 博客 https://www.hackerrank.com/writing/proctor-mode-vs-secure-mode-hackerrank-detects-chatgpt-ai-cheats-2025 ；Blind 帖子（只见标题，D）https://www.teamblind.com/post/tested-coderpad-against-ai-for-interviews-and-it-didnt-catch-it-04o2t1jd 。

### 4. 延迟和眼动是"信号"不是"证据"：只有厂商和创业公司在用，没有公开的误判率，而且有人明说强候选人被误标
- 等级：C／D
- 类别：—（检测机制）
- 别人在干啥：念稿式回答在公开描述里的表现：停顿后一次性给出结构完整的长答案、目光固定在屏幕某处、答案缺少"我"的取舍。
- 公司怎么查：Ginger（见第 2 条）和 Talview（AI 监考，盯"异常眼动、多人声、背景噪声、隐藏叠加窗口、不自然的语速和打字节奏、前后知识水平不一致"，并转人工复核）把这些做成自动标记；HackerRank 页面称会跟踪眼动、打字模式和设备切换。公开材料里**没有任何误判率或准确率的独立数据**；IEEE 引用的 CalTek 的 Archie Payne 明说检测并不完美，一些强候选人被误标；Talview 说"降低误报"但没给数。
- 案例与后果：没有公开的具名候选人因这类信号被拒的案例。
- 正路：如果你的习惯是想一会儿再说，开头直接说"我想一下"，并把思考出声；这是你最便宜的保险，对真人和对自动标记器都一样。
- 证据：IEEE Spectrum https://spectrum.ieee.org/technical-interview-ai-arms-race ；Talview https://www.talview.com/blog/how-talview-blocks-cluely-cheating-app-in-online-exams-interviews ；HackerRank https://www.hackerrank.com/writing/can-identity-verification-prevent-proxy-interviews 。

### 5. 防御的另一半是改题型：线下轮、协作式代码评审、以及 AI 允许的面试；Meta 2025 年中试点（60 分钟、CoderPad 内置多模型、评分看验证和沟通）
- 等级：B（Meta 的内部通知经 404 Media 报道）／C（试点细节来自 interviewing.io 和博客）
- 类别：—（合法路径）
- 别人在干啥：404 Media 2025-07-29 报道 Meta 内部通知：开发"AI 辅助面试"，称这更接近未来员工的开发环境，并让现有员工自愿参加模拟面试。interviewing.io 的描述：2025-10 起试点，替换 onsite 两轮代码中的一轮；60 分钟、CoderPad 环境内置 AI 助手；题目是可迭代的多文件项目，不是两道算法题；可选模型列表含 GPT-4o mini、GPT-5、Claude Sonnet 4/4.5、Haiku 3.5/4.5、Gemini 2.5 Pro、Llama 4 Maverick；评分维度四项：解题、代码质量、验证、沟通；Meta 官方准备材料说用不用 AI 不影响结果，作者认为实际并非完全如此。推广范围各来源不一致（只后端/运维，还是所有 SWE），不能当事实。Factory 的 Varin Nair（IEEE）说他们评分看规划、指挥 AI、调试、解释。
- 公司怎么查：在这种面试里"有没有用 AI"不再是检测对象，对象变成"你是否审查了 AI 的输出、是否测了、能否解释"。线下轮的做法（Google、Cisco、McKinsey）见第一轮第 13 条。白板和现场轮的防御价值：没有第二块屏幕、没有音频采集、没有叠加窗口，剩下的只有追问。
- 案例与后果：无（合法路径）。
- 正路：如果要面 Meta，准备"带 AI 的面试"：练习用模型生成再逐行审查、自己写测试、说出你否决了模型的哪一处建议。这是公开信息里唯一一个"用 AI 反而加分"的场景。
- 证据：404 Media 2025-07-29 https://www.404media.co/meta-is-going-to-let-job-candidates-use-ai-during-coding-tests/ ；interviewing.io https://interviewing.io/blog/how-to-use-ai-in-meta-s-ai-assisted-coding-interview-with-real-prompts-and-examples ；CoderPad 博客 https://coderpad.io/blog/hiring-developers/ai-in-the-interview-is-not-cheating-it-is-the-job-according-to-meta/ 。

## 二、简历里的隐藏文字与提示词注入

### 6. 筛选系统读的是"抽取出来的文本"，不管颜色；所以白字、1pt 字、页面外文字都会被模型读到，同时也会被抽取层暴露给招聘人员
- 等级：B（arXiv 论文）／C（媒体）
- 类别：灰色偏红（欺骗筛选；被发现通常是被淘汰）
- 别人在干啥：hireEZ 论文（2026，19.7 万份去标识简历，见第一轮第 18 条）补充的机制：简历以 PDF 进来，标准抽取器抽出所有机器可读文字，包括被颜色、极小字号、页外位置或图层藏起来的；筛选器常把它解析成结构化字段（技能、经历）再做关键词或规则匹配，或交给大模型。论文把隐藏内容分类：约 10% 是"指令注入"（含 naive、context ignoring、fake completion、combined 几种），超过 90% 是"数据注入"（隐藏的技能、经历、岗位要求、学历）。第一轮已写明论文没有测量它是否真的影响结果。
- 公司怎么查：论文给出两套已在 hireEZ 生产里用的检测器：**Hybrid Cascade Detector**（第一阶段规则：字号过小、与背景对比度过低、渲染后像素近乎均匀、墨量极低；第二阶段让 LLM 判断被标出的片段是恶意还是无害）；**Visual Discrepancy Analyzer**（视觉语言模型对比渲染页面图像和抽取文本，找"机器读到而人看不到"的文字）。论文自报的估计精度：前者 86.1%、后者 92.7%；误报来源：前者是装饰性的同色文字、转换工具的水印碎片、页眉页脚怪格式；后者主要是模型"幻觉"出不存在的差异（仅后者标记的精度 48.2%）。Duke 的研究（USENIX Security 2026，Built In 转述）：约 1% 简历带隐藏提示。
- 案例与后果：没有公开的具名案例和处罚记录；后果是淘汰，招聘人员在 Built In 里说常直接淘汰。
- 正路：在可见的"技能"和项目描述里放真实关键词，按岗位描述逐条对应。给自己的简历跑一次"全选复制成纯文本"，检查抽出来的文字是否和你看到的一致（比如分栏、表格会让顺序错乱，这是真实会影响筛选的问题）。
- 证据：arXiv 2605.28999 https://arxiv.org/html/2605.28999v1 ；Built In https://builtin.com/articles/hidden-ai-prompts-in-resume ；Duke Pratt https://pratt.duke.edu/news/thwarting-prompt-injection/ 。

### 7. ATS 厂商公开的反欺诈功能盯的是"申请人"（设备、IP、邮箱、电话、身份），不是"简历内容"；对隐藏文字，我没有找到 Greenhouse、Workday、Ashby 任何一家的公开说明
- 等级：C（厂商文档）／D（"没找到"）
- 类别：—（检测机制）
- 别人在干啥：Greenhouse 的 Real Talent（2025-06-03 发布，页面后续更新到 2026-05）称它能识别机器人、虚假申请、批量申请和"欺骗或冒充"的模式，并标出流程里的不一致；引用 Gartner"到 2028 年 25% 的求职者将是假的"（预测，不是实测）和 DOJ"超过 300 家美国公司被冒充求职者盯上"。2026-02 的页面显示与 CLEAR 合作的身份核验已是现行功能：候选人在 MyGreenhouse 里用自拍加证件核验，结果回到招聘团队；Greenhouse 说不存储证件和自拍图像，且这不是背景调查（不查犯罪记录和制裁名单），也不自动晋级或淘汰候选人。Ashby 的欺诈检测（所有套餐，每位候选人 2 个 AI credit）分四类信号：设备、IP、邮箱、电话；仅在提交申请时自动对新申请跑；标记后分为"多信号未审核/标记为欺诈/误报/不确定待观察"，可开 AI 生成的信号摘要；官方文档没提简历内容或隐藏文字。Persona 的集成页写它与 Ashby 和 Workday 有候选人核验集成（Workday 的相关说明只出现在 Persona 页面上，**没有 Workday 自己的声明**）。
- 公司怎么查：所以隐藏文字的识别如果存在，在目前公开资料里只看到 hireEZ 的论文和招聘人员的个人经验（抽取出的纯文本在招聘人员界面可见，一位英国招聘人员只是把字体改黑就看到了，来自 Built In 引用）。
- 案例与后果：无。
- 正路：同第 6 条。
- 证据：Greenhouse 博客 https://www.greenhouse.com/blog/introducing-greenhouse-real-talent ；Greenhouse Real Talent 概览 https://support.greenhouse.io/hc/en-us/articles/45127324799003-Real-Talent-overview ；Greenhouse 身份核验 https://support.greenhouse.io/hc/en-us/articles/40966215931291 ；Ashby 文档 https://docs.ashbyhq.com/candidate-fraud-detection ；Persona 与 Ashby https://withpersona.com/blog/persona-ashby-integration 。

## 三、朝鲜 IT 工人链条

### 8. DOJ 文件描述的完整链条：偷来或租来的身份 → 美国协助者收笔记本 → KVM 远程接入 → 工资打进协助者账户 → 转出境；每一环都有具体数字
- 等级：A
- 类别：红线（联邦刑事案）
- 别人在干啥：**身份**：Chapman 案（DOJ 2025-07-24）涉及 68 个被盗美国人身份，被利用的公司 309 家（含《财富》500 强）；马萨诸塞州案（DOJ 2025-06-30）起诉书称侵害了 80 多名美国人的身份；佐治亚州案里被告向雇主提交的证件混合了真实被盗信息和伪造信息。**协助者和笔记本**：协助者在家收公司发的笔记本，让雇主以为员工在美国；Chapman 2023-10 被搜查时有 90 多台笔记本，每台都有标明公司和对应身份的笔记；另有 49 台寄往海外，包括中朝边境的一座城市。**远程接入**：笔记本接 KVM 开关，境外人员可控制机器；2025-06 的行动在 14 州 21 处搜到约 137 台。**工资**：公司把工资直接存进 Chapman 的美国账户；大量收入以被盗或借用的身份向 IRS 和社保局申报；她接收并伪造以被盗身份命名的工资支票；协助者还开了空壳公司（Hopana Tech LLC、Tony WKJ LLC、Independent Lab LLC）配网站和银行账户，使工作看起来合法；五名美国协助者总共至少拿到 69.6 万美元；资金之后转往境外。**加密货币**：佐治亚案被告被指控盗走约 17.5 万和 74 万美元虚拟币，经 Tornado Cash 混币后进入用化名开的交易所账户。Chapman 案总计非法收入超过 1700 万美元，没收 284,555.92 美元，判 102 个月（Moss 法官）。
- 公司怎么查：见第 9、10、11 条。DOJ 页面没有逐一说明侦破是怎么开始的；Chapman 案由 FBI Phoenix 和 IRS-CI 调查，这条线索（IRS 收到不属于本人的收入）后来出现在 FBI 对个人的提醒里（第 9 条）。
- 案例与后果：见上。法律基础：电信欺诈共谋、加重身份盗窃、洗钱共谋（Chapman）；电汇欺诈和洗钱（佐治亚案）。
- 正路：对求职者的意义只有一条：别接"代收笔记本""借你的身份面试"这类零工（FBI 在 2024、2026 年两份公告里都点名）。
- 证据：DOJ 2025-07-24 https://www.justice.gov/opa/pr/arizona-woman-sentenced-17m-information-technology-worker-fraud-scheme-generated-revenue ；DOJ 2025-06-30（2025-07-03 更新；指控内容，被告推定无罪）https://www.justice.gov/opa/pr/justice-department-announces-coordinated-nationwide-actions-combat-north-korean-remote 。

### 9. FBI 三份公告的雇主指标：从 2024 年的"入职前改地址"，到 2025 年的"重复的简历和电话"，到 2026 年强调"没有任何单一指标可靠"
- 等级：A
- 类别：红线（对象是冒名者）；检测机制
- 别人在干啥：对象是雇主的 HR 和 IT。
- 公司怎么查：**2024-05-16（I-051624-PSA）**，对企业的红旗：入职后、笔记本送到前改地址；异常网络流量、对设备的远程连接、被禁的远程桌面软件；面试中说不清自己在哪、答不上自己的过往；背景里有同行做类似工作的噪声；E-Verify 出错。对个人的红旗：被陌生人在招聘或社交网站邀请做远程、共享账号或"虚拟助理"；有人提出收包裹、分成；收到没有做过的工作的 W-4、1099-NEC 或其他 IRS 表。缓解：入职前、入职和整个雇佣期内都核验身份；用 E-Verify，出错就要求线下或其他可靠核验；培训 HR 和招聘经理；监控地址变更；对第三方人力公司要求并审计其招聘做法。公告并没有明确推荐视频核验。**2025-01-23（I-012325-PSA）**：新增"数据勒索"——工人把公司代码仓库复制到个人账户和个人云；指标：同一账号在短时间内从不同国家的多个 IP 登录；收割凭据和会话 cookie 以便在非公司设备上开工作会话；终端上有可同时多路音视频通话的软件；简历内容或联系方式在不同申请人之间雷同；VoIP 号码和邮箱在不同简历之间复用；入职时改地址或支付平台；声称在非美国院校就读；简历里有错别字和奇怪措辞；面试中使用 AI 或换脸；缓解：最小权限、禁用本地管理员、限制安装远程桌面软件、比对 HR 记录里的重复信息、问开放式问题、尽可能多的招聘和入职步骤当面完成。**2026-10-13（I-101326-PSA）**：FBI 明说无法用单一指标可靠识别，因为与合法远程工作重叠；多个弱信号应汇总再加强审查，不要只依赖封禁名单和姓名过滤，那样会漏掉真正的人，也会错误排除合格申请人和身份被盗的受害者；定期校准以减少误报。2026 年的新点：ITWs 买身份核验服务商的账号来测试偷来的个人信息能否通过核验；对外包给南亚和西非自由职业者代为申请、面试、干活的做法；协助者做的事还包括代做尿检或指纹提交。
- 案例与后果：无（政策文件）。
- 正路：对真人候选人：这些信号里有几条会命中正常人（地址刚搬家、用 Google Voice、非美国院校学历）。FBI 自己说要汇总判断；你能做的是让材料一致：简历地址和证件一致、用真实手机号、LinkedIn 与简历对得上。
- 证据：FBI IC3 2024-05-16 https://www.ic3.gov/PSA/2024/PSA240516 ；2025-01-23 https://www.ic3.gov/PSA/2025/PSA250123 ；2026-10-13 https://www.ic3.gov/PSA/2026/PSA261013 。（CISA 的联合公告本轮没有抓，不在此列。）

### 10. 远程接入工具和设备遥测是入职后最硬的检测面：公开指标点名了 AnyDesk、TeamViewer、RustDesk、IP-KVM（TinyPilot、PiKVM、GL.iNet）、OBS + VDO.Ninja，以及 Google 提到的鼠标抖动软件和特定 VPN
- 等级：A（FBI 2026-10）／B（Google 2024-09、KnowBe4）
- 类别：红线（对象是冒名者）；检测机制
- 别人在干啥：FBI 2026 指标：AnyDesk、TeamViewer、RustDesk、Chrome Remote Desktop、Splashtop Streamer 或 RMM 软件；IP-KVM 设备；用另一台笔记本远程控制公司笔记本；安装与岗位无关的应用；OBS Studio 加 VDO.Ninja 插件；Homebrew；屏幕录像存在个人或副设备上；银行账号、住址、社交账号频繁变更。Google 威胁情报（2024-09-23）：核实公司笔记本被送到并且地理定位在员工声称的地址；入职时核对笔记本序列号；硬件 MFA 强制持有设备；监控一台机器上出现多个远程管理工具（GoToRemote/LogMeIn、Chrome Remote Desktop、AnyDesk、TeamViewer、RustDesk）；审查接入公司基础设施的 VPN（点名 Astrill VPN IP）；监控 Caffeine 这类保持"在线"的鼠标抖动软件；限制 IP-KVM；定期要求远程员工开摄像头抽查；要求使用美国银行账户。KnowBe4 案（2024-07，据其自述和二手报道）：新员工是被盗的美国身份加 AI 修饰的证件照；笔记本寄到"笔记本农场"；设备到手后 EDR 在 2024-07-15 晚检测到可疑活动和恶意软件加载，SOC 联系本人，对方说是在按路由器指南排查网速；公司报告 Mandiant 和 FBI 并解雇。细节（是否阻止了恶意软件、是"第一天"还是数分钟内）各来源不一致。Amazon（第一轮第 11 条）：Bloomberg 报道其靠击键延迟发现一名朝鲜合同工。
- 公司怎么查：就是上面这些；它们说明现代检测靠"设备"而不是"面试"。
- 案例与后果：KnowBe4 的人被解雇，其余见第 8 条。
- 正路：自己用公司笔记本时，别装个人的远程控制软件、别把公司设备连到不属于公司的 KVM；这些会和上述指标同时亮。
- 证据：FBI 2026-10-13 https://www.ic3.gov/PSA/2026/PSA261013 ；Google 2024-09-23 https://cloud.google.com/blog/topics/threat-intelligence/mitigating-dprk-it-worker-threat ；KnowBe4 报道（二手）https://www.techtarget.com/cybersecurity/news/366598834/KnowBe4-catches-North-Korean-hacker-posing-as-IT-employee 、https://securityboulevard.com/2024/07/knowbe4-unknowingly-hires-fake-north-korean-it-worker/ 。

### 11. 公司加的检查是"层层加摩擦"：线上证件和自拍核验（CLEAR、Persona）、E-Verify、公证身份、笔记本地理核对、定期抽查开镜头；但没有一个单点能挡住
- 等级：B
- 类别：—（防御）
- 别人在干啥：Google 建议"入职前提交公证过的身份证明"、背景检查加生物特征比对；Amazon（2025-12 的 LinkedIn 帖）用 AI 模型加人工，看和近 200 个高风险机构的关联、申请异常、地理不一致，再做背调、学历核实、结构化面试；Greenhouse 与 CLEAR 的自拍加证件核验、Ashby 的四类信号（第 7 条）、Persona 的候选人核验（与 Ashby、Workday 等集成）；FBI 2026 年建议：E-Verify、美国护照要求、多种证件或实时身份核验。
- 公司怎么查：FBI 同时给了反向警告：ITWs 买核验服务商的账号来预先测试被盗信息（第 9 条）；Gartner 预测到 2026 年 30% 的企业将不再认为人脸生物识别核验"单独可靠"（HackerRank 页面转述，预测）。所以趋势是"申请时核验 + 入职时核验 + 入职后抽查"的多点组合，而不是更强的单次核验。
- 案例与后果：被拦下的人没有公开后果。
- 正路：真人候选人遇到核验步骤，先看它是否在你给出任何证件之前就说明了用途、保留期和谁能看（Greenhouse 公开说不存证件和自拍图像）；通过后再进行。
- 证据：Google https://cloud.google.com/blog/topics/threat-intelligence/mitigating-dprk-it-worker-threat ；The Register 2025-12-18 https://www.theregister.com/2025/12/18/amazon_blocked_fake_dprk_workers/ ；Greenhouse FAQ https://support.greenhouse.io/hc/en-us/articles/44505045713819-Identity-verification-with-CLEAR-Security-Privacy-FAQ ；FBI 2026 同上。

## 四、代面试与深度伪造候选人

### 12. 公开的案例几乎都是"公司自己讲"：Vidoc Security 两次、Pindrop 一次，以及 Unit 42 的演示说"一个人 70 分钟就能做出能用的实时换脸"
- 等级：C（公司自述和媒体）
- 类别：红线（冒名、欺诈）
- 别人在干啥：**Vidoc Security（波兰）**（Pragmatic Engineer 与 Fortune 2025-04）：第一个可疑候选人声称住在波兰、有华沙大学学历，却不会说波兰语，最终面试时背景故事越来越不可信；第二个与 LinkedIn 低分辨率照片不像，要求把手在脸前挥过时拒绝，面试官结束通话；这次有录像；员工事后怀疑两人是同一个操作者。Pragmatic Engineer 摘要里写"2023 年 2 月首次被盯上"，我认为这个年份不可靠（文章是 2025 年 4 月），**日期以原文为准，我没有核实**。**Pindrop**：自家检测软件在视频面试中标出三个红旗；对一个职位的 300 份档案做深度分析，发现超过 100 份是完全编造的（公司自述）。**波兰某 AI 公司**（Unit 42 转述 Pragmatic Engineer）遇到两名换脸候选人，怀疑是同一操作者。**Unit 42**（2025-04-21）：一名没有图像处理经验的研究员用免费工具、一块 2020 年底买的 GTX 3070，约 70 分钟做出可用的实时换脸（面孔来自 thispersonnotexist.org，最难的是搭虚拟摄像头）。FBI 2025-01 公告也说观察到朝鲜工人在视频面试里使用 AI 和换脸。**Gartner** 预测 2028 年每四份档案有一份是假的（预测，不是实测）。
- 公司怎么查：见第 13 条。
- 案例与后果：没有公开的代面试者被起诉的案例，除了朝鲜工人案里"协助者替人面试"这一项（第 8 条、第 9 条）。第一轮提到的 Gartner 6% 调查没有案例。
- 正路：面试时遇到要求"手挡一下脸"、侧脸或开更高清摄像头，不要当作冒犯；这是对着换脸技术的标准动作。
- 证据：Pragmatic Engineer https://newsletter.pragmaticengineer.com/p/ai-fakers ；Fortune 2025-04-11 https://fortune.com/2025/04/11/job-applicants-deepfake-ai-imposters-how-to-bust-imposters-hiring-managers-hr-leaders/ ；Unit 42 2025-04-21 https://unit42.paloaltonetworks.com/north-korean-synthetic-identity-creation/ ；FBI 2025-01-23 https://www.ic3.gov/PSA/2025/PSA250123 。

### 13. 核验步骤：开摄像头加录像（经同意）、证件加活体加人脸比对、对比筛选环节和面试环节是不是同一个人、被换脸时的"遮挡测试"，以及入职前线下见面；"手在脸前挥一下"这条建议的有效期很短
- 等级：C
- 类别：—（检测机制）
- 别人在干啥：对象是面试环节。
- 公司怎么查：Unit 42（2025-04）：所有面试开摄像头并（经同意）录制；证件真伪检查、活体检测、证件与面试者匹配；训练招聘人员看不自然的眼动、光线、音画不同步；要求转脸、手靠近脸、快速转头；安全团队查申请 IP 是否来自匿名化基础设施、电话是否 VoIP、在受管设备上屏蔽虚拟摄像头软件；限制新员工权限直到核验节点；报告里说遮挡是最有效的破坏手段，但也说换脸缺陷"正在迅速减少"。后续的 Register 报道（2026-02，转述创业公司 CEO，引在 Amazon 报道的检索结果里，我没有抓原文）说"让候选人手在脸前挥一挥"这个老办法已经不够，现代换脸软件能处理；所以 2025 年的建议到 2026 年已过时的可能性很大。HackerRank 页面：证件扫描加人脸比对加活体加数字签名；"筛选到面试的同一人匹配"——拿面试视频和之前技术筛选的数据比；设备切换监测、屏幕截图回放、事件响应预案。Karat：录像、去背景滤镜、核验手势。法律风险（Foley，2022-04）：面试前就索要带照片证件，可能引起年龄、国籍歧视主张，以及 DOJ IER 对"文件做法"的指控（8 U.S.C. § 1324b）；建议经同意截图面试者；录用后再要证件；并提前解释目的。
- 案例与后果：无。
- 正路：真人候选人的正路是"让核验顺利"：灯光均匀、脸不要被遮、网络稳定；被要求出示证件时，问是在录用后还是面试前（Foley 的法律观点是应在录用后）；你有权问用途和保留期。
- 证据：Unit 42 https://unit42.paloaltonetworks.com/north-korean-synthetic-identity-creation/ ；HackerRank https://www.hackerrank.com/writing/can-identity-verification-prevent-proxy-interviews ；Karat https://karat.com/detect-ai-use-technical-interviews/ ；Foley 2022-04-04 https://www.foley.com/insights/publications/2022/04/imposter-interviewers-new-employee-not-same-person/ ；The Register 2026-02-01 https://www.theregister.com/2026/02/01/ai_security_startup_ceo_posts/ （只见检索摘要，D）。

## 五、背调细节

### 14. 背调比对的字段很窄：雇主名、起止日期、职称；"离职原因"和"是否可重新聘用"通常查不到，除非前雇主愿意给且有书面同意
- 等级：C
- 类别：灰色（几个月的日期误差）／红线（编造雇主或职称）
- 别人在干啥：对象是背调环节的求职者。
- 公司怎么查：**Checkr**（官方博客）：雇佣验证比对简历上的雇主名、日期、职称，"不包括离职情形"；离职细节"只有前雇主愿意时才会出现"；失败的典型形式是日期或职称不符。**The Work Number**（Equifax 规格表）：返回"雇主名、任期、职称、总收入（税前）"，实时。Round Rock 市政府一份员工流程单列出开始/结束日期、"rehire accommodation"字段、总任期、"as of"时间戳，并区分基本薪资和可变薪资——这是我找到的唯一提到 rehire 字段的材料，且没说它是不是"是否可重新聘用"的二元标记。Penn State HR 的 FAQ（搜索摘要，抓取被拒，D）把"重新聘用的可能性"列在 The Work Number 不适用的用途里。**Berklee** 的政策：通常只确认任职日期、职位和离职时薪资；"如可能"还包括直属上司姓名和是否可重新聘用；**阿肯色州**人事规则：离职类型和可重新聘用资格，只有经员工书面同意才能披露。SHRM 提醒：很多公司要求把参考请求转给 HR，HR 只确认日期和职位，但雇主也常绕过中立政策直接打电话给上司。**所以公开资料里没有"Big Tech 的背调一定会查是否可重新聘用"的证据**；它更像是手动验证时可能多出的一栏，取决于前雇主政策。第一轮第 4 条已写的 HireRight 经 The Work Number 取数、查不到才要工资单或 W-2，是同一条链。
- 案例与后果：见第一轮第 5、6 条；2025-12 至 2026-02 的 Tucker 案（HireRight 先因姓名错误验证失败，修正后仍标出多条雇佣日期偏差超过六个月，offer 被搁置；HireRight 的回应是候选人在决定前有机会审阅和争议）。
- 正路：简历日期写到月份，并拿最近的工资单或 W-2 对一遍；职称写系统里的正式职称，括号里写实际职责；前雇主已改名或被收购就提前告诉招聘专员；如果离职不体面，只写可验证的事实（起止月、职称），不要在简历或表格里写别人无法证实的离职原因。
- 证据：Checkr https://checkr.com/blog/failed-background-check-after-job-offer ；Equifax 页面 https://theworknumber.com/solutions/industries/pre-employment-verification ；Round Rock 流程单（搜索摘要）https://employees.roundrocktexas.gov/wp-content/uploads/2026/09/Enterprise-ERP-Equifax-Back-End-Process-Flyer.pdf ；Berklee https://www.berklee.edu/211-employment-verifications-and-professional-references ；阿肯色 https://sas.arkansas.gov/wp-content/uploads/12-Reference-Checks-8.5.2025.pdf ；SHRM https://www.shrm.org/in/topics-tools/employment-law-compliance/job-references-can-misleading ；Yahoo Finance（Tucker 案）https://finance.yahoo.com/news/just-cried-screamed-single-mom-233000937.html 。

### 15. The Work Number 怎么返回数据：雇主和工资处理方按发薪周期报送，验证方实时取数，你自己能免费拿到"谁查过你"的记录，也能冻结
- 等级：B（CFPB 页面）／C（Equifax 产品页）
- 类别：—（机制）
- 别人在干啥：对象是被验证的员工。
- 公司怎么查：Equifax 页面："4.88M+ 雇主直接提供数据"，规格是"实时/即时"；Equifax 在另一处材料里说有 1.46 亿条活跃雇佣记录、250 万以上雇主（搜索摘要），而 2022 年 Business Insider 报道的是约 1.05 亿工人，口径不同，我不能判断哪个是现行数字。CFPB 的公司名单页（最后修改 2025-01-30）：个人可通过网站或电话申请免费报告；要求提供免费年度报告的公司须在收到请求后 15 天内提供；可以向 The Work Number 和数据提供方争议；公司会应请求冻结你的消费者报告。Equifax 说员工可以在 employees.theworknumber.com 随时看自己的"Employment Data Report"，里面含每次验证请求的记录（搜索摘要，谁查了你的数据）。覆盖缺口：只有愿意报送的雇主；第一轮和二手博客说合同工（1099）收入常看不到，**这是二手说法，没有独立证实（D）**。
- 案例与后果：见第 17 条 Equifax 案；第一轮第 4 条。
- 正路：想知道新雇主会看到什么，就在背调前自己申请一份报告，核对雇主名、起止月、职称；发现错误按第 16 条的流程争议，并同时通知前雇主的 HR 改源数据（否则会反复出现）。
- 证据：CFPB https://consumerfinance.gov/consumer-tools/credit-reports-and-scores/consumer-reporting-companies/companies-list/work-number ；Equifax https://theworknumber.com/solutions/industries/pre-employment-verification ；Business Insider 经 tech.co 转述 https://tech.co/news/equifax-fires-overemployed-second-job 。

### 16. FCRA 给候选人的权利：事前书面通知加授权、不利决定前给你报告副本和权利摘要、不利决定后 60 天内可要免费副本、对错误可争议并要求 30 天内重查；"解释"本身不是法定权利
- 等级：A（FTC 指南、法院判决）
- 类别：—（合法路径）
- 别人在干啥：对象是被背调的候选人。
- 公司怎么查：（不是检测，是约束雇主）。**FTC 雇主指南**：取报告前必须单独书面通知（不能塞在申请表里）并得到书面许可；不利决定前必须给报告副本和《FCRA 权利摘要》；决定后必须通知（可口头、书面或电子），内容含报告公司的名称地址电话、报告公司没做决定也说不出具体原因、你有权争议并在 60 天内要免费副本。**等待期**：法条没规定；FTC 1997 年的 Weisberg 咨询意见说五个工作日"看似合理"，视情况而定，所以不存在一个法定的"15 天"。**重查**：第 611 条，报告公司收到争议后 30 天内免费重查，你在期间补充材料可延长最多 15 天；若发现不准或不能核实，要删除或修改。**判例**：第八巡回法院 2022-05-03（SC Data Center 案，SHRM 2022-05-24 报道）：FCRA 不赋予"对准确的负面信息进行申辩"的权利；雇主技术上违反了"撤销前给副本"的义务但仍胜诉，且原告因无具体损害而没有诉讼资格；其他巡回法院结论不同。**Checkr** 的流程：预不利通知里写明可能影响决定的信息和回复期限；在候选人门户点"File a dispute"；信息准确时用"candidate stories"工具补充说明。
- 案例与后果：Allied Universal、Lowe's 等被诉的案例（HCA 杂志，我只见到标题，未抓）；上面的 8th Cir. 案。
- 正路：收到预不利通知后：①当天要求报告副本（如果没给）；②逐项标出错误（姓名、日期、职称）；③同时向报告公司（争议）和雇主招聘专员（书面，附工资单、W-2、前雇主 HR 邮件）；④写明截止日期；⑤保留所有邮件。真正违规的编造不能靠这条路救，这条只救数据错误。
- 证据：FTC https://www.ftc.gov/business-guidance/resources/using-consumer-reports-what-employers-need-know ；FTC Weisberg 1997 https://www.ftc.gov/legal-library/browse/advisory-opinions/advisory-opinion-weisberg-06-27-97 ；FCRA 全文（2018-09 修订）https://www.ftc.gov/system/files/documents/statutes/fair-credit-reporting-act/545a_fair-credit-reporting-act-0918.pdf ；SHRM 2022-05-24 https://www.shrm.org/mena/topics-tools/news/talent-acquisition/court-rules-job-applicants-dont-right-to-explain-accurate-background-checks-fcra ；Checkr https://checkr.com/blog/failed-background-check-after-job-offer 。法条查证日期 2026-11-29，使用前请再核原文。

### 17. 大公司背调的时间：没有任何一家公开官方时间表；匿名帖说通常在你接受 offer 之后启动，几天到两个月都有，常拖后入职日期
- 等级：D（Blind、Levels.fyi 论坛，一手匿名）；Checkr 的速度数字是 C
- 类别：—
- 别人在干啥：对象是接受 offer 之后到入职之前的阶段。
- 公司怎么查：Levels.fyi 评论说 FAANG 一般在接受 offer 后启动背调（有人说 TikTok 会在 offer 之前，且这是"听说"）；Blind 一条说加州 3 天、另一条说华盛顿州因法院记录拖 2 个月以上；有人说背调未完成会推迟入职；一位 Google 候选人（只见标题和摘要，抓取 402）说 offer 在雇佣史不一致被问到之后被撤。Checkr 说"快速验证"1–3 分钟，人工录入 2–7 天。我没有找到 Google、Meta、Amazon、Apple 各自的背调供应商或流程文档；第一轮也写了同样的缺口。
- 案例与后果：见第 14、16 条。
- 正路：在接受 offer 时直接问招聘专员：背调什么时候开始、查哪些（雇佣几年、学历、犯罪记录、信用）、谁出报告、在背调完成前能不能提辞职（不能的话就等）。这是正常问题，不会让 offer 变差。
- 证据：Levels.fyi 讨论 https://www.levels.fyi/community/thread/iEQ9Vx/fang-background-check-before-written-offer ；Blind（搜索摘要）https://www.teamblind.com/post/google-offer-rescinded-after-background-check-looking-for-advice-on-future-opportunities-c2k8qrhl ；Checkr https://checkr.com/blog/failed-background-check-after-job-offer 。

## 六、双份工作（overemployment）的检测

### 18. The Work Number 是唯一有产品页的"同时在职"检测：Equifax 自己的 Work Inform 是入职后滚动筛查，需要员工同意，覆盖只限报送数据的雇主
- 等级：B（2022 案）／C（产品页）
- 类别：红线（违反公司兼职政策）／灰色（政策允许的副业）
- 别人在干啥：Equifax 2022：查了 1,000 多名员工和合同工的发薪周期重叠，找到 25 人有副业，解雇 24 人（BI 2022-10-17，tech.co 转述；第 25 人的结局没有报道）。第一轮写的"VPN 每周少于 13 小时被标记"和"CEO 的话"这一轮没在 tech.co 页面里找到，请当未证实；tech.co 引用的只有一位匿名员工对 Insider 的话。
- 公司怎么查：**Talent Report Work Inform**（Equifax 产品页）：对员工做"滚动的入职后筛查"，"自动化的定期报告"显示员工是否只在你的组织就业；页面说雇主需要 FCRA 下的正当商业需求和员工同意；页面没写触发规则、字段、频率。Equifax 2023-07-12 的博客建议雇主建立明确政策：定义过度就业，是否包括无薪工作；兼职审批流程；保密、知识产权、竞业和利益冲突；披露要求；工作时间内禁止副业。博客没有说检测原理，也没有覆盖率和准确率。
- 案例与后果：24 人被解雇（违反行为准则和外部工作政策）；其余见第一轮。
- 正路：看你公司的"外部工作"政策，该披露就披露，把"不冲突、不用公司设备、不占工作时间"写进书面申请；先问再做，比事后解释便宜得多。
- 证据：Equifax 产品页 https://workforce.equifax.com/solutions/talent-report-work-inform ；Equifax 博客 2023-07-12 https://workforce.equifax.com/all-blogs/-/post/the-impact-of-overemployment-and-moonlighting-on-businesses-and-steps-to-help-arrive-at-a-strategy ；tech.co 2022-10-17 https://tech.co/news/equifax-fires-overemployed-second-job 。

### 19. 设备遥测和会议规律能暴露"重叠工时"，但公开的只是监控软件厂商的博客；DLP 本身看不到"一份没有数据外泄的第二份工作"，真正抓到人的案例多来自人与人之间的信息互通
- 等级：D（厂商博客）／B（Parekh 案的媒体报道）
- 类别：红线（违反政策时）
- 别人在干啥：Soham Parekh（2025-07，Fortune、NBC、TechCrunch、BI）：Playground AI 的 CEO Suhail Doshi 公开说他同时在 3–4 家创业公司；他说自己在美国，Doshi 用 IP 日志器发现在孟买；几位创始人对口径，Synthesia 说被解雇的部分原因是怀疑他有别的工作；有创始人从 GitHub 活动和"病假"日期里发现不对。他自述 2022 年起因经济压力开始，最多同时四份；其他报道五六份，追踪网站说 19 到 34 份（未证实）。
- 公司怎么查：Time Doctor、HiveDesk 等监控软件的博客（2026，厂商）列出的信号：键盘鼠标记录显示两台设备的工时重叠；视频会议工具里同一时间反复缺席或取消的会议；IT 安全工具标出登录地点不一致、个人设备同时登公司账号；截屏缺口、闲置、锁屏；这些没有独立验证。Cloud Security Alliance 转载的 Above Security 文章说：占用公司工时做第二份全职"没有数据移动，所以不会触发"DLP。我查了 Proofpoint、CrowdStrike、DTEX 的页面，没有一家提到副业检测；CrowdStrike 的内部风险页面确实把 HR 事件（Workday 的离职事件）接进来，说明 HR 数据是更自然的钩子，但它没说涵盖第二份工作。其他公开案例：Metrickal 的联合创始人用跟踪软件加上一名秘鲁员工开始拒绝平常会接的班次，才起疑并解雇（Bored Panda 转述，D）。Google 对朝鲜工人的建议里也有鼠标抖动软件监控（第 10 条）。徽章数据怎么用：Amazon 把刷卡时长做进 RTO 看板，见 `on-the-job.md`。
- 案例与后果：Parekh 在被曝光后被多家公司解雇，之后进了新公司；无诉讼。
- 正路：想做副业的合法做法：看公司政策、书面申请、避开同行业客户；如果是为了收入，晋升和跳槽是更便宜的路径。
- 证据：Fortune 2025-07-04 https://fortune.com/2025/07/04/soham-parekh-engineer-multiple-jobs-suhail-doshi/ ；NBC https://www.nbcnews.com/tech/internet/man-goes-viral-working-four-startups-time-rcna216890 ；Time Doctor https://www.timedoctor.com/blog/overemployed/ ；CSA https://cloudsecurityalliance.org/articles/dlp-and-ueba-are-asking-the-wrong-insider-risk-questions ；CrowdStrike https://www.crowdstrike.com/en-us/blog/exposing-insider-threats-through-data-protection-identity-hr-context/ ；Bored Panda https://boredpanda.com/boss-defends-firing-remote-employee-catching-working-second-job 。

## 没查到的（下一轮补）

- Cluely 官方文档对"隐身"原理的自述，以及任何一家面试平台对 Cluely 的独立测试：只有竞品和评测博客；没有独立技术分析。
- CISA 联合公告原文（2022、2023 的两份，及 2025 的更新）；Treasury OFAC 2025 的朝鲜 IT 工人制裁公告里的指标清单。
- Workday 自己对虚假申请人和隐藏文字的声明；Greenhouse、Ashby 对隐藏提示的公开表态。
- Google、Meta、Amazon、Apple 各自的背调供应商和时间；Work Number 的官方字段规格和样例报告（本轮 PDF 产品单读不出文字）；Equifax 对"是否可重新聘用"字段的官方说明。
- Equifax 2022 案里"VPN 阈值"的原始出处（BI 原文是付费墙，tech.co 转述没有）。
- Vidoc Security 两次事件的精确日期（Pragmatic Engineer 原文和 Vidoc 自己的 LinkedIn 视频）。
- 真正的"代面试者被起诉"的非朝鲜案例，以及雇主因"被查出第二份全职"提起诉讼的民事案例。
