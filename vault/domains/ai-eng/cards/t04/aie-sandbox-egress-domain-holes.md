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
**怎么读到域名：SNI。** TLS 握手的第一条消息 ClientHello 里，有一个明文扩展 SNI（Server Name Indication），写着客户端要访问的主机名（一个 IP 上托管多个域名时，服务器靠它选证书）。防火墙在连接开头读出 SNI，对照域名规则，同时检查目的 IP 是否被禁，通过就直接把连接接到目的地，**不解密**，所以也看不到 HTTP 请求里的内容。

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

**这套机制的漏洞，一个一个说：**
- **明文 HTTP 没法按域名过滤：** 没有 TLS 就没有 SNI，只能按 IP 段放行；
- **域名前置（domain fronting）：** 防火墙只看 SNI，而请求里的 `Host` 头在加密的内部。客户端发一个允许的 SNI，同时在加密的请求里写另一个 `Host`。如果目的服务器或 CDN 接受 SNI 和 `Host` 不一致，请求就到了同一批基础设施背后的另一个虚拟主机，不是你放行的那个。对策：只放行**窄的、单用途的主机名**，其背后的基础设施不托管别的源站；或对该域名终止 TLS（防火墙解密再重新加密，细节在后面），把 `Host` 头强制改成允许的域名；
- **IP 段规则绕过域名规则：** 域名规则不会缩小 `subnets.allow` 允许的 IP 范围；代码用字面 IP 或自己指定的 DNS 解析器直连这些 IP，就绕开了 SNI 过滤、凭据注入和代理。`0.0.0.0/0` 等于全开；
- **只放 IP 段、不放域名，DNS 仍然是开的：** 此时任何主机名都能被解析，攻击者把数据编码进子域名（`<数据>.attacker.com`）发出查询，查询会到达攻击者的域名服务器，数据就出去了。要限制 DNS 就用域名规则（DNS 过滤用同一份域名策略），要完全封死用 deny-all；
- **加密 ClientHello（ECH）和非 TCP 流量：** TLS 的 Encrypted Client Hello 会把 SNI 也加密，纯靠 SNI 的过滤就看不见域名，依赖 SNI 的设计需要退路（终止 TLS，或按 IP 段控制）。出站的 UDP 和 QUIC（HTTP/3）怎么处理，我读到的文档没说，Vercel 博客只写了出站 TCP 和 DNS 被重定向；这类流量要紧时用 deny-all 最稳妥；
- **不带 SNI 的流量：** 没有 SNI 的 TLS 或 SSH 这类非 TLS 协议，检测不到域名；若策略里有 `*` 全放行规则，这类流量原样通过，所以要保证"默认拒绝"就不要加 `*`；
- **解析差异：** 策略引擎和代理对同一个主机名解析得不一致，也会被利用（Vercel 的第三方审计发现原来多个子系统各自解析策略，现在改成一个规范化函数、一个决策组件）。
- **Postgres 这类先明文后升级的协议：** 要在握手阶段处理，要求客户端 `sslmode=require` 或更严；明文 Postgres 只能按 IP 放行。

**记一条规则：** 域名名单约束的是**连接协商的主机名**，不是请求最终到达的虚拟主机。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Firewall（User-defined 一节的独立规则与 DNS 说明、HTTP and HTTPS 一节的 SNI 与 domain fronting、Postgres 一节，last_updated 2026-09-16；2026-12-15 读）；Vercel 博客《Findings from the $1M Vercel Sandbox challenge》（一个策略一个决定者）。DNS 外带的编码方式为通用原理，非文档原文

</details>
