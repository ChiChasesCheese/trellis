---
id: vcl-sbx-firewall-credentials
node: stack.sandbox
type: qa
step: 4
---
## Q
Vercel Sandbox 的出站防火墙怎么限制网络？"凭据注入"怎么让代码用得了密钥却读不到？

## A
**防火墙跑在 microVM 之外的宿主上，按 SNI 域名限制出站；凭据注入由宿主终止 TLS 后加头，密钥进不了 VM，代码能"用"却读不到。**

**为什么：** microVM 挡得住代码碰宿主和其他租户，挡不住它把读到的东西发出去。Vercel："隔离没有出口控制，只是困住进程，没有困住后果"。日志、issue、依赖里的 prompt injection 能让程序上传数据，不用逃出 VM。防火墙在宿主上，沙箱内代码改不了也绕不开；出站 TCP 和 DNS 被透明重定向过去。

**三种策略模式**，运行时可切换，不用重启：
- **`allow-all`（默认）：** 不限制公网。
- **`deny-all`：** 全拒，含 DNS。
- **用户自定义：** 默认拒绝，只放行列出的域名（支持 `*.example.com`，通配不匹配根域名）和 CIDR 地址段；被拒地址段优先于放行规则。空策略等同 `deny-all`。

**匹配靠 SNI（TLS 握手里明文携带的目标主机名）：** 放行的域名不解密，只读握手。限制：
- 明文 HTTP 不能按域名过滤，只能按 IP 段放行。
- 域名前置（domain fronting）：SNI 写允许的域名、`Host` 头写另一个，对某些共享基础设施的 CDN 可能到达别的虚拟主机。对策：只放行专用窄域名，或用改写请求的 transform 规则强制 `Host` 头。
- 放行 CIDR 会绕过域名规则：代码可直连 IP 或自带 DNS 解析器；只有 `subnets.allow` 没有域名时 DNS 不受限，可用 DNS 查询带数据出去。

**凭据注入（credentials brokering）：**
1. 规则对某个域名写 `transform`，往出站请求加头，如 `Authorization: Bearer ...`。
2. 防火墙只对这些域名终止 TLS，用**这个 sandbox 独有的 CA**（装进系统信任库，sandbox 停止即销毁）解开请求、加凭据，再用新连接发上游。
3. 密钥不进 microVM，也不会不加密地离开宿主；代码能"使用"它，但读不到、复制不走，因为只加在发往指定目的地的请求上。
4. 可按路径、方法、查询参数、头匹配；没匹配的请求照样发出，只是没凭据；要拒绝其余请求，再加一条"直接响应"规则。
5. 沙箱里的容器有自己的信任库，要挂载代理 CA，否则 HTTPS 因证书错误失败。Postgres 连接不支持注入。

```mermaid
flowchart TD
  A["沙箱内代码发请求"] --> B["宿主防火墙拦截"]
  B --> C{"域名在放行名单？"}
  C -- "否" --> X["拒绝"]
  C -- "是" --> D{"有注入规则？"}
  D -- "否" --> E["直接透传"]
  D -- "是" --> F["终止 TLS，加凭据"]
  F --> G["转发到上游"]
```

**产品里的用法：**
- 创建时可请求 `aiGateway` 或 `npm` 凭据：`AI_GATEWAY_API_KEY` 里只是占位符，真密钥由防火墙出站时加上，有效期到这个 session 结束。
- Vercel Agent 装私有 npm 依赖：`NPM_TOKEN` 或 `NPM_RC` 配成团队共享环境变量（Development 优先于 Preview，忽略 Production 和项目级变量），包管理器照常安装，凭据在请求离开沙箱时才加，agent 和沙箱进程读不到；只覆盖下载，不支持发布。

**动态策略：** 先放网络装依赖，再收紧到 `deny-all` 才跑不可信代码，必要时短暂放行输出目的地。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts/firewall；https://vercel.com/docs/sandbox/concepts/credentials；https://vercel.com/blog/a-sandbox-without-a-network-boundary-is-only-half-a-sandbox；https://vercel.com/docs/agent/private-dependencies（2026-12-15 读）

</details>
