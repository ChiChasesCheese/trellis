---
id: car-rl-mech-dprk-device-telemetry
node: t10.fake-identities-proxy-interviews
type: qa
step: 31
tags: [禁区]
---
## Q
**Device telemetry · 入职后靠设备数据识别冒名者**｜禁区 · 红线 · A／B

公司笔记本寄出去之后，雇主是靠什么发现屏幕另一头不是本人的？

## A
**结论：** 现代检测靠设备而不是面试：公开的指标点名了远程控制软件、IP-KVM、地理定位和序列号核对，以及保持在线状态的软件。

**别人在干啥：** 对象是冒名者；链条见 `car-rl-dprk-it-workers`。

**公司怎么查：**
- FBI 2026-10 的指标：AnyDesk、TeamViewer、RustDesk、Chrome Remote Desktop、Splashtop Streamer 或 RMM（远程监控管理）软件；IP-KVM（通过网络远程键鼠和屏幕的设备）；用另一台笔记本远程控制公司笔记本；安装与岗位无关的应用；OBS Studio 加 VDO.Ninja 插件；Homebrew；屏幕录像存在个人或副设备上；银行账号、住址、社交账号频繁变更。
- Google 威胁情报（2024-09-23）的建议：核实笔记本送到并且地理定位在员工声称的地址；入职时核对笔记本序列号；硬件 MFA 强制持有设备；监控一台机器上出现多个远程管理工具（GoToRemote、Chrome Remote Desktop、AnyDesk、TeamViewer、RustDesk）；审查接入公司基础设施的 VPN（点名 Astrill VPN 的 IP）；监控 Caffeine 这类保持「在线」的鼠标抖动软件；限制 IP-KVM；定期要求远程员工开摄像头抽查；要求使用美国银行账户。
- Amazon：Bloomberg 报道其靠击键延迟发现一名朝鲜合同工（见 `car-rl-amazon-dprk-screening`）。

**案例与后果：** KnowBe4（据其自述和二手报道，2024-07）：新员工是被盗的美国身份加 AI 修饰的证件照，笔记本寄到「笔记本农场」；设备到手后 EDR（终端检测与响应）在 2024-07-15 晚检测到可疑活动和恶意软件加载，安全中心联系本人，对方说是在按路由器指南排查网速；公司报告 Mandiant 和 FBI 并解雇。细节（是否阻止了恶意软件、是「第一天」还是数分钟内）各来源不一致。

**正路：** 用公司笔记本时，不装个人的远程控制软件，不把公司设备接到不属于公司的 KVM；这些会和上述指标同时亮。

**边界：** FBI 清单是 A，Google 建议是公司自己公开的声明（B），KnowBe4 一案只有自述和二手报道；指标是「亮红灯」的依据，单个并不说明问题。

<details class="pt" markdown="1"><summary>出处</summary>

证据 A（FBI）／B（Google、KnowBe4）：FBI 2026-10-13 https://www.ic3.gov/PSA/2026/PSA261013 ；Google 2024-09-23 https://cloud.google.com/blog/topics/threat-intelligence/mitigating-dprk-it-worker-threat ；KnowBe4 二手报道 https://www.techtarget.com/cybersecurity/news/366598834/KnowBe4-catches-North-Korean-hacker-posing-as-IT-employee ；https://securityboulevard.com/2024/07/knowbe4-unknowingly-hires-fake-north-korean-it-worker/

</details>
