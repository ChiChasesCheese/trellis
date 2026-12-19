---
id: problems-backend-drills-mutant-validation
node: problems.backend-drills.bug-injector
type: qa
step: 2
---
## Q
已经有了一批变异候选。怎么在子进程里跑测试，只保留"让原本通过的测试失败"的变体？等价变体、超时、语法错误各怎么处理？

## A
**每个候选在子进程里跑一遍所有测试；原本通过的某个测试现在失败才保留，其他情况（全部仍通过、超时、导入就崩）全部丢弃。**

```mermaid
flowchart TD
    A[候选变体] --> B[子进程跑测试]
    B -->|原本通过的测试失败| K[保留]
    B -->|全部仍通过| E[等价变体 丢弃]
    B -->|超时| T[丢弃]
    B -->|导入崩溃| S[丢弃]
```

```python
def run_tests(src, tests_src, timeout=1.0):      # {测试名: 是否通过}，或 "timeout" / "broken"
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, "target.py"), "w").write(src)
        open(os.path.join(d, "run.py"), "w").write(tests_src + RUNNER)   # RUNNER：逐个跑 test_*，收集结果
        try:
            p = subprocess.run([sys.executable, "run.py"], cwd=d, capture_output=True, text=True, timeout=timeout)
        except subprocess.TimeoutExpired:
            return "timeout"                     # 死循环：丢弃
        return json.loads(p.stdout) if p.returncode == 0 else "broken"   # 导入就崩：不算 bug

def inject(src, tests_src):
    base = run_tests(src, tests_src); kept = []
    for name, m in mutants(src):
        r = run_tests(m, tests_src)
        if isinstance(r, str): continue          # timeout / broken：丢弃
        if any(base[t] and not r[t] for t in base): kept.append(name)   # 原本通过的测试现在失败
    return kept
```

两个测试函数里，6 个候选的结果：

| 候选 | 结果 | 原因 |
|---|---|---|
| `i < 0` 改成 `i <= 0` | 丢弃 | 等价：`i == 0` 时返回 0，和原来一样 |
| `i >= n` 改成 `i > n` | 保留 | `clamp(5, 5)` 变错 |
| `len(out) < k` 改成 `<=` | 保留 | 多取一个，返回长度不对 |
| 删掉前两个 `if` | 保留 | 各有测试失败 |
| 删掉 `if xs` | 丢弃 | 循环体变成 `pass`，死循环，超时 |

**坑：** 把"导入失败"和"语法错误"也算成测试失败。候选连模块都加载不了，所有测试都"失败"，会被误当成强缺陷，造出来的任务没有可定位的 bug。公开的 SWE-smith 流程用同一条验证规则：候选必须让至少一个原本通过的测试失败，运行超过两分钟的丢弃；其中程序化变换（共 13 种）的候选只有 40.2% 通过验证。

<details class="pt" markdown="1"><summary>追问</summary>

- 等价变体能彻底识别吗？不能，这是不可判定的；实践中靠"所有测试都通过就丢弃"，保留下来的缺陷由测试证明有效
- 超时为什么丢弃而不是算捕获？测试被超时杀掉，并没有哪个断言失败；而且一个候选拖住整个测试进程，会连同它本可以被另一个测试抓住的信息一起丢掉

</details>

**知识点：** 变异测试（Mutation Testing）、基于执行的验证（Execution-Based Validation）、超时（Timeouts）
