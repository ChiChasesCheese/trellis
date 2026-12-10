---
slug: serialize-and-deserialize-n-ary-tree
---
## Q
**LC 428 序列化和反序列化 N 叉树**｜Hard

把 N 叉树转成字符串，再还原成原树，格式自定，算法必须无状态（不能用成员变量保存状态）。

## A
**一句话。** 先序遍历，每个结点连写两个数「值，孩子个数」，读时 `val, k = next(it), next(it)`，再递归建 `k` 棵子树，不需要分隔符或空标记。

```python
class Codec:
    def serialize(self, root):
        out = []
        def dfs(node):
            out.append(node.val)
            out.append(len(node.children))   # 个数自带边界
            for child in node.children:
                dfs(child)               # 先序
        if root:
            dfs(root)
        return " ".join(map(str, out))

    def deserialize(self, data):
        it = iter(map(int, data.split()))
        def build():
            val, k = next(it), next(it)  # 先读个数，再读 k 棵子树
            return Node(val, [build() for _ in range(k)])
        return build() if data else None
```

**复杂度。** 时间 `O(n)`，空间 `O(n)`。

**易错点。**
- 只存先序的值：`1→[2,3]` 与 `1→2→3` 都是 `1 2 3`，不可逆，要加孩子个数。
- 空树不判空：`"".split()` 为空，`next(tokens)` 抛 `StopIteration`。
- 把迭代器 `it` 存进 `self`：题面禁止，两次调用会互相污染。

**追问。**
- 还有别的写法吗？：每个结点一次 `append(f"{val} {k}")`，`build` 里先建结点再循环 `k` 次追加孩子，读法相同，但要拆开建结点和接孩子两步。
- 树高 1000 递归会爆吗？：会，调大递归上限，或改显式栈：序列化反着压孩子，反序列化用「结点栈加还缺几个孩子」并行栈。
- 结点值是任意字符串？：用 `json.dumps` 嵌套列表，或给 token 加长度前缀。

**同模式。** LC 297 二叉树的序列化与反序列化、LC 449 序列化和反序列化二叉搜索树、LC 331 验证二叉树的前序序列化、LC 536 从字符串生成二叉树
