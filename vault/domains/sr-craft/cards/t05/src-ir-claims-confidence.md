---
id: src-ir-claims-confidence
node: t05.investigation-report
type: qa
step: 2
tags: [实践]
---
## Q
**已知、推测、没查：把握怎么定，什么不能写**｜实践 · 必会

你的排查发现：错误起点晚于部署 2 分钟，错误集中在新部署，但没有看到具体哪行代码出错。报告中能写"根因是 dpl_8f2"吗？

## A
**原则：** 报告中每句话属于三类之一，并且读者能看出是哪一类：**已知**（有直接证据）、**推测**（由证据合理推出，但没直接看到）、**没查到**（想查但没法查或没时间）。把握（confidence）是对**结论**整体的判断，由证据的种类和被排除的替代解释决定，不由语气决定。

**把握的三档（可核对的标准）：**

| 把握 | 要满足 |
|---|---|
| 高 | 机制已看到（具体错误行与新增代码对应），或在预演里复现、回退后消失；常见替代解释都已被查询排除 |
| 中 | 时间吻合 + 同窗分组差异显著（例如 3.90% 对 0.30%），但没看到机制，或还有一个替代解释没排除 |
| 低 | 只有相关性（时间吻合），没有对照，或只有一类证据 |

题目里的情况是**中**：有时间吻合和分组差异，但缺机制，所以写"很可能由 dpl_8f2 引起"，不写"根因是"。

**三类句子的写法：**
- 已知：直接陈述并引用。"错误只出现在 dpl_8f2（238/6,100），旧部署 55/18,400。"
- 推测：带出推理和所缺的一环。"推测是新增的库存调用没有超时；没有看到具体的错误行。"
- 没查到：说明为什么。"库存服务自身指标没有访问权限；7 天前的日志已过保留期。"

**数据缺口要说出来。** 例如日志保留期 1 天时，一个 3 天前的事件查不到日志，agent 必须写"无法检查"，不能用常识补一个看似合理的原因。

**给 agent 加一道校验（Python）：**

```python
def validate(report, ledger):
    ids = {e.ref for e in ledger}
    nums = {n for e in ledger for n in e.numbers}
    for claim in report.claims:
        assert claim.refs and set(claim.refs) <= ids, f"无证据引用: {claim.text}"
        assert set(claim.numbers) <= nums, f"数字不在账本中: {claim.numbers}"
    assert report.unknowns is not None       # "没查到"可以为空，但必须显式给出
```

规则：每个事实句子必须引用账本里的一条查询结果；报告中出现的数字必须来自账本；违反就退回重写，而不是发出去。这能挡住最常见的两类错误：编造数字和引用不存在的日志。

**常见错法：**
- **语气代替把握：** "毫无疑问是部署引起的"，但只有时间吻合。
- **用常识补空洞：** 缺数据时写出一个听上去合理的原因。
- **只写支持的证据：** 没写被排除的替代解释，读者无法评估强度。
- **把推测写进已知：** 事后复盘时发现"已知"里有一条其实是猜的，整份报告的信用都下降。

**回到题目：** 不能。写"很可能由 dpl_8f2 引起，把握中；机制未见"，并把"没看到具体错误行"放进没查到。

<details class="pt" markdown="1"><summary>出处</summary>

Beyer 等《Site Reliability Engineering》"Effective Troubleshooting"（Common Pitfalls：把相关当因果；sre.google/sre-book/effective-troubleshooting/，2026-12-15 读）；Vercel 文档《Runtime Logs》给出各套餐的日志保留期，超过期限的事件查不到日志（https://vercel.com/docs/logs/runtime，2026-12-15 读）。三档把握的标准是本卡的做法，不是某个产品的官方定义。

</details>
