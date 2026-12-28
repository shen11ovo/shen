# VC02—通知公告工作台：交付准备与自测

## 1. 基本信息

- 课题：VC02—通知公告工作台。
- 成员：独立完成。
- 交付形态：本地静态网站。网页使用原生 HTML、CSS、JavaScript 与 LocalStorage；Node.js 只用于健康检查和测试，不引入服务器、数据库或第三方依赖。
- 与上次报告相比：本期新增 `docs/startup.md`、`scripts/health-check.js`、`scripts/fault-drill.js` 和读者侧回归测试。原因是交付前需要让启动、依赖检查和故障恢复可复现，而不只依赖原开发目录。

## 2. 回归结果

我在项目根目录运行 `node scripts/quality-gate.js`。门禁依次覆盖语法、harness、健康检查、发布接口、读者侧、助手对照、工具契约、摘要忠实度、状态标识、密钥扫描、依赖范围、网络范围和暂存范围；结果为 `QUALITY GATE PASS all-checks`。

| 回归项 | 对应主路径或第 4 次通检 | 结果与依据 |
|---|---|---|
| 启动所需文件、Node 与发布接口 | 启动、发布 | `health-check.js` 输出 7 个核心文件、Node v26.13.0 和 `NOTICE_CREATED` 均通过 |
| 发布有效通知 | 第 2 次流程第 2～4 步 | `smoke.js` 输出 `SMOKE main-path PASS NOTICE_CREATED id=smoke-1` |
| 空正文被拒绝 | 第 2 次流程失败路径 | `smoke.js` 输出 `SMOKE failure-path PASS VALIDATION_ERROR field=body` |
| 类别筛选、关键词检索、订阅优先、已读过滤、无结果 | 读者工作台 | `verify-reader.js` 输出 `READER PASS category-filter search subscription-priority unread-filter no-result` |
| 已收录问答、未收录与拒答作业答案 | 第 4 次通检助手对照 | `verify-assistant.js` 的 10 条问题均为 `pass:true` |
| 摘要忠实原文与临时规则标识 | 第 4 次通检 | `verify-summary.js`、`verify-status.js` 均通过，页面明确显示临时规则来源 |

以上回归项均通过，无需额外处理。

## 3. 启动说明

完整说明已写入 `docs/startup.md`。他人只需按该文件执行：准备现代浏览器；如需跑检查则安装 Node.js 18 或更高；复制完整项目目录；不创建 `.env`、不填密钥；在根目录运行 `node scripts/install-hooks.js`、`node scripts/health-check.js`、`node scripts/quality-gate.js`；最后双击 `index.html`。关闭浏览器标签页即可停止。网页新增数据只保存在当前浏览器 LocalStorage，换浏览器或清除站点数据后不会自动保留。

我已在全新的本地克隆目录中只按该说明执行安装钩子、健康检查和质量门禁，结果均通过，关键输出为 `HOOK INSTALL PASS core.hooksPath=.githooks`、`HEALTH CHECK PASS ready-for-local-demo`、`QUALITY GATE PASS all-checks`。

2026-12-25，我请一名舍友在 Windows 11、Microsoft Edge 环境中只阅读 `docs/startup.md` 后完成启动核验。其 Node.js 环境与作者环境相同；复制完整项目文件、安装钩子、健康检查、质量门禁、浏览器打开 `index.html`，以及发布、搜索、已读和刷新保留均通过，没有报告卡点。因此本轮不需要再补充启动说明。原始核验结果保存在 `docs/peer-startup-check.md`。

## 4. 自测表

| 必做项 | 结论 | 依据 |
|---|---|---|
| 发布通知：标题、正文、发布者身份 | 通过 | `verify-contract.js` 与 `smoke.js` 检查成功发布和字段保存 |
| 至少四类，可修改类别 | 通过 | 发布页提供教务、讲座、生活、科研四类；`verify-contract.js` 检查类别范围 |
| 同时查看原文和短摘要 | 通过 | 通知详情页展示原文和摘要；`verify-summary.js` 检查摘要来自正文 |
| 类别筛选、关键词检索、无命中说明 | 通过 | `verify-reader.js` 覆盖类别、关键词和零结果 |
| 订阅类别后优先或单独显示 | 通过 | `verify-reader.js` 断言订阅“讲座”记录排在首位 |
| 已读／未读 | 通过 | `verify-reader.js` 断言已读记录不会出现在未读过滤结果中；页面详情可标记已读 |
| 10 条类别与摘要对照表 | 通过 | 页面“10 条对照表”提供人工复核项；预置通知为 10 条 |
| 空正文拒绝，重启后仍在 | 通过 | `smoke.js` 覆盖空正文；第 3 次实测已验证刷新后 LocalStorage 保留 |
| 能答与未知对照表可复查 | 通过 | `verify-assistant.js` 覆盖 10 条问题，包括回答、未收录和拒答 |

加深项“一句人话检索”和“定时发布”未实现，不计入必做；教师端与学生端默认类别不同也未实现。

## 5. 审查复查

| 复查项 | 验证方式 | 结果 |
|---|---|---|
| 密钥与口令 | `secret-scan` 扫描全部项目文件；检查 `.gitignore` 含 `.env` | 通过，未发现疑似密钥 |
| 输入校验 | `smoke.js` 覆盖空正文；工具契约覆盖问题类型与长度 | 通过，非法正文返回 `VALIDATION_ERROR`，非法工具参数返回拒绝结果 |
| 鉴权 | 查看工具边界与页面调用链 | 不适用：项目无账号和服务器；通过固定工具名与 `notice-tools.js` 拒绝未登记操作 |
| 依赖与数据路径 | 在全新本地克隆目录运行钩子、健康检查和门禁 | 通过，无 npm 依赖；启动文件和本地路径完整 |
| 本期新增改动 | `git diff`、`health-check.js`、`fault-drill.js` 和全量门禁 | 通过，改动在 `scripts/`、`docs/`、README 和规则允许范围内 |

## 6. 过程材料

本期选择“健康检查与故障演练”。健康检查覆盖静态启动所需文件、Node.js 版本和核心发布接口；`notice-tools.js` 是公告助手调用受控检索工具所需的本地依赖。

我运行 `node scripts/fault-drill.js`。正常检查先通过；随后脚本仅在子进程中设置 `VC02_SIMULATE_MISSING=notice-tools.js`，不删除或移动任何文件，健康检查返回 `HEALTH FAIL missing-files=notice-tools.js mode=simulated`，退出码为 1；恢复环境后第三次检查重新输出 `HEALTH CHECK PASS ready-for-local-demo`。关键时间线为：正常检查 → 发现本地依赖缺失 → 输出明确缺失文件名 → 恢复普通环境 → 健康检查和质量门禁通过。故障原因是模拟的依赖不可用，恢复方式是取消该临时环境变量；整个演练没有接触生产环境或口令。

## 7. 问题、计划与 AI 沟通

一次启动说明初稿只写了“双击 `index.html`”，没有写 Node.js 仅用于检查、钩子安装和 LocalStorage 数据边界。我在干净克隆目录中按说明尝试后发现缺少这些信息，随后补充为 `docs/startup.md`，并用健康检查验证。与编程助手协作时，明确限定只修改 `docs/`、`scripts/`、README 和规则允许文件，并要求先运行门禁；这样避免了引入 npm 依赖或修改核心契约。

本期要求已完成。第 8 次报告准备先完成最终交付清单、必做功能演示顺序和遗留项说明。
