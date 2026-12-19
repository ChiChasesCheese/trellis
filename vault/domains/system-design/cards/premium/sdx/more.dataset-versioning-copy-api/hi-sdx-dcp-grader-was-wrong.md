---
id: hi-sdx-dcp-grader-was-wrong
node: more.dataset-versioning-copy-api
type: qa
step: 4
---
## Q
**打分器出错了：哪些分数失效、怎么找、怎么补**｜面试题 · 必会

面试官：「发现某个打分器（grader）的某个版本有 bug。库里存着几百万条评分，排行榜也是用它们算的。哪些分数现在无效？你怎么找出来、怎么修？先做什么？」

## A
**一句话：** 有血缘的数据让这是一条查询：评分行记着打分器版本，「版本 v 打的所有分数」走索引；修法是写新评分行去取代旧行，汇总从评分重新算，而不是原地改。动手之前先量损失，再决定修的顺序。

```mermaid
flowchart TD
  A[确认出错的打分器版本] --> B[只读查询 量损失]
  B --> C[停发受影响的汇总]
  C --> D[按影响排序重新打分]
  D --> E[新评分行取代旧行]
  E --> F[汇总重算]
```

**按这个顺序讲：**
1. **先量，不动数据：** 用只读查询数出受影响的评分条数、涉及哪些模型和数据集版本、哪些排行榜和报告依赖它们。先知道大小，才知道要不要停服务。
2. **止血：** 停发或标记「待重算」受影响的汇总，已发出去的要通知用到它们的人。
3. **找出来：** `WHERE grader_id = ? AND grader_version = ?`，按 `(created_at, grade_id)` 键集分页；索引前缀就是这两列，百万行也是索引范围扫描。再按「如果改用修好的版本，分数会不会变」缩小范围，只有会变的才需要处理。
4. **按影响排序：** 先修已对外发布的排行榜用到的评分，再修内部实验的。
5. **重新打分是可续跑的幂等任务：** `grade` 上建唯一索引 `(response_id, grader_id, grader_version)`，重跑时 `INSERT OR IGNORE`，重叠由唯一键吸收；分块、每块一行状态，崩溃后从第一个未完成的块续跑。
6. **取代而不是覆盖：** 新行带 `supersedes_id` 指向旧行；旧行保留，审计时能说清「那时为什么是那个分数」。
7. **汇总重算：** 排行榜只读「没被取代」的评分，重算后重新发布；不要手改汇总的数字。

```python
# 表：response(response_id, model)；grade(grade_id, response_id, grader_id, grader_version, score, created_at, supersedes_id)
LEADER = """SELECT r.model, ROUND(AVG(g.score), 2) FROM grade g JOIN response r USING (response_id)
            WHERE NOT EXISTS (SELECT 1 FROM grade h WHERE h.supersedes_id = g.grade_id)
            GROUP BY r.model"""                       # 只算没被取代的评分
bad = db.execute("SELECT grade_id, response_id FROM grade WHERE grader_id='judge' AND grader_version=2 "
                 "ORDER BY created_at, grade_id LIMIT 100").fetchall()    # 受影响的分数：走索引
for gid, rid in bad:                                  # 重新打分：新行指向旧行，旧行不改
    db.execute("INSERT OR IGNORE INTO grade (response_id, grader_id, grader_version, score, created_at, supersedes_id)"
               " VALUES (?, 'judge', 3, 1.0, '2026-12-18', ?)", (rid, gid))   # 示例里新打分器都判 1.0
```

示例数据：模型 m1、m2 各 5 条回答，共十条评分，前七条出自出错的版本 2（都打 0.0），后三条是版本 3（都打 0.5）。重算前排行榜 `[('m1', 0.0), ('m2', 0.3)]`；重新打分后 `[('m1', 1.0), ('m2', 0.7)]`，再跑一遍任务结果不变，库里共 17 行（十条旧行加七条新行）。

**Staff 层：**
- 复制出去的数据集也带着这些评分：影响面要沿 `copied_from` 找，不只看原数据集。
- 打分器版本要在评分行里存「版本」，不能只存名字，否则「版本 2」和「版本 3」在库里分不开，这条查询就查不出来。
- 缩小范围本身要小心：用修好的打分器抽样确认「不会变」的结论，再把它们排除。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么不直接 UPDATE 旧分数？** 改写历史后，没人能证明某次排行榜发布时的数字是怎么来的，也无法判断重新打分前后差了多少。
- **汇总怎么知道自己过期了？** 汇总记下它用到的打分器版本集合；该版本被标为出错就置为过期，下一次读取触发重算。
</details>
