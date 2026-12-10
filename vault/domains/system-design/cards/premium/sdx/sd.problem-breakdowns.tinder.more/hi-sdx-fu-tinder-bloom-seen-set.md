---
id: hi-sdx-fu-tinder-bloom-seen-set
node: sd.problem-breakdowns.tinder.more
type: qa
step: 5
---
## Q
**约会应用的 seen set 用 Bloom filter，省多少，为什么安全**｜补充 · 约会应用 · 追问

面试官：「seen set（已划过、绝不能再展示的集合）里，3×10^11 条滑动边显式存成 8 字节用户 id 约 2.4 TB；每用户一个 Bloom filter（假阳性率 0.1%，约 14.38 比特每元素）约 0.539 TB。省多少？Bloom filter 唯一出错的方向是什么，为什么这是安全的？」

## A
**结论。** 约 2.4 ÷ 0.539 ≈ 4.45 倍。Bloom filter 没有假阴性，不会把确实划过的人误判为没划过，所以划过的档案绝不会被重新展示。出错只可能是假阳性：偶尔把从未划过的候选人误排除，在几千人的候选池里少展示一个人，代价可以忽略。
