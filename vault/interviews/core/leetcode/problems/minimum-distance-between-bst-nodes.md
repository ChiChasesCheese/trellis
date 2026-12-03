---
slug: minimum-distance-between-bst-nodes
---
## Q
**LC 783 二叉搜索树节点最小距离**｜Easy

二叉搜索树，返回任意两个不同节点值之差的最小值。

## A
**一句话。** 中序遍历是升序，最小差只会在相邻两个值之间，把中序写成生成器 `walk`，只看相邻两个节点。

```python
def min_diff_in_bst(root):
    def walk(node):              # 中序生成节点（BST 即升序）
        if node:
            yield from walk(node.left)
            yield node
            yield from walk(node.right)
    pairs = pairwise(walk(root))  # 中序相邻的两个节点
    return min(b.val - a.val for a, b in pairs)  # 差只在相邻处
```

**复杂度。** 时间 `O(n·h)`（每个值最多经过 `h` 层 `yield from`），空间 `O(h)`。

**易错点。**
- 只比父子：`[5,1,null,null,4]` 中 `5` 和 `4` 隔代，答案是 `1`，只比父子得 `3`。
- 用 `zip(walk(root), walk(root))` 代替 `pairwise`：每个节点配自己，差全为 `0`，`[4,2,6]` 得 `0`，应为 `2`。

**追问。**
- 不用递归？：用栈模拟中序，一路压左孩子，弹出访问再转右孩子。
- 不是 BST 怎么办？：取出所有值排序后比相邻，`O(n log n)`。
- 还有别的写法吗？：递归中序，用 `nonlocal` 记上一个值 `prev` 和答案，边走边比，省掉生成器的逐层转交，但要手写状态。

**同模式。** LC 530 二叉搜索树的最小绝对差、LC 98 验证二叉搜索树、LC 230 二叉搜索树中第 K 小的元素、LC 501 二叉搜索树中的众数
