---
id: debugging-data-repair-dry-run-rollback
node: debugging.data-repair
type: qa
step: 2
---
## Q
修复脚本要有“预演（dry run）”。单独写一条 `SELECT` 看会改哪些行，和“真的执行一遍然后回滚”，哪个更可靠？预演该输出什么？

## A
**预演和正式执行走同一段代码，只在最后一步选回滚还是提交**

- **单独的预览查询会漂移**：预览的条件和修复的条件分开写，改一处忘了另一处，预览说改 3 行，实际改了 30 行；
- **同一段代码，事务最后回滚**：预演看到的就是正式执行会做的事，触发器、约束报错也一并暴露；
- **输出是变更报告，不是“成功”**：改了哪些 id、前后值、总行数；人对照预期行数，不符就停；
- **预演不留痕迹**：回滚后数据都和之前一样（PostgreSQL 的序列例外，取走的号不退回）；报告只返回给调用方，不写进库；
- **事务回滚不可行时**（锁太久、不能碰生产），把同一段代码跑在生产副本上，最后丢掉副本；
- **正式执行同样返回报告**，之后再用一条独立的只读查询验证“不该再有坏数据”。

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("create table t(id integer primary key, status text);"
                 "insert into t(status) values ('canceled'), ('active'), ('canceled');")

def repair(dry_run: bool) -> dict:
    db.execute("begin immediate")
    try:
        ids = [r[0] for r in db.execute("select id from t where status = 'canceled' order by id")]
        db.execute("update t set status = 'cancelled' where status = 'canceled'")
        report = {"dry_run": dry_run, "changed": ids}
    except BaseException:
        db.execute("rollback"); raise
    db.execute("rollback" if dry_run else "commit")
    return report

rows = lambda: db.execute("select id, status from t order by id").fetchall()
print(repair(True), rows())     # {'dry_run': True, 'changed': [1, 3]} [(1, 'canceled'), (2, 'active'), (3, 'canceled')]
print(repair(False), rows())    # {'dry_run': False, 'changed': [1, 3]} [(1, 'cancelled'), (2, 'active'), (3, 'cancelled')]
```

**知识点：**现网数据原地修复（In-Place Data Repair）
