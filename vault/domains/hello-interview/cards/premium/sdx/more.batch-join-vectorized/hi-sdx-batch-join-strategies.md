---
id: hi-sdx-batch-join-strategies
node: more.batch-join-vectorized
type: qa
step: 2
---
## Q
**大表 join 小表选哪种分布式 join**｜补充 · 批处理 · 追问

面试官：「10TB 的事实表要和 200MB 的维度表做分布式 join，用 sort-merge join 还是 broadcast hash join？为什么？」

## A
**结论。** 用 broadcast hash join：把小表发到每个执行器，在内存里建哈希表，大表一路流过去查，大表不用 shuffle 也不用排序。两边都大才用 sort-merge join。

**要点。**
- **broadcast hash join：** 小表一份拷贝送到每个 executor，大表按原分区就地探测，网络只搬 200MB 乘以执行器数。
- **sort-merge join：** 两张表都按 join key 重新分区（shuffle），各自排序再归并，代价是两次完整的 shuffle 加排序。
- **选择规则：** 一边能舒服地放进执行器内存就广播，引擎通常按大小阈值自动选。
- **典型事故：** 「小表」被估小了，实际放不进内存，广播 join 直接 OOM。

**易错。**
- **把阈值当保证：** 统计信息过期时引擎会误判表大小，上线前要核对实际大小。
