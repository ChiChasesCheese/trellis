---
id: tr-triage-build-failures-causes-install
node: triage.build-failures
type: qa
step: 2
---
## Q
构建在安装依赖阶段失败，最常见的几类原因各自在日志里长什么样？哪些改仓库里的文件就能修？

## A
**对着日志里最早的错误行，在下表里找指纹。** "能自动修"这一列直接决定 agent 能不能自己动手。

| 阶段 | 原因 | 日志指纹 | 修法 | 能自动修？ |
|---|---|---|---|---|
| 安装 | **锁文件漂移**：改了依赖声明没更新锁文件，或合并冲突后锁文件过期 | npm：`npm ci can only install packages when your package.json and package-lock.json are in sync`；pnpm：`ERR_PNPM_OUTDATED_LOCKFILE`；Yarn Berry：`YN0028` lockfile would have been modified | 在本地跑一次安装，提交更新后的锁文件 | 能，但要人看锁文件 diff（防止悄悄升级一堆包） |
| 安装 | **运行时版本不符** | npm：`EBADENGINE`（默认只是警告，开了 `engine-strict` 才失败）；pnpm：`ERR_PNPM_UNSUPPORTED_ENGINE`（`engines.node` 不符只警告，开 `engineStrict` 才失败；`engines.pnpm` 不符直接失败）；Yarn 1：`The engine "node" is incompatible`（默认失败，`--ignore-engines` 才跳过） | 在 `engines`、`.nvmrc` 或平台设置里统一版本。用 npm 或 pnpm 时安装常常通过，真正的失败在后面：错误的 Node 版本跑出语法或 API 错误，所以要拿构建用的 Node 版本和 `engines` 对照 | 能（对齐到项目已声明的版本） |
| 安装 | **依赖冲突**：npm 的 peer 依赖无法同时满足 | `ERESOLVE unable to resolve dependency tree` | 对齐冲突包的版本，或在 `package.json` 的 `overrides` 里明确指定 | **不能**：选哪个版本是人的决定；`--legacy-peer-deps` 只是让 npm 不再检查 peer 依赖，会悄悄改变解析结果，不能当修法 |
| 安装 | **私有包鉴权** | `E401`；或私有作用域包报 `404 Not Found`（npm 对未鉴权的私有包返回 404，不是 403） | 配置注册表令牌，检查令牌是否过期 | **不能**：凭据在仓库之外 |
| 安装 | **开发依赖缺失**（生产模式安装跳过） | `Cannot find module 'typescript'` | 把构建要用的包放进 `dependencies`，或装开发依赖 | 能 |

**怎么读：**
- **锁文件漂移**是最常见的一类：本地装依赖时改了锁文件但没有提交，或者合并后锁文件过期；线上用"冻结锁文件"的方式安装，发现不一致就拒绝，这是**有意为之**，保证线上装的版本与本地测过的一致。
- **能修的**都在仓库里：锁文件、`engines` 声明、依赖分类。
- **不能修的**原因在仓库之外：私有包的凭据过期或没配置，agent 只能写出诊断（缺哪个注册表、哪个作用域的包）交给人。

**常见错法：**
- **对 404 去查包名：** 私有包未鉴权时 npm 就返回 404，不是 403。
- **删掉锁文件重新生成：** 会悄悄升级一大批包，把一个小问题变成一次大升级；要先看锁文件的 diff。
- **把开发依赖的缺失当成代码错误：** 生产模式安装会跳过它们。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Troubleshooting Build Errors》：开发依赖缺失（https://vercel.com/docs/deployments/troubleshoot-a-build，2026-12-15 读）；npm 文档 `engine-strict` 与 `engines`（不设 `engine-strict` 时只产生警告；docs.npmjs.com/cli/v10/using-npm/config、…/configuring-npm/package-json，2026-12-15 读）与 `strict-peer-deps`/`legacy-peer-deps`；pnpm 文档 `package.json` 的 `engines`（`engines.node` 不符默认只警告，`engineStrict` 才失败；pnpm.io/package_json，2026-12-15 读）；Yarn 1 文档 `yarn install --ignore-engines`（classic.yarnpkg.com/en/docs/cli/install，2026-12-15 读）；npm 文档 `npm ci`（锁文件与 package.json 不同步时报错；docs.npmjs.com/cli/commands/npm-ci，2026-12-15 读）；pnpm 文档 `--frozen-lockfile`（pnpm.io/cli/install，2026-12-15 读）。

</details>
