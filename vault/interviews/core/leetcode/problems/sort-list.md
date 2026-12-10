---
slug: sort-list
---
## Q
**LC 148 排序链表**｜Medium

把链表按升序排序，要求 `O(n log n)` 时间。

## A
**一句话。** 归并排序：`slow`、`fast` 同起点找中点，`pre` 记住左半末尾并剪断，递归排两半，再用交换式 `merge` 合并两个有序链表。

```python
def sort_list(head):
    if not head or not head.next:
        return head                  # 0 或 1 个节点已有序
    pre, slow, fast = None, head, head   # 循环后 slow 是后半段头，pre 是前半段尾
    while fast and fast.next:
        pre, slow = slow, slow.next
        fast = fast.next.next
    pre.next = None                  # 必须剪断，否则递归不收敛
    return merge(sort_list(head), sort_list(slow))

def merge(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val > b.val:
            a, b = b, a              # a 恒为较小者，相等取 a 保持稳定
        tail.next = a
        tail, a = a, a.next
    tail.next = a or b               # 剩余整段直接接上
    return dummy.next
```

**复杂度。** 时间 `O(n log n)`，空间 `O(log n)`（递归栈）。

**易错点。**
- 找中点后没剪断 `pre.next`：`[2,1]` 左半仍是 `2 -> 1`，无限递归；应得 `[1,2]`。
- `merge` 里忘了推进 `tail`：合并 `[1,3]` 与 `[2]` 只剩 `[3]`，应得 `[1,2,3]`。

**追问。**
- 还有别的写法吗？：`slow, fast = head, head.next` 起步，`fast` 多走一步让 `slow` 停在左半末尾，`mid, slow.next = slow.next, None` 一步剪断，不用 `pre`，但起点要错开一位。
- 怎么做到 `O(1)` 空间？：自底向上归并，按 1、2、4… 的步长切段合并，不用递归。
- 为什么不用快排？：链表无法随机访问，选枢轴和划分都别扭，最坏 `O(n^2)`；归并稳定 `O(n log n)`。

**同模式。** LC 21 合并两个有序链表、LC 23 合并 K 个升序链表、LC 147 对链表进行插入排序、LC 912 排序数组
