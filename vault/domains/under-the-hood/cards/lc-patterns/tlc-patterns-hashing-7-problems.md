---
id: tlc-patterns-hashing-7-problems
node: lc-patterns.hashing
type: qa
step: 7
---
## Q
**哈希（Hashing）｜本组用到哈希的题**

按变形分类，这个题组里哪些题的核心是哈希？

## A
**补数 / 先查后存**
- LC 1 两数之和
- LC 560 和为 K 的子数组（前缀和 + 哈希）
- LC 974 和可被 K 整除的子数组（前缀和模 `k` 做键）
- LC 1248 统计「优美子数组」
- LC 2845 统计趣味子数组的数目

**频次 / 计数**
- LC 347 前 K 个高频元素（`Counter` + 堆或桶）
- LC 438 找到字符串中所有字母异位词（窗口计数）
- LC 76 最小覆盖子串（需求计数）
- LC 340 至多包含 K 个不同字符的最长子串
- LC 904 水果成篮
- LC 424 替换后的最长重复字符

**签名分组**
- LC 49 字母异位词分组
- LC 694 不同岛屿的数量（形状签名）

**集合 / 存在性**
- LC 128 最长连续序列
- LC 3 无重复字符的最长子串（字典记最近位置）

**哈希 + 其他结构**
- LC 146 LRU 缓存（哈希 + 链表）
- LC 380 O(1) 时间插入、删除和获取随机元素（哈希 + 数组）
- LC 133 克隆图（哈希：旧节点 → 新节点）
- LC 432 全 O(1) 的数据结构
- LC 981 基于时间的键值存储
- LC 2196 根据描述创建二叉树
- LC 311 稀疏矩阵的乘法

**常见变体**
- 日志流中统计每个用户每天登录次数（`Counter` 以 (用户, 日期) 为键）
- 出现次数最多的元素（`Counter` + `(-次数, 数值)` 复合键）
- Agent 工具调用的事件追踪（请求 → 调用的两层字典，逐事件增量聚合）
- 由扁平记录构建嵌套评论树（`id` → 节点的字典，两遍扫描挂接）

模板提示：看到「内层在找某个值」就把它改成字典查询；看到「按某种等价分类」就想签名；看到「连续」且含负数就想前缀和 + 哈希。

**例题：** 日志流中统计每个用户每天登录次数

日志逐行到达，格式 `"YYYY-MM-DD HH:MM:SS 用户名"`：输出每个用户每天的登录次数（按用户、日期排序），格式不对或日期时间不存在的行不计数、单独返回。

```python
import re
from collections import Counter
from collections.abc import Iterable
from datetime import date, time
LINE = re.compile(r"(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2}) (\S+)", re.ASCII)
def login_counts(lines: Iterable[str]) -> tuple[list[tuple[str, str, int]], list[str]]:
    counts: Counter[tuple[str, str]] = Counter()
    invalid: list[str] = []
    for line in lines:
        m = LINE.fullmatch(line.strip())
        if m is None:
            invalid.append(line)
            continue
        y, mo, d, h, mi, s = map(int, m.group(1, 2, 3, 4, 5, 6))
        try:
            day = date(y, mo, d)
            time(h, mi, s)
        except ValueError:
            invalid.append(line)
            continue
        counts[m.group(7), day.isoformat()] += 1
    result = [(user, day, n) for (user, day), n in sorted(counts.items())]
    return result, invalid
```

**例题：** 出现次数最多的元素（并列取较小的）

给整数数组 `nums`，返回出现次数最多的元素，并列时返回数值最小的；`n <= 10^5`。

```python
from collections import Counter
def most_frequent(nums: list[int]) -> int:
    count = Counter(nums)
    return min(count, key=lambda x: (-count[x], x))
```

**例题：** Agent 工具调用的事件追踪

事件流 `(time, request_id, call_id, attempt, kind, stage)`，`kind` 为 `start` / `success` / `failure`：实现 `on_event`、`trace(request_id)`（每个 call 的尝试次数、最终状态、第一次失败的阶段）和 `flaky(k)`（重试次数超过 `k` 的 call）；事件数 `<= 10^5`。

```python
Event = tuple[int, str, str, int, str, str | None]
STATUS = {"start": "running", "success": "success", "failure": "failed"}
class CallTrace:
    __slots__ = ("call_id", "attempts", "status", "first_failure")
    def __init__(self, call_id: str) -> None:
        self.call_id = call_id
        self.attempts = 0
        self.status = "running"
        self.first_failure: tuple[int, str] | None = None
class Tracer:
    def __init__(self) -> None:
        self.requests: dict[str, dict[str, CallTrace]] = {}
    def on_event(self, event: Event) -> None:
        _time, request_id, call_id, attempt, kind, stage = event
        calls = self.requests.setdefault(request_id, {})
        if (call := calls.get(call_id)) is None:
            call = calls[call_id] = CallTrace(call_id)
        if kind == "failure" and stage is not None:
            if call.first_failure is None or attempt < call.first_failure[0]:
                call.first_failure = (attempt, stage)
        if attempt > call.attempts:
            call.attempts, call.status = attempt, STATUS[kind]
        elif attempt == call.attempts and kind != "start" and call.status == "running":
            call.status = STATUS[kind]
    def trace(self, request_id: str) -> list[tuple[str, int, str, str | None]]:
        return [(c.call_id, c.attempts, c.status, c.first_failure[1] if c.first_failure else None)
                for c in self.requests.get(request_id, {}).values()]
    def flaky(self, k: int) -> list[tuple[str, str]]:
        """重试次数 = 尝试次数 - 1；返回重试超过 k 次的 (request_id, call_id)。"""
        return [(rid, c.call_id) for rid, calls in self.requests.items()
                for c in calls.values() if c.attempts - 1 > k]
```

**例题：** 由扁平记录构建嵌套评论树

给无序的扁平评论记录 `{id, parent_id, text, time}`，构建带 `children` 的嵌套结构并返回所有根：同一父亲下的孩子按 `(time, id)` 升序，父亲不存在的孤儿当作根，有环抛 `ValueError`，不修改输入；记录数 `<= 10^5`。

```python
from operator import itemgetter
def build_comment_tree(records: list[dict]) -> list[dict]:
    ordered = sorted(records, key=itemgetter("time", "id"))
    nodes = {r["id"]: {**r, "children": []} for r in ordered}
    roots: list[dict] = []
    for r in ordered:
        node = nodes[r["id"]]
        parent = nodes.get(r["parent_id"])
        if parent is None:
            roots.append(node)
        else:
            parent["children"].append(node)
    seen, stack = 0, roots[:]
    while stack:
        seen += 1
        stack.extend(stack.pop()["children"])
    if seen != len(nodes):
        raise ValueError("comment records contain a cycle")
    return roots
```
