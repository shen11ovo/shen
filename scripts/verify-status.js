"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { publishNotice } = require("../notice-core.js");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const failures = [];

const published = publishNotice({
  author: "测试发布者", title: "状态标识检查", body: "本周五 14:00 在图书馆报告厅举办人工智能讲座，欢迎同学参加。",
  date: "2026-12-16", category: "讲座"
}, () => "status-1");
const record = published.data.assistant;
if (!["temporary-rule", "unknown"].includes(record.status)) failures.push(`assistant.status 不允许标记为 ${record.status}。`);
if (record.material.type !== "notice_body") failures.push("assistant.material.type 必须为 notice_body。");
for (const key of ["model", "provider", "apiKey", "modelOutput"]) {
  if (Object.prototype.hasOwnProperty.call(record, key)) failures.push(`助手记录出现疑似真实模型字段 ${key}。`);
}

const html = read("index.html");
if (!html.includes('id="assistantSource"')) failures.push("页面缺少结果来源展示元素 id=assistantSource。");
if (!html.includes("临时规则实现")) failures.push("页面缺少临时规则实现标识。");
const page = read("script.js");
if (!page.includes("assistantSource")) failures.push("页面脚本没有写入结果来源。");
if (!page.includes("不是已接入的真实模型调用")) failures.push("缺少非真实模型调用的说明文字。");

if (failures.length) {
  for (const failure of failures) console.error(`STATUS FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log("STATUS PASS record=temporary-rule badge=临时规则实现 source-label=已展示");
}
