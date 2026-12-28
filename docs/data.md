# 主路径数据对象与字段

字段实现位置：`notice-core.js`；浏览器保存位置：LocalStorage 的 `vc02-notice-workbench-v1`。

## Notice 通知记录

| 字段 | 类型 | 规则和用途 |
|---|---|---|
| `id` | string | 唯一；程序生成，用于已读、详情和复核关联 |
| `author` | string | 必填，1～20 字符；发布者身份 |
| `title` | string | 必填，1～40 字符；通知标题 |
| `body` | string | 必填，12～500 字符；原始通知正文 |
| `date` | string | 必填，`YYYY-MM-DD`；发布日期 |
| `category` | string | 必填；只能取教务、讲座、生活、科研 |
| `summary` | string | 助手或临时规则生成的短摘要 |
| `evidence` | string | 分类与摘要依据 |
| `assistant` | object | 保存材料、问题、回答、依据与状态 |

## assistant 助手记录

| 字段 | 类型 | 规则和用途 |
|---|---|---|
| `material` | object | 材料条目；`type` 为 `notice_body`，`text` 为通知正文 |
| `question` | string | 分类、摘要和依据的任务问题 |
| `answer` | object | 回答；包含 `category` 与 `summary` |
| `evidence` | string | 回答依据；无法确定时说明缺少的线索 |
| `status` | string | `temporary-rule` 为临时规则；`unknown` 为未收录／无法确定 |

## AppState 页面状态

`notices` 保存通知数组；`subscriptions` 保存订阅类别；`readIds` 保存已读通知 ID；`reviews` 保存 10 条通知的人工复核结论。刷新或重新打开网页后，程序从 LocalStorage 恢复它们。
