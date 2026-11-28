---
id: hi-sdx-fu-bitly-nosql-by-access-pattern
node: sd.problem-breakdowns.bitly.more
type: qa
step: 4
---
## Q
**短链接数据远小于 1TB，为什么仍选 NoSQL**｜补充 · 短链接 · 追问

面试官：「全部数据远小于 1TB、单台 Postgres 就装得下，short_code 到 long_url 的映射为什么还是选 NoSQL 键值或宽列存储而不是关系型？」

## A
**结论。** 决定因素是访问模式不是数据量：每次读写都是纯主键查找，没有 join，没有跨行事务。NoSQL 键值或宽列存储原生支持水平分区和多区域主动写，不需要额外的协调中间件，这对要求 99.99% 可用性的重定向路径很重要；关系库能扛数据量，但要达到同样的多区域写可用性，运维机制多得多。
