---
id: aie-sandbox-cred-scope-and-ca
node: t04.agent-sandbox-execution-environment.credentials
type: qa
step: 2
tags: [实践]
---
## Q
**Credential brokering · 限定凭据的使用范围，以及沙箱怎样信任出口代理的 CA**｜实践 · 必会

代理替请求加了 token，但这个 token 只该用来读某个仓库、发某类请求。怎么防止代码拿它去做别的？以及代理要解密 HTTPS，沙箱里的程序怎么会不报证书错？

## A
**一、范围限定：用匹配条件和兜底拒绝。**
- 每条注入规则可以按**路径、方法、查询参数、请求头**匹配，只有匹配的请求才加凭据。结果：代码能"向某个端点提交结果"，却不能"读同一个 API 上的其他资源"；
- **没匹配上的请求不会被拦：** 它仍然到达该域名，只是**不带**凭据。要真正拒绝，在规则列表**最后**加一条不带匹配条件的直接响应（如 403）。第一条匹配的规则生效，所以顺序是：精确的允许并注入、再其余全拒绝；
- **通配符有边界：** 同一个策略里写了 `*` 全放行和按域名的注入，那么没有 SNI 的连接（TLS 无 SNI、SSH 等非 TLS 协议）原样通过，不加凭据也不被拦。要拒绝这类流量就别写 `*`；
- **有些协议不能注入：** 通过 Postgres 协议访问的域名，注入规则被忽略；数据库凭据要换办法（让数据库查询留在沙箱外的函数里，凭据就不进沙箱）；
- **注入的凭据本身也要最小权限：** 代理保证"只发给这个目的地和这些请求"，但凭据的实际权限仍由发行方决定。

**二、CA 信任：代理能解密，是因为沙箱信任它的 CA。**
- 终止 TLS 时，代理用**这个沙箱独有的 CA** 现签证书。沙箱的系统信任库里装了这个 CA，所以多数程序不用改；
- 平台还设置环境变量，让不读系统库的工具走系统 CA 文件：`SSL_CERT_FILE`、`REQUESTS_CA_BUNDLE`、`NODE_EXTRA_CA_CERTS`、`PIP_CERT`、`CURL_CA_BUNDLE`、`GIT_SSL_CAINFO`、`NPM_CONFIG_CAFILE` 等；
- **自带 CA 包的程序**（不用系统库也不看这些变量）要手动配置信任 CA 证书文件，Vercel 把它挂在 `/usr/local/share/ca-certificates/vercel-proxy-ca.crt` 等固定路径；
- **沙箱里再跑的容器要自己挂载：** 容器有独立的文件系统和信任库，不继承 CA 和环境变量。症状是只有命中了改写、转发或直接响应规则的域名失败，报 `SSL certificate problem: self-signed certificate in certificate chain`（curl 错误 60）。修法：把 CA 文件只读挂进容器，再运行 `update-ca-certificates`（Debian/Ubuntu）或 `update-ca-trust`（RHEL 系）；
- **没有规则的域名不解密**，所以不会报错，排查时据此判断问题是否出在 CA。

```mermaid
flowchart TD
  A["沙箱里的程序发 HTTPS 请求"] --> B{"域名有改写、转发或响应规则？"}
  B -- "否" --> C["原样直通，真实证书"]
  B -- "是" --> D["代理用沙箱独有 CA 现签证书"]
  D --> E{"程序信任这个 CA？"}
  E -- "是（系统库或变量）" --> F["请求被解密、改写、转发"]
  E -- "否（自带 CA 包或容器内）" --> G["证书错误"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Security 页 vercel.com/docs/sandbox/concepts/security 的 Proxy CA certificates 与 Trust the proxy CA in containers 两节；Firewall 的 Credentials brokering 一节（Postgres 限制、`*` 与无 SNI 流量）；2026-12-15 读

</details>
