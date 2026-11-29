---
id: car-rl-platform-detection
node: t10.ai-interview-cheating
type: qa
step: 5
tags: [禁区]
---
## Q
**Platform detection · 平台能检测到屏幕外的 AI 吗**｜禁区 · 灰色 · D

作弊工具宣传「对屏幕共享不可见」，HackerRank 和 CoderPad 能不能检测到？

## A
**结论：** 公开的只有厂商博客，没有独立测试，「能完全检测」和「完全检测不到」都不要信。

**别人在干啥：** 作弊工具的卖点是对屏幕共享不可见。

**公司怎么查：** 读到的说法：HackerRank 桌面应用模式读取进程特征并关闭疑似工具，记录标签切换；CoderPad 标记某些快捷键；Talview 等监考厂商说用锁定浏览器；Proctor360 主张从音频和行为信号入手。这些来自竞品博客（Final Round AI、Linkjob、Talview），没有 HackerRank 或 CoderPad 官方文档，也没有眼动检测的任何来源。眼动和延迟信号里，只找到击键延迟（Amazon 在朝鲜案里用，见 `car-rl-amazon-dprk-screening`），没有候选人作弊场景的来源。

**案例与后果：** 无独立测试数据。

**正路：** 不要赌检测。检测靠的更多是面试官追问（见 `car-rl-ai-cheating-prevalence`），工具只是辅助。

**边界：** 全部来自厂商和竞品，等级 D；功能可能随版本变化。

<details class="pt" markdown="1"><summary>出处</summary>

证据 D（均为厂商）：Final Round AI https://www.finalroundai.com/blog/can-cluely-be-detected ；Talview https://www.talview.com/blog/how-talview-blocks-cluely-cheating-app-in-online-exams-interviews ；Proctor360 https://proctor360.com/blog/ai-proctoring-online-hiring-exams

</details>
