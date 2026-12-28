"use strict";

const { publishNotice } = require("../notice-core.js");

const success = publishNotice({
  author: "测试发布者", title: "接口约定讲座通知",
  body: "本周五 14:00 在图书馆报告厅举办人工智能讲座，欢迎同学参加。",
  date: "2026-11-05", category: "讲座"
}, () => "notice-test-success");

const failure = publishNotice({
  author: "测试发布者", title: "空正文测试", body: "", date: "2026-11-05", category: "讲座"
}, () => "notice-test-failure");

console.log("SUCCESS");
console.log(JSON.stringify(success, null, 2));
console.log("FAILURE");
console.log(JSON.stringify(failure, null, 2));

if (!success.ok || success.code !== "NOTICE_CREATED") process.exitCode = 1;
if (failure.ok || failure.code !== "VALIDATION_ERROR" || !failure.fieldErrors.body) process.exitCode = 1;
