---
id: aie-structured-output-answer
node: t06.structured-outputs-constrained-decoding-guardrai
type: qa
step: 3
tags: [面试]
---
## Q
**面试 · 怎么让 LLM 返回代码能解析的 JSON，还会出什么问题**｜面试 · 必会

面试官：「怎么让 LLM 返回你的代码能解析的 JSON？还会出什么问题？」

## A
**口头回答：**
1. **三个层次：** 在 prompt 里写格式；JSON mode；schema 约束解码，每一步屏蔽会破坏语法的 token。tool call 参数同理。
2. **约束解码保证语法，不保证含义。** 枚举里选了错的值、金额写错，都是合法 JSON。
3. **代码里仍然校验。** 用 pydantic 把输出当不可信输入解析；失败时把具体的校验错误回给模型，重试一到两次，然后停下。
4. **两种输出不能当格式错误重试：** 截断（`max_tokens` 到了，JSON 不完整）要加大上限或缩小输出；拒答（模型拒绝，状态码仍是 200，照样计费，输出可能不符合 schema）要单独处理，告知用户或交给人。
5. **字符串字段不要直接拼进 SQL、命令或 HTML。** 约束只管形状。
6. **监控：** 解析失败率、重试率、截断率、拒答率按 prompt 版本统计。

**面试官可能追问：**
- **"为什么还要重试，不一开始就约束？"** 约束只保证语法；业务规则（范围、外键、日期）要代码校验，失败时把规则告诉模型它就能改。
- **"约束解码有什么代价？"** 每种格式要有语法；第一次用某个 schema 会多一次编译延迟；schema 越复杂越慢，有复杂度上限。
- **"重试能无限做吗？"** 一到两次；反复失败是 schema 或 prompt 的问题。
- **"枚举值有时大小写不对怎么办？"** 比较时忽略大小写，枚举值设计成不靠大小写区分。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 文档《Structured outputs》（platform.claude.com/docs/en/build-with-claude/structured-outputs，2026-12-15 读）

</details>
