# VC02—通知公告工作台：数据与约定

## 1. 基本信息

- 课题：VC02—通知公告工作台。
- 成员：独立完成。
- 交付形态：网站。
- 与上次报告相比的变动：原计划可使用 Vue 与 Vite；由于当前环境没有可用的 npm，本期改为原生 HTML、CSS、JavaScript 加浏览器 LocalStorage。原因是保证无需安装依赖即可运行和演示，功能范围不变。

## 2. 数据对象与字段

主路径只使用通知记录 Notice 和页面状态 AppState。字段表存放在 `docs/data.md`，实现位于 `notice-core.js`。

Notice 包含：`id`（string，程序生成且唯一）、`author`（string，必填，1～20 字符）、`title`（string，必填，1～40 字符）、`body`（string，必填，12～500 字符）、`date`（string，必填，YYYY-MM-DD）、`category`（string，必填，教务、讲座、生活、科研之一）、`summary`（string，短摘要）、`evidence`（string，分类与摘要依据）和 `assistant`（object，助手记录）。

含助手的记录不单独存为临时页面变量，而是随 Notice 一起保存。`assistant.material` 保存通知正文材料，`assistant.question` 保存分类摘要任务，`assistant.answer` 保存类别和摘要，`assistant.evidence` 保存依据，`assistant.status` 保存状态；`temporary-rule` 表示临时规则结果，`unknown` 表示正文未收录足够线索、无法确定。

AppState 中的 `notices`、`subscriptions`、`readIds`、`reviews` 存放在浏览器 LocalStorage 的 `vc02-notice-workbench-v1` 键下。刷新或重新打开同一浏览器后会恢复；它不是云端数据库，清除浏览器站点数据后会丢失。

## 3. 核心接口约定

主路径的关键一步是“发布者确认类别后发布通知”。约定文件为 `docs/api.md`，实现为 `notice-core.js` 中的 `publishNotice(input)`。

请求形式为 `publishNotice({ author, title, body, date, category })`。所有字段必填；正文必须为 12～500 字符，类别必须属于四个固定类别。

成功时返回 `ok: true`、`code: "NOTICE_CREATED"`、提示文字和可保存的 `data`；data 中带唯一 id、摘要、依据和 assistant 记录。示例返回为：`{"ok":true,"code":"NOTICE_CREATED","message":"发布成功：新通知已加入读者列表。"}`。

正文为空或不足 12 字符时，返回 `ok: false`、`code: "VALIDATION_ERROR"`、`fieldErrors.body` 和提示“发布失败：请补全或修正标出的字段。”。页面将其显示为“发布失败：通知正文为 12 至 500 个字符。”，且不会写入 LocalStorage。

## 4. 实测结果

已在项目目录执行 `node scripts/verify-contract.js`。成功调用的关键输出为：

```text
SUCCESS
"ok": true
"code": "NOTICE_CREATED"
"message": "发布成功：新通知已加入读者列表。"
```

失败调用的关键输出为：

```text
FAILURE
"ok": false
"code": "VALIDATION_ERROR"
"body": "通知正文为 12 至 500 个字符。"
```

上述输出与 `docs/api.md` 一致。浏览器中的成功发布、空正文失败提示和刷新后数据保留，按 `docs/manual-test.md` 执行后补入实际截图和结果：**【待按浏览器测试清单实测后填写】**。页面失败时预期显示“发布失败：通知正文为 12 至 500 个字符。”；空正文不会新增记录。

## 5. 假实现

分类与摘要助手当前为本地关键词规则，而非真实模型或外部接口；页面和数据中的 `assistant.status` 均标记为 `temporary-rule`。计划在第 7—8 周确定课程允许的助手调用方式并替换该模块。通知样例数据是课程允许的示例数据，不属于假实现；发布、检索、订阅、已读和本地持久化均为实际读写实现。

## 6. 数据安全自查

1. 是。所有通知均为虚构课程和校园样例，不含真实姓名、学号或手机号。
2. 是。当前项目未使用密钥；已创建 `.gitignore` 并写入 `.env`，后续如需密钥只放本地 `.env`。
3. 是。未使用对外数据库，仅使用当前浏览器的 LocalStorage。
4. 是。恢复示例数据会删除本机新增内容，按钮先弹出确认框；当前无批量修改功能。
5. 是。只收集发布者身份、标题、正文、日期、类别，以及主路径必需的摘要、依据、订阅和已读状态。

## 7. 问题、计划与 AI 沟通

本期新增了 `docs/api.md`、`docs/data.md`、`notice-core.js` 和 `scripts/verify-contract.js`；接口字段被限制为主路径所需的五个请求字段，未增加真实账号、学校接口或无关画像字段。当前项目目录尚未初始化 Git，因此无法使用 `git diff` 核对；下一步应初始化版本控制后再用 diff 检查助手修改是否意外改变约定文件。

本期尚未完成真实助手接口接入，也未完成另一台设备的复现；原因是先确保本地接口、字段校验和 LocalStorage 读写稳定。下一步优先按浏览器测试清单跑通发布成功、空正文失败和刷新保留，并保存三张实测截图。
