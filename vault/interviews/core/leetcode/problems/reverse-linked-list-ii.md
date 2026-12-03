---
slug: reverse-linked-list-ii
---
## Q
**LC 92 反转链表 II**｜Medium

反转单链表中从位置 `left` 到 `right`（从 1 起）的节点，一趟扫描完成。

## A
**一句话。** 哨兵加 `p0`（停在 `left-1`），只反转 `right - left + 1` 个节点：边走边把 `cur` 摘下来接到已反转部分前面，再用 `p0` 和段尾 `tail` 把两头接回。

```python
def reverse_between(head, left, right):
    dummy = ListNode(0, head)        # left = 1 时也有前驱
    p0 = dummy
    for _ in range(left - 1):
        p0 = p0.next                 # p0 是段前一个节点
    pre, cur = None, p0.next
    for _ in range(right - left + 1):
        nxt = cur.next               # 先存后继，否则改向后断链
        cur.next = pre
        pre, cur = cur, nxt
    tail = p0.next                   # 原段首，现为段尾
    tail.next = cur                  # 段尾接段后
    p0.next = pre                    # 段前接新头
    return dummy.next
```

**复杂度。** 时间 `O(n)`，空间 `O(1)`。

**易错点。**
- 漏掉 `tail.next = cur`：段尾还指向 `None`，丢了后面，`[1,2,3,4,5]` 反转 `2..4` 得 `[1,4,3,2]`，应为 `[1,4,3,2,5]`。
- 循环次数写成 `right - left`：少反转一个，同一输入得 `[1,3,2,4,5]`。
- 返回 `head` 而不是 `dummy.next`：`left = 1` 时头会变，`[1,2,3]` 反转 `1..2` 得 `[1,3]`，应为 `[2,1,3]`。

**追问。**
- 还有别的写法吗？：头插法不写反转循环：`pre` 停在 `left-1`，把 `cur` 后面的节点依次摘下来插到 `pre` 后面，共 `right - left` 次，少接一次两头，但指针更绕。
- 每 `k` 个一组反转（LC 25）？：对每组做一次头插法，不足 `k` 个的最后一组不动。
- 整条反转（LC 206）？：`left=1`、`right=n` 的特例，`prev, cur` 两指针更短。

**同模式。** LC 206 反转链表、LC 25 K 个一组翻转链表、LC 24 两两交换链表中的节点、LC 143 重排链表
