---
id: fsm-persistence-checkpoint-replay-window
node: fsm.persistence
type: qa
step: 5
---
## Q
流式转换器每隔几个采样存一次检查点。检查点之后又处理了两个采样（其中一个产出了事件），进程崩溃，从检查点续跑。下游会看到什么？输出怎么才能和不崩溃时逐字相同？

## A
**检查点只覆盖状态；已经发出去的输出要和它一起记，续跑前截回检查点的位置**

- **重放窗口**：检查点之后、崩溃之前处理的采样，续跑时会再处理一遍；转换器是确定的，所以会再产出同样的事件，下游收到两份；
- **状态和输出位置一起存**：检查点里除了转换器状态，还要有“已经发出多少个输出”；续跑时输出端先截断到这个数，再继续；
- **输出端不能截断时**：给每个事件一个确定的序号（第几个事件），接收端按编号去重，重复的丢掉；
- **前提是确定性**：同一份状态加同一段输入必须产出同一串事件，转换器里不能读时钟、随机数或全局状态；
- **验收**：在每个位置存检查点、崩溃、续跑，输出都必须等于不崩溃的输出。

```python
class Conv:                                   # 顶层帧变化时产出 end / start
    def __init__(self, prev=None): self.prev = prev
    def feed(self, ts, top):
        out = []
        if top != self.prev:
            if self.prev: out.append(("end", ts, self.prev))
            if top: out.append(("start", ts, top))
            self.prev = top
        return out

samples = [(i, "ab"[(i // 2) % 2]) for i in range(1, 9)]
c, ref = Conv(), []
for ts, top in samples: ref += c.feed(ts, top)

c, sink = Conv(), []
for ts, top in samples[:6]:                    # 处理到第 6 个采样时崩溃
    sink += c.feed(ts, top)
    if ts == 4: ckpt = (ts, c.prev, len(sink))   # 状态 + 已输出个数
ts0, prev, n = ckpt

naive, c = list(sink), Conv(prev)             # 直接续跑：窗口里的事件重复
for ts, top in samples[ts0:]: naive += c.feed(ts, top)
good, c = sink[:n], Conv(prev)                # 先截回检查点的位置再续跑
for ts, top in samples[ts0:]: good += c.feed(ts, top)
print(len(ref), len(naive), good == ref)      # 9 11 True
```

**知识点：**持久化与恢复（Persistence & Resume）
