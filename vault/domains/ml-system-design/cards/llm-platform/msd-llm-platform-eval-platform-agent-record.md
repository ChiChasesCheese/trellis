---
id: msd-llm-platform-eval-platform-agent-record
node: llm-platform.eval-platform
type: qa
step: 13
---
## Q
**深挖 · 结果记录：只追加的结果库，种子为什么要进记录**｜agent 评测流水线

面试官：「三个月后有人问：『4 月那次 A 比 B 高 5 个点，现在复现不出来。』你的结果库里要有什么，才能回答这个问题？结果能不能改？」

## A
**每次试验写一行不可变的记录，记下重放它所需的一切；修正不改旧行，而是追加新行。** 否则分数变了没人说得清是任务变了、镜像变了、agent 变了还是运气。

```python
from dataclasses import dataclass
import sqlite3

@dataclass(frozen=True)
class TrialRecord:
    run_id: str; task: str; task_hash: str; image_digest: str
    agent_ver: str; model_ver: str; repeat: int; seed: int
    exit_reason: str; reward: float; cost_usd: float; attempt: int = 1

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE trial (run_id, task, task_hash, image_digest, agent_ver,
  model_ver, repeat, seed, exit_reason, reward, cost_usd, attempt,
  PRIMARY KEY (run_id, task, agent_ver, model_ver, repeat, attempt))""")

def write(r):  # 只 INSERT；主键冲突说明同一次尝试写了两遍，拒绝而不是覆盖
    db.execute("INSERT INTO trial VALUES (?,?,?,?,?,?,?,?,?,?,?,?)", tuple(vars(r).values()))

r = TrialRecord("r1", "t1", "ab12", "sha256:9f", "a1", "m1", 0, 42, "ok", 1.0, 0.31)
write(r)
try:
    write(r)
except sqlite3.IntegrityError:
    print("duplicate rejected")
# 重试是新的一行：attempt 加一，旧行保留
write(TrialRecord("r1", "t1", "ab12", "sha256:9f", "a1", "m1", 0, 42, "ok", 1.0, 0.30, attempt=2))
print(db.execute("select count(*) from trial").fetchone())
```

输出 `duplicate rejected` 和 `(2,)`。

**每个字段回答一个"为什么变了"。**

| 字段 | 防的是 |
|---|---|
| task_hash | 任务文件（指令、测试）改了，旧分数不能和新分数比 |
| image_digest | 同一个 tag 被重新构建，环境悄悄变了；记 digest 不记 tag |
| 版本 | agent 和模型的版本都要记，评的是两者的组合 |
| seed | 环境数据的随机种子，让同一次试验的起点能重建 |
| exit_reason | 结束的原因：ok、agent 超时、超预算、基础设施错误等，决定这次要不要计分 |
| 成本 | token 和美元，算每个成功的成本 |

**只追加的两条规则。**
- 结果库不 UPDATE、不 DELETE。基础设施失败后的重试写 `attempt + 1` 的新行，读分数时取每个 (run, task, 变体, repeat) 最后一个未被判为基础设施失败的行；旧行留着，事后能查"这个任务重试过几次"。
- 发现验证器有 bug 要重新打分：写新的打分行并指向旧行（带 `supersedes`），不覆盖。历史报告引用的数字永远可复现。

**Staff 层：**
- seed 管的是环境和任务数据的随机性。模型采样的随机性多数 API 不保证可复现，所以 seed 不等于"重跑得到同一条轨迹"；它保证起点相同，剩下的随机留给多次重复去量（推理，非出处）。
- 轨迹和产物不进这张表，只存对象存储的路径；表里放能聚合、能过滤的小字段，一行几百字节，一万次试验才几 MB。
- 主键里放 attempt，所以并发的两个执行器写同一次尝试会撞主键；这是幂等的另一半（先抢租约，再写一次）。

<details class="pt" markdown="1"><summary>追问</summary>

- **结果库为什么不能直接改错的分数？** 已经发给客户或写进报告的数字要能对上库里的行；改旧行等于改历史。要改就追加更正行，报告按行号引用。
- **task_hash 怎么算？** 对指令、测试、环境定义、种子数据按固定顺序取内容哈希；任何一个文件变动哈希就变，只有哈希相同的结果才能放在一起比。

</details>
