---
id: net-domain-acme-debug
node: networking.dns-tcp-tls
type: qa
---
## Q
A custom domain's DNS looks right, yet HTTP-01 certificate issuance fails. What are the usual causes, and what does each check look like?

## A
HTTP-01 means the CA fetches `http://<name>/.well-known/acme-challenge/<token>` on **port 80**. It follows up to 10 redirects, only to `http` or `https` on ports 80 and 443, and does not validate the certificate on an HTTPS hop. So a plain HTTP→HTTPS redirect does **not** break issuance. What does:

| Symptom | Cause | Check |
|---|---|---|
| Timeout or connection refused | Port 80 blocked by a firewall, security group or the host | `curl -v http://example.com/.well-known/acme-challenge/test` from outside your network |
| The token is not found | `A` (or `AAAA`) still points at the old host; a stray `AAAA` points at a host that does not serve the path (the CA may validate over IPv6) | `dig +short example.com A` and `AAAA`, compared with what the platform shows |
| Redirect leads nowhere useful | The redirect lands on another host or path that does not serve the token, a login or app route, or a port other than 80/443 | `curl -vL` and read where it ends |
| HTML instead of the token | A CDN, proxy, WAF or bot challenge answers the challenge path | `curl -vL`; allow `/.well-known/acme-challenge/*` through |
| Issuance refused | `CAA` excludes the platform's CA (see the DNS-01 card for how CAA is looked up) | `dig CAA example.com` |

Spoken answer: "I fetch the challenge URL with `curl -vL` from outside: that shows what the CA sees."

## Q zh
自定义域名的 DNS 看起来是对的，但 HTTP-01 签发失败。常见原因有哪些？各自怎么检查？

## A zh
HTTP-01 是 CA 在 **80 端口**取 `http://<name>/.well-known/acme-challenge/<token>`。它最多跟随 10 次跳转，只跟到 80 或 443 端口的 `http`/`https`，经 HTTPS 的那一跳不验证证书。所以单纯的 HTTP→HTTPS 跳转**不会**让签发失败。真正的原因：

| 现象 | 原因 | 检查 |
|---|---|---|
| 超时或连接被拒 | 80 端口被防火墙、安全组或主机挡住 | 从你的网络之外 `curl -v http://example.com/.well-known/acme-challenge/test` |
| 找不到令牌 | `A`（或 `AAAA`）仍指向旧主机；或多余的 `AAAA` 指向不提供该路径的主机（CA 可能走 IPv6 验证） | `dig +short example.com A` 与 `AAAA`，对照平台显示的值 |
| 跳转去了没用的地方 | 跳转落到另一个主机或路径（不提供令牌）、登录或应用路由、或 80/443 以外的端口 | `curl -vL`，看最终落在哪里 |
| 返回的是 HTML 不是令牌 | CDN、代理、WAF 或 bot 挑战抢先应答了挑战路径 | `curl -vL`；放行 `/.well-known/acme-challenge/*` |
| 拒绝签发 | `CAA` 没有包含平台使用的 CA（CAA 怎样被查找见 DNS-01 一卡） | `dig CAA example.com` |

口述："我用 `curl -vL` 从外面取挑战 URL，看到的就是 CA 看到的。"

<details class="pt" markdown="1"><summary>出处</summary>

RFC 8555（ACME：challenge 与 validation；rfc-editor.org/rfc/rfc8555，2026-12-15 读）；Let's Encrypt 文档《Challenge Types》（HTTP-01 只能在 80 端口、不能签通配符；DNS-01 用 `_acme-challenge` TXT；https://letsencrypt.org/docs/challenge-types/ ，2026-12-15 读）与《Rate Limits》（每个注册域名每 7 天 50 张证书；连续授权失败的限制；https://letsencrypt.org/docs/rate-limits/ ，2026-12-15 读）；Vercel 文档《Domains troubleshooting》：CAA 缺失或冲突阻止签发、通配符证书需要 DNS-01（https://vercel.com/docs/domains/troubleshooting ，2026-12-15 读）。HTTP-01 最多跟随 10 次跳转，且只跟到 80 或 443 端口，经 HTTPS 的那一跳不验证证书（Challenge Types 页，2026-12-15 读）。CA 在有 AAAA 记录时是否走 IPv6、连不上是否退回 IPv4，因 CA 而异，未在文档中确认，按"可能"处理。

</details>
