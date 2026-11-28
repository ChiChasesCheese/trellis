---
id: hi-sdx-eng-btree-wal-torn-page
node: more.storage-engine-internals
type: qa
step: 4
---
## Q
**B 树原地写页为什么强制要有 WAL，torn page 是什么**｜补充 · 存储引擎 · 追问

面试官：「B 树原地写页。为什么这会强制要求预写日志（WAL）？torn page（撕裂页）问题是什么？」

## A
**结论。** 原地改页不是原子的，写到一半崩溃树就不一致，页分裂又要同时改多个页。所以每次修改先顺序追加到 WAL 并刷盘，恢复时重放。torn page 指一个页只有一部分落盘，单靠重放修不了。

**要点。**
- **代价：** 每个已提交的写落盘两次（WAL 加页本身）。
- **torn page：** 8KB 的页跨 2 个 4KB 扇区，崩溃后一半新一半旧，页内容损坏，重放增量日志无法修复，因为基础页本身就是坏的。
- **对策：** Postgres 在每次检查点之后第一次修改某页时，把整页镜像写进日志（full-page write）；MySQL 用 doublewrite 缓冲。
