---
id: car-rl-mech-deepfake-verification
node: t10.fake-identities-proxy-interviews
type: qa
step: 32
tags: [禁区]
---
## Q
**Interview identity checks · 面试里的身份核验**｜禁区 · 红线 · C

面试官突然让你把手在脸前挥一下，或者要你出示证件。这是怀疑你吗？这些核验有用吗，合法吗？

## A
**结论：** 这是对着换脸技术的标准动作，不是针对你；但「手在脸前挥一下」这条建议有效期很短，2026 年已有报道说它不够了；面试前就索要证件还有法律风险。

**别人在干啥：** 对象是面试环节的所有候选人；冒名手法见 `car-rl-proxy-interview-deepfake`。

**怎么运作：** 核验分层：先让面试可追溯，再核对「人」和「证件」，最后看筛选环节和面试环节是不是同一个人。

```mermaid
flowchart TD
  A["开摄像头<br/>经同意录像"] --> B["证件 活体<br/>人脸比对"]
  B --> C["筛选与面试<br/>是同一人吗"]
  C --> D["入职前线下见面"]
```

**公司怎么查：**
- Unit 42（2025-04）：所有面试开摄像头并（经同意）录制；证件真伪检查、活体检测（确认是活人而不是图像）、证件与面试者匹配；训练招聘人员看不自然的眼动、光线、音画不同步；要求转脸、手靠近脸、快速转头；安全团队查申请 IP 是否来自匿名化基础设施、电话是否 VoIP、在受管设备上屏蔽虚拟摄像头软件；限制新员工权限直到核验节点。报告说遮挡是最有效的破坏手段，也说换脸缺陷「正在迅速减少」。
- HackerRank 页面：证件扫描加人脸比对加活体加数字签名；拿面试视频和之前技术筛选的数据比；设备切换监测、屏幕截图回放、事件响应预案。
- Karat：录像、去背景滤镜、核验手势。

**冲突：** Vidoc 一案里面试官让对方把手在脸前挥过；Register（2026-02，转述一位创业公司 CEO，我只见到检索摘要，D）说这个老办法已经不够，现代换脸软件能处理。所以 2025 年的建议到 2026 年很可能已经过时。

**案例与后果：** 无。

**法律风险（Foley，2022-04）：** 面试前就索要带照片的证件，可能引起年龄、国籍歧视的主张，以及 DOJ IER（司法部移民相关不公平就业行为办公室）对「文件做法」的指控（8 U.S.C. § 1324b）。建议经同意截图面试者；录用后再要证件；并提前解释目的。

**正路：** 让核验顺利：灯光均匀、脸不被遮、网络稳定。被要求出示证件时问清楚是录用后还是面试前（Foley 的法律观点是应在录用后），你有权问用途和保留期。被要求挡脸、侧脸或开更高清摄像头，不要当作冒犯。

**边界：** 全部来自厂商和单一法律观点（C）；Foley 的法律观点只读到文章，没读法条或判例原文，检查日期 2026-11-29，不是法律意见；「手在脸前挥」的失效只有二手摘要（D）。

<details class="pt" markdown="1"><summary>出处</summary>

证据 C／D：Unit 42 https://unit42.paloaltonetworks.com/north-korean-synthetic-identity-creation/ ；HackerRank https://www.hackerrank.com/writing/can-identity-verification-prevent-proxy-interviews ；Karat https://karat.com/detect-ai-use-technical-interviews/ ；Foley 2022-04-04 https://www.foley.com/insights/publications/2022/04/imposter-interviewers-new-employee-not-same-person/ ；The Register 2026-02-01（只见检索摘要，D）https://www.theregister.com/2026/02/01/ai_security_startup_ceo_posts/

</details>
