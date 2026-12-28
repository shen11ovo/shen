# VC02—通知公告工作台：过程约束与质量门禁

## 1. 基本信息

- 课题：VC02—通知公告工作台。
- 成员：独立完成。
- 交付形态：网站（原生 HTML、CSS、JavaScript 与浏览器 LocalStorage，检查脚本仅使用 Node 内置模块，无第三方依赖）。
- 与上次报告相比的变动：本期新增写入仓库的 harness，包括 `AGENTS.md`、`.githooks/pre-commit`、`scripts/check-harness.js`、`scripts/install-hooks.js`、`scripts/quality-gate.js`，并在 README 补充安装与检查说明；交付形态仍是网站，但多了“提交前必须通过质量门禁”这一步。原因是本期主题为过程约束与质量门禁，且上期出现“新对话误判项目状态”和“工具参数校验缺失”两次问题，约定不能只靠对话记忆，必须写进仓库并对人和助手同时生效。

## 2. 规则与检查

**文件位置与安装方法：** 规则写在 `AGENTS.md`；提交前钩子为 `.githooks/pre-commit`；`scripts/` 下有 `check-harness.js`（规则检查脚本）、`install-hooks.js`、质量门禁以及各测试脚本。按 README，首次使用或克隆仓库后先运行 `node scripts/install-hooks.js` 将 `core.hooksPath` 设为 `.githooks`，再运行 `node scripts/quality-gate.js`；此后每次提交由钩子自动运行同一命令。

**规则与把关检查（按本组实际情况）：**

1. 允许改动 `index.html`、`style.css`、`script.js`、`notice-core.js`、`notice-tools.js`；测试与检查只可放在 `scripts/`，接口、数据、工具和报告说明只可放在 `docs/`、`README.md`、`CONTEXT.md`；`AGENTS.md` 与钩子仅在规则变更时修改。由门禁的 `staged-scope`（已暂存文件白名单）和 `harness` 把关。
2. 禁止改动 `.git/`、`.env`、`package.json` 等范围外文件；修改 `docs/api.md` 或 `docs/tool-contract.md` 时必须同时修改对应测试并说明原因。由 `staged-scope`、`staged-contract`、`deps-scope`、`network-scope` 把关。
3. 不得写入密钥、口令、真实姓名、学号、手机号；`.env` 必须被 `.gitignore` 忽略；不得新增第三方依赖、`package.json` 或远程服务，需要新依赖必须先单独说明来源、维护者和用途。由 `secret-scan`、`harness`（校验 `.gitignore` 与必需检查项清单）、`deps-scope`、`network-scope` 把关；真实姓名、学号、手机号没有自动检查，只能靠自觉遵守；断言是否被放松也没有检查，只能靠自觉遵守。
4. 一次改动算通过：先安装钩子，提交前运行 `node scripts/quality-gate.js` 全部检查通过，钩子运行同一命令，违反规则必须以非 0 状态退出并打印原因；改动范围、测试命令与结果写进提交说明。由 `harness`（`core.hooksPath` 与钩子内容）及全部门禁项把关。
5. 不得删除测试、放松断言或修改门禁掩盖失败；新增检查项必须同步登记到 `scripts/check-harness.js` 的必需检查项清单。由 `harness` 把关；断言不被放松只能靠自觉遵守。
6. 页面只可经 `notice-tools.js` 调用问答；分类摘要结果不得标为真实模型输出，`assistant.status` 只能取 `temporary-rule`、`unknown` 或 `seed-example`。由 `harness`（页面直接调用扫描）、`tool-contract`、`summary-fidelity`、`status-label` 把关。

**规则来源：** 上期之前 `summaryText` 字段名错误导致回答为 `undefined`，因此保留契约测试与字段断言；上期初审发现公告助手直接调用问答函数、缺少统一参数校验与拒绝记录，因此规定只经工具层调用并用 `harness` 扫描页面；上期曾故意写错 `body` 字段验证冒烟测试，因此规定不得跳过门禁；本期首次运行门禁时发现 `core.hooksPath` 未设置、钩子形同虚设，因此增加安装步骤与 `harness` 校验；上期确认分类摘要仍是临时关键词规则，因此新增忠实原文与状态标识两项检查。

**检查脚本与钩子输出：** `scripts/check-harness.js` 校验规则文件、钩子内容、`core.hooksPath`、必需检查项清单、`.gitignore` 忽略 `.env` 以及页面不直接调用问答函数；它作为门禁的 `harness` 项由 `.githooks/pre-commit` 调用，违反时以非 0 状态退出并打印原因：

```text
HARNESS FAIL Git hooksPath 未设置为 .githooks；请运行 node scripts/install-hooks.js。
exit=1
```

运行 `node scripts/install-hooks.js` 后输出 `HOOK INSTALL PASS core.hooksPath=.githooks`。钩子拦下一次：暂存范围外的 `scratch-notes.txt` 后提交，钩子打印 `GATE FAIL staged-scope: 禁止提交范围外文件 scratch-notes.txt` 并以 1 退出，提交被取消（其余 12 项 PASS）。钩子放行一次：修正暂存范围后提交，钩子打印 `GATE PASS` 共 14 项与 `QUALITY GATE PASS all-checks`，提交成功，输出包含 `[master b400850] feat: label temporary-rule output in assistant panel`。

**规则初稿由助手生成，我修改了：** 允许范围补上 `scripts/`、`.githooks/` 和 `AGENTS.md` 本身，否则规则与钩子无法提交；把“不得修改门禁”从口头要求改为 `check-harness.js` 的必需检查项清单；删掉初稿中“可用 npm 安装格式化工具”的一句，与禁止新增依赖冲突；增加首次运行 `install-hooks.js` 与 `hooksPath` 校验一条，来自本期首次门禁失败；把完成标准明确为唯一命令；补“规则与检查对照”表并如实标注没有检查、只能自觉遵守的项。

## 3. 质量门禁

门禁脚本 `scripts/quality-gate.js` 串联语法检查（`syntax-core`、`syntax-tools`、`syntax-page`）、`harness`、冒烟测试、发布接口契约、助手对照、工具契约、摘要忠实原文、状态标识、疑似密钥扫描、依赖文件检查、远程服务调用检查、已暂存文件范围与受保护契约文档共 14 项，运行命令为 `node scripts/quality-gate.js`，任一项失败即非 0 退出。

**未通过（被拦下）：** 安装钩子后首次运行，除一项外全部通过，能看出是哪一项、什么原因：

```text
GATE FAIL status-label: STATUS FAIL 页面缺少结果来源展示元素 id=assistantSource。 | STATUS FAIL 页面脚本没有写入结果来源。
exit=1
```

原因是 `index.html` 没有“结果来源”展示元素，`script.js` 也没有按状态写入来源文案。

**通过：** 按失败信息修改代码：在 `index.html` 增加 `id="assistantSource"` 的 `<dd>`，在 `script.js` 按 `analysis.status` 写入“临时关键词规则（不是已接入的真实模型调用）”或“信息不足，需发布者人工确认”。随后完整运行一遍全部通过：

```text
GATE PASS syntax-core
GATE PASS syntax-tools
GATE PASS syntax-page
GATE PASS harness
GATE PASS smoke
GATE PASS publish-contract
GATE PASS assistant-contrast
GATE PASS tool-contract
GATE PASS summary-fidelity
GATE PASS status-label
GATE PASS secret-scan
GATE PASS deps-scope
GATE PASS network-scope
GATE PASS staged-scope files=2
QUALITY GATE PASS all-checks
```

没有通过修改门禁脚本或删除检查项使其通过；本次门禁本身没有错，未单独提交门禁修改，若需新增检查项则按 `AGENTS.md` 要求同步登记到必需检查项清单并单独说明理由。

## 4. 两项改动

**改动一：分类摘要忠实原文（提交 d88bba4）。** 在 `notice-core.js` 增加 `summarizeBody(body)`，按 `，；、` 将正文首句拆成完整分句依次拼接，超过 46 个字符时在分句边界停止并以 `…` 标记，不再在分句中间截断或添加正文中没有的文字；`analyzeNotice` 的正常与无法确定分支共用该结果；发布成功后 `data.summary`、`assistant.answer.summary`、`data.evidence` 与 `assistant.material.text` 保持同源。改动范围：`notice-core.js`、`scripts/verify-summary.js`（补充发布链路 4 条断言）、`docs/summary-rule.md`；登记检查项在 `scripts/quality-gate.js` 与 `scripts/check-harness.js`，已于规则阶段提交。自测：`node scripts/verify-summary.js` 输出 `FIDELITY PASS 4 fixtures summary-from-body clause-boundary` 与 `FIDELITY PASS publish-chain summary=answer.summary material=body status=temporary-rule`，`node scripts/quality-gate.js` 全项通过；按 `docs/manual-test.md` 打开发布页面生成建议，短摘要与正文一致。未超出规则允许范围，未改受保护契约文档。

**改动二：临时规则结果状态标识（提交 b400850）。** 页面“分类与摘要助手”增加“结果来源”一行，按 `assistant.status` 显示“临时关键词规则（不是已接入的真实模型调用）”或“信息不足，需发布者人工确认”，并保留“临时规则实现”标识与非真实模型调用说明，避免临时规则结果被误标为真实模型输出。改动范围：`index.html`、`script.js`；自测使用 `scripts/verify-status.js` 与全量门禁。自测结果：`STATUS PASS record=temporary-rule badge=临时规则实现 source-label=已展示`，全量门禁 14 项 PASS；打开页面生成建议后可见来源文案。未超出规则允许范围。

改动二交给助手完成：`staged-scope` 白名单拦下范围外文件，`network-scope` 与 `status-label` 约束功能文件及标识，因此其最终改动被限制在允许的 `index.html` 与 `script.js` 内；但白名单不管“允许范围内但改多了”，没有完全限制住改动数量，打算收紧：增加一项 `change-scope` 检查，从提交说明读取声明的文件清单并与 `git diff --cached --name-only` 比对，不一致即以非 0 状态退出。

## 5. 复盘

就改动二复盘：

| 计划 | 实际 | 偏差 | 原因 | 下一步 |
|---|---|---|---|---|
| 只改 `index.html` 与 `script.js` 两处展示，给“结果来源”加一行，按 `AGENTS.md` 允许范围一次通过 | 确实只改这两个文件；但 `status-label` 先给出红灯，按报错反推元素 id 与来源文案，最终绿灯（提交 b400850） | 没有超出文件范围，但“先写 UI 文案再检查”变成“按检查报错写 UI”，且检查只覆盖 `publishNotice` 的 `status`，示例数据的 `seed-example` 状态仍未进入白名单 | 规则与检查先落地、代码后改，检查项报错实际成了规格；计划时没把这一点计入，状态白名单只覆盖发布记录 | 把 `temporary-rule / unknown / seed-example` 三个允许取值写进 `docs/data.md`，并在 `scripts/verify-status.js` 增加对 `seed-example` 的白名单断言，由门禁 `status-label` 项把关 |

## 6. 问题、计划与 AI 沟通

**助手无视规则或一次改动范围过大的例子：** 让助手完成改动二时，初次给出的补丁同时改了 `notice-core.js` 和 `docs/tool-contract.md`，还附带“可顺手加 npm 格式化”的建议；这超出允许范围，且触及受保护契约文档，与 `staged-contract` 要求冲突。随后把提示限定为“只改 `index.html` 与 `script.js` 的展示部分，其余文件只读；不改 `notice-core.js`、不改 `docs/`；自测先跑 `node scripts/verify-status.js` 再跑 `node scripts/quality-gate.js`；提交前用 `git diff --cached --name-only` 核对文件清单”，并用 `staged-scope` 拦下过一次范围外暂存（`scratch-notes.txt`）验证限制生效。

**其他与助手沟通的例子：** 生成规则初稿时提供前两次报告的问题清单与 `AGENTS.md` 位置，要求每条规则写明“由哪项检查把关、没有检查就如实写明”；初稿有一条“可用 npm 安装格式化工具”与禁令冲突，我删掉并补必需检查项清单；排错时只提供 `GATE FAIL status-label` 输出与“不得改门禁脚本”的要求，避免以默认值掩盖问题。

本期要求中尚未完成的部分及原因：无。

下一步：第 7 次报告（交付准备）先做的一项是在干净克隆目录按 README 执行 `node scripts/install-hooks.js` 与 `node scripts/quality-gate.js`，确认规则、钩子与门禁可复现，再整理交付清单与最终演示路径。
