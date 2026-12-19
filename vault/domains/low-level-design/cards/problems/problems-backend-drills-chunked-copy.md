---
id: problems-backend-drills-chunked-copy
node: problems.backend-drills.chunked-dataset-copy
type: qa
step: 1
---
## Q
实现数据集复制任务：把一个数据集的所有行复制成新的一份。要求键集分页的分块、每块幂等、进度可见，复制完成之前对外要当作"未完成"。崩在第 3 块之后怎么恢复？复制期间源数据还在被写，怎么办？

## A
**一张复制任务表记 `max_id`（开始时的上界）、`last_id`（已复制到哪）和状态；每块一个事务，写目标行并推进 `last_id`；状态变成 `complete` 之前，读取副本一律报未完成。**

```python
def run_chunk(db, copy_id, size, crash=False):   # 一块 = 一个事务：写目标行 + 推进 last_id
    db.execute("begin immediate")
    try:
        last, hi = db.execute("select last_id, max_id from copy where id=?", (copy_id,)).fetchone()
        rows = db.execute("select id, data from src where id > ? and id <= ? order by id limit ?",
                          (last, hi, size)).fetchall()   # 键集分页：从上次的 id 往后取
        if rows:
            db.executemany("insert or ignore into dst values (?, ?, ?)", [(copy_id, i, d) for i, d in rows])
            if crash: raise RuntimeError("crash before commit")
            db.execute("update copy set last_id=? where id=?", (rows[-1][0], copy_id))
        else:
            db.execute("update copy set status='complete' where id=?", (copy_id,))
        db.execute("commit"); return bool(rows)
    except BaseException:
        db.execute("rollback"); raise                    # 写了一半就崩：整块回滚
```

| 测试 | 断言 |
|---|---|
| 未完成 | 复制了一块之后读副本，抛 `LookupError`；全部完成后返回 1 到 10 |
| 崩在第 4 块 | 前 3 块已提交，第 4 块回滚：`last_id` 是 9，目标表 9 行；继续跑，12 行不重复 |
| 重做一块 | 进度清零重跑，`insert or ignore` 使目标表行数不变 |
| 源在变 | 复制了 1 到 4 之后删掉源里的 2、新增 11：副本是 1 到 10，不含 11，也不缺行 |
| offset 对照 | 读完第一块、删掉一行后，`offset 4` 漏掉第 5 行，`id > 4` 不会 |

- **冻结 `max_id`**：开始时的最大主键就是上界，之后新增的行不进副本，副本的语义是"开始时刻的数据"。要真正的快照，就在一个只读快照事务里读源表
- **幂等在两层**：块本身由目标表的主键 `(copy_id, src_id)` 保证，整个任务由 `last_id` 保证，崩溃恢复时重做的块不会产生重复
- **已复制的行之后在源里被改**：副本保留复制时的内容，这是"模糊快照"；要求一致就要快照读，或复制完再对比校验和
- **坑：** `OFFSET` 分页。源在变，offset 就在变，漏行或重复行；键集分页只依赖"上一块最后一个 id"

<details class="pt" markdown="1"><summary>追问</summary>

- 进度怎么给用户看？`last_id / max_id` 只是估计，主键有空洞；要精确，开始时数一次总行数，每块加上行数
- 为什么完成状态要单独一次写？最后一块之后下一次取块得到空集，那一次把状态置为完成；这样完成和最后一块的数据不在同一个事务里，副本不会在数据未落完前就变得可读

</details>

**知识点：** 键集分页（Keyset Pagination）、幂等分块（Idempotent Chunks）、一致性语义（Snapshot Semantics）
