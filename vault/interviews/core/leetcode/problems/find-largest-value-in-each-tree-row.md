---
slug: find-largest-value-in-each-tree-row
---
## Q
**LC 515 在每个树行中找最大值**｜Medium

返回二叉树每一层节点值的最大值，从上到下。

## A
**一句话。** 队列 BFS，每轮先用 `len(q)` 固定本层节点数，边出队边维护本层的最大值 `mx`，层末追加进 `ans`。

```python
def largest_values(root):
    ans = []
    q = deque([root] if root else [])
    while q:
        mx = -inf                    # 本层最大值
        for _ in range(len(q)):      # 快照：本层节点数
            node = q.popleft()
            mx = max(mx, node.val)
            if node.left:
                q.append(node.left)  # 孩子属于下一层
            if node.right:
                q.append(node.right)
        ans.append(mx)               # 汇总：每层一个最大值
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(w)`。

**易错点。**
- 每层最大值初值写 `0`：`[1,-3,-5]` 得 `[1,0]`，应为 `[1,-3]`，初值要用 `-inf`。
- `ans.append(mx)` 写进 `for` 里：每个节点追加一个值，`[1,3,2]` 得 `[1,3,3]`，应为 `[1,3]`。

**追问。**
- 还有别的写法吗？：不用队列，每层是一个列表，`ans.append(max(node.val for node in level))` 后用推导式生成下一层，写法短但每轮重建列表。
- 用 DFS 怎么做？：带深度，`depth == len(ans)` 时追加，否则 `ans[depth] = max(ans[depth], val)`。
- 同一框架还能做什么？：右视图（LC 199，取每层最后一个）、层平均值（LC 637）。

**同模式。** LC 102 二叉树的层序遍历、LC 199 二叉树的右视图、LC 637 二叉树的层平均值、LC 111 二叉树的最小深度
