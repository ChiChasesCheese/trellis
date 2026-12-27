---
id: kafka-streams-groupbykey-noop-when-key-unchanged
node: streams.streams-api
type: qa
step: 4
source: kafka-2e
---
## Q
在字数统计示例里，调用 `.map(...)` 把单词放进事件的键之后，紧接着又调用了一次 `.groupByKey()`。这里会触发重分区（repartition）吗？`groupByKey()` 在什么情况下才不需要重分区？

## A
会。`groupByKey()` 向 Streams 声明「接下来的聚合操作要按当前的键进行分区处理」，本身不改键；是否需要重分区，取决于上游有没有可能改过键。字数统计里 `map` 把键换成了单词，同一个单词可能散落在不同分区，所以后面的聚合会触发真正的重分区：把数据按新键写到一个内部主题再读回来，保证同一个单词由同一个任务计数。只有从读入主题到调用 `groupByKey()` 之间都没有改过键（比如只用了 `filter`、`mapValues`），数据本来就按这个键分区，`groupByKey()` 才不需要重分区。因此只改值时应该用 `mapValues` 而不是 `map`：只要用了 `map`，即使键实际没变，Streams 也会按「键可能变了」处理。
