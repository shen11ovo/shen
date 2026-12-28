"use strict";

const assert = require("node:assert/strict");
const { filterNotices } = require("../notice-core.js");

const notices = [
  { id: "r1", title: "人工智能讲座", category: "讲座", author: "教师", body: "周五举办讲座。", summary: "周五讲座。", date: "2026-12-20" },
  { id: "r2", title: "课程作业提醒", category: "教务", author: "教师", body: "本周提交作业。", summary: "作业本周提交。", date: "2026-12-19" },
  { id: "r3", title: "宿舍用电检查", category: "生活", author: "后勤", body: "周四检查用电。", summary: "周四检查。", date: "2026-12-18" }
];

const shared = { subscriptions: ["讲座"], readIds: ["r2"] };
assert.deepEqual(filterNotices(notices, { ...shared, category: "讲座" }).map((item) => item.id), ["r1"]);
assert.deepEqual(filterNotices(notices, { ...shared, query: "作业" }).map((item) => item.id), ["r2"]);
assert.equal(filterNotices(notices, { ...shared })[0].id, "r1");
assert.deepEqual(filterNotices(notices, { ...shared, mode: "unread" }).map((item) => item.id), ["r1", "r3"]);
assert.equal(filterNotices(notices, { ...shared, query: "不存在" }).length, 0);

console.log("READER PASS category-filter search subscription-priority unread-filter no-result");
