---
id: hi-sdx-dns-negative-caching
node: more.network-details
type: qa
step: 1
---
## Q
**修好了 DNS 记录，客户端为什么还解析失败**｜补充 · DNS · 追问

面试官：「你误删了 DNS 记录，解析器开始返回 NXDOMAIN。你把区域修好了，客户端却继续失败。为什么？」

## A
**结论。** 解析器会缓存否定答案（NXDOMAIN、NODATA），时长是负向 TTL，取 SOA 的 MINIMUM 字段与 SOA 记录自身 TTL 中较小者。你的修复要等缓存的否定答案过期才生效，所以故障持续的时间可能比修复本身长。

**要点。**
- **为什么有这个机制：** 保护权威服务器，不被拼写错误和配置错的客户端反复查询不存在的名字。
- **运维建议：** 负向 TTL 保持适中，几分钟而不是几小时。
