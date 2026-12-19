---
id: ind-hd-mercor-studio
node: human-data.players.mercor.products
type: qa
step: 1
---
## Q
Mercor 除了撮合专家还卖什么？Studio 和企业平台是什么？

## A
**一句话：** 专家市场之上叠了三层软件：设计和验证 RL 环境的 Studio、评测产品、面向企业的 agent 平台；还保留自己的 AI 面试官做筛选。

```mermaid
flowchart TD
  A[专家市场] --> B[Studio 做环境]
  B --> C[评测产品 APEX]
  A --> D[AI 面试官]
  B --> E[企业 agent 平台]
```

**Studio（招聘页自己的说法）：** 「数千名领域专家用来设计、生成并验证 RL 环境的产品」；「agent 起草任务、环境和判分器，专家来引导和纠正」；有「agentic QC 视图，显示什么失败了、为什么，让人在发现处直接修」；新的环境类型靠配置，「一天内上线，不需要工程师写代码」。

**组织长什么样（从 14 个招聘页推理，不是公司声明）：**
- **Applied AI：** Evals（评测产品和 APEX）、Systems（也叫 Code Data，后端）、Environments Platform（构建、隔离、启动、销毁环境，招聘页写「数万个并发沙箱」）、Frontier Engineering（面向实验室）、AI Data Systems（评分标准和奖励模型流水线）、一个 PM。
- **Core Engineering：** Agents（Automation 和 Studio 两个子组）、Studio Platform、Real Environments、Frontier Data Products。
- **Enterprise Agents：** 独立的部门，和 2026-03-26 的企业 AI 平台对得上。

这几个组描述的是同一个问题的不同端：任务扇出给人和模型，长时间运行，重试，被重新打开，最后交付给实验室（推理）。

**AI 面试官：** 专家自己遇到的筛选环节，约 20 分钟、按岗位出题、转写后由模型评估、最多重试三次（帮助页，高）。「简历 → 自动面试 → hireability 分」这条流水线的描述来自一个低可信的备考指南，不是公司说法。

**Staff 层：**
- 可检查的一点：Studio 里 agent 起草、人纠正，QC 视图显示「为什么失败」，说明质检的瓶颈是专家的注意力，不是生成速度（推理）。
