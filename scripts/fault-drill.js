"use strict";

const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const healthScript = path.join("scripts", "health-check.js");

function run(label, environment) {
  const result = spawnSync(process.execPath, [healthScript], { cwd: root, env: environment, encoding: "utf8" });
  const output = `${result.stdout}\n${result.stderr}`.trim().split("\n").filter(Boolean);
  console.log(`DRILL ${label} exit=${result.status}`);
  console.log(output.slice(-2).join(" | "));
  return result;
}

const before = run("before", process.env);
if (before.status !== 0) process.exitCode = 1;

const failed = run("fault", { ...process.env, VC02_SIMULATE_MISSING: "notice-tools.js" });
if (failed.status === 0 || !failed.stderr.includes("HEALTH FAIL missing-files=notice-tools.js")) process.exitCode = 1;

const recovered = run("recovered", process.env);
if (recovered.status !== 0) process.exitCode = 1;

if (!process.exitCode) console.log("FAULT DRILL PASS dependency=notice-tools.js recovery=healthy");
