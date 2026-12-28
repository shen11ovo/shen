# VC02—通知公告工作台：数据与约定

## 1. 基本信息

- 课题：VC02—通知公告工作台。
- 成员：独立完成。
- 交付形态：网站。
- 与上次报告相比的变动：原计划可使用 Vue 与 Vite；由于当前电脑没有可用的 npm，本期改为原生 HTML、CSS、JavaScript 加浏览器 LocalStorage。这样可直接打开网页完成演示，发布、分类摘要、订阅、检索、已读等功能范围不变。

## 2. 数据对象与字段

主路径只使用通知记录 Notice 和页面状态 AppState。字段表存放在 `docs/data.md`，字段校验与发布实现位于 `notice-core.js`。

Notice 包含：`id`（string，程序生成且唯一）、`author`（string，必填，1～20 字符）、`title`（string，必填，1～40 字符）、`body`（string，必填，12～500 字符）、`date`（string，必填，格式为 YYYY-MM-DD）、`category`（string，必填，只能为教务、讲座、生活、科研之一）、`summary`（string，短摘要）、`evidence`（string，分类与摘要依据）和 `assistant`（object，助手记录）。

助手记录与通知一起保存，不是只显示在页面上。`assistant.material` 保存通知正文材料，`assistant.question` 保存分类摘要任务，`assistant.answer` 保存类别和摘要，`assistant.evidence` 保存依据，`assistant.status` 保存结果状态。`temporary-rule` 表示当前由临时规则生成；`unknown` 表示正文未出现足够线索，系统承认无法确定并要求发布者手动选择类别。

AppState 中的 `notices`、`subscriptions`、`readIds`、`reviews` 存在浏览器 LocalStorage 的 `vc02-notice-workbench-v1` 键下。刷新或重新打开同一浏览器后，程序会恢复这些数据；它不是云端数据库，若清除浏览器站点数据则会丢失。

## 3. 核心接口约定

主路径最关键的一步是“发布者确认类别后发布通知”。约定文件为 `docs/api.md`，实现为 `notice-core.js` 中的 `publishNotice(input)`。

请求形式为 `publishNotice({ author, title, body, date, category })`。五个字段均必填；正文为 12～500 字符，日期必须符合 YYYY-MM-DD，类别必须属于四个固定类别。

成功时返回 `ok: true`、`code: "NOTICE_CREATED"`、提示文字和可保存的 `data`。例如：`{"ok":true,"code":"NOTICE_CREATED","message":"发布成功：新通知已加入读者列表。"}`。data 中包括程序生成的 id、摘要、依据以及完整 assistant 记录。

正文为空或不足 12 字符时，返回 `ok: false`、`code: "VALIDATION_ERROR"`、`fieldErrors.body` 和提示“发布失败：请补全或修正标出的字段。”。页面将其显示为“发布失败：通知正文为 12 至 500 个字符。”，并拒绝写入本地存储。

## 4. 实测结果

首先在项目目录执行 `node scripts/verify-contract.js`，成功调用输出的关键内容为：`ok: true`、`code: NOTICE_CREATED`、`message: 发布成功：新通知已加入读者列表。`。失败调用使用空正文，输出为：`ok: false`、`code: VALIDATION_ERROR`，并包含 `body: 通知正文为 12 至 500 个字符。`。两次输出与 `docs/api.md` 的约定一致。

随后在浏览器页面进行实测。填写发布者“测试发布者”、标题“接口实测讲座”、日期、讲座正文并确认类别后，页面显示“发布成功：新通知已加入读者列表。”；回到读者工作台搜索“接口实测讲座”，可以找到刚发布的通知。

【插入图 1：成功发布提示和读者列表中的新通知】

失败测试中，填写发布者、标题、日期和类别但保留正文为空，点击“确认发布”后页面显示“发布失败：通知正文为 12 至 500 个字符。”；在读者列表搜索“空正文测试”没有找到新增通知，说明违规数据被拒绝。

【插入图 2：空正文失败提示】

最后刷新浏览器页面，再搜索“接口实测讲座”仍可找到该通知；订阅和已读状态也仍被保留，说明数据已写入 LocalStorage。

【插入图 3：刷新后仍能检索到已发布通知】

## 5. 假实现

分类与摘要助手目前为本地关键词规则，不是已接入的真实模型或外部接口；页面及 `assistant.status` 明确标记为 `temporary-rule`。计划在第 7—8 周确定课程允许的助手调用方式后替换该模块，并继续保留依据与“无法确定”的结果。

通知样例数据是课程允许的示例数据，不属于假实现。发布、检索、订阅、已读和 LocalStorage 持久化均为实际读写实现，不是固定列表返回。

## 6. 数据安全自查

1. 是。全部为虚构课程和校园样例，不含真实姓名、学号或手机号。
2. 是。当前项目未使用密钥；`.gitignore` 已写入 `.env`，后续如需密钥只放在本地 `.env`。
3. 是。未使用对外数据库，仅使用当前浏览器的 LocalStorage。
4. 是。恢复示例数据会删除本机新增内容，按钮会先弹出确认框；当前无批量修改功能。
5. 是。只收集发布者身份、标题、正文、日期、类别，以及主路径所需的摘要、依据、订阅和已读状态。

## 7. 问题、计划与 AI 沟通

本期新增了 `docs/api.md`、`docs/data.md`、`notice-core.js` 和 `scripts/verify-contract.js`。实现时将助手输入限制为通知正文，将输出限制为类别、摘要和依据，没有增加真实账号、学校接口或与主路径无关的个人资料字段。

当前项目目录尚未初始化 Git，因此无法用 `git diff` 核对约定文件变更；后续将初始化版本控制，在继续调用编程助手前后执行 `git diff`，检查助手是否意外修改 `docs/api.md` 或扩大字段范围。

本期尚未完成的部分是真实助手接口接入和另一台设备复现。原因是先保证本地数据字段、失败校验和持久化读写正确。下一步将在真实助手接入前先完成“信息不足时返回 unknown、发布者手动修改类别”的完整测试，再替换临时规则模块。
