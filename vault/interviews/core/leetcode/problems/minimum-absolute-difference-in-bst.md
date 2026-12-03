---
slug: minimum-absolute-difference-in-bst
---
## Q
**LC 530 二叉搜索树的最小绝对差**｜Easy

二叉搜索树中，任意两个不同节点值之差的最小绝对值。

## A
**一句话。** 中序遍历是升序，最小差只在相邻值之间，把中序写成生成器 `walk`，只看相邻两个节点。

```python
def get_minimum_difference(root):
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
- 只比父子：`[10,4,null,null,9]` 中 `10` 与 `9` 差 `1`，只比父子得 `5`。
- 用 `zip(walk(root), walk(root))` 代替 `pairwise`：每个节点配自己，差全为 `0`，`[4,2,6]` 得 `0`，应为 `2`。

**追问。**
- 想省递归栈？：Morris 中序，借空右指针临时连回后继，`O(1)` 空间。
- 不是 BST 呢？：取出全部值排序比相邻，`O(n log n)`。
- 还有别的写法吗？：递归中序，用 `nonlocal` 记上一个值 `prev` 和答案，边走边比，省掉生成器的逐层转交，但要手写状态。

**同模式。** LC 783 二叉搜索树节点最小距离、LC 98 验证二叉搜索树、LC 230 二叉搜索树中第 K 小的元素、LC 501 二叉搜索树中的众数
