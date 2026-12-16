---
id: aie-sandbox-threat-answer
node: t04.agent-sandbox-execution-environment.threat-model
type: qa
step: 3
tags: [面试]
---
## Q
**Agent sandbox · 面试里被问：为什么 agent 需要沙箱，你到底在防什么？**｜面试 · 必会

## A
**按这个顺序说：**
- **代码不可信的三种情况：** 写错、被提示注入操纵、陌生用户故意提交。第二个最容易被忽略：程序不用逃逸，只要能联网就能把读到的东西发走；
- **保护五样东西：** 宿主机、密钥、内网服务、客户数据、机器资源和账单；每样对应一层防御（隔离边界、凭据不进沙箱、出口控制、限额）；
- **两层缺一不可：** 只有文件隔离，数据能被发出去；只有网络隔离，被攻破的代码能逃出去再上网；
- **审批弹窗不是替代品：** 每步都问会产生审批疲劳（approval fatigue），人最后一路点同意；更好的做法是划边界，边界内自动执行，越界才问；
- **做平台多一类威胁：** 一个客户攻击另一个客户（共享内核、复用的磁盘块、被信任的沙箱回传值）和邻居干扰；
- **诚实的边界：** 没有绝对安全，同机硬件上的侧信道无法完全消除；所以说"缩小爆炸半径"，不说"绝对安全"。

**面试官可能追问：**
- **"我们的 agent 只处理自己的代码，需要沙箱吗？"** 需要。威胁来源不只是用户，还有它读到的 issue、日志、依赖里的注入。只是不用担心跨租户那一类；
- **"容器够不够？"** 看威胁：代码是自己团队写的，加固后的容器够；陌生人的代码或被注入的代码，用共享内核的容器不够，要换成不共享内核的边界：gVisor（用户态内核）或 microVM（每个沙箱自己的内核）；
- **"沙箱里没有密钥，还有什么可偷？"** 沙箱里读到的数据本身（客户数据、源码）。所以出口控制不能省；
- **"怎么证明隔离有效？"** 公开悬赏和第三方审计，并如实写明残余风险。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 工程博客《A sandbox without a network boundary is only half a sandbox》（2026-08-11）和《Findings from the $1M Vercel Sandbox challenge》（2026-10-14），2026-12-15 读；Anthropic《Making Claude Code more secure and autonomous with sandboxing》anthropic.com/engineering/claude-code-sandboxing（approval fatigue，两层隔离；2026-11-21 读）

</details>
