---
id: aie-surfaces-core-adapters
node: t12.one-agent-many-surfaces
type: qa
step: 1
tags: [摘要]
---
## Q
**一个 agent、多个入口 · 核心和适配层怎么分**｜摘要 · 必会

同一个 agent 要在控制台、Slack、命令行里用，三处的行为和权限要一致。哪些东西必须放在核心里，哪些只能放在适配层？新增一个入口要写什么？

## A
**核心放"agent 是什么"（会话、持久运行、工具和权限、审批、事件流），适配层只放"怎么呈现"（认证翻译入站、按能力声明渲染出站）；新增入口只写适配，不写业务逻辑。** 根因：业务逻辑放进适配层，每加一个入口行为就多一份不一致。

**核心：**
- **会话模型：** 身份、消息序列、当前运行、待批准项，与入口无关；
- **持久运行：** 一次回答是可暂停、可恢复、可取消的工作流；
- **工具、技能和权限；**
- **审批：** 待批准计划存在核心，不在某个入口里；
- **事件流和 trace：** 运行把事件按序写进会话的事件流，所有入口读同一份。

**适配层：**
- **入站：** 认证是谁（网站会话、Slack 用户绑定、命令行令牌），把平台事件变成统一消息（内容、身份、上下文）；
- **出站：** 把统一事件渲染成入口能显示的东西（网页画组件，Slack 发消息，命令行打印文字）。

```mermaid
flowchart TD
  D["控制台<br/>适配器"] --> C["核心"]
  S["Slack<br/>适配器"] --> C
  L["CLI<br/>适配器"] --> C
  C --> R["持久运行"]
  C --> P["权限<br/>与审批"]
  C --> E["事件流<br/>+ trace"]
  E --> D
  E --> S
  E --> L
```

**入口声明能力，不让核心猜：**

```python
from dataclasses import dataclass, field

@dataclass(frozen=True)
class Caps:
    buttons: bool = False
    markdown: bool = True
    max_chars: int = 4000

@dataclass
class ApprovalRequest:
    id: str
    summary: str
    actions: list = field(default_factory=lambda: ["approve", "deny"])

def render_approval(req: ApprovalRequest, caps: Caps) -> dict:
    if caps.buttons:                                   # Slack、控制台
        return {"kind": "buttons", "text": req.summary, "buttons": req.actions, "id": req.id}
    return {"kind": "text",                           # 命令行：降级成可回复的文字
            "text": f"{req.summary}\n回复 `approve {req.id}` 或 `deny {req.id}`"}

def render_text(text: str, caps: Caps) -> list[str]:
    return [text[i : i + caps.max_chars] for i in range(0, len(text), caps.max_chars)]
```

同一个批准请求，有按钮的入口渲染成按钮，没有的退化成"回复 approve ap_1"；一条 7,000 字的回答在每条上限 3,000 字的入口拆成 3 条。

**新增入口要写：** 入站适配、出站渲染、能力声明；**不写**权限、审批、工具、运行，它们在核心，改一次所有入口同时生效。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Introducing eve》（vercel.com/blog/introducing-eve，2026-12-15 读：同一个 agent 在每个渠道，每个渠道只是一个小的适配器文件，一个渠道可以交接给另一个，每个对话是一个持久工作流）；vercel.com/docs/agent/chat/slack.md 与 vercel.com/docs/agent/chat/dashboard.md（2026-12-15 读：Slack 与控制台共用同一授权模型）；代码已在本地运行验证

</details>
