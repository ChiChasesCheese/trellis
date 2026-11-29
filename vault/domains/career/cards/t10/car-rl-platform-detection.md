---
id: car-rl-platform-detection
node: t10.ai-interview-cheating
type: qa
step: 5
tags: [禁区]
---
## Q
**Platform detection · 平台能检测到屏幕外的 AI 吗**｜禁区 · 灰色 · C

作弊工具宣传「对屏幕共享不可见」，HackerRank 和 CoderPad 官方文档里到底写了能看到什么、看不到什么？

## A
**结论：** 两家都只公开了「留下证据」的功能（粘贴、切标签、截屏、回放），都没有说能看到桌面上有什么（HackerRank 另有可选的桌面应用模式，公开说明只写到「系统级锁定」）；准确率是厂商自报，没有独立测试，「能完全检测」和「完全检测不到」都不要信。

**别人在干啥：** 作弊工具的卖点是对屏幕共享不可见（原理见 `car-rl-roy-lee-cluely`）。

**怎么运作：** 两家的防线都建在「平台自己能看到的东西」上：
- 推测：在默认的浏览器模式下，平台看得到的是浏览器里发生的事（编辑器、标签页、摄像头），看不到桌面；CoderPad 文档建议怀疑时让人共享屏幕，是这个推测的唯一旁证。
- 所以功能做成记录和回放，而不是「发现软件」；是否算作弊，由人看回放后判断。

**公司怎么查：**

| 平台 | 公开的功能 | 来源性质 |
|---|---|---|
| CoderPad | 实时提示面试官「从外部粘贴代码」和「离开 IDE（如切标签）」；回放时间线记录编辑、运行、光标移动、复制粘贴、离开 IDE；会话开启时录摄像头和音频；AI Assist 里的交互留在平台内。文档没列盲区，但建议怀疑 pad 外活动时让候选人共享屏幕，等于承认默认看不到 pad 外 | 官方文档 |
| HackerRank | Proctor Mode（2025-07 发布后创建的测试才有）每 15 秒截屏，由模型判断是否有未授权工具；摄像头里检测手机和平板；规则检查含退出全屏、切标签；结果给「高／中」完整性等级；另有桌面应用模式做系统级锁定；「AI 代码行为特征」分编码行为、提交行为、题目特征三类；自称对未授权 AI 和抄袭的检测准确率 93% | 帮助中心和厂商博客，准确率自报 |

Interview Coder 的页面反过来说：HackerRank 里唯一会暴露原生工具的是可选的桌面应用模式（厂商视角，同样没有独立验证）。眼动和延迟这类信号见 `car-rl-mech-latency-gaze`；Amazon 用击键延迟发现朝鲜合同工的案例见 `car-rl-amazon-dprk-screening`。

**案例与后果：** 没有独立测试，也没有被处罚的具名案例。Blind 上有人说「测试过 CoderPad 没抓到」（一条，D）。

**正路：** 把这些功能理解成「你的编辑过程会被回放」：一次性粘贴大段代码本身就是信号；逐步写、边写边说，是最好的证明。检测更多靠面试官追问（见 `car-rl-ai-cheating-prevalence`）。

**边界：** CoderPad 一栏来自官方文档，HackerRank 的 93% 和各厂商的「检测不到」都是自报；Blind 一条无法核实；功能随版本变化。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C（官方文档和厂商博客，准确率自报）：CoderPad 文档 https://coderpad.io/resources/docs/cheating-prevention-in-interview/ ；HackerRank Proctor Mode 帮助页 https://hackerrank-knowledge-base.help.usepylon.com/articles/5663779659-proctor-mode ；HackerRank 2025 博客 https://www.hackerrank.com/writing/proctor-mode-vs-secure-mode-hackerrank-detects-chatgpt-ai-cheats-2025 ；Interview Coder 页面 https://www.interviewcoder.co/blog/hackerrank-coderpad-ai-detection ；Blind（只见标题，D）https://www.teamblind.com/post/tested-coderpad-against-ai-for-interviews-and-it-didnt-catch-it-04o2t1jd ；此前的竞品博客：Final Round AI https://www.finalroundai.com/blog/can-cluely-be-detected ；Talview https://www.talview.com/blog/how-talview-blocks-cluely-cheating-app-in-online-exams-interviews ；Proctor360 https://proctor360.com/blog/ai-proctoring-online-hiring-exams

</details>
