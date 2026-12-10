---
id: debugging-data-repair-idempotent-rerun
node: debugging.data-repair
type: qa
step: 3
---
## Q
修复脚本跑到一半断了网，运维又从头跑了一遍。怎么写才保证第二次什么都不改，也不会把第一次写的时间戳覆盖掉？

## A
**只处理仍然违规的行；一次运行只取一个时间；第二次的结果是空报告**

- **条件就是违规本身**：`where status = 'active' and …`；已经修好的行不再满足条件，第二次自然选不到；
- **不用“无条件覆盖”**：`update … set cancelled_at = now()` 没有状态条件，重跑会把第一次的时间改掉，事后无法说清什么时候修的；
- **一次运行一个时间**：运行开始取一次 `now`，所有被改的行写同一个值，查询“这次修复动了哪些行”时用它一条就能找出来（PostgreSQL 的事务里 `now()` 本来就不变）；
- **验收**：连续跑两次，第二次的报告是空的，且第一次写下的时间不变；
- **仍要放在事务里**：断在中途时，要么全改了，要么全没改，重跑才有意义。

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("create table r(id integer primary key, status text, cancelled_at text);"
                 "insert into r(status) values ('active'), ('active'), ('cancelled');"
                 "update r set cancelled_at = '2026-11-01' where id = 3;")

def repair(bad_ids, stamp):
    db.execute("begin immediate")
    marks = ",".join("?" * len(bad_ids))
    cur = db.execute(f"update r set status = 'cancelled', cancelled_at = ? where status = 'active' and id in ({marks})",
                     [stamp, *bad_ids])
    db.execute("commit")
    return cur.rowcount

print(repair([1, 2], "2026-11-28T10:00"))     # 2
print(repair([1, 2], "2026-11-28T11:00"))     # 0：已不再是 active，不会改
print(db.execute("select id, cancelled_at from r order by id").fetchall())
# [(1, '2026-11-28T10:00'), (2, '2026-11-28T10:00'), (3, '2026-11-01')]：第一次的时间没动
```

**知识点：**现网数据原地修复（In-Place Data Repair）
