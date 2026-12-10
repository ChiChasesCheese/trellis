---
id: car-rl-mech-ats-fraud-signals
node: t10.resume-prompt-injection-ats
type: qa
step: 30
tags: [禁区]
---
## Q
**ATS fraud detection · 招聘系统的反欺诈盯的是什么**｜禁区 · 灰色 · C

Greenhouse、Ashby 这些 ATS（招聘管理系统）都在宣传「虚假申请人检测」。它们查的是简历里的隐藏文字，还是别的？

## A
**结论：** 公开的功能盯的是「申请人」（设备、IP、邮箱、电话、身份），不是「简历内容」；对隐藏文字，没有找到 Greenhouse、Workday、Ashby 任何一家的公开说明。

**别人在干啥：** 这些功能针对机器人投递、批量申请和冒充的求职者。Greenhouse Real Talent 引用 Gartner「到 2028 年 25% 的求职者将是假的」（预测，不是实测）和 DOJ「超过 300 家美国公司被冒充求职者盯上」。

**怎么运作：**

| 系统 | 公开的做法 |
|---|---|
| Greenhouse Real Talent（2025-06-03 发布） | 识别机器人、虚假申请、批量申请和「欺骗或冒充」的模式，标出流程里的不一致 |
| Greenhouse 与 CLEAR 合作的身份核验（2026-02 页面已是现行功能） | 候选人在 MyGreenhouse 里用自拍加证件核验，结果回到招聘团队；Greenhouse 说不存储证件和自拍图像，这不是背景调查（不查犯罪记录和制裁名单），也不自动晋级或淘汰候选人 |
| Ashby 欺诈检测（所有套餐，每位候选人 2 个 AI credit） | 四类信号：设备、IP、邮箱、电话；只在提交申请时自动对新申请运行；标记后分为「多信号未审核／标记为欺诈／误报／不确定待观察」，可开 AI 生成的信号摘要 |
| Persona（身份核验厂商） | 集成页写与 Ashby、Workday 有候选人核验集成；Workday 一侧没有它自己的声明 |

**公司怎么查：** 如果隐藏文字有人识别，公开资料里只看到 hireEZ 的论文（见 `car-rl-resume-hidden-prompts`）和招聘人员的个人经验：抽取出的纯文本在招聘人员界面可见，一位英国招聘人员只是把字体改黑就看到了（Built In 引用）。Ashby 官方文档没提简历内容或隐藏文字。

```mermaid
flowchart TD
  A["提交申请"] --> B["设备 IP<br/>邮箱 电话"]
  B -->|多信号| C["标记待审"]
  A --> D["自拍加证件"]
  D --> E["结果给招聘团队"]
  C --> F["人工判断"]
```

**案例与后果：** 无。

**正路：** 遇到身份核验步骤，先看它在你交出证件之前有没有说明用途、保留期、谁能看（Greenhouse 公开说不存证件和自拍图像）；说清楚了再做。简历内容的正路同 `car-rl-resume-hidden-prompts`。

**边界：** 厂商文档（C）；Workday 一栏只来自 Persona 页面；「没找到公开说明」不等于没有这类检测。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C（厂商文档）／D（「没找到」）：Greenhouse https://www.greenhouse.com/blog/introducing-greenhouse-real-talent ；Real Talent 概览 https://support.greenhouse.io/hc/en-us/articles/45127324799003-Real-Talent-overview ；身份核验 https://support.greenhouse.io/hc/en-us/articles/40966215931291 ；Ashby https://docs.ashbyhq.com/candidate-fraud-detection ；Persona https://withpersona.com/blog/persona-ashby-integration ；Built In https://builtin.com/articles/hidden-ai-prompts-in-resume

</details>
