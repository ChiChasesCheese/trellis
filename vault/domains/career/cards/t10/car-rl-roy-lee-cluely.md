---
id: car-rl-roy-lee-cluely
node: t10.ai-interview-cheating
type: qa
step: 3
tags: [禁区]
---
## Q
**Interview Coder & Cluely · 公开炫耀作弊的下场**｜禁区 · 红线 · B

Roy Lee 公开说自己在 Amazon 面试里用了工具，后来还融了资。这说明「作弊也没事」吗？

## A
**结论：** 不能这么读。做工具本身合法；但他个人付出了学校停学的代价，offer 结果各方说法冲突；他后来融到了钱，融资的是工具公司。

**别人在干啥：** Roy Lee 在 Columbia 期间与 Neel Shanmugam 做了 Interview Coder（遮挡式「提词器」）；他在 2024 年初的 LinkedIn 帖子里说在 Amazon 面试中用过。公司 2025-04 改名 Cluely，起初宣传「帮你在任何事上作弊」，2025-06 前网站上与面试作弊相关的字眼都被删除。融资：种子轮 530 万美元，a16z 领投的 A 轮 1500 万美元（至 2025-06）。2026-03 他承认之前对 TechCrunch 说的 700 万美元年度经常性收入（ARR）是不实的。Validia 的 Truely 等对手产品专做检测。

**怎么运作：** 这类工具厂商和评测文章自己描述的原理是三块，全是自报，没有独立测试：
- 读屏：Cluely 用 OCR（光学字符识别，把屏幕图像转成文字）读题；Interview Coder 页面（2026-06-05）说读取屏幕上的题目，用 Claude Sonnet 4.6 生成解答和解释，页面没提音频。
- 听音：评测文章说 Cluely 把系统音频转成文字，和屏幕文字一起送进大模型，答案叠在当前窗口上。
- 隐身：说自己是原生桌面应用，窗口被排除在屏幕采集之外。Interview Coder 标题写「100% Undetectable」，正文又说不声称在所有平台和配置下都查不到；「靠 GPU 底层渲染隐身」找不到独立技术来源，视为未证实。「对 Zoom、Meet、Teams 隐身」是付费附加项，来源是评测博客（多为竞品）。

**公司怎么查：** Amazon 发言人立场：候选人不得使用 GenAI 等未授权工具。每一块对应的防御落在行为和线下，而不是「发现软件」：读屏对着面试官追问（让你解释代码为什么这样写）；听音对着响应延迟和念稿式语速；隐身窗口意味着面试平台只能看到浏览器内部事件，看不到桌面。检测细节见 `car-rl-ai-cheating-prevalence`、`car-rl-platform-detection`、`car-rl-mech-latency-gaze`。

**案例与后果：**
- Columbia 先给学术察看，再停学一年（至 2026-05）；Business Insider 说停学是因为分享了纪律材料，而非做工具本身。
- Amazon offer 的结果各方冲突：NBC 说他自称拒绝了 Amazon，并说其他几家在他公开发帖后撤了 offer；Wikipedia 写 Amazon 撤销了 offer。没能调和。

**正路：** 不要把作弊当品牌。想表达「LeetCode 面试过时」，合法渠道是选 Meta 那类允许 AI 的试点轮次，或反馈给公司。

**边界：** 一个特例，不能外推到普通候选人；offer 结果不明。工具原理部分是厂商和评测博客的自述（C／D），其中 8.3 万用户数据泄露只见于单一评测（D）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 B：NBC https://www.nbcnews.com/tech/tech-news/columbia-university-student-trolls-big-tech-ai-tool-job-applications-rcna198454 ；Wikipedia https://en.wikipedia.org/wiki/Roy_Lee_(entrepreneur) ；OECD AI 事件库 https://oecd.ai/en/incidents/2025-03-27-807e ；Interview Coder 页面 https://www.interviewcoder.co/blog/hackerrank-coderpad-ai-detection （厂商自述，C）；Analytics Vidhya 2025-04 https://www.analyticsvidhya.com/blog/2025/04/cluely-ai/ ；tl;dv 评测 https://tldv.io/blog/cluely-review/

</details>
