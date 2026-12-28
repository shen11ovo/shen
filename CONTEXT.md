# VC02 通知公告工作台上下文

更新日期：2026-12-09

## 目标

提供本地通知发布、分类摘要、类别订阅、关键词检索、已读状态和基于已收录通知的问答。问答必须给出依据，未知内容必须说明未收录。

## 现状

网站为原生 HTML、CSS、JavaScript，无需 npm。通知、订阅、已读、复核及工具调用摘要保存于浏览器 LocalStorage。`publishNotice` 已有成功和字段失败测试；`search_notices` 工具已有成功、拒绝和契约测试。公告问答为本地规则检索；分类摘要仍为临时关键词规则。

预期项目根目录含 `index.html`、`script.js`、`notice-core.js`、`notice-tools.js`、`scripts/`、`docs/` 与本文件。若当前对话或工作区无法访问这些文件，只能说明“无法核验文件”；不得据此判断项目不存在、只有空仓库或测试未实现。

## 约定

通知字段与发布接口见 `docs/data.md`、`docs/api.md`。工具边界和工具契约见 `docs/tool-boundary.md`、`docs/tool-contract.md`。工具只允许 `search_notices`，不读取文件、密钥或项目外路径；作业代写和考试答案请求返回 `OUT_OF_SCOPE`。

## 不做

不接学校正式接口，不爬取官网，不接入来源不明的远程服务，不保存真实个人信息，不读取 `.env`，不提供作业代写或考试答案。
