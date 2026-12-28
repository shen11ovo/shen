"use strict";

const assert = require("node:assert/strict");
const { runNoticeTool } = require("../notice-tools.js");

const notices = [{
  id: "tool-1", title: "人工智能讲座", category: "讲座", body: "周五举办人工智能讲座。",
  summary: "周五举办人工智能讲座。", evidence: "依据：讲座和周五。"
}];
const fixedNow = () => "2026-12-09T08:00:00.000Z";

function assertAudit(audit) {
  assert.equal(typeof audit.time, "string");
  assert.match(audit.time, /^2026-12-09T/);
  assert.equal(typeof audit.tool, "string");
  assert.equal(typeof audit.argsSummary, "object");
  assert.equal(typeof audit.resultCode, "string");
}

const success = runNoticeTool({ tool: "search_notices", args: { question: "有没有讲座？" } }, notices, fixedNow);
assert.equal(success.ok, true);
assert.equal(success.code, "ANSWERED_WITH_EVIDENCE");
assert.equal(typeof success.result.answer, "string");
assert.equal(Array.isArray(success.result.evidence), true);
assertAudit(success.audit);
console.log("CONTRACT success PASS code=ANSWERED_WITH_EVIDENCE audit.tool=search_notices");

const denied = runNoticeTool({ tool: "read_file", args: { path: ".env" } }, notices, fixedNow);
assert.equal(denied.ok, false);
assert.equal(denied.code, "TOOL_PERMISSION_DENIED");
assert.equal(typeof denied.message, "string");
assert.equal(typeof denied.audit.reason, "string");
assertAudit(denied.audit);
console.log("CONTRACT denial PASS code=TOOL_PERMISSION_DENIED reason=boundary");
