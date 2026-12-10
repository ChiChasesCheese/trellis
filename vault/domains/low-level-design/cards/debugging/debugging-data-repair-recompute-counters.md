---
id: debugging-data-repair-recompute-counters
node: debugging.data-repair
type: qa
step: 4
---
## Q
场次表里有个冗余的 `available_slots`（容量减去有效预约数），因为旧缺陷已经和真实预约对不上。修复取消了几条重复预约之后，这个计数该 `+1` 调整，还是重算？本地拿生产快照排练通过，就能放心上线吗？

## A
**按事实重算每一行，包括没被改动的行；排练通过只证明快照里的情况**

- **增量调整继承旧错误**：计数本来就错，`+1` 之后还是错；只调整被改动的场次，其余错位的场次没人管；
- **重算**：`capacity - count(active)`，对每个场次都算一遍，只在不一致时才写，并把“前值、后值”记进报告；
- **顺序**：先取消重复的预约，再重算；反过来，算出来的数字马上就过期；
- **事实来源只有一个**：预约行是事实，计数是由它推导出来的；修复之后用一条独立查询核对“每个场次计数等于容量减有效预约数”；
- **排练的盲区**：生产快照往往只是节选，容量为 0、没有任何预约的场次可能根本不在里面；修复脚本要对这类行也成立，上线时用预演的报告核对行数。

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
create table s(id integer primary key, capacity int, available int);
create table r(id integer primary key, sid int, status text);
insert into s values (1, 2, 0), (2, 3, 2), (3, 0, 0);          -- 场次 2 的计数错位（应为 1），场次 3 容量为 0
insert into r(sid, status) values (1,'active'), (1,'active'), (2,'active'), (2,'active');
""")
fixes = db.execute("""select s.id, s.available, s.capacity - (select count(*) from r where r.sid = s.id and r.status = 'active')
                      from s where s.available != s.capacity - (select count(*) from r where r.sid = s.id and r.status = 'active')""").fetchall()
print(fixes)                                                    # [(2, 2, 1)]：只有场次 2 不一致
for sid, before, after in fixes:
    db.execute("update s set available = ? where id = ?", (after, sid))
bad = db.execute("""select count(*) from s where available != capacity - (select count(*) from r where r.sid = s.id and r.status = 'active')""").fetchone()
print(bad)                                                      # (0,)：独立核对
```

**知识点：**现网数据原地修复（In-Place Data Repair）
