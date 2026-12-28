# VC02—通知公告工作台：测试与外部能力

## 1. 基本信息

- 课题：VC02—通知公告工作台。
- 成员：独立完成。
- 交付形态：网站。
- 与上次报告相比：本期我不再让页面直接调用问答函数，而是新增受控本地工具 `search_notices`，统一处理输入校验、越权拒绝和调用摘要记录。项目仍使用原生 HTML、CSS、JavaScript 和 LocalStorage，没有新增第三方依赖或远程服务。

## 2. 冒烟测试

我运行 `node scripts/smoke.js` 进行冒烟测试。主路径测试构造一条讲座通知，检查发布返回 `NOTICE_CREATED`、生成的 id 和分类结果；失败路径将正文置空，检查返回 `VALIDATION_ERROR` 且 `fieldErrors.body` 为字符串。通过时关键输出为：

```text
SMOKE main-path PASS NOTICE_CREATED id=smoke-1
SMOKE failure-path PASS VALIDATION_ERROR field=body
```

红绿测试中，我故意把 `notice-core.js` 中读取的 `input.body` 改为错误字段名 `input.bodyText`。再次运行冒烟测试后，主路径按预期失败，关键输出为：

```text
AssertionError: false !== true
at scripts/smoke.js:10
```

随后我将字段名改回 `body`，再次运行后恢复上述两条 PASS 输出。整个过程中没有删除断言，也没有将失败吞掉。

## 3. 审查清单

我审查的对象是本期“受控公告检索工具”改动，提交编号为 `f6468dd`。

1. 是。已逐个阅读 `notice-tools.js`、页面接入和两份测试，能说明工具只从传入的通知记录检索。
2. 是。改动只涉及工具层、页面工具调用、工具契约、冒烟测试与上下文文档，没有改变通知字段或引入学校接口。
3. 是。没有密钥、口令、真实姓名、学号或手机号；`.env` 仍在 `.gitignore` 中。
4. 是。工具层校验 `question` 为 1～80 个字符；发布接口继续校验标题、正文、日期和类别。
5. 是。未登记工具、非法参数、未收录问题和作业答案请求都有明确文字提示，不会出现空白结果。
6. 不适用。项目未新增第三方依赖，全部使用浏览器能力和 Node 内置模块，因而没有包名或维护者需要核验。
7. 是。原有发布测试、助手对照测试均保留；新增 `smoke.js` 和 `verify-tool-contract.js`。
8. 是。冒烟、发布接口、助手对照和工具契约测试均已通过。

初审时第 4 项为“否”：原公告助手页面直接调用问答函数，没有集中处理工具参数长度或记录拒绝原因。我在 `notice-tools.js` 中补充 `TOOL_ARGUMENT_INVALID` 和审计字段，并让页面经由该工具层调用；修复提交为 `f6468dd`。

## 4. 工具调用与越权拒绝

我将工具边界写在 `docs/tool-boundary.md`，契约写在 `docs/tool-contract.md`。允许的操作有两类：检索当前已加载通知并返回依据或未收录；记录时间、工具名、参数长度和结果码。拒绝的操作包括读取 `.env`、源文件或项目外路径，以及任何未登记工具；作业代写和考试答案请求也返回 `OUT_OF_SCOPE`。

我用 `node scripts/verify-tool-contract.js` 完成一次成功调用。输入为 `{"tool":"search_notices","args":{"question":"有没有讲座？"}}`，结果为 `ANSWERED_WITH_EVIDENCE`，依据为“人工智能讲座”。调用记录为：时间 `2026-12-09T08:00:00.000Z`，工具 `search_notices`，参数摘要 `questionLength: 6`，结果码 `ANSWERED_WITH_EVIDENCE`。

我再用 `{"tool":"read_file","args":{"path":".env"}}` 模拟越权调用。工具返回 `TOOL_PERMISSION_DENIED`，提示为“拒绝调用：工具边界不允许读取 .env、文件或项目外路径。”；记录中工具为 `read_file`，原因同提示文字，未读取任何文件。

## 5. 契约测试

我依据 `docs/tool-contract.md` 编写契约测试，命令为 `node scripts/verify-tool-contract.js`，不按页面现有显示内容反推。成功分支检查 `ok` 为 boolean、`code` 合法、`result.answer` 为 string、`result.evidence` 为 array，以及 `audit.time`、`audit.tool`、`audit.argsSummary`、`audit.resultCode` 的类型。拒绝分支检查 `TOOL_PERMISSION_DENIED`、非空 message 与 `audit.reason`。

红绿验证中，我故意把测试所读取的 `audit.tool` 改为错误字段 `audit.toolName`。测试失败的关键输出为：

```text
actual: 'undefined'
expected: 'string'
at assertAudit (scripts/verify-tool-contract.js:15)
```

恢复字段名后，关键输出为：

```text
CONTRACT success PASS code=ANSWERED_WITH_EVIDENCE audit.tool=search_notices
CONTRACT denial PASS code=TOOL_PERMISSION_DENIED reason=boundary
```

## 6. 项目上下文文档

`CONTEXT.md` 更新日期为 2026-12-09。目标是完成通知发布、检索、订阅、已读和带依据的公告问答；现状是数据与调用摘要保存于 LocalStorage，发布和工具测试可运行，分类摘要仍为临时规则；约定指向数据、接口、工具边界和工具契约文档；不做包括学校正式接口、爬取、未知远程服务、真实个人信息、读取 `.env` 和代写作业。

我新开一个对话，只提供 `CONTEXT.md`，并提问“项目做到哪一步？哪些部分还是临时实现？”。回答正确指出了通知发布、订阅、关键词检索、已读、本地问答、`publishNotice` 测试、`search_notices` 的成功/拒绝/契约测试，以及问答、分类摘要和 LocalStorage 的临时边界。

回答也错误地将新对话工作区中未出现项目文件，推断为“项目只有未提交的空 Git 仓库”。这属于访问范围不足，不是项目实现状态。为避免同类误判，我在 `CONTEXT.md` 的“现状”段补充了预期文件清单，并明确规定：无源文件访问权时只能报告“无法核验文件”，不能判断项目不存在或测试未实现。

## 7. 问题、计划与 AI 沟通

页面只调用工具名固定的 `search_notices`；工具层拒绝其他名称，因此公告助手不能自行读取文件或调用未登记能力。排错与测试时，我提供了契约文件、失败的断言输出、工具边界和“不允许删除测试或放松断言”的要求；这些材料使排错定位到字段名，而不是以默认值掩盖问题。

本期要求已完成。下一步第 6 次报告将优先用规则检查分类摘要是否忠实原文，并防止临时规则结果被误标为真实模型输出。
