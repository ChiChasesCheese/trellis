---
id: problems-backend-drills-rollout-harness
node: problems.backend-drills.rollout-harness
type: qa
step: 1
---
## Q
实现最小的 rollout 外壳（评测里让 agent 做一次任务的一次尝试）：在带超时的子进程里跑 agent 命令，再跑 `tests/test.sh`，退出码 0 给奖励 1，往 JSONL 追加一条记录。超时、验证器崩溃、agent 崩溃各算谁的失败？测试怎么写？

## A
**先定一条分类规则，再写代码：agent 那边的任何结局（崩溃、超时）都照样评分；验证器自己坏了才是基础设施失败，不评分、可重试。**

```mermaid
flowchart TD
    A[复制环境] --> B[跑 agent 命令]
    B -->|崩溃或超时| C[记原因 照样继续]
    B --> D[放入 tests 再验证]
    C --> D
    D -->|退出 0 或 1| E[评分 1 或 0]
    D -->|其他退出码或超时| F[infra 不评分]
```

| 情况 | 记录 | 奖励 |
|---|---|---|
| 测试通过 | `graded` | 1 |
| 测试失败 | `graded` | 0 |
| agent 超时或崩溃 | `graded`，`agent` 字段写原因 | 按最终状态评分 |
| 验证器退出码不是 0 或 1，或超时 | `infra_failure` | 空，不进分母 |

这条分类是自己定的约定，借用 pytest 的退出码：0 全过、1 有测试失败，2 到 5 是中断、内部错误、用法错误、没收集到测试，都说明验证器本身没跑成。

```python
def run_cmd(cmd, cwd, timeout):                  # 返回退出码，超时返回 "timeout"
    p = subprocess.Popen(cmd, shell=True, cwd=cwd, start_new_session=True,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        return p.wait(timeout=timeout)
    except subprocess.TimeoutExpired:
        os.killpg(p.pid, signal.SIGKILL); p.wait()   # 连子进程一起杀
        return "timeout"
```

```python
def rollout(task, agent_cmd, log, agent_timeout=5, test_timeout=5):
    work = tempfile.mkdtemp()
    rec = {"task": os.path.basename(task), "work": work}
    try:
        shutil.copytree(f"{task}/env", work, dirs_exist_ok=True)
        a = run_cmd(agent_cmd, work, agent_timeout)         # agent 崩了或超时：照样评分
        shutil.copytree(f"{task}/tests", f"{work}/tests")   # 测试到验证时才放进来
        v = run_cmd("bash tests/test.sh", work, test_timeout)
        rec["agent"] = "timeout" if a == "timeout" else ("ok" if a == 0 else f"exit {a}")
        if v in (0, 1):
            rec.update(status="graded", reward=1 if v == 0 else 0)
        else:                                               # 验证器自己坏了
            rec.update(status="infra_failure", reward=None, verifier=str(v))
    except Exception as e:                                  # 拷贝失败、磁盘满……
        rec.update(status="infra_failure", reward=None, error=repr(e))
    finally:
        shutil.rmtree(work, ignore_errors=True)             # 无论如何清理
        with open(log, "a") as f: f.write(json.dumps(rec) + "\n")
    return rec
```

七个测试：通过得 1；agent 先写好答案再 `exit 3` 仍得 1，只 `exit 3` 得 0；`sleep 30` 配 0.3 秒超时得 0 且 `agent` 是 `timeout`；`test.sh` 里 `exit 2` 是 `infra_failure` 且奖励为空；`test.sh` 睡过超时也是；删掉 `tests/` 目录得 `infra_failure` 且工作目录不存在；agent 运行时 `tests/` 不存在。

**坑：** 把基础设施失败当成 agent 失败打 0 分。一次磁盘满就让一批任务看起来"agent 做不出来"，分数被低估；分母里不该有这些行。

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么 `start_new_session` 加 `killpg`？只杀 shell，它的子进程还在跑，会写文件、占端口，污染下一次 rollout
- 验证器超时一定是基础设施的错吗？不一定：agent 留下的死循环也会拖住测试。所以验证超时先重试一次，仍超时再记 `infra_failure` 并留下日志供人看，不要静默丢掉
- 为什么 agent 超时仍然评分？评分看最终状态，不看过程；agent 在超时前可能已经做对了

</details>

**知识点：** 失败分类（Failure Classification）、进程与超时（Subprocess Timeouts）、清理（Cleanup in finally）
