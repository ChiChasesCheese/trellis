---
slug: validate-binary-search-tree
---
## Q
**LC 98 验证二叉搜索树**｜Medium

判断二叉树是否是有效 BST：左子树严格小于根，右子树严格大于根，子树也都是 BST。

## A
**一句话。** BST 的中序遍历严格递增，把中序写成生成器 `walk`，相邻两个节点必须 `a.val < b.val`，出现 `<=` 就失败。

```python
def is_valid_bst(root):
    def walk(node):              # 中序生成节点（BST 即升序）
        if node:
            yield from walk(node.left)
            yield node
            yield from walk(node.right)
    pairs = pairwise(walk(root))   # 中序相邻的两个节点
    return all(a.val < b.val for a, b in pairs)  # 严格递增
```

**复杂度。** 时间 `O(n·h)`（每个值最多经过 `h` 层 `yield from`，遇到逆序提前停），空间 `O(h)`。

**易错点。**
- 只比较节点和它的孩子：`[5,4,6,null,null,3,7]` 每个节点都合格，但 `3` 在根 `5` 的右子树里，应为 `False`。
- 用 `<` 判失败：`[1,1]` 两个值相等，应为 `False`。
- `yield node` 放在 `walk(node.left)` 之前：变成先序，`[2,1,3]` 得 `False`，应为 `True`。

**追问。**
- 自顶向下传区间怎么写？：`check(node, lo, hi)`，往左收紧上界，往右收紧下界，要求 `lo < val < hi`。
- 怕递归太深呢？：迭代中序，一路向左压栈，弹出时和 `prev` 比较。
- 还有别的写法吗？：递归中序，`nonlocal prev` 记上一个值，遇到 `<=` 立刻返回 `False`，省掉生成器的逐层转交，但要手写状态与提前返回。

**同模式。** LC 230 BST 中第 K 小的元素、LC 99 恢复二叉搜索树、LC 530 BST 的最小绝对差、LC 94 二叉树的中序遍历
