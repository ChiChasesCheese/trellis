---
id: hi-sdx-fu-rl-single-key-local-cap
node: more.fu-rate-limiter
type: qa
step: 2
---
## Q
**某个 API key 陷入重试风暴，加 Redis 分片为什么没用**｜补充 · 分布式限流器 · 追问

面试官：「按 hash(API key) 分片 Redis 计数器的限流器里，某个异常活跃的 key（比如客户端卡在重试风暴）压垮单个分片，为什么增加分片数解决不了？设计用什么代替？」

## A
**结论。** 一个 key 的所有操作永远落在同一个分片上，加分片不会稀释它，和内容缓存的热键问题形状相同。解法是在网关侧对这个特定 key 独立执行本地静态硬上限，让异常 key 被限流，不依赖它恰好哈希到的那个分片能否实时响应。
