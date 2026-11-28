---
id: hi-sdx-q-log-backfill-reprocess
node: more.queue-vs-log
type: qa
step: 4
---
## Q
**用 Kafka 回放 90 天数据重建派生存储**｜补充 · 队列与日志 · 追问

面试官：「要通过重新处理 Kafka 主题 90 天的数据来重建一个派生存储。怎样做才不影响线上，会遇到哪两个限制？」

## A
**结论。** 起一个新的 consumer group，从最早的 offset（或按时间戳查出来的 offset）读起，写入一个新的目标，重建完成后原子切换。限制是保留期要够长，以及回填读会占满 broker 的 I/O 和页缓存。

**要点。**
- **为什么安全：** offset 按 group 记录，新 group 不影响线上消费者；写到新目标，旧的继续服务，切换时再换读。
- **限制一，保留期：** 数据必须还在。长回放窗口要靠分层存储（tiered storage）把旧 segment 放到对象存储，回放读变慢但不撑爆 broker 磁盘。
- **限制二，读吞吐：** 回填会挤占实时消费者依赖的页缓存和磁盘 I/O，要加配额限速，或从分层段读取。
- **还要能解码：** 90 天前的字节要被今天的代码读懂，靠 schema registry 的兼容性保证。
