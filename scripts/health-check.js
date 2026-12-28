"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { publishNotice } = require("../notice-core.js");

const root = path.resolve(__dirname, "..");
const requiredFiles = ["index.html", "style.css", "script.js", "notice-core.js", "notice-tools.js", "AGENTS.md", "README.md"];
const simulatedMissing = process.env.VC02_SIMULATE_MISSING || "";
const missing = requiredFiles.filter((file) => file === simulatedMissing || !fs.existsSync(path.join(root, file)));

if (missing.length) {
  const suffix = simulatedMissing ? " mode=simulated" : "";
  console.error(`HEALTH FAIL missing-files=${missing.join(",")}${suffix}`);
  process.exitCode = 1;
} else {
  console.log(`HEALTH PASS files=${requiredFiles.length}`);
}

const nodeMajor = Number(process.versions.node.split(".")[0]);
if (nodeMajor < 18) {
  console.error(`HEALTH FAIL node=${process.version} requires>=18`);
  process.exitCode = 1;
} else {
  console.log(`HEALTH PASS node=${process.version}`);
}

const result = publishNotice({
  author: "健康检查", title: "启动检查通知", body: "这是一条用于检查发布接口的示例讲座通知。",
  date: "2026-12-25", category: "讲座"
}, () => "health-1");
if (!result.ok || result.code !== "NOTICE_CREATED" || result.data.id !== "health-1") {
  console.error("HEALTH FAIL publish-interface");
  process.exitCode = 1;
} else {
  console.log("HEALTH PASS publish-interface=NOTICE_CREATED");
}

if (!process.exitCode) console.log("HEALTH CHECK PASS ready-for-local-demo");
