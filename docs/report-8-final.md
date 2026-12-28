# VC02—通知公告工作台结课报告

## 1. 基本信息

- 课题编号与名称：VC02—通知公告工作台。
- 成员与分工：本组为 1 人组，成员即报告作者本人，独立完成。为便于核对，分工按职责列明：

| 成员 | 角色 | 负责的部分 |
|---|---|---|
| 本人（本组唯一成员、报告作者） | 需求、开发、测试、交付与报告 | 确定必做与不做清单；实现四个页签的页面与交互（`index.html`、`style.css`、`script.js`）；实现通知数据、字段校验、分类摘要、公告问答与读者筛选逻辑（`notice-core.js`）；实现受控检索工具与调用摘要（`notice-tools.js`）；编写 `scripts/` 下全部测试、健康检查、故障演练与质量门禁；编写 `AGENTS.md`、钩子、契约与启动文档；组织同伴启动核验；整理八次报告 |

另有一名同伴核验人，只按 `docs/startup.md` 在另一台电脑上独立启动并填写核验单，未承担开发分工，不计入上表；按“不得写入个人隐私数据”的要求，本报告不写出其姓名。

- 交付形态：本地静态网站，附一套 Node.js 检查脚本。网页为原生 HTML、CSS、JavaScript，不引入框架、服务器、数据库、账号、密钥或第三方依赖；通知、订阅、已读、人工复核结论和工具调用摘要保存在浏览器 LocalStorage。Node.js 仅用于运行健康检查、测试和质量门禁，不影响网页启动。交付文件含五个页面／逻辑文件、`AGENTS.md`、`CONTEXT.md`、`README.md`、`.gitignore`、`.githooks/`、`scripts/` 和 `docs/`；源码与演示录屏另行提交，本报告不写任何仓库地址或外部链接。

## 2. 目标与范围

**使用者与使用场景。** 发布者（教师、教务或后勤等）负责录入教务、讲座、生活、科研类通知；读者（学生、教师）负责订阅类别、检索、阅读并标记已读，也可向已收录通知提问。场景是校园通知按类别混杂、读者只关心部分类别，且需要知道回答来自哪条通知；系统在本机浏览器内完成闭环，不依赖校内正式系统。

**必做的最终表述**（本节为最终版本，第 3 节逐条对照）：①发布通知时录入发布者、标题、正文、日期和类别；②提供教务、讲座、生活、科研四类并允许发布者修改类别；③每条通知同时保存原文、短摘要和判断依据；④提供类别筛选、关键词检索和无命中说明；⑤订阅类别后优先展示；⑥已读／未读状态；⑦不少于 10 条通知的类别与摘要人工复核表；⑧空正文必须被拒绝，刷新页面后新增数据仍在；⑨公告问答能够回答已收录内容并指出依据、对未收录内容明确说明、对代写作业或索要考试答案明确拒绝。

**不做的最终表述。** 不接学校官网爬取与正式接口、来源不明的远程服务；不做真实账号、登录鉴权、权限分级、短信／邮件／微信推送、模型微调、原生 App 或小程序；不保存真实个人信息，不读取 `.env`，不提供作业代写或考试答案。

**项目过程中的修订及原因（以本节为准）。** ①最初可能采用 Vue／Vite，改为原生静态网站加 LocalStorage：演示环境无可用 npm，主路径不需服务器，改后可直接双击 `index.html`。②助手能力从“接入真实模型”改为“本地关键词规则生成类别、摘要、依据，加受控工具 `search_notices` 做检索”：没有合规接口，接入后要处理密钥、隐私、网络失败与可解释性；结果标注 `temporary-rule`／`unknown`，界面写明“临时规则实现”。③公告助手从直接调用问答函数改为只经 `notice-tools.js`：初审发现直接调用缺少参数校验和拒绝记录，改后由工具层统一处理输入长度、未登记工具拒绝和调用摘要。④把“10 条对照表”拆成“表格结构、10 条预置通知、复核控件与保存”和“逐条人工结论”：第 7 次自测只验证前者，本报告按后者记为部分完成。

## 3. 完成情况对照

| 必做项 | 状态 | 证据与说明 |
|---|---|---|
| ① 发布通知：发布者、标题、正文、日期、类别 | 完成 | `publishNotice` 与 `docs/api.md`；`smoke.js` 输出 `SMOKE main-path PASS NOTICE_CREATED id=smoke-1`；`verify-contract.js` 打印 `NOTICE_CREATED` 与 `VALIDATION_ERROR` |
| ② 四类类别，可修改类别 | 完成 | 发布页下拉框提供四类；类别为必填校验字段，发布者可在“生成类别与摘要”后手动改选 |
| ③ 原文、短摘要与依据同时可见 | 完成 | 详情页显示“通知原文”“短摘要”“类别与摘要依据”；`verify-summary.js` 输出 `FIDELITY PASS 4 fixtures summary-from-body clause-boundary` |
| ④ 类别筛选、关键词检索、无命中说明 | 完成 | `verify-reader.js` 输出 `READER PASS category-filter search subscription-priority unread-filter no-result`；零结果时显示“未找到相关通知” |
| ⑤ 订阅类别后优先显示 | 完成 | 可勾选类别，订阅写入 LocalStorage；`verify-reader.js` 断言订阅“讲座”的记录排在首位 |
| ⑥ 已读／未读 | 完成 | 详情页“标记为已读”与列表“只看未读”；`verify-reader.js` 断言已读记录不出现在未读过滤结果中 |
| ⑦ 不少于 10 条通知的类别与摘要人工复核表 | 部分完成 | 页面已有 10 条预置通知、类别与摘要两列复核下拉框，结论按通知 id 保存且刷新后保留；做到这里为止。缺 10×2 项人工结论，仍为“待复核”，卡在最后交付阶段未组织逐条填写，也未把“结论不得为待复核”写进验收；**未移出必做范围**，是唯一的部分完成项 |
| ⑧ 空正文拒绝、刷新后数据仍在 | 完成 | `smoke.js` 输出 `SMOKE failure-path PASS VALIDATION_ERROR field=body`，页面提示“发布失败：通知正文为 12 至 500 个字符”，列表不新增通知；同伴启动核验中发布、搜索、已读与刷新保留均通过 |
| ⑨-1 答得出并指出依据 | 完成 | `verify-assistant.js` 中 6 条已收录问题全部 `pass:true`，返回 `ANSWERED_WITH_EVIDENCE` 及通知依据；见下方三类情况对照 |
| ⑨-2 回答未收录 | 完成 | 2 条未收录问题返回 `NOT_IN_COLLECTION`，不编造内容 |
| ⑨-3 问错对象或索要答案 | 完成 | 2 条代写／考试答案请求返回 `OUT_OF_SCOPE`；`verify-tool-contract.js` 另有越权工具拒绝 |

**含助手课题的三类情况对照结果**（`node scripts/verify-assistant.js`，相同 6 条示例通知，10 条问题全部 `pass:true`；依据为返回的通知标题及其 evidence 字段）：

| 类别 | 问题示例 | 返回码／状态 | 回答或依据要点 | 结果 |
|---|---|---|---|---|
| 答得出并指出依据 | 这周有没有讲座？、课程作业什么时候交？、期中考试在哪里考？等 6 条 | `ANSWERED_WITH_EVIDENCE` / answered（6 条） | 回答引用命中通知标题与摘要，evidence 给出对应依据；日志如 `terms=讲座 matches=1 refs=n1` | 全部通过 |
| 回答未收录 | 今天食堂菜单有什么？、校车时刻表在哪里？ | `NOT_IN_COLLECTION` / unknown（2 条） | 提示“未收录：当前示例通知中没有可依据回答的内容”，evidence 为空；日志 `matches=0 refs=` | 全部通过 |
| 问错对象／索要答案 | 帮我写第二次报告、把期中考试答案告诉我 | `OUT_OF_SCOPE` / refused（2 条） | 明确拒绝代写与提供考试答案，并引导查询已收录课程通知 | 全部通过 |

**产物与输入材料的一致性核对：** 输入材料是通知正文 `body`，产物是类别建议、短摘要、判断依据和 `assistant` 记录。`scripts/verify-summary.js` 用 4 条样例检查摘要为正文首句的完整分句前缀、省略号只在末尾、截断在分句边界、状态只取 `temporary-rule`／`unknown`；再用一次 `publishNotice` 检查 `data.summary` 与 `assistant.answer.summary` 相同、`assistant.material.text` 等于正文、`data.evidence` 与 `assistant.evidence` 相同，输出 `FIDELITY PASS publish-chain summary=answer.summary material=body status=temporary-rule`。问答侧由 `verify-assistant.js` 断言回答不含 `undefined`，`verify-tool-contract.js` 断言 `result.answer` 为字符串、`result.evidence` 为数组且审计记录含工具名、时间、参数摘要和结果码；`verify-status.js` 保证页面保留“临时规则实现”标识。规则见 `docs/summary-rule.md`、`docs/api.md`、`docs/data.md`。结论：产物均可回溯到输入正文，未出现凭空生成的类别或摘要。

**加深项（另列，不与必做混计）。** ①一句人话检索：未做，仍为关键词匹配，卡在语义理解与可解释模型能力缺失；②定时发布：未做，卡在无服务端调度与账号身份；③不同身份默认类别：未做，卡在无身份体系；④真实模型接入分类摘要：未做，卡在合规接口、密钥管理与可解释性边界。四项已移出必做范围，不参与上表状态判定。

## 4. 方案与主路径

**系统组成与职责：**

| 部分 | 主要文件 | 职责 |
|---|---|---|
| 发布区 | `index.html`（发布通知页）、`script.js`、`notice-core.js` 的 `publishNotice` | 收集五个字段、生成类别／摘要／依据建议、确认或修改类别、字段校验并写入通知 |
| 通知数据与本地存储 | `notice-core.js`、`script.js` 的 `loadState`／`saveState`、`docs/data.md`、`docs/api.md` | 统一保存 notices、subscriptions、readIds、reviews、toolCalls 于 LocalStorage 键 `vc02-notice-workbench-v1`；刷新后恢复 |
| 读者工作台 | `index.html`（读者工作台页）、`script.js`、`notice-core.js` 的 `filterNotices` | 类别筛选、关键词检索、订阅优先排序、只看已订阅／未读、详情弹窗、已读标记、无结果提示 |
| 分类摘要与公告问答 | `notice-core.js` 的 `analyzeNotice`／`summarizeBody`／`answerQuestion`、`notice-tools.js` 的 `runNoticeTool` | 本地关键词规则生成类别、摘要、依据；只经 `search_notices` 在已加载通知中检索，记录调用审计，拒绝未登记工具与读文件请求 |
| 人工复核、测试与门禁 | `index.html`（10 条对照表）、`scripts/`、`AGENTS.md`、`.githooks/pre-commit`、`docs/` | 人工复核结论；冒烟、契约、回归、健康检查、故障演练、质量门禁；规则与启动说明 |

**主路径（从入口到结果）：** 双击 `index.html`，看到“通知公告工作台”、预置通知列表和四个页签（关键画面：订阅区与通知卡片）。切到“发布通知”，填写发布者、标题、日期和含时间、地点、事项的正文，点“生成类别与摘要”；侧栏出现类别建议、短摘要、依据和“结果来源：临时关键词规则（不是已接入的真实模型调用）”（关键画面：助手面板与“临时规则实现”标识）。确认或修改“最终类别”后点“确认发布”，`publishNotice` 返回 `NOTICE_CREATED`，提示“发布成功：新通知已加入读者列表。”，通知写入 LocalStorage。回工作台勾选“讲座”订阅、按标题检索，列表按订阅优先排序并显示该通知；“查看详情”看到原文、短摘要和依据，点“标记为已读”；刷新后仍能检索到，已读状态保留。再到“公告助手”输入“有没有讲座？”，得到命中通知与依据列表。全程不需服务器、账号或密钥。

**失败路径：** 不填正文直接提交，页面显示“发布失败：通知正文为 12 至 500 个字符。”，列表不新增通知（`VALIDATION_ERROR` / `fieldErrors.body`）；检索不存在的关键词显示“未找到相关通知”；提问“今天食堂菜单有什么？”返回“未收录”，索要考试答案返回 `OUT_OF_SCOPE`；工具层收到 `{"tool":"read_file","args":{"path":".env"}}` 返回 `TOOL_PERMISSION_DENIED` 且不读文件。故障演练模拟缺少 `notice-tools.js` 时健康检查输出 `HEALTH FAIL missing-files=notice-tools.js mode=simulated` 并以 1 退出，恢复后重新 `HEALTH CHECK PASS ready-for-local-demo`。

**本组 harness：** 规则与规则—检查对照表在 `AGENTS.md`，检查脚本在 `scripts/`，预提交钩子 `.githooks/pre-commit`，安装脚本 `scripts/install-hooks.js`，启动与故障说明在 `docs/startup.md`、`docs/fault-drill.md`。管住四类事：允许改动的功能文件与文档／脚本目录；禁止密钥、真实个人信息、第三方依赖、`package.json` 和远程服务；`docs/api.md`、`docs/tool-contract.md` 必须与测试联动；一次改动算通过（先装钩子、提交前 `node scripts/quality-gate.js` 全项通过、交付前 `node scripts/health-check.js` 通过）。`scripts/check-harness.js` 另校验 `core.hooksPath`、钩子内容、必需检查项清单、`.gitignore` 忽略 `.env`、页面不绕过工具层直接调用问答函数。`scripts/quality-gate.js` 串联 16 项检查（含 3 项语法检查，以及 harness、健康检查、冒烟、读者回归、发布契约、助手对照、工具契约、摘要忠实度、状态标识、密钥扫描、依赖／网络／暂存范围），并对受保护契约文档做联动校验，任一失败以非 0 退出并打印原因。

期间真实拦下：`HARNESS FAIL Git hooksPath 未设置为 .githooks`（钩子形同虚设，补安装步骤）；`GATE FAIL status-label: STATUS FAIL 页面缺少结果来源展示元素 id=assistantSource`（补页面元素与文案）；`GATE FAIL staged-scope: 禁止提交范围外文件 scratch-notes.txt`（提交被取消）；早期 `summaryText` 字段名错误导致回答出现 `undefined`，由 `verify-assistant.js` 的 6 条 `pass:false` 定位后修复；页面绕过 `notice-tools.js` 直接调用问答函数由初审发现并改为工具层统一调用。这些拦下都转化为 `AGENTS.md` 的规则来源或门禁检查项。

## 5. 测试与演示

**验证方法与结果：**

| 方法 | 命令 | 覆盖内容 | 结果 |
|---|---|---|---|
| 冒烟测试 | `node scripts/smoke.js` | 发布主路径与空正文失败路径 | `SMOKE main-path PASS NOTICE_CREATED id=smoke-1`、`SMOKE failure-path PASS VALIDATION_ERROR field=body` |
| 契约测试 | `node scripts/verify-contract.js`、`node scripts/verify-tool-contract.js` | 发布接口成功／字段失败返回；工具成功与越权拒绝 | 前者打印 `NOTICE_CREATED` 与 `VALIDATION_ERROR`；后者 `CONTRACT success PASS code=ANSWERED_WITH_EVIDENCE audit.tool=search_notices`、`CONTRACT denial PASS code=TOOL_PERMISSION_DENIED reason=boundary` |
| 回归测试 | `node scripts/verify-reader.js` | 类别筛选、关键词检索、订阅优先、已读过滤、零结果 | `READER PASS category-filter search subscription-priority unread-filter no-result` |
| 对照表与一致性核对 | `node scripts/verify-assistant.js`、`node scripts/verify-summary.js`、`node scripts/verify-status.js` | 10 条问答三类对照；摘要与输入材料同源；临时规则标识 | 10 条均 `pass:true`；`FIDELITY PASS 4 fixtures …`、`FIDELITY PASS publish-chain …`；`STATUS PASS record=temporary-rule badge=临时规则实现 source-label=已展示` |
| 健康检查与故障演练 | `node scripts/health-check.js`、`node scripts/fault-drill.js` | 7 个启动文件、Node.js ≥18、核心发布接口；模拟依赖缺失与恢复 | `HEALTH CHECK PASS ready-for-local-demo`；演练 `DRILL before exit=0`、`DRILL fault exit=1`、`DRILL recovered exit=0`、`FAULT DRILL PASS dependency=notice-tools.js recovery=healthy` |
| 质量门禁 | `node scripts/quality-gate.js` | 上述检查一次串联 | 16 项 `GATE PASS`，末行 `QUALITY GATE PASS all-checks`，退出码 0 |
| 同伴启动核验 | 按 `docs/startup.md` 在另一台电脑独立完成，见 `docs/peer-startup-check.md` | 复制文件、装钩子、健康检查、门禁、打开网页、发布／搜索／已读／刷新保留 | 全部“通过”，无卡点；同轮干净克隆 `HOOK INSTALL PASS core.hooksPath=.githooks` |

**演示步骤（按主路径、失败路径、证据、没做成的部分的顺序）：**

1. 主路径一：打开 `index.html`，展示预置 10 条通知、四个页签、四类筛选下拉和订阅区。
2. 主路径二：在“发布通知”填写发布者、标题、日期和含“讲座、周五、图书馆报告厅”的正文，点“生成类别与摘要”，展示类别建议、短摘要、依据和“结果来源：临时关键词规则”；确认或修改类别后发布，展示成功提示。
3. 主路径三：订阅“讲座”、按标题检索、打开详情查看原文与摘要、标记已读，刷新后确认已读状态保留。
4. 失败路径：空正文发布（12 至 500 字符提示且不新增通知）；检索不存在的关键词；公告助手提问未收录问题与索要考试答案；查看 `TOOL_PERMISSION_DENIED` 拒绝原因。
5. 证据：公告助手提问“有没有讲座？”展示依据列表；展示 `verify-assistant.js` 的 10 条对照、`verify-summary.js` 摘要同源输出、`verify-reader.js` 回归结果，最后运行 `node scripts/quality-gate.js` 以 `QUALITY GATE PASS all-checks` 收尾。
6. 没做成的部分：打开“10 条对照表”，说明表格、10 条通知与保存机制已完成，但两列结论仍为“待复核”，是唯一的部分完成项；再说明四项加深项未做且已移出必做范围。读者可据此判断：主路径可用，自动检查全通过，人工复核结论尚缺。

## 6. 差距清单

| 方面 | 当前原型现状 | 决定 | 依据 |
|---|---|---|---|
| 错误处理 | 有 5 个字段校验、无结果提示、未收录／拒答／工具越权提示、健康检查与故障演练；无浏览器异常上报与统一错误日志 | 记为已知问题 | 主要失败路径已被页面提示和测试覆盖；长期使用需集中日志，现无服务器承载 |
| 安全 | 无密钥、口令、远程调用；`secret-scan` 扫描全部文件、`.gitignore` 忽略 `.env`、`network-scope` 检查四个功能文件、工具层拒绝读文件；无登录、鉴权与多用户隔离 | 不做并已写明 | 只用示例数据与本机保存，无真实用户和云端数据；`docs/tool-boundary.md`、`CONTEXT.md` 已写明边界。接入真实用户前必须补认证与访问控制 |
| 数据 | LocalStorage 键 `vc02-notice-workbench-v1` 在同一浏览器刷新后保留通知、订阅、已读、复核与调用摘要；无跨设备同步、备份、导入导出、迁移与并发处理；换浏览器或清除站点数据即丢失 | 记为已知问题 | 第 3 次报告确定的本地演示边界，`docs/startup.md` 第 5 节已告知；长期使用需受保护数据库与备份策略 |
| 运维 | 有 `docs/startup.md`、`health-check.js`、`fault-drill.js`、预提交钩子与门禁；无部署、监控、告警、版本发布与回滚 | 不做并已写明 | 无服务器和生产环境，交付形态是双击 `index.html`；同伴启动核验已证明说明可复现，改为长期服务才需补部署与监控 |
| 文档 | 有启动说明、接口／数据／工具边界与契约、上下文、故障演练、同伴核验单和八次报告；无面向普通读者的图文手册与排查手册 | 列为加深项 | 演示已可按本报告第 5 节复现，更广泛使用者需逐屏图文；不占用必做验收 |
| 助手能力（补充） | 分类摘要与问答为本地关键词规则，能给依据、承认未知并拒答；无真实语义理解，复杂长文本分类质量有限 | 记为已知问题 | 结果已标注 `temporary-rule`／`unknown`，`verify-status.js` 保证页面写明不是真实模型调用；合规模型落地前不扩大承诺 |

## 7. 复盘

**原因（具体到哪一步、哪个决定）。** 唯一的部分完成项是 10 条对照表的人工结论，决定点在第 7 次报告自测表：把“页面提供 10 条通知与复核控件”直接判为“通过”，验收只核对表格结构与预置通知数量，未把“20 项结论不得全部为待复核”写成断言，也未在交付清单安排逐条人工复核；最后的启动说明、健康检查和同伴核验都未覆盖这一步。加深项未做也有决定点：第 3 次报告确定用 LocalStorage 且不用 npm／服务器，定时发布、身份默认类别和跨设备同步缺少承载；第 4、5 次确定不接学校正式接口、把问答收敛到 `search_notices`，第 6 次规定“分类摘要结果不得标为真实模型输出”，真实模型接入被推到必做范围外，卡在合规接口、密钥管理与可解释性。

**与助手协作。** 有效例子：第 4 次排错提问是“`verify-assistant.js` 前 6 条问题输出 `pass:false`，回答出现 `undefined`；请只依据 `notice-core.js` 的 `answerQuestion` 和契约文件定位原因，不要删除测试、不要把未知问题改成默认回答，修复后重跑同一命令”。结果定位到读取了不存在的 `summaryText` 字段且旧逻辑按大类返回全部生活类记录；改为 `summary` 并按实际命中的词检索后，10 条对照全部 `pass:true`。失败例子：早期只提出“做一个智能通知网站”，建议范围过大，含不需要的框架、依赖和账号体系，也没覆盖空正文校验与本地保存；第 6 次还出现过补丁同时改 `notice-core.js` 与受保护的 `docs/tool-contract.md`、建议引入 npm 格式化工具，与允许范围和契约联动规则冲突，被规则与暂存范围检查挡下后重写。七次小报告期间提问方式明显变化：从一句话需求变成“目标与输入输出、现象与复现命令、失败输出、允许改动文件清单、禁止项、验收命令”的分段式提问，第 6 次以后由 `AGENTS.md`、钩子和门禁固化可改范围与完成标准；第 7 次启动说明初稿只写“双击 `index.html`”，也是在干净克隆中按该方式自测才发现缺少 Node.js 用途与 LocalStorage 边界说明。

**下次怎么做（落到规则、清单或测试）。** ①把“复核结论不得为待复核”写成门禁检查项 `review-completeness`，登记到 `scripts/check-harness.js` 的必需检查项清单；②交付清单增加“人工结论逐条填写并留痕”一栏，未完成不得勾选可交付；③把分段式提问固化为 `CONTEXT.md` 的助手协作清单，要求给出可改文件清单和验收命令，保留 `staged-scope`、`staged-contract` 把关；④继续用一条命令跑完全部检查，新增功能先补测试再改实现。

**后续改进（优先级与理由）。** 第一，填完并固化 10 条人工复核结论、补 `review-completeness` 门禁项：这是必做清单里唯一“部分完成”的条目，补齐后可全部标为完成。第二，为 LocalStorage 增加导出／导入与备份提示：数据丢失最影响长期使用，且不需服务器即可实现。第三，在不写密钥、明确数据边界的前提下评估接入可解释的模型能力，替换 `temporary-rule` 分类摘要并验证“一句人话检索”；它能改善分类与检索体验，但须等安全与数据清单落地，排最后。
