---
id: aie-sandbox-egress-answer
node: t04.agent-sandbox-execution-environment.egress
type: qa
step: 4
tags: [面试]
---
## Q
**网络出口 · 面试里被问：怎么防止沙箱里的不可信代码把数据发出去？域名白名单够吗？**｜面试 · 必会

## A
**在沙箱外的宿主上做默认拒绝的出口防火墙；域名白名单不够，要对选定域名再终止 TLS。** 根因：隔离只管"逃不出沙箱"，不管"把读到的东西发走"，被注入的程序不用逃逸。
- **三种模式：** allow-all、deny-all（连 DNS 也禁）、自定义名单；空策略按全部拒绝（失败时关闭）；
- **流程：** 可信阶段放行装依赖、拉数据，运行时切到名单或 deny-all，再启动不可信代码；
- **执行点在宿主：** 透明重定向出站 TCP 和 DNS，沙箱里的 root 也改不了；
- **域名白名单读 SNI（不解密），有洞：** 明文 HTTP 没法按域名过滤；域名前置（SNI 合法、`Host` 头不同）；IP 段规则绕过域名规则；只放 IP 段会让 DNS 外带可用；
- **更强：** 对选定域名终止 TLS，做改写、转发给自己的代理、直接 403，第一条匹配生效，最后一条拒绝兜底；NetworkPolicy 按 IP 做不到。

**面试官可能追问：**
- **"只用 deny-all 不就完了？"** agent 要装依赖、调模型 API、调 GitHub：准备阶段放开，运行阶段收紧；
- **"DNS 怎么外带？"** 数据编码进子域名，查询抵达攻击者的域名服务器；DNS 也走域名策略，或 deny-all；
- **"包仓库放行了，还有风险吗？"** 有：被信任的服务可当中转（把数据上传成一个包或仓库内容）；装完依赖就撤掉仓库访问，或让下载经自己的扫描代理；
- **"策略改了，已有连接怎么办？"** 要重新校验已建立的连接，否则旧连接继续放行；
- **"能确定零泄漏吗？"** 不能：隐蔽通道（时间、允许域名上的合法接口）消除不了；叠加凭据不进沙箱和审计。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档 Firewall（last_updated 2026-09-16）、Vercel 博客《A sandbox without a network boundary is only half a sandbox》（2026-08-11）与《Findings from the $1M Vercel Sandbox challenge》（2026-10-14）；2026-12-15 读

</details>
