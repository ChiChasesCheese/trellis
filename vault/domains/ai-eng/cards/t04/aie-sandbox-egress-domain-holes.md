---
id: aie-sandbox-egress-domain-holes
node: t04.agent-sandbox-execution-environment.egress
type: qa
step: 2
tags: [考点]
---
## Q
**网络出口 · 按域名放行是怎么实现的，SNI 白名单有哪些漏洞**｜考点 · 必会

防火墙看不到加密后的 HTTPS 内容，它怎么知道请求要去哪个域名？这种放行方式有哪些绕过方法？

## A
**防火墙读 TLS 握手里明文的 SNI 来按域名放行，约束的是握手协商的主机名，不是请求最终到达的虚拟主机，漏洞都从这里来。** ClientHello 里有个明文扩展 SNI（Server Name Indication），写着要访问的主机名（一个 IP 托管多域名时服务器靠它选证书）。防火墙在连接开头读出 SNI，对照域名规则并检查目的 IP，通过就接到目的地，**不解密**，看不到 HTTP 内容。

```mermaid
sequenceDiagram
  participant C as 沙箱里的程序
  participant F as 宿主上的防火墙
  participant S as 目的服务器
  C->>F: ClientHello（含 SNI）
  F->>F: 对照名单，检查目的 IP
  F->>S: 放行，原样转发（不解密）
  C->>S: 加密的 HTTP 请求
```

**漏洞：**
- **明文 HTTP：** 没有 TLS 就没有 SNI，只能按 IP 段放行；
- **域名前置（domain fronting）：** 发允许的 SNI，加密请求里写另一个 `Host`；目的服务器或 CDN 若接受两者不一致，请求就到了同一批基础设施背后的另一个虚拟主机。对策：只放**窄的、单用途的主机名**，或对该域名终止 TLS，把 `Host` 头强制改成允许的域名；
- **IP 段规则绕过域名规则：** 域名规则不缩小 `subnets.allow` 的 IP 范围；代码用字面 IP 或自己指定的 DNS 解析器直连，就绕开 SNI 过滤、凭据注入和代理。`0.0.0.0/0` 等于全开；
- **只放 IP 段、不放域名，DNS 仍是开的：** 数据编码进子域名（`<数据>.attacker.com`）发查询，到达攻击者的域名服务器。限制 DNS 用域名规则，完全封死用 deny-all；
- **加密 ClientHello（ECH）和非 TCP 流量：** ECH 把 SNI 也加密，纯 SNI 过滤看不见域名，需要退路（终止 TLS，或按 IP 段）。出站 UDP 和 QUIC（HTTP/3）怎么处理，读到的文档没说，Vercel 博客只写了出站 TCP 和 DNS 被重定向；这类流量要紧时用 deny-all；
- **没有 SNI 的流量：** 无 SNI 的 TLS、SSH 等非 TLS 协议检测不到域名；有 `*` 全放行规则时原样通过，要"默认拒绝"就别加 `*`；
- **解析差异：** 策略引擎和代理对同一主机名解析不一致可被利用（Vercel 的审计发现多个子系统各自解析，现改成一个规范化函数、一个决策组件）；
- **Postgres 这类先明文后升级的协议：** 要在握手阶段处理，要求客户端 `sslmode=require` 或更严；明文 Postgres 只能按 IP 放行。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Firewall（User-defined 一节的独立规则与 DNS 说明、HTTP and HTTPS 一节的 SNI 与 domain fronting、Postgres 一节，last_updated 2026-09-16；2026-12-15 读）；Vercel 博客《Findings from the $1M Vercel Sandbox challenge》（一个策略一个决定者）。DNS 外带的编码方式为通用原理，非文档原文

</details>
