---
id: hi-sdx-dns-apex-alias
node: more.network-details
type: qa
step: 2
---
## Q
**区域顶点要指向会换 IP 的负载均衡器用什么记录**｜补充 · DNS · 追问

面试官：「A、CNAME、ALIAS（ANAME）三种记录，区域顶点（`example.com`）要指向 IP 会变的负载均衡器，用哪个？为什么？」

## A
**结论。** 顶点用 ALIAS，其余名称用 CNAME。

**要点。**
- **A 或 AAAA：** 名称指向 IP，负载均衡器换 IP 就失效。
- **CNAME：** 名称指向另一个名称，`www` 适用，但顶点不允许，因为顶点还必须保有 SOA 和 NS 记录。
- **ALIAS 或 ANAME：** 提供商扩展（如 Route 53 alias），由 DNS 提供商解析目标名称，自己提供新鲜的 A 记录，顶点安全。
