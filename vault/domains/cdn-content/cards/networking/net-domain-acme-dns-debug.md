---
id: net-domain-acme-dns-debug
node: networking.dns-tcp-tls
type: qa
---
## Q
DNS-01 issuance fails, or HTTP-01 fails only after you moved the zone to a new DNS provider. What do you check?

## A
| Cause | Why it fails | Check |
|---|---|---|
| Wrong or missing `_acme-challenge` TXT | The token was written to the wrong zone, or left over from the old provider, or the new value never reached every authoritative server | `dig +short TXT _acme-challenge.example.com @<each NS>` |
| Broken `CNAME` delegation | `_acme-challenge` is a CNAME to the platform's zone, but the target does not resolve, or a TXT record sits at the same name (a CNAME cannot coexist with other data) | `dig +short CNAME _acme-challenge.example.com`, then TXT at the target |
| **Broken DNSSEC chain** | After a provider change the `DS` record at the registrar no longer matches the new zone's keys; the CA's validating resolver returns `SERVFAIL`, while a non-validating `dig` looks fine | `dig +dnssec example.com A` (look for `ad` and no SERVFAIL), `delv example.com`; fix the `DS` or remove it before migrating |
| **CAA found higher up** | The CA looks for a `CAA` set at the name, and if none exists, strips the leftmost label and repeats up to the root (RFC 8659). A `CAA` on `example.com` therefore governs `www.example.com` unless `www` has its own. For a wildcard, `issuewild` is read first | `dig CAA www.example.com`, then `dig CAA example.com` |

These are the usual causes after a DNS provider change, when the HTTP and DNS records look identical in the new dashboard.

## Q zh
DNS-01 签发失败，或把 zone 迁到新的 DNS 服务商后 HTTP-01 才开始失败。检查什么？

## A zh
| 原因 | 为什么失败 | 检查 |
|---|---|---|
| `_acme-challenge` TXT 写错或缺失 | 令牌写进了错误的 zone，或是旧服务商遗留的，或新值没有到达每一台权威服务器 | `dig +short TXT _acme-challenge.example.com @<每个 NS>` |
| `CNAME` 委托断了 | `_acme-challenge` 是指向平台 zone 的 CNAME，但目标解析不到，或同名处还有 TXT（CNAME 不能与其他数据共存） | `dig +short CNAME _acme-challenge.example.com`，再查目标处的 TXT |
| **DNSSEC 链断了** | 更换服务商后，注册商处的 `DS` 与新 zone 的密钥不匹配；CA 的验证型解析器返回 `SERVFAIL`，而不验证的 `dig` 看起来正常 | `dig +dnssec example.com A`（看 `ad` 标志、无 SERVFAIL）、`delv example.com`；修正 `DS`，或迁移前先删除 |
| **CAA 在上层被找到** | CA 先在该名字上找 `CAA`，没有就去掉最左一段再找，一直到根（RFC 8659）。所以 `example.com` 上的 `CAA` 会管到 `www.example.com`，除非 `www` 自己有。通配符先读 `issuewild` | `dig CAA www.example.com`，再 `dig CAA example.com` |

这些是更换 DNS 服务商后最常见的原因，因为新控制台里 HTTP 和 DNS 记录看起来一模一样。

<details class="pt" markdown="1"><summary>出处</summary>

RFC 8659 §3（CAA 的查找：沿名字向上逐级、跟随 CNAME；`issuewild`；rfc-editor.org/rfc/rfc8659，2026-12-15 读）；RFC 8555 §8.4（DNS-01 的 TXT 记录）；RFC 4035（DNSSEC 验证失败返回 SERVFAIL）；Let's Encrypt 文档《Challenge Types》（DNS-01 与 `_acme-challenge` 的 CNAME 委托；https://letsencrypt.org/docs/challenge-types/ ，2026-12-15 读）；RFC 2181 §10.1（CNAME 不与其他数据共存）。

</details>
