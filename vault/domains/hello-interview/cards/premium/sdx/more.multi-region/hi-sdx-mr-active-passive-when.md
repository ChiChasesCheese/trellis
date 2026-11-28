---
id: hi-sdx-mr-active-passive-when
node: more.multi-region
type: qa
step: 4
---
## Q
**什么时候多区域应该选 active-passive**｜补充 · 多区域 · 追问

面试官：「active-active 看起来更好，什么时候多区域应该选 active-passive？」

## A
**结论。** 写入必须强一致、且只能有一个来源时。一个区域独占写入，没有跨区域写冲突，也不用写冲突解决逻辑。

**要点。**
- **代价：** 远端用户的写入延迟更高，区域故障时需要一次真正的故障转移事件。
- **active-active：** 每个区域都能写，延迟好，区域丢失不算事件，但必须处理并发冲突写：CRDT、last-writer-wins，或把用户分到各自的归属区域。
- **判断依据：** 业务无法容忍合并语义（支付、库存），写路径上就不该用 active-active。
