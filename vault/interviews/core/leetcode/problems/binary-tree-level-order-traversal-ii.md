---
slug: binary-tree-level-order-traversal-ii
---
## Q
**LC 107 二叉树的层序遍历 II**｜Medium

返回二叉树自底向上的层序遍历：从叶子所在层到根所在层，每层从左到右。

## A
**一句话。** 队列 BFS，每轮先用 `len(q)` 固定本层节点数，自顶向下收集各层，最后把各层整体反转。

```python
def level_order_bottom(root):
    ans = []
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
        ans.append(level)
    return ans[::-1]                 # 自顶向下收集，最后整体反转
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 空树写成 `deque([root])`：`root` 为 `None` 时弹出后读 `.val` 抛 `AttributeError`，应返回 `[]`，所以写 `deque([root] if root else [])`。
- 反转整条 BFS 序列：`[3,9,20,15,7]` 反转成 `[7,15,20,9,3]`，丢了分层，层内顺序也反了。
- 孩子不判空就入队：`None` 混进下一层，`node.val` 报 `AttributeError`。

**追问。**
- 还有别的写法吗？：不用队列，每层是一个列表，`level = [c for n in level for c in (n.left, n.right) if c]` 生成下一层，写法短但每轮重建列表。
- 不想最后反转？：用 `deque`，每收集一层就 `appendleft`。
- 之字形、右视图怎么改？：之字形奇数层反转该层；右视图每层只取最后一个。

**同模式。** LC 102 二叉树的层序遍历、LC 103 之字形层序遍历、LC 199 二叉树的右视图、LC 429 N 叉树的层序遍历
