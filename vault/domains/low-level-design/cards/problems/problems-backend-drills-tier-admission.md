---
id: problems-backend-drills-tier-admission
node: problems.backend-drills.concurrency-controller
type: qa
step: 1
---
## Q
实现公平准入：每轮有 `slots` 个空位，等待的任务分优先级档（tier），每档下有多个项目。规则：高档拿走剩下空位的 80%，档内按项目轮转、一次一个，同一项目里最老的先走。5,000 个任务的批量和 20 个任务的交付同时在等，怎么写，测试怎么证明交付不被挡住、低档也不饿死？

## A
**每一条规则只切分上一条规则留下的部分：先按档切名额，再在档内轮转项目，最后在项目内取最老的。**

```mermaid
flowchart TD
    A[100 个空位] --> B[高档拿 80]
    B --> C[剩 20 给低档]
    B --> D[档内项目轮转]
    D --> E[项目内最老先走]
    C --> F[没人用的名额再放下去]
```

```python
def round_robin(tier, n):                        # tier: {项目: deque(任务，最老在前)}
    out = []
    while len(out) < n and any(tier.values()):
        for jobs in tier.values():               # 一轮每个项目只取一个
            if jobs and len(out) < n:
                out.append(jobs.popleft())
    return out

def pick(slots, tiers, share=0.8):               # tiers 从高优先级到低
    out, left = [], slots
    for i, tier in enumerate(tiers):
        quota = left if i == len(tiers) - 1 else int(left * share)   # 分走"剩下的"80%
        got = round_robin(tier, quota)
        out += got; left -= len(got)
    for tier in tiers:                           # 别让名额空着：没人用的名额再按优先级放下去
        got = round_robin(tier, left)
        out += got; left -= len(got)
    return out
```

测试把行为钉死：

- **交付不被批量挡住**：高档有 `batch` 5,000 个和 `delivery` 20 个，低档 1,000 个；100 个空位，结果 `delivery` 20 个全在其中。轮转先让两个项目各拿一个，交付的 20 个在前 40 个名额里就拿完，高档剩下的名额都归 `batch`：80 个名额是 60 个 `batch` 加 20 个 `delivery`
- **低档不饿死**：低档拿到剩下的 20 个名额。三档时依次是 80、16、4（`0.8 × 100`，`0.8 × 20`，最后一档拿剩下的 4）；严格优先级则低档永远是 0
- **名额不空着**：高档只有 5 个、中档 3 个时，最低档拿到 92 个，不是 4 个
- **项目内先来先走**：只有一个项目时，结果恰好是提交顺序的前几个

**坑：** 严格优先级，只要高档有等待的任务，低档就一个都不出；`int(left * share)` 取整后别忘了最后一档拿"剩下的"，不然名额会漏掉。

<details class="pt" markdown="1"><summary>追问</summary>

- 80% 这个数怎么定？它决定低档排空的速度：低档每轮至少拿到 `left × 0.2`，值越大，高档越快、低档越慢；要有硬保证就给低档一个最小名额
- 项目有权重怎么办？轮转改成按权重取：权重 3 的项目每轮取 3 个

</details>

**知识点：** 公平调度（Fair Scheduling）、轮转（Round Robin）、防饿死（Starvation）
