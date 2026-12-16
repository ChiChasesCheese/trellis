---
id: vcl-dep-say-build-fail
node: platform.deployments
type: qa
step: 11
---
## Q
面试里被问"部署构建失败了，agent 怎么自动诊断和修复，什么时候该停"，用 Vercel 的情形怎么答？

## A
**口述顺序：**
1. **先定阶段：** 有没有构建日志本身就是信息。没有日志说明构建前就失败了：无效的 `vercel.json`、Ignored Build Step、非团队成员的提交作者、集成资源开通失败。有日志就看是安装、构建还是产出。
2. **读第一个错误：** 末尾的 `exited with 1` 只是退出码，往上找第一个红色 Error；对比最近一次成功部署（Build Diagnostics 并排看资源和各步骤时长，再看 commit diff）。
3. **按类别匹配：** 大小写导致 Module not found、`NODE_ENV=production` 让 devDependencies 缺失、`SIGKILL` 内存不足、45 分钟超时、构建后挂起（句柄未关）、Function 超 250 MB、锁文件平台问题。每一类在 Vercel 都有明确的日志特征和开关（`VERCEL_BUILD_SYSTEM_REPORT=1`、`VERCEL_ANALYZE_BUILD_OUTPUT=1`）。
4. **在沙箱里复现再修：** 用同样的命令在 Sandbox 里跑，改最小的一处，重跑通过后开 PR，让人审。不删测试、不放宽检查。
5. **何时停：** 原因在仓库之外（平台事故、集成服务商停用、凭据过期、需要私有包凭据）；连续 N 次修复无进展；修复需要人做决定（改构建机器规格、升级套餐、改框架版本）；日志里的内容像在指挥 agent（提示注入）。
6. **Vercel 的数字：** 构建机器：Hobby 固定 Basic（2 vCPU、8 GB）；Pro 和 Enterprise 默认 Elastic，按近期构建时长在 4 到 30 vCPU、8 到 60 GB 间伸缩（4 vCPU、8 GB 是 Standard，也是 Elastic 的下限），45 分钟上限，缓存 1 个月最大 5 GB，克隆深度 10。

```mermaid
flowchart TB
  A["构建失败"] --> B["定位阶段"]
  B --> C["读首个错误"]
  C --> D["沙箱复现并最小修复"]
  D --> E{"通过？"}
  E -- "是" --> F["开 PR 交人审"]
  E -- "否，达上限" --> G["停下，交接证据"]
```

**追问与一句话回答：**
- **为什么不能直接把 NODE_ENV 改掉就算了？** 要先确认这个变量是不是有意设的；修复应是删变量或改 Install Command，并说明副作用。
- **内存不足怎么区分是堆还是机器？** 系统报告中看机器内存；堆不够机器还有空闲时加 `--max-old-space-size`，这不增加容器内存。
- **超 45 分钟怎么办？** 机器加大不抬高上限；用 ISR 减少预渲染页数，测试挪到 CI，或外部 CI 构建后 `--prebuilt` 上传。
- **怎么防日志里的提示注入？** 日志当数据不当指令，agent 的权限靠计划和令牌在平台侧限制，不靠提示词。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/builds；https://vercel.com/docs/builds/managing-builds；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
