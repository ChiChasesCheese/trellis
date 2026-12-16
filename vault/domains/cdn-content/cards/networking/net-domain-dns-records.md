---
id: net-domain-dns-records
node: networking.dns-tcp-tls
type: qa
---
## Q
You point a custom domain at a hosted deployment. Which DNS records are involved?

## A
**Apex: `A` (or provider `ALIAS`); subdomain: `CNAME`; add `TXT` for ownership and watch `CAA`.**

| Record | Use | Rule |
|---|---|---|
| `A` | Name → IPv4 address | Works at the apex (`example.com`) and on subdomains. A platform may give a project-specific IP |
| `AAAA` | Name → IPv6 address | Add only if the target serves IPv6. A platform that does not support IPv6 must not get an AAAA record pointing elsewhere |
| `CNAME` | Name → another name | **Subdomains only.** A CNAME cannot coexist with other record types at the same name, and the apex must carry `SOA` and `NS` (RFC 1034 and RFC 2181) |
| `ALIAS` / `ANAME` / flattened CNAME | Alias-like behaviour at the apex | Provider-side feature: the DNS host resolves the target and answers with `A` records |
| `HTTPS` (SVCB AliasMode, RFC 9460) | Alias at the apex for supporting clients | Resolved by the client; it does not replace `A`/`AAAA`, so keep address records too |
| `TXT` | Ownership verification | The platform asks for a token when a domain was already claimed elsewhere |
| `CAA` | Which certificate authorities may issue | Absent: any CA may. Present without the platform's CA: issuance fails |

## Q zh
你把自定义域名指向一个托管的部署。涉及哪些 DNS 记录？

## A zh
**apex 用 `A`（或服务商的 `ALIAS`），子域名用 `CNAME`；`TXT` 做所有权验证，留意 `CAA`。**

| 记录 | 用途 | 规则 |
|---|---|---|
| `A` | 名称 → IPv4 地址 | apex（`example.com`）和子域名都可用；平台可能给出项目专属的 IP |
| `AAAA` | 名称 → IPv6 地址 | 只有目标提供 IPv6 时才加；不支持 IPv6 的平台，不要加指向别处的 AAAA |
| `CNAME` | 名称 → 另一个名称 | **只能用于子域名**。CNAME 不能与同名的其他记录类型共存，而 apex 必须有 `SOA` 和 `NS`（RFC 1034、RFC 2181） |
| `ALIAS` / `ANAME` / 拍平的 CNAME | 在 apex 上实现类似别名的效果 | DNS 服务商的功能：由它解析目标并用 `A` 记录应答 |
| `HTTPS`（SVCB 别名模式，RFC 9460） | 对支持的客户端在 apex 上做别名 | 由客户端解析，不能代替 `A`/`AAAA`，所以仍要保留地址记录 |
| `TXT` | 所有权验证 | 域名之前已在别处被占用时，平台会要求一个令牌 |
| `CAA` | 限定哪些 CA 可以签发证书 | 不存在：任何 CA 都可签发；存在但不含平台使用的 CA：签发失败 |

<details class="pt" markdown="1"><summary>出处</summary>

RFC 1034 §3.6.2 与 RFC 2181 §10.1（CNAME 不能与其他数据共存）、RFC 2308（否定缓存）、RFC 8659（CAA）、RFC 9460（HTTPS 记录；rfc-editor.org，2026-12-15 读）；Vercel 文档《Domains troubleshooting》：apex 用 A 记录、子域名用 CNAME、apex 可用 ALIAS、不支持 IPv6、CAA 缺失或冲突会阻止签发、名称服务器变更需 24–48 小时、普通记录跟随之前的 TTL（https://vercel.com/docs/domains/troubleshooting ，2026-12-15 读）。

</details>
