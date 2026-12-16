---
id: aie-cli-tty-modes
node: t12.cli
type: qa
step: 1
tags: [实践]
---
## Q
**同一个 agent 做成命令行 · 交互与非交互、输出给人还是给程序**｜实践 · 必会

agent 的命令行工具既会被人直接用，也会被脚本、CI、甚至另一个 agent 调用。输出和确认要怎么设计，才能两种场景都不出错？

## A
**第一步：判断有没有终端。** `sys.stdout.isatty()` 为真是人在看；假就是被管道或重定向（脚本、另一个程序）。两种场景的行为不同：

| | 交互（TTY） | 非交互（管道、CI、被其他 agent 调用） |
|---|---|---|
| 输出 | 流式文字、旋转的进度、颜色 | **一行一个 JSON**（便于边读边处理），无颜色无进度条 |
| 需要批准 | 弹出 `[y/N]` 提问 | **不提问**：用 `--yes` 预先授权，或输出批准请求并以专门的退出码返回 |
| 出错 | 彩色的可读说明 | 退出码非零，错误以 JSON 输出 |

**输出规则：**
- **stdout 只放结果，stderr 放进度和日志。** 这样 `cmd | jq` 不会被进度字符污染；
- 提供 `--json`，在非 TTY 时默认启用；Vercel CLI 的做法是 `vercel logs --json` 每行输出 `{"type": "log"|"request", "data": ...}`，并且 `--non-interactive` 隐含 `--json`；
- 尊重 `NO_COLOR` 和非 TTY：不输出颜色码；
- **退出码要有语义：** 0 成功，1 运行失败，2 用法错误（参数不对；Vercel CLI 的文档就是 0、1、2 三档）。"需要批准"没有通用约定，下面用 3 是**本卡自己定的约定**，要写进你的 CLI 文档，调用方据此决定要不要去拿批准。

```python
import sys, json

EXIT_OK, EXIT_FAILED, EXIT_NEEDS_APPROVAL = 0, 1, 3

def emit(event, tty, as_json):
    if as_json:
        print(json.dumps(event), flush=True)             # stdout：一行一个 JSON
    elif event["type"] == "text":
        print(event["text"], end="", flush=True)
    elif event["type"] == "status":
        print(f"… {event['text']}", file=sys.stderr)     # 进度写 stderr

def main(events, argv):
    tty = sys.stdout.isatty()
    as_json = "--json" in argv or not tty
    for e in events:
        if e["type"] == "approval":
            if "--yes" in argv:
                continue
            if as_json or not sys.stdin.isatty():
                emit(e, tty, as_json)
                return EXIT_NEEDS_APPROVAL               # 非交互：不弹提问，退出码告知
            if input(f"{e['text']} [y/N] ").strip().lower() != "y":
                return EXIT_FAILED
        else:
            emit(e, tty, as_json)
    return EXIT_OK
```

当输出重定向、遇到"回滚 prod？"这个审批事件时，程序把它以 JSON 打到 stdout，**退出码 3**。脚本看到 3，就知道不是失败，而是"需要有人批准"。

**为什么重要：** 其他 agent 会把你的 CLI 当工具调用（读日志、取指标），它们读的是 JSON 和退出码，不看彩色文字；一个会在非交互环境里卡在 `[y/N]` 的命令，会让调用它的 agent 永远等下去。

**本地执行前的确认：** CLI 的 agent 会在本机改文件、跑命令，比网页里的风险更直接；执行写操作或有破坏性的命令前，要显示将要执行的命令、影响的路径，再确认；`--yes` 只用于明确的自动化场景。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Global options》（退出码 0、1、2 的含义）、《vercel logs》（vercel.com/docs/cli/logs.md，2026-12-15 读：`--json` 每行一个 `{"type", "data"}` 对象，`--non-interactive` 隐含 `--json`）、《Observability》（vercel.com/docs/observability.md，2026-12-15 读：以 JSON 输出供脚本和 coding agent 使用）；退出码与 stdout/stderr 的分工为命令行工具的通用约定；代码已在本地运行验证

</details>
