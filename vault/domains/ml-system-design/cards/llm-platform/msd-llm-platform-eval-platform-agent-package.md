---
id: msd-llm-platform-eval-platform-agent-package
node: llm-platform.eval-platform
type: qa
step: 12
---
## Q
**深挖 · 任务包：文件布局，为什么测试只在验证时才拷进容器**｜agent 评测流水线

面试官：「你要把一个终端类编码任务交给评测平台跑几千次。任务包里有哪些文件？怎么保证 agent 看不到测试和参考答案？」

## A
**任务包是一个目录，测试和参考解不在镜像里，只有验证那一刻才拷进容器；布局本身让"把测试打进镜像"这类错误没法发生。** 下面是 Harbor（开源的 agent 评测框架，Terminal-Bench 2.0 用它定义和运行任务）的布局。

```text
task-name/
  instruction.md       # 给 agent 的任务描述
  task.toml            # 超时、资源、元数据
  environment/         # Dockerfile，或一个预构建镜像
  tests/test.sh        # 验证脚本，写奖励
  solution/solve.sh    # 参考解，只用来证明任务可解
```

```mermaid
flowchart TD
  A["构建镜像"] --> B["agent 在容器里工作"]
  B --> C["拷入 tests"]
  C --> D["运行 test.sh"]
  D --> E["写奖励文件"]
  F["solve.sh"] -.-> |"只在质检时跑"| B
```

**每个文件管什么。**
- `instruction.md`：agent 唯一能读到的需求。
- `environment/`：镜像里只有被测环境；构建镜像时不放 `tests/` 和 `solution/`，agent 在容器里搜遍文件系统也找不到答案。
- `tests/test.sh`：运行时才被拷进容器（拷到 `/tests`），验证完就是这次试验的终点；脚本把奖励写进 `/logs/verifier/reward.txt`，示例是 pytest 退出码为 0 写 1，否则写 0。奖励不必是 0/1，可以是小数，逐约束打分时就用小数。
- `solution/solve.sh`：参考解（oracle），质检时代替 agent 跑一遍，奖励必须满分。
- `task.toml`：agent 超时、验证器超时、镜像构建超时，以及 CPU、内存、磁盘。示例值是 agent 与验证器各 120 秒、构建 600 秒、1 核、2 GB 内存、10 GB 磁盘。

**为什么这样切。** 镜像由 `environment/` 单独构建，测试在别的目录、运行时才拷入，作者没有机会把测试写进镜像；Harbor 的文档把这称为在结构上避免"把测试拷进容器镜像"这类常见错误。

**Staff 层：**
- 检查要自动化：CI 里扫 Dockerfile，出现 `tests/` 或 `solution/` 的引用就拒收；Terminal-Bench 的 CI 就有这一条（Dockerfile 不得包含测试或参考解）。
- 验证与 agent 共用同一个容器时，拷入测试前要先停掉 agent 的全部进程，否则后台进程仍能改测试（推理，非出处）。
- 超时是三件事：agent、验证器、镜像构建各有各的计时，别共用一个；失败要能分出是哪一个超时，因为 agent 超时记 0 分，验证器或构建超时是基础设施问题、要重试。
- 奖励文件是唯一的输出接口，所以 agent 能不能写 `/logs/verifier/` 要在环境里堵死（只读或属于 root）。

<details class="pt" markdown="1"><summary>追问</summary>

- **多个文件的任务，测试需要的数据放哪？** 放进 `tests/` 目录一起拷入，不放在镜像里；agent 要看的样例数据才放 `environment/`。
- **镜像里本来就有 agent 要改的文件，测试怎么知道最终状态？** 测试检查容器最终状态（文件内容、服务响应），不看 agent 敲过什么命令，所以多种解法都能通过。

</details>
