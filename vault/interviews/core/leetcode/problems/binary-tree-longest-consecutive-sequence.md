---
slug: binary-tree-longest-consecutive-sequence
---
## Q
**LC 298 二叉树最长连续序列**｜Medium

求二叉树中自上而下、每步恰好递增 `1` 的最长路径的节点数（可从任意节点开始）。

## A
**一句话。** 自顶向下 `dfs(node, pre, length)`：把父亲的值和「以父亲结尾的连续长度」往下传，进入节点时先比较 `node.val == pre + 1` 更新长度，再结算 `ans`；空节点直接返回。

```python
def longest_consecutive(root):
    ans = 0

    # pre：父亲的值，length：以父亲结尾的连续长度
    def dfs(node, pre, length):
        nonlocal ans
        if node is None:
            return
        # 先用当前节点更新摘要：比父亲大一就接上，否则重置为 1
        length = length + 1 if node.val == pre + 1 else 1
        ans = max(ans, length)
        dfs(node.left, node.val, length)
        dfs(node.right, node.val, length)

    dfs(root, -inf, 0)               # 根没有父亲，-inf 保证从 1 起
    return ans
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`。

**易错点。**
- 条件写成 `abs(child.val - node.val) == 1`：把递减也算上，`[2,null,3,2,null,1]` 得 `4`，应为 `2`。
- 不满足时忘了重置为 `1`：长度一直累加，答案偏大。
- 链状树有 `30000` 层：递归超过 CPython 默认上限，要调高或改显式栈。

**追问。**
- 还有别的写法吗？：在循环里先判断孩子是否非空，再把 `length + 1 if child.val == node.val + 1 else 1` 传给孩子，少一层空节点调用，但结算要放在进入前。
- 路径可递增也可递减、能拐弯（LC 549）？：后序遍历，每个节点返回向下最长递增链和递减链，拐点处合并 `inc + dec - 1`。

**同模式。** LC 549 二叉树中最长的连续序列、LC 124 二叉树中的最大路径和、LC 687 最长同值路径、LC 543 二叉树的直径
