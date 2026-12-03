---
slug: remove-duplicates-from-sorted-list-ii
---
## Q
**LC 82 删除排序链表中的重复元素 II**｜Medium

升序链表，删除所有出现重复的数字，一个都不留，返回新链表。

## A
**一句话。** 哨兵 `dummy` 加 `prev`（最后确定保留的节点），只看 `prev.next` 和它的后继：同值就把整段值为 `x` 的节点逐个删掉，`prev` 不动；不同值才前进。

```python
def delete_duplicates(head):
    dummy = ListNode(0, head)        # 头也可能被删，需要哨兵
    prev = dummy                     # prev 是最后一个确定保留的节点
    while prev.next and prev.next.next:
        x = prev.next.val
        if prev.next.next.val == x:  # 有重复，整段值为 x 的都删
            while prev.next and prev.next.val == x:
                prev.next = prev.next.next
        else:
            prev = prev.next
    return dummy.next
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 留一个（LC 83 的做法）：`[1,2,3,3,4,4,5]` 得 `[1,2,3,4,5]`，应为 `[1,2,5]`。
- 跳段后让 `prev` 前进：下一段重复值被误保留，`[1,1,2,2,3]` 应为 `[3]`。
- 没有哑结点：头结点属于重复段时无 `prev` 可接，`[1,1,2]` 应为 `[2]`。

**追问。**
- 还有别的写法吗？：`prev`、`cur` 两个指针，`cur` 数出重复段后让 `prev.next = cur` 一次跳过，不用内层删除循环，但要多管一个指针。
- 链表无序呢？：先 `Counter` 统计，再扫一遍删掉计数不为 `1` 的结点。
- 递归怎么写？：头与下一个不同则 `head.next = f(head.next)`，相同则跳过整段返回 `f(段后)`。

**同模式。** LC 83 删除排序链表中的重复元素、LC 80 删除有序数组中的重复项 II、LC 203 移除链表元素、LC 19 删除链表的倒数第 N 个结点
