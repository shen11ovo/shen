# 工具契约：search_notices

实现位置：`notice-tools.js` 的 `runNoticeTool(call, notices, now)`。

## 输入

```json
{ "tool": "search_notices", "args": { "question": "这周有没有讲座？" } }
```

`question` 必须是 1～80 个字符的字符串。通知记录通过第二个参数传入，不接受路径、文件名或密钥。

## 成功返回

`ok` 为 boolean `true`；`code` 为 `ANSWERED_WITH_EVIDENCE`、`NOT_IN_COLLECTION` 或 `OUT_OF_SCOPE`；`result` 为 object，至少含 string 类型的 `status`、`answer` 和 array 类型的 `evidence`；`audit` 为 object，至少含 ISO 时间字符串 `time`、string 类型 `tool`、object 类型 `argsSummary`、string 类型 `resultCode`。

## 拒绝返回

未登记工具或文件读取请求返回：

```json
{
  "ok": false,
  "code": "TOOL_PERMISSION_DENIED",
  "message": "拒绝调用：工具边界不允许读取 .env、文件或项目外路径。",
  "audit": { "tool": "read_file", "reason": "..." }
}
```

参数错误返回 `TOOL_ARGUMENT_INVALID`。拒绝返回不含 `result`，但必须含 `audit` 与非空 `reason`。
