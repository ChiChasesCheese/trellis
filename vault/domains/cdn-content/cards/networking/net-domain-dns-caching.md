---
id: net-domain-dns-caching
node: networking.dns-tcp-tls
type: qa
---
## Q
You changed DNS records for a custom domain, yet some users still reach the old target hours later. Why, and how do you check?

## A
**Resolvers cache the old answer.** A resolver keeps an answer for the record's TTL. Lowering the TTL does not help resolvers that already cached the old answer for the **old** TTL. So: lower the TTL (say from 86,400 s to 300 s) at least one old-TTL ahead of the change, switch, then raise it again. **Negative answers are cached too** (RFC 2308): if someone resolved the name before you created the record, `NXDOMAIN` can persist for the zone's negative TTL.

**Delegation caveat (the `NS` route).** Add the records at your own DNS host, or delegate the whole zone by changing the `NS` records at the registrar to the platform's nameservers. Delegation is simpler and enables wildcard certificates, but you must recreate every other record (mail `MX`, `TXT` for SPF and DKIM) at the new host first, and an `NS` change can take 24–48 hours because the parent zone's `NS` answers are cached for that long.

```mermaid
flowchart TB
    A["domain"] --> B{"apex?"}
    B -->|"no"| C["CNAME"]
    B -->|"yes"| D{"ALIAS ok?"}
    D -->|"yes"| E["ALIAS"]
    D -->|"no"| F["A record"]
    C --> G["TXT, CAA<br/>check"]
    E --> G
    F --> G
```

**Check it:**

```bash
dig +noall +answer www.example.com CNAME      # answer and remaining TTL (2nd column)
dig +noall +answer @8.8.8.8 example.com A     # ask a specific public resolver
dig +short NS example.com                      # who is authoritative
dig +norecurse +noall +answer @ns1.example-dns.net example.com A   # ask an authoritative server directly (use a name from the NS line)
dig +noall +answer example.com CAA
```

Compare the authoritative answer with a public resolver: a difference means caching, not a wrong record.

## Q zh
你改了自定义域名的 DNS 记录，几小时后仍有用户到达旧目标。为什么？怎么检查？

## A zh
**解析器缓存着旧答案。** 解析器会按记录的 TTL 保存应答。把 TTL 调低，对已经按**旧 TTL** 缓存了旧答案的解析器没有帮助。所以：在变更前至少提前一个旧 TTL 的时间把 TTL 调低（例如从 86,400 秒调到 300 秒），切换，再调回去。**否定应答也会被缓存**（RFC 2308）：如果有人在你建记录之前解析过这个名字，`NXDOMAIN` 会按 zone 的否定 TTL 持续存在。

**委托的注意点（改 `NS`）。** 在你自己的 DNS 主机上加记录；或在注册商处把 `NS` 改成平台的名称服务器，整个 zone 交给平台。委托更简单，也能支持通配符证书，但要先在新主机上重建所有其他记录（邮件的 `MX`、SPF 和 DKIM 的 `TXT`），而且 `NS` 变更可能要 24–48 小时，因为父 zone 的 `NS` 应答会被缓存那么久。

```mermaid
flowchart TB
    A["域名"] --> B{"是 apex？"}
    B -->|"否"| C["CNAME"]
    B -->|"是"| D{"支持 ALIAS？"}
    D -->|"是"| E["ALIAS"]
    D -->|"否"| F["A 记录"]
    C --> G["查 TXT、CAA"]
    E --> G
    F --> G
```

**验证：**

```bash
dig +noall +answer www.example.com CNAME      # 应答和剩余 TTL（第 2 列）
dig +noall +answer @8.8.8.8 example.com A     # 问指定的公共解析器
dig +short NS example.com                      # 权威服务器是谁
dig +norecurse +noall +answer @ns1.example-dns.net example.com A   # 直接问权威服务器（用上一行 NS 里的名字）
dig +noall +answer example.com CAA
```

把权威服务器的应答与公共解析器对比：不一样说明是缓存，不是记录写错了。

<details class="pt" markdown="1"><summary>出处</summary>

RFC 1034 §3.6.2 与 RFC 2181 §10.1（CNAME 不能与其他数据共存）、RFC 2308（否定缓存）、RFC 8659（CAA）、RFC 9460（HTTPS 记录；rfc-editor.org，2026-12-15 读）；Vercel 文档《Domains troubleshooting》：apex 用 A 记录、子域名用 CNAME、apex 可用 ALIAS、不支持 IPv6、CAA 缺失或冲突会阻止签发、名称服务器变更需 24–48 小时、普通记录跟随之前的 TTL（https://vercel.com/docs/domains/troubleshooting ，2026-12-15 读）。

</details>
