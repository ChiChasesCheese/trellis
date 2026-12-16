---
id: aid-verify-limits
node: t04.end-to-end-verification
type: qa
step: 4
tags: [实践]
---
## Q
**验证的边界：不稳定测试、长测试集、缺密钥、构建时间，以及什么时候该说"没验证"**｜实践 · 必会

在沙箱里验证补丁时，经常遇到：一个测试偶尔失败；全部测试要 40 分钟；有的测试需要生产才有的密钥；构建很慢。这些情况下还能给"已验证"的标签吗？

## A
**结论。** 验证有边界，边界必须告诉读者："已验证"要同时说清运行了什么、没运行什么、为什么。最危险的不是验证失败，而是没验证到却显示成通过。

| 边界 | 处理 | 说明怎么写 |
|---|---|---|
| **不稳定测试（flaky）** | 相同种子重跑，再换种子重跑，并在基线（没打补丁）上跑同样次数；基线也偶发失败就标"已知不稳定"，不算补丁造成。不要重试到绿 | "`test_pay` 在基线上也失败 1/3，已排除" |
| **测试集太长** | 只跑与改动相关的，限时（如 5 分钟），到点停并记录进度 | "运行了 14 项相关测试，共 212 项" |
| **缺密钥或外部服务** | 跳过，不去要密钥；有 mock 用 mock | "3 项集成测试需要 `PAYMENT_KEY`，未运行" |
| **构建太慢** | 先类型检查和 lint，构建放最后并限时 | "构建超时（10 分钟），仅完成类型检查" |
| **沙箱与线上不一致** | 对齐运行时版本、冻结锁文件；对不齐就写明 | "沙箱 Node 22；线上 Node 24" |

- **测试是合同。** 补丁修改了测试文件、放宽断言或加 skip，不能标已验证，改标"补丁修改了测试，需要人确认"。本应修好的测试通过了，要确认它之前在基线上真的失败过，否则可能没测到这个 bug。
- **结论的数据结构：** 让"没跑的部分"成为一等公民，`skipped` 非空标签就不是"已验证"，展示时必须列出。
```python
@dataclass
class Verification:
    applied: bool
    ran: list[str]            # 实际运行的检查
    skipped: dict[str, str]   # 检查 -> 原因（缺密钥、超时、不相关）
    new_failures: list[str]   # 相对基线新增的失败
    tests_modified: bool
    def label(self):
        if not self.applied or self.new_failures:
            return "suggestion"
        if self.tests_modified or self.skipped:
            return "applied-unverified"
        return "verified"
```
- **常见错法。** 重试到绿（真有问题的测试碰巧通过，掩盖 bug）；从通过率里悄悄扣掉跳过的测试；把生产凭据放进沙箱跑集成测试，风险远大于收益。
- **例子。** Vercel Code Review 文档写明运行"有针对性的"测试和类型检查而非全量，并提醒工具可能漏报或给出不正确的建议，合并前仍要自己测试。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Code Review》（运行有针对性的测试和类型检查；"可能漏掉问题或给出不正确的改动，合并前要测试"；https://vercel.com/docs/agent/pr-review，2026-12-15 读）。重试次数、时间上限与标签规则是本卡的做法，数字为假设值。

</details>
