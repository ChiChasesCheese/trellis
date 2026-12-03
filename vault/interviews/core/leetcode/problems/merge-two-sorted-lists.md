---
slug: merge-two-sorted-lists
---
## Q
**LC 21 合并两个有序链表**｜Easy

把两个升序链表拼接成一个新的升序链表并返回。

## A
**一句话。** 哨兵加尾指针，每轮先交换让 `list1` 恒为较小的队头，把它接到结果尾，一方走空后整段接上另一方；相等时不交换，保持稳定。

```python
def merge_two_lists(list1, list2):
    dummy = tail = ListNode()
    while list1 and list2:
        if list1.val > list2.val:
            list1, list2 = list2, list1  # list1 恒为较小者
        tail.next = list1
        tail, list1 = list1, list1.next
    tail.next = list1 or list2   # 剩余整段直接接上
    return dummy.next
```

**复杂度。** 时间 `O(m+n)`，空间 `O(1)`。

**易错点。**
- 循环后忘了接剩余部分：`[1,2,4]` 与 `[1,3,4]` 输出 `[1,1,2,3,4]`，丢了最后的 `4`。
- 不用哨兵：每步多一个「是不是第一个」的分支，容易空指针。

**追问。**
- 合并 `k` 条链（LC 23）？：分治两两合并，`O(N log k)`；逐条往前并会退化成 `O(kN)`。
- 还有别的写法吗？：`if list1.val <= list2.val` / `else` 两个分支各写一遍 `tail.next = …` 和前进，不用交换，但代码重复一份。
- 怎么用它排序链表（LC 148）？：快慢指针找中点断开，两半递归排序再合并。

**同模式。** LC 23 合并 K 个升序链表、LC 148 排序链表、LC 88 合并两个有序数组、LC 86 分隔链表
