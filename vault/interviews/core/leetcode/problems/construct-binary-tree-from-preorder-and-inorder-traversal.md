---
slug: construct-binary-tree-from-preorder-and-inorder-traversal
---
## Q
**LC 105 从前序与中序遍历序列构造二叉树**｜Medium

给无重复元素的二叉树前序和中序遍历，构造这棵树。

## A
**一句话。** 先序区间 `[pl, pr)` 的第一个是根，它在中序里的位置 `k` 把中序 `[il, ir)` 切成左右子树，左子树大小 `k - il` 再把先序同步切开；返回子树的根让父亲接住。

```python
def build_tree(preorder, inorder):
    pos = {v: i for i, v in enumerate(inorder)}   # 值 -> 下标
    def build(pl, pr, il, ir):       # 先序 [pl,pr)，中序 [il,ir)
        if pl == pr:
            return None              # 空区间：空树
        val = preorder[pl]           # 先序第一个就是根
        k = pos[val]                 # 根在中序里的位置
        size = k - il                # 左子树节点数
        left = build(pl + 1, pl + 1 + size, il, k)
        right = build(pl + 1 + size, pr, k + 1, ir)
        return TreeNode(val, left, right)
    return build(0, len(preorder), 0, len(inorder))
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 左子树大小写成 `k`、忘了减 `il`：`[3,9,20,15,7]` 与 `[9,3,15,20,7]` 在右子树里切错区间，抛 `IndexError`，应得 `[3,9,20,null,null,15,7]`。
- 右子树先序起点写成 `pl + size`：漏掉根本身，同一输入也抛 `IndexError`，要写 `pl + 1 + size`。
- 每层 `inorder.index` 加切片：每层 `O(n)`，总 `O(n^2)`；哈希表 `pos` 让每个节点 `O(1)`。

**追问。**
- 还有别的写法吗？：用 `iter(preorder)` 顺序消费先序，只传中序区间 `build(lo, hi)`，先左后右，不用算左子树大小，但先左后右的顺序写反就会错位。
- 只给前序和后序行吗？：一般不行，只有一个孩子时分不清左右（LC 889 接受任意一种）。
- 有重复值怎么办？：哈希表无法唯一定位根，树也可能不唯一，需要额外信息。

**同模式。** LC 106 从中序与后序遍历序列构造二叉树、LC 889 从前序与后序遍历序列构造二叉树、LC 108 将有序数组转换为二叉搜索树、LC 297 二叉树的序列化与反序列化
