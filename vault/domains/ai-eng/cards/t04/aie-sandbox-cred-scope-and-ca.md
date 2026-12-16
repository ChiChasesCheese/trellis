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
**范围靠匹配条件加最后一条兜底拒绝；CA 靠沙箱信任库里装的沙箱专属 CA，沙箱里的容器要自己挂。** 根因：代理只保证"凭据发给谁"，不保证"拿凭据做什么"。

**一、范围限定。**
- 规则按**路径、方法、查询参数、请求头**匹配，只有匹配的请求加凭据：代码能"向某个端点提交结果"，读不了同一 API 上的其他资源；
- **没匹配上的请求不会被拦**，只是**不带**凭据。要真拒绝，在**最后**加一条不带条件的直接响应（如 403）；第一条匹配的规则生效，所以先精确允许并注入、再其余全拒绝；
- **`*` 全放行 + 按域名注入同在一个策略：** 没有 SNI 的连接（TLS 无 SNI、SSH 等非 TLS 协议）原样通过，既不加凭据也不被拦；要拒绝这类流量就别写 `*`；
- **Postgres 协议的域名不能注入：** 注入规则被忽略；让数据库查询留在沙箱外的函数里；
- **凭据自己也要最小权限**，实际权限由发行方决定。

**二、CA 信任。**
- 终止 TLS 时，代理用**这个沙箱独有的 CA** 现签证书；系统信任库已装它，多数程序不用改；
- 平台设环境变量让不读系统库的工具走系统 CA 文件：`SSL_CERT_FILE`、`REQUESTS_CA_BUNDLE`、`NODE_EXTRA_CA_CERTS`、`PIP_CERT`、`CURL_CA_BUNDLE`、`GIT_SSL_CAINFO`、`NPM_CONFIG_CAFILE` 等；
- **自带 CA 包的程序**要手动信任证书文件，Vercel 挂在 `/usr/local/share/ca-certificates/vercel-proxy-ca.crt` 等固定路径；
- **沙箱里再跑的容器不继承 CA 和环境变量：** 症状是只有命中改写、转发或直接响应规则的域名失败，报 `SSL certificate problem: self-signed certificate in certificate chain`（curl 错误 60）。修法：CA 文件只读挂进容器，运行 `update-ca-certificates`（Debian/Ubuntu）或 `update-ca-trust`（RHEL 系）；
- 没有规则的域名不解密、不报错，排查据此判断是否出在 CA。

```mermaid
flowchart TD
  A["沙箱里的程序发 HTTPS 请求"] --> B{"域名有改写、转发或响应规则？"}
  B -- "否" --> C["原样直通，<br/>真实证书"]
  B -- "是" --> D["代理用沙箱<br/>独有 CA 现签证书"]
  D --> E{"程序信任这个 CA？"}
  E -- "是（系统库<br/>或变量）" --> F["请求被解密、<br/>改写、转发"]
  E -- "否（自带 CA 包<br/>或容器内）" --> G["证书错误"]
```

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Security 页 vercel.com/docs/sandbox/concepts/security 的 Proxy CA certificates 与 Trust the proxy CA in containers 两节；Firewall 的 Credentials brokering 一节（Postgres 限制、`*` 与无 SNI 流量）；2026-12-15 读

</details>
