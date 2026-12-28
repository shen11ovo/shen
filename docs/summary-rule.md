# 分类摘要忠实原文规则

实现位置：`notice-core.js` 的 `summarizeBody(body)`；检查项：`scripts/verify-summary.js`，由 `scripts/quality-gate.js` 的 `summary-fidelity` 项运行。

## 规则

1. 短摘要只能取自通知正文的首句，按 `，；、` 分成完整分句后依次拼接；超过 46 个字符时在分句边界停止，并用 `…` 标记截断，不允许在分句中间截断或添加正文中没有的文字。
2. `status` 只能取 `temporary-rule` 或 `unknown`；正文不足 12 个字符或没有类别关键词时，承认无法确定，不编造内容。
3. 发布成功后，`data.summary`、`assistant.answer.summary`、`data.evidence` 与 `assistant.material.text` 必须与同一次分析同源；页面不得另写一套摘要。

## 检查

`node scripts/verify-summary.js` 用 4 条正文样例检查摘要是原文子串、省略号只在末尾、截断发生在分句边界、状态取值合法；再用一次 `publishNotice` 检查发布链路的字段同源。任何断言失败都以非 0 状态退出并打印原因。

## 来源

上期确认分类摘要仍是临时关键词规则；本期把"忠实原文、不得冒充模型输出"从说明文字变成仓库内可运行的检查。
