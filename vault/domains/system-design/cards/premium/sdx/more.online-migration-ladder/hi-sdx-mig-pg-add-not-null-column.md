---
id: hi-sdx-mig-pg-add-not-null-column
node: more.online-migration-ladder
type: qa
step: 5
---
## Q
**给热表加一个带默认值的 NOT NULL 列：Postgres 的安全写法**｜补充 · 在线迁移 · 必会

面试官：「线上一张大表，要加一列 `region text NOT NULL DEFAULT 'us'`。直接 `ALTER TABLE ... ADD COLUMN` 行不行？默认值换成 `clock_timestamp()` 呢？」

## A
**一句话：** 常量默认值的加列只改元数据，直接加是安全的；默认值是易变的（volatile）函数就会重写整张表，要拆成「加列、设默认、分批回填」；NOT NULL 要先用一个未校验的 CHECK 约束铺路，校验后再设，才能不扫全表加锁。

```mermaid
flowchart TD
  A[默认值是常量] --> B[直接加列 改元数据]
  C[默认值是易变函数] --> D[重写整表 持强锁]
  D --> E[改为 加列 设默认 分批回填]
```

**要点。**
- **常量默认值：** PostgreSQL 11 起，`ADD COLUMN ... DEFAULT 常量` 不再重写表；默认值记在元数据里，读旧行时返回它。不指定默认时用 NULL，同样不重写。
- **易变默认值：** `clock_timestamp()` 这类每行不同的默认值，以及 stored generated column、identity 列，都会重写整张表和它的索引。安全做法：先 `ADD COLUMN`（无默认），再 `ALTER COLUMN ... SET DEFAULT`（只对新行生效），然后分批回填旧行，批次小、限速、在 DDL 事务之外。
- **设 NOT NULL：** 直接 `SET NOT NULL` 要在持强锁时扫描全表确认没有 NULL。安全做法三步：
  1. `ADD CONSTRAINT c CHECK (col IS NOT NULL) NOT VALID`：不扫表，立即提交，新写入立即受约束；
  2. 另一次迁移里 `VALIDATE CONSTRAINT c`：只拿 SHARE UPDATE EXCLUSIVE，不挡读写，只检查旧行；
  3. 再 `SET NOT NULL`：手册说存在已校验的 CHECK 且能证明无 NULL 时，扫描被跳过（PostgreSQL 12 起对不必要的表扫描做了优化）；然后可以删掉那个 CHECK。
- **每一步都配 `lock_timeout`：** 即使是元数据变更，也要等锁，所以每条 DDL 都要带短 `lock_timeout` 并重试。

**面试里这样说。** 「常量默认值我直接加，因为 11 之后是元数据操作；volatile 的我分三步，加列、设默认、回填。NOT NULL 我走 NOT VALID 的 CHECK，单独一次迁移校验，最后再设 NOT NULL，这样任何一步都不会长时间锁表。」

**易错。**
- 回填塞进同一个迁移事务：长事务持着行锁，复制延迟也跟着涨。
- 以为 NOT VALID 的约束不生效：它对新写入已经生效，只是不检查旧行。
