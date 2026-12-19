---
id: problems-backend-drills-safe-backfill
node: problems.backend-drills.safe-backfill
type: qa
step: 1
---
## Q
给大表新加一列 `name_lower`，要用 `lower(name)` 回填几百万行存量数据，线上仍在读写。怎么写回填：按主键范围分批、限速、被杀后能从检查点继续、重跑不出错？回填期间有人改了已经处理过的行怎么办？

## A
**一批一个事务：改这批主键范围内的行，同一个事务里把检查点推进到这批的最大主键。应用先双写，回填才不会留下游标后面的陈旧行。**

```mermaid
flowchart TD
    A[应用先双写新列] --> B[读检查点 last_id]
    B --> C[取 last_id 之后一批主键]
    C -->|没有了| F[校验查询 应为 0]
    C --> D[更新这批并推进检查点]
    D --> E[提交 然后睡一会儿]
    E --> B
```

```python
def backfill(db, batch=100, pause=0.0, die_after=None):
    done = 0
    while True:
        db.execute("begin immediate")                      # 一批一个事务，写锁只握一小会儿
        (last,) = db.execute("select last_id from ckpt").fetchone()
        (hi,) = db.execute("select max(id) from (select id from items where id > ? "
                           "order by id limit ?)", (last, batch)).fetchone()   # 主键范围，不用 offset
        if hi is None:
            db.execute("commit"); return done
        db.execute("update items set name_lower = lower(name) where id > ? and id <= ?", (last, hi))
        db.execute("update ckpt set last_id = ?", (hi,))   # 检查点和这批改动同成败
        db.execute("commit")
        done += 1
        if die_after and done >= die_after: raise KeyboardInterrupt   # 测试里模拟被杀
        time.sleep(pause)                                  # 限速：给线上写入留出空隙
```

四个测试：

| 测试 | 断言 |
|---|---|
| 被杀再续 | 做了 3 批被杀，检查点是 300，还有 700 行没填；新连接从检查点继续，不一致的行数为 0 |
| 重跑幂等 | 检查点清零后整段重跑，结果不变，因为语句是 `lower(name)` 的赋值 |
| 并发写入 | 另一个线程一直用双写更新随机行，回填结束后不一致的行数为 0 |
| 没有双写 | 旧代码只改 `name`，游标已过的那一行就陈旧了，只有校验查询 `where name_lower is not lower(name)` 能发现 |

- **游标后面的行**：分批处理的是一个游标，已经处理过的行之后又被别人改了，回填不会回头。所以顺序是先让应用双写，再回填，最后用校验查询确认 0 行不一致，才删旧路径
- **为什么每批一个事务**：一条巨大的 `UPDATE` 要持有写锁到全部做完，别的写入全被挡住，失败时又整体回滚；批大小是延迟和吞吐的折中，从小批起步按线上负载调
- **坑：** 把 `OFFSET` 当游标。写入把行的位置推来推去，会漏行和重复；主键范围不受影响

<details class="pt" markdown="1"><summary>追问</summary>

- 并发写线程把回填饿住怎么办？批次要对 `database is locked` 重试；写入方也不能无间隙地循环。测试里写入线程每次间隔 2 毫秒，不间隔时，回填在 10 秒超时之后抛 `database is locked`
- 怎么调批大小和停顿？观察线上写入的 p99 延迟：回填一批的耗时要明显小于能接受的写入延迟；超过就减小批或加大停顿

</details>

**知识点：** 在线迁移（Online Migration）、检查点（Checkpoint）、键集范围（Keyset Range）
