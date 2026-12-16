---
id: vcl-dep-dns-domain
node: platform.deployments
type: qa
step: 7
---
## Q
把自定义域名指向 Vercel 部署，要配哪些 DNS 记录？为什么改完要等一会儿才生效？

## A
**要配的记录：**
- **apex（`example.com`）：** 用 `A` 记录，值取项目 Settings > Domains 里显示的那一个。Vercel 给每个项目分配 anycast IP（很多项目是 `76.76.21.21`，新项目可能是别的），别从别的项目或旧教程抄。原因：DNS 规定同一名字有 `CNAME` 就不能再有其他记录，而 apex 必须带 `NS`、通常还有 `MX`，所以 apex 不能用 `CNAME`。也可以用 `ALIAS`（apex 上有类 CNAME 行为，目标要解析到 `A` 或 `AAAA`）。
- **子域（`www`）：** `CNAME` 指向设置页给的目标，值末尾的点是有意的（绝对域名），要原样复制。
- **`TXT`：** 域名已被另一个 Vercel 账号使用时，用它证明你拥有该域名，不会把域名转进你的账号。
- **`CAA`：** 限定哪些 CA 可以签发证书。一旦加了 CAA，就要包含 `0 issue "letsencrypt.org"`；想允许备用 CA 自动切换，再加 `pki.goog` 和 `sectigo.com`。
- **没有 IPv6：** 可以创建 `AAAA` 记录（用 Vercel 的 DNS 时），但 Vercel 目前不支持 IPv6，第三方域名不能把 `AAAA` 指向 Vercel；apex 上要删掉其他 `A` 和 `AAAA`。
- 名称字段填前缀（`www`），写成完整域名会被 Vercel 去掉后缀。推荐把 `www` 设为主域，让 apex 重定向过去，这样主域用 `CNAME`，Vercel 路由更灵活。

**两种接入方式：** 改域名的 nameserver 到 Vercel（Vercel 管全部记录，也是通配符证书的前提），或保留原 DNS 服务商，只加这几条记录。

**为什么要等：**
- 解析器按记录的 TTL 缓存。改普通记录（A、CNAME、TXT）受旧 TTL 约束，改 nameserver 可达 24 到 48 小时，期间不同用户会看到不同版本。
- **做法：** 改之前先把旧记录的 TTL 降到 60 秒左右，等旧 TTL 过完再改，出问题能快速回滚，稳定后再调回。负面答案（NXDOMAIN）也会被缓存。
- 证书签发依赖 DNS 正确（非通配符走 HTTP-01，要求域名已指向 Vercel；通配符走 DNS-01，要求 Vercel 能写验证记录），记录没生效，证书就签不出来，表现为 Invalid Configuration。

**验证命令：** `dig A example.com +short`、`dig CNAME www.example.com +short`、`dig ns example.com`，再 `curl -IL https://example.com` 看是否在 HTTPS 上走到主域。对比解析器：`nslookup www.example.com 8.8.8.8`；不同 IP 本身不说明配错。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/domains/troubleshooting；https://vercel.com/docs/domains/managing-dns-records（2026-12-15 读）

</details>
