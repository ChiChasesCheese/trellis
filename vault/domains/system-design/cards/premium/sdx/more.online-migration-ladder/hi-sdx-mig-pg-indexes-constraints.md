---
id: hi-sdx-mig-pg-indexes-constraints
node: more.online-migration-ladder
type: qa
step: 6
---
## Q
**热表上加索引、外键、唯一约束与删索引：Postgres 的在线写法**｜补充 · 在线迁移 · 必会

面试官：「线上大表要加一个索引、一个外键、一个唯一约束，之后还要删一个旧索引。每一步怎么写才不挡住写入？」

## A
**一句话：** 凡是「先加后验」都拆成两步：先加上不扫表，再单独校验；索引用 `CONCURRENTLY` 在事务外建；唯一约束先并发建唯一索引，再把它挂成约束。

| 操作 | 直接写 | 安全写法 |
|---|---|---|
| 加索引 | 挡住写入 | CONCURRENTLY |
| 外键 | 阻塞写入 | NOT VALID 后 VALIDATE |
| 唯一约束 | 建索引挡写 | 并发唯一索引再挂上 |
| 删索引 | 取强锁 | DROP INDEX CONCURRENTLY |

```mermaid
flowchart TD
  A[并发建索引] --> B{成功}
  B -->|是| C[索引有效]
  B -->|否| D[留下 INVALID 索引]
  D --> E[DROP 后重建]
```

**要点。**
- **普通建索引：** 挡住写入（不挡读）直到建完。`CONCURRENTLY` 不加挡写的锁，代价是要扫两遍表、要等所有可能用到索引的旧事务结束，所以更慢；它不能放在事务块里，所以迁移工具里要关掉 DDL 事务；同一张表同一时间只能有一个并发建索引。
- **失败会留下 INVALID 索引：** 死锁或唯一索引遇到重复值，命令失败，但留下一个标记为 INVALID 的索引，查询忽略它，更新仍要维护它。`\d` 里能看到。恢复：`DROP INDEX` 后重建，或 `REINDEX INDEX CONCURRENTLY`。
- **外键与 CHECK：** `ADD CONSTRAINT ... NOT VALID` 不扫表，立即提交，新写入立即受约束；另一次迁移里 `VALIDATE CONSTRAINT` 只拿 SHARE UPDATE EXCLUSIVE，不挡更新。外键本身只需 SHARE ROW EXCLUSIVE 而非最强锁，但仍会挡写。
- **唯一约束：** 直接加会建索引、挡读写。改成 `CREATE UNIQUE INDEX CONCURRENTLY`，再 `ALTER TABLE ... ADD CONSTRAINT ... UNIQUE USING INDEX 索引名`，后一步很快。注意：唯一索引并发构建到第二遍扫描开始时，唯一性就已对其他事务生效，其他会话可能先收到唯一冲突；若失败发生在第二遍扫描，留下的 INVALID 索引仍在强制唯一，要尽快清理。
- **删索引：** `DROP INDEX CONCURRENTLY`，同样不能放在事务里。多数应用直接删也没问题，高流量表才值得这样做。
- **检查：** 每条 DDL 前设短 `lock_timeout`，超时就重试。

**易错。**
- 把 `CREATE INDEX CONCURRENTLY` 放进迁移事务：直接报错。
- 构建失败后不清理 INVALID 索引：它白白拖慢每次写入。
