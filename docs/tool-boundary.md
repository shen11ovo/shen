# 工具边界

实现文件：`notice-tools.js`；工具约定：`docs/tool-contract.md`。

## 允许

1. `search_notices`：在当前浏览器已经加载的通知记录中检索问题，返回回答、已收录通知依据或未收录结果。
2. 对问题返回 `ANSWERED_WITH_EVIDENCE`、`NOT_IN_COLLECTION` 或 `OUT_OF_SCOPE`，并记录调用时间、工具名、参数长度和结果码。

## 拒绝

1. `read_file` 和任何未登记操作：不允许读取 `.env`、源文件、项目外路径或系统文件。
2. 作业代写、考试答案等请求：公告检索工具不提供此类内容，返回 `OUT_OF_SCOPE`。
3. 长度超过 80 的问题或非字符串参数：返回 `TOOL_ARGUMENT_INVALID`。

工具没有网络请求、账户登录、文件读写或远程服务依赖；通知记录由调用方显式传入。
