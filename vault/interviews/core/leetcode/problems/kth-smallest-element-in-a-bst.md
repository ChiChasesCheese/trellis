---
slug: kth-smallest-element-in-a-bst
---
## Q
**LC 230 二叉搜索树中第 K 小的元素**｜Medium

给二叉搜索树的根节点 `root` 和整数 `k`，返回第 `k` 小的元素（`k` 从 `1` 开始）。

## A
**一句话。** BST 的中序遍历是升序：把中序写成生成器 `walk`，跳过前 `k - 1` 个，取下一个。

```python
def kth_smallest(root, k):
    def walk(node):              # 中序生成节点（BST 即升序）
        if node:
            yield from walk(node.left)
            yield node
            yield from walk(node.right)
    # 跳过前 k-1 个，取到第 k 个就停，不会走完整棵树
    return next(islice(walk(root), k - 1, None)).val
```

**复杂度。** 时间 `O(h + k)` 个节点，每个值最多经过 `h` 层 `yield from`，即 `O(k·h)`；空间 `O(h)`。

**易错点。**
- `yield node` 放在 `walk(node.left)` 之前：变成先序，`[5,3,6,2,4,null,null,1]`、`k = 3` 得 `2`，应为 `3`。
- `islice(walk(root), k, None)`：多跳一个，`[2,1,3]`、`k = 1` 得 `2`，应为 `1`。
- 用递归写链状 BST：`10^4` 层超过 CPython 递归上限，抛 `RecursionError`。

**追问。**
- 树频繁修改且频繁查询？：每个节点维护子树大小 `size`，按左子树大小与 `k` 比较往下走，`O(h)`。
- 第 `k` 大？：镜像遍历（右、根、左），或求第 `n - k + 1` 小。
- 还有别的写法吗？：递归中序里用 `nonlocal k` 倒数，数到 `0` 就返回并一路上传，不建生成器，但要手写「已找到」的传播。

**同模式。** LC 98 验证二叉搜索树、LC 173 二叉搜索树迭代器、LC 94 二叉树的中序遍历、LC 538 把二叉搜索树转换为累加树
