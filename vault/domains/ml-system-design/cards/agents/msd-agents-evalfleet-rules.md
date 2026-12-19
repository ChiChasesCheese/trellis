---
id: msd-agents-evalfleet-rules
node: agents.eval-fleet-scheduler
type: qa
step: 2
---
## Q
**深挖 · 三条准入规则：优先级档位、项目轮转、最老先走**｜评测机队的调度器

面试官：「具体怎么决定下一个空位给谁？一个 5 万个作业的批量任务和一个 10 个作业的小任务同时在等，各得到多少？」

## A
**三条规则，每一条只切分上一条剩下的：档位按权重分空位，档位内按项目轮转，项目内最老先走。** 档位 80% 的规则是 Mercor 文章里报告的；其余的实现是我的写法。

**规则一：加权优先级档位。** 一档拿剩下容量的 80%，下一档再拿剩下的 80%。例：100 个空位，四档：80、16、3、1（100 × 0.8 = 80；剩 20 × 0.8 = 16；剩 4 × 0.8 = 3.2 取 3；最后一档拿余下的 1）。低优先级不会停，只是流得慢。

**规则二：档内按项目轮转，一次一个作业。** 每个项目每轮最多出一个，所以 5 万个作业的批量和 10 个作业的小项目以同样速度前进；小项目 10 个作业 10 轮就跑完。

**规则三：项目内最老的先走。** 项目内不插队，保证提交顺序。

```python
from collections import deque

def allocate(free, waiting_tiers, share=0.8):
    out, left = [], free
    for i, _ in enumerate(waiting_tiers):
        # 每档拿剩下的 80%；最后一档拿余数，没人要的份额往下流
        take = left if i == len(waiting_tiers) - 1 else int(left * share)
        out.append(take)
        left -= take
    return out

def pick(projects, n):                       # projects: {名字: deque 最老在前}
    got = []
    while len(got) < n and any(projects.values()):
        for name, q in projects.items():
            if q and len(got) < n:
                got.append((name, q.popleft()))   # 一轮每项目一个
    return got

assert allocate(100, [0, 1, 2, 3]) == [80, 16, 3, 1]
assert allocate(100, [0]) == [100]           # 只有一档在等，拿走全部
got = pick({"big": deque(range(50000)), "small": deque(range(10))}, 6)
assert [n for n, _ in got].count("small") == 3
```

**工作保持（work-conserving）。** 一档没有等待的作业，它的份额就流给下一档；机队有空位又有人在等，就一定不空着。另可给最低档设保底（例如 10%，设计选择），防止被饿死。

```mermaid
flowchart TD
  A["空位"] --> B["档位分配 80 递减"]
  B --> C["档内项目轮转"]
  C --> D["项目内最老先走"]
  D --> E["作业开始"]
```

**Staff 层：**
- 轮转指针要跨轮保存：这段代码每次从第一个项目开始，空位是奇数时第一个项目总是多一个。
- 档位权重怎么定：看每档作业的截止期，而不是资历。交付档要保证「作业数 ÷ 80% × 每个空位释放间隔」在截止期内。
- 一档 80% 的参数是调出来的：太高，低档几乎不动；太低，交付挤不进去。用一个压测（批量满载加交付到达）量交付的开始等待。

<details class="pt" markdown="1"><summary>追问</summary>

- **一档拿剩下的 80%，和固定份额比有什么好处？** 低档的份额随高档需求而变：高档空闲时低档拿满，不浪费。
- **最老先走会不会让大项目里的小作业被饿住？** 项目内是 FIFO，不考虑作业大小；若作业长短悬殊，可以按预计时长分档。

</details>
