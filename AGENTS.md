# VC02 项目规则（Harness）

这些规则同时约束人工修改和编程助手修改。开始改动前先阅读本文件；完成前必须运行质量门禁。

## 允许范围

- 网站功能只可修改 `index.html`、`style.css`、`script.js`、`notice-core.js`、`notice-tools.js`。
- 测试和检查只可放在 `scripts/`；接口、数据、工具和报告说明只可放在 `docs/`、`README.md`、`CONTEXT.md`。
- 规则文件 `AGENTS.md` 与钩子 `.githooks/pre-commit` 只允许在规则变更时修改。
- 每次改动应围绕通知发布、检索、订阅、已读、公告问答或相应测试，不增加无关账号、远程服务或爬虫。

## 禁止事项

- 不得写入密钥、口令、真实姓名、学号、手机号；`.env` 只能存在于本机且必须被 `.gitignore` 忽略。
- 不得新增第三方依赖、`package.json` 或远程服务；需要新依赖时必须先单独说明来源、维护者和用途。
- 不得删除测试、放松断言或修改质量门禁来掩盖失败；新增检查项必须同步登记到 `scripts/check-harness.js` 的必需检查项清单。
- 修改 `docs/api.md` 或 `docs/tool-contract.md` 时，必须同时修改对应测试并说明原因。
- 分类摘要结果不得标为真实模型输出；`assistant.status` 只能取 `temporary-rule`、`unknown` 或 `seed-example`。

## 完成标准

- 首次使用或克隆仓库后先运行 `node scripts/install-hooks.js`，将 `core.hooksPath` 设为 `.githooks`。
- 提交前运行 `node scripts/quality-gate.js`，所有检查必须通过；提交前钩子 `.githooks/pre-commit` 运行同一命令，违反规则必须以非 0 状态退出并打印原因。
- 交付前运行 `node scripts/health-check.js`，确认核心文件、Node.js 版本和发布接口可用；启动步骤以 `docs/startup.md` 为准。
- 改动范围、测试命令与结果应写入报告或提交说明。

## 规则与检查对照

| 规则 | 把关的检查 |
|---|---|
| 允许范围与禁止改动位置（含 `.git/`、`.env`） | `staged-scope`（已暂存文件白名单）；`harness`（规则文件、钩子、必需检查项清单） |
| 密钥与 `.env` | `secret-scan`；`.gitignore` 由 `harness` 校验 |
| 第三方依赖与远程服务 | `deps-scope`；`network-scope` |
| 修改受保护契约文档必须同步测试 | `staged-contract` |
| 不得删除测试或门禁检查项 | `harness`（必需检查项清单）；断言不被放松只能自觉遵守 |
| 完成标准与钩子安装 | `harness`（`core.hooksPath` 与钩子内容）；门禁全部检查项 |
| 交付前核心文件、Node.js 和发布接口可用 | `health-check` |
| 类别筛选、关键词检索、订阅优先、已读过滤和无结果 | `reader-regression` |
| 页面只可经 `notice-tools.js` 调用问答 | `harness`（页面直接调用扫描）；`tool-contract` |
| 摘要忠实原文、状态不得冒充模型输出 | `summary-fidelity`；`status-label` |
| 不写真实姓名、学号、手机号 | 无自动检查，只能靠自觉遵守 |

## 规则来源

- 曾出现 `summaryText` 字段名错误导致回答为 `undefined`，因此保留契约测试和字段断言。
- 公告助手曾直接调用问答函数而缺少统一的参数校验与拒绝记录，因此只允许通过 `notice-tools.js` 调用工具。
- 发布接口曾通过故意写错 `body` 字段验证冒烟测试，因此不得跳过质量门禁。
- 本期首次运行门禁时 `core.hooksPath` 未设置，钩子形同虚设，因此增加安装步骤与 `harness` 校验。
- 上期发现分类摘要是临时关键词规则，因此增加忠实原文检查与非真实模型输出的状态标识。
