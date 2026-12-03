---
slug: remove-nth-node-from-end-of-list
---
## Q
**LC 19 删除链表的倒数第 N 个节点**｜Medium

删除链表的倒数第 `n` 个节点并返回头节点，要求只扫一趟。

## A
**一句话。** 哨兵加前后指针：`right` 先走 `n` 步，再同速前进，`right` 停在最后一个节点时 `left` 恰好是待删节点的前驱。

```python
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)        # 哨兵：可能删头
    left = right = dummy
    for _ in range(n):
        right = right.next           # 前指针先走 n 步，间距为 n
    while right.next:                # 停在最后一个节点
        left = left.next
        right = right.next
    left.next = left.next.next       # left 是被删节点的前驱
    return dummy.next
```

**复杂度。** 时间 `O(sz)`，空间 `O(1)`。

**易错点。**
- 没有哑节点：`[1]`、`n=1` 时删的是头，`left` 没有前驱。
- 返回 `head` 而不是 `dummy.next`：头被删后 `head` 已过期。
- 间距、起点、停止条件要配套：从 dummy 出发、走 `n` 步、`while right.next`，改一个就偏一位。

**追问。**
- 递归怎么写？：回溯时计数，计到 `n` 的那层删除，栈空间 `O(sz)`。
- `n` 大于长度怎么办？：先走的过程中 `right` 变空就直接返回原链表。

**同模式。** LC 876 链表的中间结点、LC 61 旋转链表、LC 142 环形链表 II、LC 160 相交链表
