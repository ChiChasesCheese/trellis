---
slug: partition-list
---
## Q
**LC 86 分隔链表**｜Medium

把链表分隔，使所有 `< x` 的节点排在 `>= x` 的节点之前，两部分内部保持原相对顺序。

## A
**一句话。** 拆成小链和大链两条（各用哨兵，`s`、`l` 是各自的尾），遍历一遍按值分发，断开大链尾巴后把小链接到大链头。

```python
def partition(head, x):
    small = s = ListNode()           # 两个哨兵，s、l 是各自的尾
    large = l = ListNode()
    while head:
        if head.val < x:
            s.next = head            # 挂到小链尾
            s = head
        else:
            l.next = head            # 挂到大链尾
            l = head
        head = head.next
    l.next = None                    # 大链尾可能还连着原节点，必须断开
    s.next = large.next              # 小链接大链
    return small.next
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 忘了 `l.next = None`：`[3,1]`、`x = 3` 中 `3.next` 还指着 `1`，成环。
- 把 `== x` 放进小链：`x = 3` 的节点 `3` 必须在大链，否则得 `[1,3,2,2,4,5]`。

**追问。**
- 三路划分呢？：多一条链，三个哨兵。
- 数组上怎么做？：荷兰国旗或快排 partition，但不稳定。

**同模式。** LC 328 奇偶链表、LC 725 分隔链表、LC 21 合并两个有序链表、LC 75 颜色分类
