"""Add the nodes the Vercel Agent prep needs to the existing skeletons (text insertions, so comments and layout stay).

    uv run python research/companies/vercel/tools/add_nodes.py [--apply]

Idempotent: a node whose id is already in the file is skipped. Homes are in data7.py.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
APPLY = "--apply" in sys.argv


def leaf(nid, title, summary, indent, requires=None, core=None):
    pad = " " * indent
    out = [f"{pad}- id: {nid}", f"{pad}  title: {title}", f"{pad}  summary: {summary}"]
    if core is not None:
        out.append(f"{pad}  core: {'true' if core else 'false'}")
    if requires:
        out.append(f"{pad}  requires: [{', '.join(requires)}]")
    return "\n".join(out)


SANDBOX = "t04.agent-sandbox-execution-environment"
S = SANDBOX + "."
EDITS = {
    "ai-eng": [
        # children of the sandbox leaf, right after its own block
        ("after_block", SANDBOX, "    children:\n" + "\n".join([
            leaf(S + "threat-model", "Agent 为什么需要 sandbox：到底在防什么",
                 "生成的代码可能写错，也可能被注入的指令操纵；要保护宿主机、其他租户、密钥和内网；多租户平台多一类威胁：一个客户的代码攻击另一个客户", 4, core=True),
            leaf(S + "isolation", "隔离边界：container、gVisor、microVM（Firecracker）",
                 "共享内核、用户态内核、独立内核三档；逃逸面、启动时间和开销怎么取舍；为什么跑陌生代码的平台选 microVM", 4, [S + "threat-model"], core=True),
            leaf(S + "egress", "网络出口：allowlist、代理与它们的漏洞",
                 "按域名放行为什么不够：SNI、domain fronting、直连 IP、DNS 外带；TLS 终止检查的代价；默认拒绝还是默认放行", 4, [S + "isolation"], core=True),
            leaf(S + "credentials", "Credential brokering：代码能用密钥，却读不到它",
                 "出口代理在网络层替请求加上凭据，按 host、path、method 限定；为什么不把 token 放进环境变量或文件", 4, [S + "egress"], core=True),
            leaf(S + "limits", "限额与生命周期：超时、CPU、内存、并发与费用",
                 "一次运行不能拖垮集群或账单：会话超时、资源上限、空闲回收、并发配额、按实际 CPU 计费", 4, [S + "isolation"]),
            leaf(S + "state", "状态：一次性还是持久、snapshot 与 warm pool",
                 "文件系统快照与恢复、预热池怎样缩短启动和装依赖的时间；持久状态带来的泄漏与清理问题", 4, [S + "limits"]),
            leaf(S + "code-vs-tools", "让 agent 写代码来跑，还是调用工具",
                 "大数据分析、多步计算时写代码更省 token、更准；专用工具更可控、更好审计；工具太多反而变慢变脆", 4, [S + "threat-model"]),
        ])),
        ("after_block", "t03.agentic-retrieval-graphrag", leaf(
            "t03.retrieval-logs-metrics", "从日志和指标里检索：不是文档的数据怎么找",
            "按时间窗、服务、状态码、错误签名查询；先聚合再看原文；为什么 embedding 不适合日志；结果太大时怎么裁剪", 2,
            ["t03.agentic-retrieval-graphrag"], core=False)),
        ("after_block", "t05.agent-evals-trajectory-tool-calls-end-state-chec", "\n".join([
            leaf("t05.eval-code-review-agent", "评测 AI code reviewer：precision、recall 与噪音",
                 "用带真实缺陷的历史 PR 和人工注入的缺陷做测试集；评论被采纳率；误报的代价比漏报更容易毁掉信任", 2,
                 ["t05.agent-evals-trajectory-tool-calls-end-state-chec"], core=False),
            leaf("t05.eval-investigation-agent", "评测事故排查 agent：标注过的真实事故与遥测回放",
                 "根因是否命中、证据能否点开核对、用了多久花了多少钱；没有标准答案时怎么让 judge 对齐值班工程师", 2,
                 ["t05.agent-evals-trajectory-tool-calls-end-state-chec"], core=False),
        ])),
        ("append_top", "t12", """- id: t12
  title: AI 交互界面与产品体验
  summary: 把 agent 放到用户面前：流式输出、展示进度与审批、生成式 UI、Slack 与 CLI、多端一致，以及什么样的 AI 交互算好
  order: 12
  children:
""" + "\n".join([
            leaf("t12.streaming", "流式输出：协议、半成品结构、取消与重连",
                 "SSE 与分块格式；结构化输出边生成边解析；用户取消要一路传到模型调用；断线后能接着读的流", 2, core=True),
            leaf("t12.progress-and-approvals", "在界面上展示工具调用、长任务与审批",
                 "每一步在做什么、还要多久、哪里要用户点头；审批卡片该写什么才能一次看懂", 2, ["t12.streaming"], core=True),
            leaf("t12.generative-ui", "Generative UI：返回结构化数据，由客户端渲染组件",
                 "什么时候用组件代替文字；数据结构的约定、版本与降级", 2, ["t12.streaming"]),
            leaf("t12.slack", "把 agent 放进 Slack：约束与设计",
                 "3 秒内必须回应、线程里的上下文、谁能看到什么、消息更新的频率限制、长任务怎么回报", 2,
                 ["t12.progress-and-approvals"], core=True),
            leaf("t12.cli", "同一个 agent 跑在 CLI 里会变什么",
                 "交互与非交互模式、退出码、管道输出、本地执行前的确认", 2, ["t12.progress-and-approvals"]),
            leaf("t12.one-agent-many-surfaces", "一个 agent、多个入口：核心与适配层怎么分",
                 "会话、权限、技能和审批放在核心；各入口只管输入、输出和呈现；同一次对话在不同入口之间接续", 2,
                 ["t12.slack", "t12.cli"], core=True),
            leaf("t12.good-ai-interaction", "什么样的 AI 交互算好：没有设计师也能做对",
                 "首字快、说清楚正在做什么、可以打断和撤销、错误与不确定性直说、给出能核对的证据", 2,
                 ["t12.progress-and-approvals"], core=True),
        ])),
    ],
    "ml-system-design": [
        ("append_top", "agents", """- id: agents
  order: 9
  core: true
  title: Agent 系统设计题
  summary: 让 agent 在生产里替用户干活的系统：排查事故、审代码、跑不可信代码、持久工作流、多入口、运行时技能、客服、平台工具集、后台编码。
  children:
""" + "\n".join([
            leaf("agents.investigation", "设计一个生产事故排查 agent：告警一响，几分钟内给出根因",
                 "触发与去重、只读工具（日志、指标、部署、配置、代码）、假设与证据的循环、停止与升级、报告里的证据链接、评测与成本。", 2),
            leaf("agents.code-review", "设计一个 AI code review bot：每天几百万个 PR",
                 "GitHub 事件与 webhook、取上下文、多轮检查与去重、在沙箱里验证、评论质量与噪音、成本与延迟。", 2),
            leaf("agents.sandbox-service", "设计一个沙箱服务：替成千上万客户的 agent 跑不可信代码",
                 "microVM 调度、快照与预热池、网络出口与凭据注入、配额与计费、多租户隔离与逃逸后的爆炸半径。", 2),
            leaf("agents.durable-workflow", "设计一个持久工作流引擎：给要跑几小时、几天的 agent 用",
                 "事件日志与重放、步骤至少执行一次与幂等、等待人工审批、版本固定、事件太多时拆分。", 2),
            leaf("agents.multi-surface", "设计一个同时跑在控制台、Slack 和 CLI 里的 agent",
                 "核心与适配层、会话与身份、权限与审批在各入口一致、流式输出与长任务回报。", 2),
            leaf("agents.skill-runtime", "设计运行时技能注入：不重新部署就学会新技能，按需加载",
                 "技能的格式与描述、怎么选中、加载到哪里（提示词、工具、沙箱）、版本与回滚、评测门槛。", 2),
            leaf("agents.support", "设计一个能自己解决大多数工单的客服 agent",
                 "从文档和账户数据检索、能做的操作与审批、何时转人工、怎么衡量解决率与误判。", 2),
            leaf("agents.platform-toolset", "设计一套工具和技能，教 agent 理解一个部署平台",
                 "部署、函数、日志、指标、DNS 各给什么工具；工具粒度与数量；只读与可写的边界。", 2),
            leaf("agents.background-coding", "设计一个后台编码 agent：接下任务，在云上跑几小时，最后开 PR",
                 "沙箱里的仓库与依赖、长任务的检查点、测试验证、PR 的拆分与说明、失败后怎么交还给人。", 2),
        ])),
    ],
    "sr-craft": [
        ("after_block", "t05.effective-troubleshooting", "\n".join([
            leaf("t05.tie-regression-to-change", "Tie a regression to a change",
                 "把异常开始的时刻和部署、配置、开关、依赖的变更对齐；逐个排除流量与上游；在两次部署之间二分", 2,
                 ["t05.effective-troubleshooting"], core=False),
            leaf("t05.investigation-report", "Investigation reports",
                 "一份排查报告写什么：影响、时间线、根因与它的证据、置信度、还不知道的、下一步；证据要能一键点开", 2,
                 ["t05.effective-troubleshooting"], core=False),
        ])),
    ],
    "test-release": [
        ("after_block", "triage.bug-reports", leaf(
            "triage.build-failures", "构建失败：分类、诊断与自动修复的边界",
            "依赖与锁文件、类型或编译错误、环境变量缺失、内存或超时、缓存污染；从构建日志定位第一处错误；哪些能自动修、哪些必须交给人。", 2,
            ["triage.classification"])),
    ],
}


def block_end(lines, start):
    """Index after the node block starting at `start` (a `- id:` line): the next line at the same or lower indent
    that starts a sibling or closes the parent."""
    ind = len(lines[start]) - len(lines[start].lstrip())
    i = start + 1
    while i < len(lines):
        s = lines[i]
        if s.strip() and (len(s) - len(s.lstrip())) <= ind:
            break
        i += 1
    return i


for dom, edits in EDITS.items():
    p = ROOT / "skeleton" / f"{dom}.yaml"
    text = p.read_text()
    for kind, anchor, payload in edits:
        first_id = re.search(r"id: ([\w.-]+)", payload).group(1)
        if re.search(rf"^\s*- id: {re.escape(first_id)}$", text, re.M):
            print(f"{dom}: {first_id} already there")
            continue
        lines = text.split("\n")
        if kind == "append_top":
            text = text.rstrip("\n") + "\n" + payload + "\n"
        else:
            at = next(i for i, l in enumerate(lines) if re.fullmatch(rf"\s*- id: {re.escape(anchor)}", l))
            end = block_end(lines, at)
            lines[end:end] = payload.split("\n")
            text = "\n".join(lines)
        print(f"{dom}: + {first_id} ({kind} {anchor})")
    if APPLY:
        p.write_text(text)
print("applied" if APPLY else "dry run (pass --apply)")
