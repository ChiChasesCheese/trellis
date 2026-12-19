---
id: problems-task-processor-streaming-placeholder
node: problems.components.task-scheduler
type: qa
step: 11
---
## Q
任务是流式到达的：`add_task("par", 1, ["kid"])` 时 `kid` 还没出现。这时 `consume` 该怎么办？`kid` 晚到时又怎么接上？这种晚到怎么影响环检测，并发消费者怎么处理？

## A
**未到达的子任务是占位：只有反向边，没有截止时间，不在堆里；父任务照常等它。`kid` 真正到达时，才变成一个普通任务。**

```python
p.add_task("par", 1, ["kid"])    # kid 是占位：parents["kid"] = {"par"}
p.consume()                      # None：par 被挡住，不是错误
p.add_task("other", 5)
p.consume()                      # "other"：没被挡住的任务照常出
p.update_deadline("kid", 1)      # False：占位还没有截止时间可改
p.add_task("kid", 9)             # 占位变真任务，进堆
# consume -> "kid"，再 consume -> "par"
```

- **不要提前报错**：把"依赖未知"当错误，流式场景里按到达顺序乱的数据会全被拒绝；也不要凭空建一个截止时间为 0 的任务，它会抢在所有任务前面被消费
- **晚到的任务也要查环**：`add_task("a", 1, ["b"])` 之后 `add_task("b", 1, ["a"])`，b 到达时才闭成环。检查是从 b 的子任务沿子任务边走，碰到 b 就拒绝，并且在改任何状态之前
- **环检测不能每次都做**：一个任务只有在已经被别人依赖（`parents[id]` 非空）时才可能在环里；没人依赖它就只需检查自引用。每次都走全图，5 万个任务串成的链加载要 95 秒，只在必要时检查是 0.05 秒
- **重复到达**：同一个 id 第二次 `add_task` 抛错，占位被填上只发生一次
- **子任务早已消费**：不计入"还差几个"，否则父任务永远等一个不会再出现的事件

**并发消费者**：最简单的是一把锁包住 `add_task`、`update_deadline`、`consume` 的整个方法体，任务本身在锁外执行。要分布式就改成"消费 = 租约"：`consume` 返回任务并开始计时，消费者确认后才算消费，超时未确认的任务重新入堆；这时"已消费"要等确认之后，父任务的减一也在确认时做。

生产测试的清单：截止时间平局、改完再消费、消费后改、菱形依赖、重复边、环（含晚到闭环）、占位晚到、占位永不到达时父任务保持等待。

<details class="pt" markdown="1"><summary>追问</summary>

- 占位永不到达怎么办？父任务一直等；要给占位加一个期限，到期后报告"缺失依赖"并跳过或取消父任务，不要让它悄悄卡住
- 租约版里同一任务两个消费者都确认了？确认带尝试号，只有当前尝试号的确认生效，迟到的被拒绝

</details>

**知识点：** 流式输入（Streaming Input）、环检测（Cycle Detection）、并发（Concurrency）
