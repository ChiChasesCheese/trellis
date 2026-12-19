---
id: problems-backend-drills-task-validator
node: problems.backend-drills.task-validator
type: qa
step: 1
---
## Q
实现评测任务的静态校验器：参考解存在并且能通过；什么都不做的 agent 必须失败；Dockerfile 没有把 `tests/` 或 `solution/` 拷进镜像；测试读到的文件在任务说明里都提到过。每条规则怎么写，怎么证明规则本身是对的？

## A
**每条规则返回一句话问题，空列表代表通过；每条规则配一个让它失败的任务，没有失败的样本就说明不了规则有用。**

```mermaid
flowchart TD
    A[任务目录] --> B[参考解当 agent 跑]
    A --> C[空操作 agent 跑]
    A --> D[扫 Dockerfile]
    A --> E[对照测试与说明]
    B --> F[问题列表]
    C --> F
    D --> F
    E --> F
```

| 规则 | 检查 | 失败样本 |
|---|---|---|
| 有参考解 | `solution/solve.sh` 存在 | 删掉这个文件 |
| 参考解通过 | 当 agent 跑，奖励为 1 | 参考解什么都不做 |
| 空操作失败 | `true` 当 agent，奖励为 0 | 测试脚本永远成功 |
| 镜像无泄漏 | `COPY` 或 `ADD` 行不含 `tests`、`solution` | `COPY tests /tests` |
| 说明完整 | 测试里出现的文件名，说明里都有 | 测试读 `out.txt`，说明没提 |

```python
def validate(task, log):
    probs, p = [], lambda *a: os.path.join(task, *a)
    solve = p("solution", "solve.sh")
    if not os.path.exists(solve):
        probs.append("no oracle")                        # 没有参考解：无法证明题可解
    else:
        r = rollout(task, f"bash {solve}", log)          # 参考解当 agent 跑一遍
        if r.get("reward") != 1: probs.append(f"oracle does not pass ({r['status']})")
    r = rollout(task, "true", log)                       # 什么都不做的 agent 必须失败
    if r.get("reward") != 0: probs.append("no-op agent does not fail")
    docker = open(p("env", "Dockerfile")).read() if os.path.exists(p("env", "Dockerfile")) else ""
    for line in docker.splitlines():
        if re.match(r"\s*(COPY|ADD)\b", line, re.I) and re.search(r"\b(tests|solution)\b", line):
            probs.append(f"image copies tests or solution: {line.strip()}")
    instruction = open(p("instruction.md")).read()
    for name in sorted(set(re.findall(r"[\w./-]+\.\w+", open(p("tests", "test.sh")).read()))):
        if name != "test.sh" and name not in instruction:
            probs.append(f"tests read {name} but the instruction never names it")
    return probs
```

测试：一个好任务返回 `[]`；五个失败样本各返回包含对应问题的列表。

**坑：** 只检查"测试能通过"。一个测试永远成功的任务，参考解也"通过"，只有空操作那一条能抓住它；反过来，一个说明里没写清文件名的任务，agent 做对了也过不了测试，这是任务的毛病，不是 agent 的。公开的 Terminal-Bench 2.0 的 CI 检查包含这几项：参考解运行并通过，空操作 agent 失败，Dockerfile 不含测试和参考解，测试和参考解都用到的文件在说明里提到。

<details class="pt" markdown="1"><summary>追问</summary>

- 校验器能证明任务没问题吗？不能：它只能排除已知的坏法。公开的 Terminal-Bench 2.0 在自动检查之后还有对抗式的作弊 agent 和约 3 个评审小时的人工审查，229 个投稿任务留下 89 个
- 文件名用正则抓会漏吗？会：被拼接出来的路径抓不到；规则宁可误报让人看一眼，也不放过

</details>

**知识点：** 静态检查（Static Checks）、可解性（Solvability）、基准完整性（Benchmark Integrity）
