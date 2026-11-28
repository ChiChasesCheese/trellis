---
id: debugging-data-repair-rules-before-constraint
node: debugging.data-repair
type: qa
step: 1
---
## Q
线上 `users` 表里同一个邮箱出现了多行，要加唯一索引防止再发生。直接 `CREATE UNIQUE INDEX` 会怎样？存量重复行该怎么处理，修复和建索引的顺序与事务怎么安排？

## A
**先按明确的规则修数据，再建约束，两步放进同一个事务**

- **脏数据上建不了**：已有重复就报错，约束根本没生效；先加约束再修，等于一直没有约束；
- **修复规则要写死，而且可复算**：同一邮箱留 `created_at` 最早的一行，时间相同取 `id` 小的；其余的标成作废，不是删除；id、关联和创建时间都不动；
- **规则有先后要写明**：例如先去重、再按配额截断；反过来，重复行会先占掉别人的名额；
- **同一个事务**：修数据、建索引、更新版本号一起提交；建索引失败整体回滚，不会留下“数据改了、约束没有”的中间状态（SQLite 和 PostgreSQL 的 DDL 都能放进事务；PostgreSQL 的 `CREATE INDEX CONCURRENTLY` 例外，不能在事务里）；
- **约束是修复的验收**：建索引成功，本身就证明不再有重复。

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.executescript("""create table users(id integer primary key, email text, created_at text, status text default 'ok');
insert into users(email, created_at) values ('a@x', '2026-01-02'), ('a@x', '2026-01-01'), ('b@x', '2026-01-03');""")
INDEX = "create unique index uq_email on users(email) where status = 'ok'"

try: db.execute(INDEX)
except sqlite3.IntegrityError as e: print("脏数据上建索引:", e)    # UNIQUE constraint failed: users.email

db.execute("begin immediate")
db.execute("""update users set status = 'void' where status = 'ok' and id not in (
    select id from (select id, row_number() over (partition by email order by created_at, id) rn
                    from users where status = 'ok') where rn = 1)""")
db.execute(INDEX)                                                    # 修完再建，同一个事务
db.execute("commit")
print(db.execute("select id, email, status from users order by id").fetchall())
# [(1, 'a@x', 'void'), (2, 'a@x', 'ok'), (3, 'b@x', 'ok')]
```

**知识点：**现网数据原地修复（In-Place Data Repair）
