---
id: msd-agents-evalfleet-kueue-analogue
node: agents.eval-fleet-scheduler
type: qa
step: 9
---
## Q
**对照 · Kubernetes 怎么在团队之间做公平共享：Kueue 的 cohort、dominant resource share 和抢占**｜评测机队的调度器

面试官：「Kubernetes 里多个团队共用一批 GPU，怎么做公平共享？和你设计的评测调度器有什么异同？」

## A
**Kueue 把队列编成 cohort，空闲配额可以借；谁借得多（dominant resource share 高）谁先被抢占；抢占规则保证两个作业不会互相抢来抢去。** Kueue 只决定「什么时候放行」，不决定放在哪个节点。

**概念（来自 Kueue 的 Fair Sharing 文档）。**
- **cohort：** 一组 ClusterQueue（每个有自己的名义配额）。一个队列用不完的配额，同组其他队列可以借。
- **Dominant resource share（DRS）：** 衡量一个队列借了 cohort 多少份额，按它借得最多的那一种资源算（GPU、CPU、内存里取最大），可按权重调整。精确公式文档没写，指向代码；它的作用是把多种资源压成一个可比较的数。
- **抢占：** 配额被借走的队列要回自己的名义配额时，Kueue 抢占借得多的队列里的作业；借用中的队列之间，按份额的大小关系决定谁能抢谁（见下面的证明）。
- **Admission fair sharing：** 另一个机制，不抢占，只在排队时按各 LocalQueue（团队在命名空间里的入口队列）的历史用量排序，用得少的先放行。

```mermaid
flowchart TD
  A["cohort 共 100 卡"] --> B["队列 A 名义 40"]
  A --> C["队列 B 名义 40"]
  A --> D["队列 C 名义 20"]
  B --> E["A 借走 30 共用 70"]
  C --> F["B 的作业等待"]
  F --> G["抢占借得多的 A"]
```

**示例（数字为示例，份额按借用量除以 cohort 总量粗算）。** A 用了 70 张，借了 30，份额 0.3；B 用 0，有一个 20 张的作业在等，放行后 B 用 20 ≤ 名义 40，不借，份额 0。B 在自己的名义额度之内，可以抢占 A 借来的部分，直到 A 退回名义额度。

**为什么不会来回抢（文档的证明，两个借用中的队列 A、B）。** 记 DRS_X_admitted 为队列 X 的那个作业在运行时 X 的份额，DRS_X_pending 为它不在运行时的份额（A 是放行前，B 是被抢占后），所以 DRS_X_pending 一定小于 DRS_X_admitted。
- 放行 A 的作业而抢占 B 的作业，要满足其一：DRS_A_admitted ≤ DRS_B_pending（A 放行后不比 B 被抢后的份额高），或 DRS_A_admitted < DRS_B_admitted。因为 DRS_B_pending < DRS_B_admitted，两种情形都推出引理 1：A 能抢 B ⇒ DRS_A_admitted < DRS_B_admitted。
- 反过来 B 能抢 A ⇒ DRS_B_admitted < DRS_A_admitted（引理 2）。
- 两个不等式互相矛盾，所以 A 抢了 B，B 不会抢回 A。文档把它推到链：A 抢 B、B 抢 C，则 C 不能抢 A。
- 前提是两边放行后都在借用；文档自己写明，**层级 cohort 的情形还需要一个链上不成环的证明**，所以环路保证只对平坦的情形成立。

**和评测调度器的区别。**
- 放行单位：Kueue 按整个作业的资源请求对配额放行；评测调度器一个槽位一个作业，规则按档位、项目、年龄。
- 抢占：Kueue 内置并有不成环的论证；Mercor 的文章没有描述抢占，抢占丢掉已做的工作，要自己算值不值。
- 公平单位：Kueue 的队列是租户，档位权重是配置；评测机队按项目轮转，且要把公平单位提到账户上才不被拆项目钻空子。

**Staff 层：**
- 借用的代价是被抢占时丢工作：借给别人的配额，只适合短作业或可检查点的作业。
- 层级公平没有证明，就要靠限制层数和抢占预算来兜底。

<details class="pt" markdown="1"><summary>追问</summary>

- **Kueue 和 kube-scheduler 的分工？** Kueue 决定作业能不能启动，kube-scheduler 决定 Pod 放哪个节点。

</details>
