---
slug: binary-tree-right-side-view
---
## Q
**LC 199 二叉树的右视图**｜Medium

站在二叉树右侧，自上而下返回能看到的节点值。

## A
**一句话。** 先右后左的 `dfs(node, depth)`：每层第一次到达的节点就是该层最右，`depth == len(ans)` 时追加。

```python
def right_side_view(root):
    ans = []
    def dfs(node, depth):
        if node is None:
            return
        if depth == len(ans):        # 这一层第一次到达：最右
            ans.append(node.val)
        dfs(node.right, depth + 1)   # 先右后左
        dfs(node.left, depth + 1)
    dfs(root, 0)
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`。

**易错点。**
- 只沿右孩子往下走：`[1,2,3,4,null,null,null,5]` 得 `[1,3]`，应为 `[1,3,4,5]`。
- 先左后右：每层第一次到达的是最左，`[1,2,3]` 得 `[1,2]`，应为 `[1,3]`。
- 漏掉 `depth == len(ans)` 的判断、每个节点都追加：`[1,2,3]` 得 `[1,3,2]`，应为 `[1,3]`。

**追问。**
- 还有别的写法吗？：层序遍历 BFS，每层取最后一个节点，`ans.append(level[-1].val)`，不依赖递归深度，但要一层层建列表。
- 左视图怎么改？：先左后右即可，其余不变。

**同模式。** LC 102 二叉树的层序遍历、LC 515 在每个树行中找最大值、LC 637 二叉树的层平均值、LC 116 填充每个节点的下一个右侧节点指针
