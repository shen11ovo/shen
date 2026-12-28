"use strict";

const assert = require("node:assert/strict");
const { publishNotice } = require("../notice-core.js");

const good = publishNotice({
  author: "测试发布者", title: "冒烟测试讲座", body: "本周五 14:00 在图书馆报告厅举办人工智能讲座。",
  date: "2026-12-09", category: "讲座"
}, () => "smoke-1");
assert.equal(good.ok, true);
assert.equal(good.code, "NOTICE_CREATED");
assert.equal(good.data.id, "smoke-1");
assert.equal(good.data.assistant.answer.category, "讲座");
console.log("SMOKE main-path PASS NOTICE_CREATED id=smoke-1");

const bad = publishNotice({
  author: "测试发布者", title: "失败路径", body: "", date: "2026-12-09", category: "讲座"
});
assert.equal(bad.ok, false);
assert.equal(bad.code, "VALIDATION_ERROR");
assert.equal(typeof bad.fieldErrors.body, "string");
console.log("SMOKE failure-path PASS VALIDATION_ERROR field=body");
