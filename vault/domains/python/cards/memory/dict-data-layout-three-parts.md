---
id: dict-data-layout-three-parts
node: memory.object-size
type: cloze
source: cpython-internals
---
CPython 里用「分裂表」（split table）的 dict 由三部分组成：{{c1::dictobject 结构体本身}}、{{c2::一个 dict-keys 对象（存哈希索引和 key）}}、{{c3::一个 values 数组（按位置对应存 value）}}；普通的 dict 用合并表（combined table），没有 values 数组，value 和 key 存在同一个条目里。
