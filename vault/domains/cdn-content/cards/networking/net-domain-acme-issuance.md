---
id: net-domain-acme-issuance
node: networking.dns-tcp-tls
type: qa
---
## Q
The domain's DNS looks right, but the platform cannot issue a certificate. How does issuance depend on DNS, and how do you debug it?

## A
**How a certificate is issued (ACME, RFC 8555).** The certificate authority gives the platform a token and asks it to prove control of the name. Two proofs matter:

| Challenge | Proof | Needs from DNS | Notes |
|---|---|---|---|
| **HTTP-01** | A file at `http://<name>/.well-known/acme-challenge/<token>` | The name resolves to the server that answers on **port 80** | Cannot issue wildcard certificates; port 80 must be reachable |
| **DNS-01** | A `TXT` record at `_acme-challenge.<name>` | Ability to publish TXT records, either in your zone or in the platform's | The only way to get wildcard certificates; a `CNAME` from `_acme-challenge` to the platform's zone delegates just this |

So issuance fails whenever DNS sends the validator somewhere else.

**Verify the result:**

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
```


## Q zh
域名的 DNS 看起来是对的，但平台签发不了证书。签发怎样依赖 DNS？怎么排查？

## A zh
**证书怎么签发（ACME，RFC 8555）。** 证书颁发机构给平台一个令牌，要求证明它控制这个名字。有两种证明方式：

| 挑战 | 证明 | 对 DNS 的要求 | 备注 |
|---|---|---|---|
| **HTTP-01** | 在 `http://<name>/.well-known/acme-challenge/<token>` 放一个文件 | 名字解析到在 **80 端口**应答的服务器 | 不能签通配符证书；80 端口必须可达 |
| **DNS-01** | 在 `_acme-challenge.<name>` 发布一条 `TXT` 记录 | 能发布 TXT：放在你的 zone，或平台的 zone | 签通配符证书的唯一方式；把 `_acme-challenge` 用 `CNAME` 指到平台的 zone，就只委托这一项 |

所以只要 DNS 把验证方带到了别处，签发就会失败。

**验证结果：**

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -dates
```


<details class="pt" markdown="1"><summary>出处</summary>

RFC 8555（ACME：challenge 与 validation；rfc-editor.org/rfc/rfc8555，2026-12-15 读）；Let's Encrypt 文档《Challenge Types》（HTTP-01 只能在 80 端口、不能签通配符；DNS-01 用 `_acme-challenge` TXT；https://letsencrypt.org/docs/challenge-types/ ，2026-12-15 读）与《Rate Limits》（每个注册域名每 7 天 50 张证书；连续授权失败的限制；https://letsencrypt.org/docs/rate-limits/ ，2026-12-15 读）；Vercel 文档《Domains troubleshooting》：CAA 缺失或冲突阻止签发、通配符证书需要 DNS-01（https://vercel.com/docs/domains/troubleshooting ，2026-12-15 读）。验证可能走 IPv6 这一点未在上述文档中确认，按"可能"处理。

</details>
