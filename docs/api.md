# 核心接口约定：发布通知

**位置：** `notice-core.js` 中的 `publishNotice(input)`。页面提交和命令行验证都调用这一个函数。

## 请求

调用方式：`publishNotice({ author, title, body, date, category })`。

| 参数 | 类型 | 规则 |
|---|---|---|
| `author` | string | 必填，1～20 个字符 |
| `title` | string | 必填，1～40 个字符 |
| `body` | string | 必填，12～500 个字符 |
| `date` | string | 必填，格式为 `YYYY-MM-DD` |
| `category` | string | 必填，只能是教务、讲座、生活、科研之一 |

## 成功返回

```json
{
  "ok": true,
  "code": "NOTICE_CREATED",
  "message": "发布成功：新通知已加入读者列表。",
  "data": { "id": "notice-1730000000000", "category": "讲座", "summary": "本周五举行人工智能讲座。", "assistant": { "status": "temporary-rule" } }
}
```

`data` 是可写入本地存储的通知记录。`assistant` 同时保存正文材料、问题、分类摘要回答和依据。

## 失败返回

正文缺失或不足 12 个字符时：

```json
{
  "ok": false,
  "code": "VALIDATION_ERROR",
  "message": "发布失败：请补全或修正标出的字段。",
  "fieldErrors": { "body": "通知正文为 12 至 500 个字符。" }
}
```

页面将失败信息显示为“发布失败：通知正文为 12 至 500 个字符。”，不写入本地存储。
