---
id: msd-agents-rollout-recycle-isolation
node: agents.rollout-sandbox-fleet
type: qa
step: 5
---
## Q
**对比 · 一个 rollout 一个 pod，还是复用 pod：重置要清什么、怎么验证**｜RL rollout 的沙箱机队

面试官：「pod 复用能省 3 倍的创建，风险是什么？什么时候你坚持一个 rollout 一个 pod？」

## A
**复用的风险是上一个 episode 的东西漏进下一个：agent 能读到上次的 git 历史就占了便宜。** 隔离要求每次从干净环境开始，否则 agent 会因为检查之前 trial 的 git 历史而得到不公平的优势（Anthropic 的评测文章的说法）。

| 漏的东西 | 为什么 `git reset --hard` 清不掉 |
|---|---|
| 被忽略的文件 | `reset` 不碰未跟踪、被 `.gitignore` 的文件（缓存、编译产物）|
| 仓库外的文件 | `/tmp`、家目录、已安装的包 |
| 后台进程 | agent 起的守护进程会活到下一个 episode，还能改文件 |
| git 历史 | 上次提交的方案还在 reflog 里（`git log --reflog` 读得到）；agent 新建的分支、tag、stash 也留着 |

```python
def recycle(repo, base):
    for ref in sh(repo, "git", "for-each-ref", "--format=%(refname)").stdout.split():
        sh(repo, "git", "update-ref", "-d", ref)        # branches, tags, stash: all refs the agent made
    sh(repo, "git", "reset", "--hard", base)            # tracked files back to the base commit
    sh(repo, "git", "clean", "-ffdx")                   # untracked AND ignored files (-x)
    sh(repo, "git", "reflog", "expire", "--expire=now", "--all")   # old commits stay reachable by reflog
    sh(repo, "git", "gc", "--prune=now", "--quiet")     # drop unreachable objects
# test: a commit and a cache file made in the episode are gone afterwards
assert manifest(repo) == clean_manifest        # sha256 over every file outside .git
assert git_cat_file_fails(repo, solution_sha)  # the solution commit no longer exists
```

`sh` 是执行命令的小函数，`manifest` 是对 `.git` 以外所有文件求哈希。只做 `reset` 时缓存文件和方案提交都会漏；做完上面五步，两个断言才成立。这只管仓库，进程和仓库外的目录另要处理：杀掉进程组或用独立的 pid 命名空间，家目录和 `/tmp` 用覆盖层，每次整体丢弃。

**重置值不值得信。** 重置是 agent 看不到的代码，但它跑在 agent 也有权限的容器里；agent 若能改 git 配置、钩子或 reset 用的脚本，重置就是不可信的。所以验证放在沙箱之外：回收后由控制面对文件树求哈希，与基线比；不符就销毁 pod，不回收。

**决策规则。**
- **一个 rollout 一个 pod：** 隔离比启动时间重要：对手的 agent 或不可信代码、不同客户的任务、重置没有办法验证。
- **原地回收：** 同一个 run 拥有所有 episode、同一信任边界、重置可验证；这时 3.1 倍的创建节省换来控制面稳定。
- **折中：** 回收 N 次后强制换新 pod，限制漏出去的东西累积。

**Staff 层：**
- 加一个金丝雀：一个 episode 在仓库外写一个带随机值的文件，下一个 episode 的第一步去找它，找到就报警。
- 回收后文件系统也要重新计算基线，装包的 agent 改过环境，不能只比仓库。

<details class="pt" markdown="1"><summary>追问</summary>

- **用覆盖层重置整个容器文件系统是不是更好？** 更彻底，代价是每个 episode 要重新挂载，速度比 `git reset` 慢；要看每步多少秒的预算。

</details>
