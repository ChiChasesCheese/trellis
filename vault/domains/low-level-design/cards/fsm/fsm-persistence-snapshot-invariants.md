---
id: fsm-persistence-snapshot-invariants
node: fsm.persistence
type: qa
step: 7
---
## Q
转换器的快照里存了“上一个栈”和“每一层连续出现的次数”（上限 N），“是否已确认”不单独存。为什么？从外部读进来的快照要检查什么才能放心恢复？

## A
**只存推不出的东西；用状态自己的不变量校验，不只看字段在不在**

- **不存可推导的标志**：已确认就是次数等于 N；再存一个 `confirmed`，两份真相迟早互相矛盾，恢复时还得决定信哪个；
- **结构**：恰好这几个键（版本号、N、最后时间戳 `last_ts`、两个数组），版本号对，两个数组等长；`last_ts` 为空时两个数组也必须为空；
- **范围**：每个次数是精确的 `int`，在 1 到 N 之间；`bool` 也是 `int` 的子类，要用 `type(x) is int` 挡掉；
- **不变量**：外层帧至少和它的内层帧出现得一样久，所以次数从外到内不增；`[1, 3, 1]` 说的是不可能发生的事；
- **失败就整个拒绝**：不修、不猜，也不留下半个恢复好的对象；
- **恢复得到副本**：把列表复制进对象，调用方之后改自己的快照不能影响转换器。

```python
N = 3
def check(snap):
    if set(snap) != {"version", "confirmations", "last_ts", "previous", "streaks"} or snap["version"] != 1:
        raise ValueError("shape")
    prev, st = snap["previous"], snap["streaks"]
    if len(prev) != len(st) or (snap["last_ts"] is None and prev): raise ValueError("lengths")
    if any(type(s) is not int or not 1 <= s <= snap["confirmations"] for s in st): raise ValueError("range")
    if any(a < b for a, b in zip(st, st[1:])): raise ValueError("outer < inner")
    return {**snap, "previous": list(prev), "streaks": list(st)}      # 副本

ok = {"version": 1, "confirmations": N, "last_ts": 7, "previous": ["main", "f", "g"], "streaks": [3, 2, 1]}
check(ok)                                                             # 通过
for bad in ({**ok, "streaks": [1, 3, 1]}, {**ok, "streaks": [3, 2, 4]}, {**ok, "streaks": [3, 2]}):
    try: check(bad)
    except ValueError as e: print(e)                                  # outer < inner / range / lengths
```

**知识点：**持久化与恢复（Persistence & Resume）
