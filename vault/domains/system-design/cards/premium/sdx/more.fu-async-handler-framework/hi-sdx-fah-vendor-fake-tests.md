---
id: hi-sdx-fah-vendor-fake-tests
node: more.fu-async-handler-framework
type: qa
step: 6
---
## Q
**怎么测供应商包装：能在副作用之后超时的假供应商**｜面试题 · 追问

面试官：「你怎么测这些包装？真供应商不会按你的意愿出错。」

## A
**一句话：** 自己造一个假供应商，让它精确复现每一种坑，再断言适配器给出的分类和最终的副作用次数。最难的一种是「副作用已经生效、调用方却超时了」：测的不是分类，而是「先查再决定，不盲目重发」。

```mermaid
flowchart TD
  A[调用 create] --> B{超时?}
  B -- 否 --> C[classify 响应]
  B -- 是 --> D[结果未知]
  D --> E{lookup 查到?}
  E -- 是 --> F[ok 不重发]
  E -- 否 --> G[重发 同一个引用号]
```

**假供应商要能复现的五种：**
- 200 带错误正文（限流藏在正文里）；
- 429 带 `Retry-After`；
- 响应很慢（用注入的时钟，不真的等）；
- 副作用生效后才超时；
- 重复请求（对方返回 500 加 `duplicate`）。

前三种断言分类和等待时间，后两种断言副作用次数：

```python
class FakeVendor:
    def __init__(self) -> None:
        self.created: set[str] = set()
        self.timeout_after_effect = False
    def create(self, ref: str) -> Resp:
        if ref in self.created:
            return Resp(500, {"error": "duplicate"})      # 重复引用号：对方的怪癖
        self.created.add(ref)                             # 副作用已经生效
        if self.timeout_after_effect:
            self.timeout_after_effect = False
            raise TimeoutError                            # 生效了，但调用方没收到回答
        return Resp(200, {"status": "done"})
    def lookup(self, ref): return ref in self.created
def call(vendor: FakeVendor, ref: str) -> str:
    try:
        kind, _ = classify(vendor.create(ref))
    except TimeoutError:
        kind = UNKNOWN                                    # 超时：结果未知
    if kind == UNKNOWN:
        return OK if vendor.lookup(ref) else call(vendor, ref)   # 先查再决定，不盲目重发
    return kind
v = FakeVendor(); v.timeout_after_effect = True
print(call(v, "ref-1"), len(v.created))                   # ok 1：超时后查到了，没有再发
print(call(v, "ref-1"), len(v.created))                   # ok 1：重复引用号也归成功
```

**Staff 层：**
- 引用号由我们生成并先落库：重发才会用同一个，供应商才有办法去重；没有引用号，「查」就无从查起。
- 供应商不支持按引用号查询时，退而求其次：对账（定时拉对方的账单和我们的记录比对），代价是未知状态持续更久。
- 每发现一种线上的新坑，就给假供应商加一条，并写进回归用例。

<details class="pt" markdown="1"><summary>追问</summary>

- **假供应商和真的不一致怎么办？** 把线上抓到的响应样本（脱敏）回放到假供应商里；契约测试对着供应商的沙箱跑，作为定期检查而不是每次提交的门槛。
- **并发的两个调用都超时？** 两个都先查：查到就都算成功；都没查到时两个都重发，靠同一个引用号让供应商去重。
</details>
