---
id: vcl-dep-tls-domain-faults
node: platform.deployments
type: qa
step: 8
---
## Q
自定义域名在 Vercel 上证书签不出来、网站在某些网络打不开，有哪些具体原因？每种怎么确认？

## A
**证书怎么签：** 非通配符域名默认走 Let's Encrypt 的 HTTP-01：Vercel 在域名指向自己的前提下，拦截 `/.well-known/acme-challenge/*` 请求完成验证。通配符域名只能 DNS-01，要求 Vercel 能在每次签发和续期时写 DNS 记录，所以要用 Vercel 的 nameserver，或把 `_acme-challenge` 子域委派给 Vercel；删掉那条委派 NS 会让通配符证书续期失败。

```mermaid
flowchart TB
  A["域名打不开"] --> B{"所有网络都失败？"}
  B -- "是，NXDOMAIN" --> C["域名被 Hold 或记录错"]
  B -- "只有某些网络" --> D["ISP 或公司过滤"]
  B -- "返回 403" --> E["Firewall 规则拒绝"]
  B -- "证书错误" --> F["CAA、代理、挑战路径"]
```

**故障与信号：**
- **Invalid Configuration：** 记录缺失，或旧的 A、AAAA 与新记录冲突；dig 的结果与设置页推荐值不一致。
- **CAA 阻止签发：** 没有 CAA 本身不阻止；有但没授权 Let's Encrypt 才阻止。`dig CAA 主机名 +noall +answer`。CAA 查询沿 CNAME 和父域向上找，近的策略生效，不同层级不合并；CNAME 与 CAA 不能同名共存，别名到 Vercel 的目标上用的是 Vercel 的 CAA，不能自定义。需要别的 CA 就把 CNAME 换成 A。
- **前面有代理（如 Cloudflare）：** 必须把 `/.well-known/acme-challenge/*` 在 80 端口原样转给 Vercel，不能缓存、鉴权、改写或重定向；否则签发和续期都失败。Cloudflare 的 Flexible 模式常导致 `ERR_TOO_MANY_REDIRECTS`。
- **域名被暂停（解析到处失败，NXDOMAIN）：** `serverHold` 由注册局设置，多因滥用举报；`clientHold` 由注册商设置，常见原因是注册人邮箱 15 个自然日内没验证。`whois` 看 Domain Status。
- **只有部分网络失败：** 同一设备用手机热点能打开，说明是 ISP 或公司网络过滤；`nslookup` 对比默认解析器和 8.8.8.8。
- **403：** 可能是 Vercel Firewall（WAF）规则拒绝，不一定是应用返回；状态码本身区分不了，要看 Firewall 活动。
- **域名已被其他团队占用：** 需要 TXT 验证，或在域名页做转移或 Connect External。
- **其他：** 没有大陆境内的基础设施，大陆访问可能慢；Unicode 域名要先转 Punycode；`/.well-known` 路径保留，不能被重写或重定向。

**平台错误页对应：** `DEPLOYMENT_NOT_FOUND`（404）是部署 URL 写错或部署被删；`DNS_HOSTNAME_NOT_FOUND`（502）是外部 rewrite 的目标主机名 NXDOMAIN。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/domains/troubleshooting；https://vercel.com/docs/errors/DEPLOYMENT_NOT_FOUND；https://vercel.com/docs/errors/DNS_HOSTNAME_NOT_FOUND（2026-12-15 读）

</details>
