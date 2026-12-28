---
id: dict-three-part-data-layout
node: model.dict-set-internals
type: qa
source: cpython-internals
---
## Q
CPython 里一个用拆分表（split table）的 dict 在内存里由哪三个部分组成？普通的 dict 有什么不同？

## A
由三部分组成：dict 对象本身的结构体（dictobject struct，保存元数据并指向另外两部分）；一个 dict-keys 对象（保存哈希索引和所有键）；以及一个单独的 values 数组（按相同顺序保存每个键对应的值）。把键和值拆成两个独立结构，让同一个类的多个实例字典可以共享一份 key-table。普通的 dict 用合并表（combined table），没有 values 数组，值和键存在同一个条目里。
