---
slug: recover-binary-search-tree
---
## Q
**LC 99 恢复二叉搜索树**｜Medium

BST 中恰好两个节点的值被交换了，不改结构，把它恢复。

## A
**一句话。** 中序遍历应严格升序，把中序写成生成器 `walk`，收集相邻逆序对 `bad`：第一处逆序取较大者，最后一处逆序取较小者，交换两值。

```python
def recover_tree(root):
    def walk(node):              # 中序生成节点（BST 即升序）
        if node:
            yield from walk(node.left)
            yield node
            yield from walk(node.right)
    pairs = pairwise(walk(root))   # 中序相邻的两个节点
    bad = [(a, b) for a, b in pairs if a.val > b.val]  # 逆序对
    # 交换的两点相邻时只有一对逆序，首末就是同一对
    x, y = bad[0][0], bad[-1][1]   # 首个逆序的大者，末个的小者
    x.val, y.val = y.val, x.val
```

**复杂度。** 时间 `O(n·h)`（每个值最多经过 `h` 层 `yield from`），空间 `O(h)`。

**易错点。**
- 只用 `bad[0]`：不相邻互换有两处逆序，中序 `3,2,1` 只换 `3,2` 得 `2,3,1`，应换 `3,1`。
- 取 `bad[0][1]` 当 `x`：相邻互换只有一处逆序，中序 `1,3,2,4` 得 `x = 2`、`y = 2`，什么都没换，应换 `3,2`。
- 取 `bad[-1][0]` 当 `y`：中序 `1,5,3,4,2,6` 的 `bad` 是 `(5,3)`、`(4,2)`，得 `y = 4`，应为 `2`。

**追问。**
- 进阶要 `O(1)` 空间？：Morris 中序遍历，逆序检测不变。
- 还有别的写法吗？：递归中序，`nonlocal` 记 `prev`、`first`、`second`，边走边找逆序，不收集列表，但状态要手写。

**同模式。** LC 98 验证二叉搜索树、LC 230 BST 中第 K 小的元素、LC 530 BST 的最小绝对差、LC 501 BST 中的众数
