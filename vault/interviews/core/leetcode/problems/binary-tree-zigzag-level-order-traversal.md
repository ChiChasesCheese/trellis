---
slug: binary-tree-zigzag-level-order-traversal
---
## Q
**LC 103 二叉树的锯齿形层序遍历**｜Medium

返回二叉树的层序遍历，第一层从左往右，第二层从右往左，交替进行。

## A
**一句话。** 队列 BFS，每轮先用 `len(q)` 固定本层节点数，每层始终按从左到右入队，只在写入答案时按开关 `ltr` 反转该层。

```python
def zigzag_level_order(root):
    ans, ltr = [], True              # ltr：本层是否从左到右
    q = deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):      # 快照：本层节点数
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)  # 孩子属于下一层
            if node.right:
                q.append(node.right)
        ans.append(level if ltr else level[::-1])  # 只在输出时反转
        ltr = not ltr
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(w)`。

**易错点。**
- 空树写成 `deque([root])`：`root` 为 `None` 时读 `.val` 抛 `AttributeError`，应返回 `[]`。
- 开关初值写反：第 0 层是正序，`[3,9,20,null,null,15,7]` 会得 `[[3],[9,20],[7,15]]`，应为 `[[3],[20,9],[15,7]]`。
- 忘了每层翻转 `ltr`：全部正序，`[3,9,20,null,null,15,7]` 得 `[[3],[9,20],[15,7]]`，应为 `[[3],[20,9],[15,7]]`。

**追问。**
- 还有别的写法吗？：不用队列，每层是一个列表，用推导式生成下一层，`ltr` 开关照旧，写法短但每轮重建列表。
- 自底向上层序（LC 107）？：最后 `ans.reverse()`。
- 只要每层最右的节点（LC 199）？：每层取 `level[-1]`。

**同模式。** LC 102 二叉树的层序遍历、LC 107 层序遍历 II、LC 199 二叉树的右视图、LC 637 二叉树的层平均值
