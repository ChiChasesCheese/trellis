---
id: vcl-dep-dns-domain
node: platform.deployments
type: qa
step: 7
---
## Q
把自定义域名指向 Vercel 部署，要配哪些 DNS 记录？为什么改完要等一会儿才生效？

## A
**apex 用 `A`（或 `ALIAS`），子域用 `CNAME`；改完要等是因为解析器按旧 TTL 缓存，改 nameserver 可达 24 到 48 小时。**

**记录：**
- **apex（`example.com`）：** `A` 记录，值取项目 Settings > Domains 显示的那个（每项目有 anycast IP，很多是 `76.76.21.21`，新项目可能不同，别从旧教程抄）。apex 不能用 `CNAME`：同名有 `CNAME` 就不能有别的记录，而 apex 必须带 `NS`、通常还有 `MX`。也可用 `ALIAS`（目标要解析到 `A` 或 `AAAA`）。
- **子域（`www`）：** `CNAME` 指向设置页给的目标，值末尾的点是有意的，原样复制。
- **`TXT`：** 域名已被另一个 Vercel 账号使用时证明你拥有它，不会把域名转进你账号。
- **`CAA`：** 一旦加了就要包含 `0 issue "letsencrypt.org"`；想允许备用 CA 自动切换，再加 `pki.goog` 和 `sectigo.com`。
- **IPv6：** 用 Vercel DNS 时可建 `AAAA`，但 Vercel 目前不支持 IPv6，第三方域名不能把 `AAAA` 指向 Vercel；apex 上删掉其他 `A` 和 `AAAA`。
- 名称字段填前缀（`www`），写完整域名会被去掉后缀。推荐 `www` 为主域、apex 重定向过去，主域用 `CNAME` 路由更灵活。

**接入方式：** 把 nameserver 改到 Vercel（Vercel 管全部记录，通配符证书的前提），或保留原 DNS 只加这几条。

**为什么要等：**
- 解析器按 TTL 缓存；A、CNAME、TXT 受旧 TTL 约束，nameserver 可达 24 到 48 小时，期间不同用户看到不同版本。负面答案（NXDOMAIN）也被缓存。
- **做法：** 改之前把旧记录 TTL 降到约 60 秒，等旧 TTL 过完再改，出问题能快速回滚，稳定后调回。
- 证书依赖 DNS：非通配符走 HTTP-01，要求域名已指向 Vercel；通配符走 DNS-01，要求 Vercel 能写验证记录。记录没生效证书就签不出，表现为 Invalid Configuration。

**验证：** `dig A example.com +short`、`dig CNAME www.example.com +short`、`dig ns example.com`，再 `curl -IL https://example.com` 看 HTTPS 是否走到主域；`nslookup www.example.com 8.8.8.8` 对比解析器，不同 IP 本身不说明配错。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/domains/troubleshooting；https://vercel.com/docs/domains/managing-dns-records（2026-12-15 读）

</details>
