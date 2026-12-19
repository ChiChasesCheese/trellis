---
id: hi-sdx-dcp-entity-model
node: more.dataset-versioning-copy-api
type: qa
step: 3
---
## Q
**评测数据的实体模型：数据集、任务、回答、评分怎么建，版本放哪**｜面试题 · 必会

面试官：「给评测平台建模：数据集、任务、模型回答、评分。要求以后能回答「这个分数是用哪版任务、哪个打分器、哪版评分标准得出的」，也要能便宜地复制数据集。画出表。」

## A
**一句话：** 外键带版本，改动只加新行不改旧行；任务用内容哈希标识；评分行记下打分器版本和评分标准版本。这样「复制」是指针，「查哪些分数受影响」是一条带索引的查询。

```mermaid
flowchart TD
  A[dataset_item] --> B[task_version]
  C[response] --> B
  D[grade] --> C
  D --> E[打分器版本]
  D --> F[被取代的 grade]
```

```sql
CREATE TABLE task_version (task_id TEXT, version INT, content_hash TEXT,
                           PRIMARY KEY (task_id, version));
CREATE TABLE dataset_item (dataset_version_id TEXT, task_id TEXT, task_version INT,
                           PRIMARY KEY (dataset_version_id, task_id));
CREATE TABLE response (response_id TEXT PRIMARY KEY, task_id TEXT, task_version INT,
                       model TEXT, agent_config_hash TEXT, seed INT, transcript_uri TEXT);
CREATE TABLE grade (grade_id INTEGER PRIMARY KEY, response_id TEXT,
                    grader_id TEXT, grader_version INT, rubric_version INT,
                    score REAL, created_at TEXT, supersedes_id INT);
CREATE INDEX grade_by_grader ON grade (grader_id, grader_version, created_at, grade_id);
```

**按这个顺序讲：**
1. **任务是不可变的版本：** `(task_id, version)` 是主键，内容有哈希；改任务就是插入 `version + 1`，旧行永远在，旧回答和旧评分仍指向它。
2. **数据集版本是一组指针：** `dataset_item` 把一个数据集版本映射到一批 `(task_id, task_version)`；新数据集版本是一批新指针，不复制任务内容。
3. **回答记下复现所需的一切：** 模型和版本、agent 配置哈希、种子、对话记录在对象存储的位置。
4. **评分记下谁、按什么标准打的：** `grader_id`、`grader_version`、`rubric_version`、分数、时间；重新打分是新行，用 `supersedes_id` 指向被取代的行，旧行不改。
5. **内容哈希的三个用处：** 判断两个任务是否相同（身份）、去重存储、做缓存键（同一任务、同一模型配置的结果可复用）。
6. **派生的汇总不手改：** 排行榜、报告从评分行重新计算，或标记为过期。
7. **索引按查询建：** 最常见的查询是「某个打分器某个版本打的所有分数」，所以索引前缀就是 `(grader_id, grader_version)`，再加时间和主键做键集分页。

**Staff 层：**
- 历史只增不改，代价是空间；任务内容大时，大字段放对象存储、行里只存哈希和指针。
- 「当前评分」的读取要排除已被取代的行，用 `NOT EXISTS` 或在取代时给旧行打标记，两者取舍在读多还是写多。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么外键要带版本？** 只指向 `task_id`，任务一改，旧回答就悄悄指向了新内容，评分和任务对不上。
- **回答要不要也有版本？** 回答是一次试验的产物，创建后不变，不需要版本；再跑一次是新的回答行。
</details>
