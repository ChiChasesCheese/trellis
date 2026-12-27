---
id: lists-outline
node: basics.lists
type: qa
---
## Q
**列表｜Lists** 什么时候用列表？

## A
**思路。** 先看顺序是否重要；顺序重要就用列表。
- 列表（list）：有序，可变，按下标取值。适合顺序重要的数据
- 元组（tuple）：有序，不可变；适合做字典的键
  - 嵌套一层说明
- 集合（set）：无序，去重

**易错点。** 见 [[basics.code|代码卡]] 和 [[missing-card]]。

**例题：** LC 1 两数之和
先排序；再双指针。

**同模式的题：** LC 15、LC 16
