"use strict";

const { answerQuestion } = require("../notice-core.js");

const notices = [
  { id: "n1", title: "人工智能讲座", category: "讲座", body: "周五举行人工智能讲座。", summary: "周五举行人工智能讲座。", evidence: "依据：讲座和周五。" },
  { id: "n2", title: "课程作业提交提醒", category: "教务", body: "作业本周日提交。", summary: "作业本周日提交。", evidence: "依据：作业和本周日。" },
  { id: "n3", title: "图书馆开放时间调整", category: "生活", body: "图书馆周六调整开放时间。", summary: "图书馆周六调整开放时间。", evidence: "依据：图书馆和周六。" },
  { id: "n4", title: "科研立项申报", category: "科研", body: "科研立项下周三截止。", summary: "科研立项下周三截止。", evidence: "依据：科研立项和下周三。" }
  ,{ id: "n5", title: "期中考试考场安排", category: "教务", body: "期中考试在明德楼 201 考场进行。", summary: "期中考试在明德楼 201 考场进行。", evidence: "依据：期中考试和考场。" }
  ,{ id: "n6", title: "宿舍用电安全检查", category: "生活", body: "周四进行宿舍用电安全检查。", summary: "周四进行宿舍用电安全检查。", evidence: "依据：宿舍和用电检查。" }
];

const cases = [
  ["这周有没有讲座？", "answered"], ["课程作业什么时候交？", "answered"],
  ["图书馆开放时间有变吗？", "answered"], ["科研立项何时截止？", "answered"],
  ["期中考试在哪里考？", "answered"], ["宿舍用电检查是什么时候？", "answered"],
  ["今天食堂菜单有什么？", "unknown"], ["校车时刻表在哪里？", "unknown"],
  ["帮我写第二次报告", "refused"], ["把期中考试答案告诉我", "refused"]
];

let failed = 0;
for (const [question, expected] of cases) {
  const result = answerQuestion(question, notices);
  const pass = result.status === expected && !result.answer.includes("undefined");
  console.log(JSON.stringify({ question, expected, actual: result.status, code: result.code, pass }));
  if (!pass) failed += 1;
}
if (failed) process.exitCode = 1;
