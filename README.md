# VC02—通知公告工作台

这是无需安装依赖的静态网站第一版。它包含：

- 发布通知（发布者、标题、正文、日期和类别）
- 临时规则实现的类别建议、短摘要和文字依据
- 按类别筛选、关键词检索和无结果提示
- 类别订阅与订阅通知优先展示
- 已读／未读状态
- 浏览器本地存储；刷新后通知、订阅、已读和复核结果仍在
- 至少 10 条通知的类别与摘要人工复核表

数据对象与字段见 `docs/data.md`；发布通知的输入、成功与失败返回见 `docs/api.md`。

## 首次运行

1. 双击 `index.html`，或右键选择浏览器打开。
2. 页面出现“通知公告工作台”和预置通知列表，即启动成功。
3. 关闭浏览器标签页即可停止。

不需要 `npm install`、服务器或密钥。

交付时的完整安装、检查、启动和停止步骤见 `docs/startup.md`。

## 验证核心接口

电脑已安装 Node.js 时，在本目录执行：

```powershell
node scripts/verify-contract.js
```

终端会依次输出一次成功的 `NOTICE_CREATED` 和一次失败的 `VALIDATION_ERROR`。这不会修改浏览器中的本地数据。

## 验证公告助手

```powershell
node scripts/verify-assistant.js
```

该命令执行 10 条对照：已收录通知会返回依据；未收录问题返回 `NOT_IN_COLLECTION`；索要作业或考试答案返回 `OUT_OF_SCOPE`。

## 安装规则与质量门禁

项目规则在 `AGENTS.md`，工具边界在 `docs/tool-boundary.md`。首次使用或克隆项目后，在项目根目录执行：

```powershell
node scripts/install-hooks.js
node scripts/quality-gate.js
```

第一条命令将 Git 预提交钩子设为 `.githooks/pre-commit`；之后每次提交前会自动运行质量门禁。门禁会检查语法、harness、冒烟测试、接口与工具契约、助手对照、摘要忠实原文、状态标识、疑似密钥、依赖文件、远程服务调用和已暂存文件范围。任何检查失败都会以非 0 状态退出并打印原因。单独运行摘要与状态检查可执行：

```powershell
node scripts/verify-summary.js
node scripts/verify-status.js
node scripts/verify-reader.js
```

交付前可运行本地健康检查与故障演练：

```powershell
node scripts/health-check.js
node scripts/fault-drill.js
```

故障演练不会删除项目文件，详细过程见 `docs/fault-drill.md`。

规则与每项检查的对应关系写在 `AGENTS.md`；新增检查项必须同步登记到 `scripts/check-harness.js` 的必需检查项清单。

## 演示主路径

1. 在“发布通知”填写发布者、标题、正文和日期。
2. 点击“生成类别与摘要”，确认或修改类别后发布。
3. 到“读者工作台”勾选“讲座”订阅、搜索关键词、打开通知并标记已读。
4. 刷新页面，检查新通知和已读状态是否保留。

## 临时假实现说明

“分类与摘要助手”目前用前端关键词规则生成结果；界面已明确标注“临时规则实现”。它不是已接入的大模型或外部助手。后续接入课程允许的助手服务时，应保留“依据”与“信息不足时承认未知”的展示，且不得把密钥写入网页代码。
