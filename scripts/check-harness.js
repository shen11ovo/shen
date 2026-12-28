"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));
const failures = [];

const requiredCheckNames = [
  "harness", "health-check", "smoke", "reader-regression", "publish-contract", "assistant-contrast", "tool-contract",
  "summary-fidelity", "status-label", "secret-scan", "deps-scope", "network-scope",
  "staged-scope", "staged-contract"
];

if (!exists("AGENTS.md")) failures.push("缺少 AGENTS.md 规则文件。");
if (!exists(".githooks/pre-commit")) failures.push("缺少 .githooks/pre-commit 钩子。");
else if (!read(".githooks/pre-commit").includes("node scripts/quality-gate.js")) failures.push("预提交钩子没有运行质量门禁。");

let hooksPath = "";
try { hooksPath = execFileSync("git", ["config", "core.hooksPath"], { cwd: root, encoding: "utf8" }).trim(); } catch {}
if (hooksPath !== ".githooks") failures.push("Git hooksPath 未设置为 .githooks；请运行 node scripts/install-hooks.js。");

const gate = exists("scripts/quality-gate.js") ? read("scripts/quality-gate.js") : "";
const missing = requiredCheckNames.filter((name) => !gate.includes(name));
if (missing.length) failures.push(`质量门禁缺少必需检查项：${missing.join("、")}。`);

if (!exists(".gitignore") || !read(".gitignore").includes(".env")) failures.push(".gitignore 未忽略 .env。");
if (exists("script.js") && /answerQuestion\s*\(/.test(read("script.js"))) failures.push("页面绕过 notice-tools.js 直接调用问答函数。");

if (failures.length) {
  for (const failure of failures) console.error(`HARNESS FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`HARNESS PASS rules=AGENTS.md hook=.githooks/pre-commit checks=${requiredCheckNames.length}`);
}
