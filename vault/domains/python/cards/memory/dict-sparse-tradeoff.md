---
id: dict-sparse-tradeoff
node: memory.object-size
type: qa
source: cpython-internals
---
## Q
把 dict 内部哈希表做得更稀疏（sparse，多留空位、少装填）对性能有什么两面的影响？

## A
更稀疏能减少哈希碰撞（collision），让单个 key 的读写更快；代价是多占内存，表太大时缓存命中率也会下降。遍历不受影响：3.6 起键值按插入顺序紧挨着存在条目数组里，`keys()`/`items()`/`values()`/`__iter__()` 只走这个数组，不扫哈希表的空位（3.6 之前要扫描每一个槽位，容量翻倍，要访问的内存也翻倍）。
