---
id: hi-sdx-pg-orm-n-plus-one
node: sd.deep-dives.postgres.more
type: qa
step: 8
---
## Q
**ORM 里的 N+1：怎么发现、怎么算、怎么改**｜补充 · PostgreSQL · 必会

面试官：「订单列表接口在数据量小时很快，一上线就慢。代码里只有一个循环，访问 `order.lines`。你怎么确认是 N+1，怎么改？」

## A
**一句话：** ORM 的关联属性默认懒加载：第一次访问才发查询，循环里每个对象各发一条，请求的查询数随结果行数线性增长；改成批量预加载，查询数与行数无关。

```mermaid
flowchart TD
  A[查订单 1 条] --> B[订单 1 访问 lines]
  A --> C[订单 2 访问 lines]
  A --> D[订单 50 访问 lines]
  B --> E[各发 1 条查询]
  C --> E
  D --> E
```

**算一遍。** 50 个订单、每单 4 行明细：懒加载是 1 + 50 = 51 条查询；每个明细再取一次商品，是 1 + 50 + 200 = 251 条。每条往返 1 ms，仅网络就是 251 ms，而每条查询单独看都「很快」，所以慢查询日志里什么也找不到。批量预加载：订单一条，明细 `WHERE order_id IN (...)` 一条，商品一条，共 3 条。

```python
# SQLAlchemy 2.x：两种加载方式的 SQL 条数
lazy  = select(Order)                                   # 访问 o.lines 时才查
eager = select(Order).options(selectinload(Order.lines))  # 一条 IN 查询取回所有明细
# 50 个订单、各 4 行明细：lazy 51 条，eager 2 条，结果相同
```

**要点。**
- **发现：** 日志里同一个形状的语句反复出现，只有参数不同；或者在测试里数每个请求的查询数（`before_cursor_execute` 事件）并设上限断言。
- **修法：** 预加载（`selectinload` 或 join），或手写批量 `IN`；`IN` 列表很长就分块。
- **取舍：** join 预加载一次拿全，但一对多会让父行重复；批量 `IN` 多一次往返，没有重复。取回只要的列，别整行。
- **留守：** 把「每个请求最多 N 条查询」写进测试，回归时立刻报警。
