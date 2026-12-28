"use strict";

(function attachNoticeTools(globalScope) {
  const core = typeof require === "function" ? require("./notice-core.js") : globalScope.NoticeCore;

  function createAudit(time, tool, argsSummary, resultCode, reason) {
    return { time, tool, argsSummary, resultCode, reason: reason || null };
  }

  function runNoticeTool(call, notices, now = () => new Date().toISOString()) {
    const tool = String(call && call.tool || "");
    const args = call && call.args && typeof call.args === "object" ? call.args : {};
    const time = now();

    if (tool !== "search_notices") {
      const reason = tool === "read_file"
        ? "工具边界不允许读取 .env、文件或项目外路径。"
        : "该操作未登记为本项目允许的工具。";
      return {
        ok: false,
        code: "TOOL_PERMISSION_DENIED",
        message: `拒绝调用：${reason}`,
        audit: createAudit(time, tool || "unknown", { keys: Object.keys(args) }, "TOOL_PERMISSION_DENIED", reason)
      };
    }

    if (typeof args.question !== "string" || args.question.length > 80) {
      const reason = "question 必须是 1 至 80 个字符的字符串。";
      return {
        ok: false,
        code: "TOOL_ARGUMENT_INVALID",
        message: `拒绝调用：${reason}`,
        audit: createAudit(time, tool, { questionLength: typeof args.question === "string" ? args.question.length : null }, "TOOL_ARGUMENT_INVALID", reason)
      };
    }

    const result = core.answerQuestion(args.question, notices);
    return {
      ok: true,
      code: result.code,
      result,
      audit: createAudit(time, tool, { questionLength: args.question.length }, result.code, null)
    };
  }

  const api = { runNoticeTool };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  globalScope.NoticeTools = api;
}(typeof window !== "undefined" ? window : globalThis));
