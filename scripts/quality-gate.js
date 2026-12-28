"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync, execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const checks = [
  ["syntax-core", ["--check", "notice-core.js"]],
  ["syntax-tools", ["--check", "notice-tools.js"]],
  ["syntax-page", ["--check", "script.js"]],
  ["harness", ["scripts/check-harness.js"]],
  ["health-check", ["scripts/health-check.js"]],
  ["smoke", ["scripts/smoke.js"]],
  ["reader-regression", ["scripts/verify-reader.js"]],
  ["publish-contract", ["scripts/verify-contract.js"]],
  ["assistant-contrast", ["scripts/verify-assistant.js"]],
  ["tool-contract", ["scripts/verify-tool-contract.js"]],
  ["summary-fidelity", ["scripts/verify-summary.js"]],
  ["status-label", ["scripts/verify-status.js"]]
];

function runNode(name, args) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
  if (result.status === 0) {
    console.log(`GATE PASS ${name}`);
    return true;
  }
  const detail = `${result.stdout}\n${result.stderr}`.trim().split("\n").slice(-5).join(" | ");
  console.error(`GATE FAIL ${name}: ${detail}`);
  return false;
}

function scanFiles(directory) {
  const hits = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) hits.push(...scanFiles(fullPath));
    if (entry.isFile()) {
      const content = fs.readFileSync(fullPath, "utf8");
      const forbidden = /(?:OPENAI|ANTHROPIC|GEMINI)_?API_?KEY\s*=|\bsk-[A-Za-z0-9_-]{12,}|-----BEGIN(?: RSA| EC)? PRIVATE KEY-----/i;
      if (forbidden.test(content)) hits.push(path.relative(root, fullPath));
    }
  }
  return hits;
}

function checkDepsScope() {
  const forbidden = ["package.json", "package-lock.json", "node_modules", "yarn.lock", "pnpm-lock.yaml"];
  const present = forbidden.filter((name) => fs.existsSync(path.join(root, name)));
  if (present.length) {
    console.error(`GATE FAIL deps-scope: 禁止新增第三方依赖文件 ${present.join(", ")}`);
    return false;
  }
  console.log("GATE PASS deps-scope");
  return true;
}

function checkNetworkScope() {
  const files = ["index.html", "script.js", "notice-core.js", "notice-tools.js"];
  const forbidden = ["fetch(", "XMLHttpRequest", "WebSocket", 'require("http")', 'require("https")', "https://", "http://"];
  const hits = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(root, file), "utf8");
    for (const token of forbidden) if (content.includes(token)) hits.push(`${file}:${token}`);
  }
  if (hits.length) {
    console.error(`GATE FAIL network-scope: 疑似远程服务调用 ${hits.join(", ")}`);
    return false;
  }
  console.log("GATE PASS network-scope");
  return true;
}

function checkStagedScope() {
  const allowed = /^(AGENTS\.md|CONTEXT\.md|README\.md|\.gitignore|index\.html|style\.css|script\.js|notice-core\.js|notice-tools\.js|docs\/|scripts\/|\.githooks\/)/;
  let staged = [];
  try { staged = execFileSync("git", ["diff", "--cached", "--name-only"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean); } catch { return false; }
  const outside = staged.filter((file) => !allowed.test(file));
  const protectedDocs = staged.filter((file) => ["docs/api.md", "docs/tool-contract.md"].includes(file));
  const testsChanged = staged.some((file) => /^scripts\/verify-(contract|tool-contract)\.js$/.test(file));
  if (outside.length) {
    console.error(`GATE FAIL staged-scope: 禁止提交范围外文件 ${outside.join(", ")}`);
    return false;
  }
  if (protectedDocs.length && !testsChanged) {
    console.error("GATE FAIL staged-contract: 修改接口约定时必须同时修改对应契约测试。");
    return false;
  }
  console.log(`GATE PASS staged-scope files=${staged.length}`);
  return true;
}

let passed = true;
for (const [name, args] of checks) passed = runNode(name, args) && passed;
const secretHits = scanFiles(root);
if (secretHits.length) {
  console.error(`GATE FAIL secret-scan: 疑似密钥内容位于 ${secretHits.join(", ")}`);
  passed = false;
} else {
  console.log("GATE PASS secret-scan");
}
passed = checkDepsScope() && passed;
passed = checkNetworkScope() && passed;
passed = checkStagedScope() && passed;

if (!passed) process.exitCode = 1;
else console.log("QUALITY GATE PASS all-checks");
