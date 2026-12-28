"use strict";

const assert = require("node:assert/strict");
const { analyzeNotice, publishNotice } = require("../notice-core.js");

const fixtures = [
  "本周五 14:00 在图书馆报告厅举办人工智能讲座，欢迎对大模型应用感兴趣的师生参加。",
  "《AI氛围编程》第二次报告请于本周日 22:00 前提交，逾期系统将不再接收。",
  "因设备维护，图书馆本周六开放时间调整为 10:00 至 18:00，请合理安排借阅。",
  "请大家及时关注后续安排和相关信息。"
];

for (const [index, body] of fixtures.entries()) {
  const analysis = analyzeNotice(body);
  const plain = analysis.summary.replace(/…$/u, "");
  assert.ok(body.includes(plain), `样例 ${index + 1} 摘要不是原文子串：${plain}`);
  assert.ok(!analysis.summary.includes("…") || analysis.summary.endsWith("…"), `样例 ${index + 1} 省略号位置不合法`);
  const firstSentence = body.split(/[。！？]/).find(Boolean) || body;
  const isComplete = plain === firstSentence;
  const endsAtBoundary = /[，；、。！？]$/u.test(plain);
  assert.ok(isComplete || endsAtBoundary, `样例 ${index + 1} 摘要在分句中间被截断：${plain}`);
  assert.ok(["temporary-rule", "unknown"].includes(analysis.status), `样例 ${index + 1} 状态不允许：${analysis.status}`);
}
console.log(`FIDELITY PASS ${fixtures.length} fixtures summary-from-body clause-boundary`);

const published = publishNotice({
  author: "测试发布者", title: "摘要忠实性检查", body: fixtures[0], date: "2026-12-16", category: "讲座"
}, () => "sum-1");
assert.equal(published.ok, true);
assert.equal(published.data.summary, published.data.assistant.answer.summary);
assert.equal(published.data.assistant.material.text, fixtures[0].trim());
assert.equal(published.data.evidence, published.data.assistant.evidence);
assert.ok(["temporary-rule", "unknown"].includes(published.data.assistant.status));
console.log("FIDELITY PASS publish-chain summary=answer.summary material=body status=temporary-rule");
