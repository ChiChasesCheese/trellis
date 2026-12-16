---
id: aie-sandbox-egress-modes
node: t04.agent-sandbox-execution-environment.egress
type: qa
step: 1
tags: [原理]
---
## Q
**网络出口 · 出口控制的三种模式，以及它为什么要在沙箱外执行**｜原理 · 必会

沙箱的文件隔离做好了，agent 却能把读到的数据发到外部服务器。出口（egress，沙箱向外发起的连接）要怎么控制？

## A
**出口分 allow-all、deny-all、自定义名单三种模式，执行点必须在沙箱外的宿主上。** 根因：微虚拟机拦得住"逃到宿主"，拦不住"把读到的东西发出去"；被注入的指令不需逃逸，没关的 DNS 解析器、失效开放的空白名单、被信任的包仓库当中转都够用。

| 模式（Vercel Sandbox） | 行为 | 用途 |
|---|---|---|
| allow-all | 不限制公网访问（默认） | 装依赖、拉数据 |
| deny-all | 禁止一切出站，**包括 DNS** | 跑不可信代码处理私有数据 |
| 自定义名单 | 默认拒绝，只放行列出的域名或 CIDR 地址段（如 `10.0.0.0/8`） | 只允许调用某个 API |

- **空策略等于 deny-all：** `{}`、`{allow: {}}`、只有 deny 段都按全部拒绝，失败时关闭（fail closed）：写错了断网，而不是放开；
- **运行时可切换，不用重启：** 先 allow-all 装依赖拉数据，再切到 deny-all 或窄名单，然后才启动不可信代码，读到客户数据也发不出去；
- **通配符：** `*.example.com` 匹配任意深度的子域，但**不匹配** `example.com` 本身，两者分别写。

```mermaid
stateDiagram-v2
  [*] --> 可信准备
  可信准备: allow-all，装依赖和拉数据
  可信准备 --> 收紧: 切到名单或 deny-all
  收紧: 不可信代码运行，只能访问名单
  收紧 --> [*]
```

**执行点在沙箱外：** 防火墙跑在宿主上、microVM 之外，Linux 网络把沙箱出站的 TCP 和 DNS 透明重定向过去并保留原目的地，沙箱里的程序不用配代理。规则若在沙箱内（如容器里的 iptables），拿到 root 的代码就能改；Firecracker 本身不过滤流量。

**Kubernetes 的 NetworkPolicy 不够：** 它按 IP、端口、Pod 和命名空间标签匹配，写不出"只允许 `api.github.com`"（域名背后的 IP 会变，一个 IP 常托管许多不相关主机名）；Cilium 的 `toFQDNs`、Calico 的 DNS 策略仍是解析成 IP 再放行，看不到 Host 和路径；标准 NetworkPolicy 还要 CNI 实现了才生效。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Firewall vercel.com/docs/sandbox/concepts/firewall（三种模式、空策略、运行时更新、通配符规则，last_updated 2026-09-16）；Vercel 博客《A sandbox without a network boundary is only half a sandbox》（防火墙在宿主上；2026-08-11）；Firecracker docs/design.md（不过滤流量）；Kubernetes NetworkPolicy 文档；均 2026-12-15 读

</details>
