---
slug: symmetric-tree
---
## Q
**LC 101 对称二叉树**｜Easy

判断二叉树是否轴对称（左右两半互为镜像）。

## A
**一句话。** 两个节点同步往下走：`is_mirror(a, b)` 判断「应当互为镜像的一对子树」，值相同且外侧 `(a.left, b.right)`、内侧 `(a.right, b.left)` 也互为镜像；一边为空时用 `a is b`，同时为空才对称。

```python
def is_symmetric(root):
    def is_mirror(a, b):             # 左对右
        if a is None or b is None:
            return a is b            # 同时为空才对称
        # 外对外，内对内
        return (a.val == b.val
                and is_mirror(a.left, b.right)
                and is_mirror(a.right, b.left))
    return is_mirror(root.left, root.right)
```

**复杂度。** 时间 `O(n)`，空间 `O(h)`。

**易错点。**
- 同侧配对 `(a.left, b.left)` 与 `(a.right, b.right)`：`[1,2,2,3,4,4,3]` 被判 `False`，`[1,2,2,null,3,null,3]` 被判 `True`。
- 一边为空就返回 `True`：`[1,2,2,null,3,null,3]` 里 `None` 与 `3` 被当成对称，得 `True`，应为 `False`；要写 `return a is b`。

**追问。**
- 还有别的写法吗？：用栈存放成对的子树，每次弹出一对，配外侧 `(a.left, b.right)` 与内侧 `(a.right, b.left)` 再压栈，不怕递归过深，但要手写 `None` 的判断。
- 改成 BFS？：用队列成对取出，逻辑完全相同。

**同模式。** LC 100 相同的树、LC 226 翻转二叉树、LC 572 另一棵树的子树、LC 951 翻转等价二叉树
