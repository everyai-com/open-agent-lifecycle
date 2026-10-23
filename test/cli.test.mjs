import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const AS_OF = "2026-10-23";

function oal(...args) {
  const run = spawnSync(process.execPath, ["bin/oal.mjs", ...args], { cwd: root, encoding: "utf8" });
  return { code: run.status, stdout: run.stdout, stderr: run.stderr };
}

function tempRecord(mutate) {
  const record = JSON.parse(readFileSync(join(root, "examples/freight-quote-agent.json"), "utf8"));
  mutate(record);
  const file = join(mkdtempSync(join(tmpdir(), "oal-")), "record.json");
  writeFileSync(file, JSON.stringify(record));
  return file;
}

test("exit 0 and READY for a record that passes the requested gate", () => {
  const { code, stdout } = oal("check", "examples/voice-ordering-agent.json", "--gate", "G3", "--as-of", AS_OF);
  assert.equal(code, 0);
  assert.match(stdout, /Gate G3 Offline ready, checking G1, G2, G3 as of 2026-10-23: READY/);
});

test("exit 1 and NOT READY for a record that fails the requested gate", () => {
  const { code, stdout } = oal("check", "examples/coding-agent.json", "--gate", "G2", "--as-of", AS_OF);
  assert.equal(code, 1);
  assert.match(stdout, /NOT READY/);
  assert.match(stdout, /FAIL   G2\.7 /);
});

test("without --gate every example passes the gates its lifecycle state claims", () => {
  const { code, stdout } = oal("check", "examples/coding-agent.json", "examples/freight-quote-agent.json", "examples/voice-ordering-agent.json", "--as-of", AS_OF);
  assert.equal(code, 0, stdout);
  assert.equal(stdout.match(/: READY/g).length, 3);
});

test("one failing record among several makes the run exit 1", () => {
  const { code } = oal("check", "examples/voice-ordering-agent.json", "examples/coding-agent.json", "--gate", "G2", "--as-of", AS_OF);
  assert.equal(code, 1);
});

test("--json prints a machine-readable report", () => {
  const { code, stdout } = oal("check", "examples/freight-quote-agent.json", "--json", "--as-of", AS_OF);
  assert.equal(code, 0);
  const report = JSON.parse(stdout);
  assert.equal(report.agent, "agent.ops.freight-quotes");
  assert.equal(report.target, "OP");
  assert.equal(report.ok, true);
  assert.equal(report.summary.waived, 1);
});

test("a waiver missing its risk approver makes the CLI exit 1", () => {
  const file = tempRecord((record) => delete record.controls["G4.2"].waiver.risk_approver);
  const { code, stdout } = oal("check", file, "--as-of", AS_OF);
  assert.equal(code, 1);
  assert.match(stdout, /waiver needs a named business owner and a named risk approver/);
});

test("an expired waiver makes the CLI exit 1 on a later date", () => {
  assert.equal(oal("check", "examples/freight-quote-agent.json", "--as-of", "2027-04-01").code, 1);
});

test("usage and input errors exit 2", () => {
  assert.equal(oal().code, 2);
  assert.equal(oal("check").code, 2);
  assert.equal(oal("frobnicate").code, 2);
  assert.equal(oal("check", "examples/voice-ordering-agent.json", "--gate").code, 2);
  assert.equal(oal("check", "examples/voice-ordering-agent.json", "--gate", "G9").code, 2);
  assert.equal(oal("check", "examples/voice-ordering-agent.json", "--as-of", "2026-02-30").code, 2);
  assert.equal(oal("check", "examples/voice-ordering-agent.json", "--colour").code, 2);
  assert.equal(oal("check", "does-not-exist.json").code, 2);
  const broken = join(mkdtempSync(join(tmpdir(), "oal-")), "broken.json");
  writeFileSync(broken, "{ not json");
  const { code, stderr } = oal("check", broken);
  assert.equal(code, 2);
  assert.match(stderr, /could not read/);
});

test("--help exits 0 and gates lists the controls", () => {
  assert.equal(oal("--help").code, 0);
  const { code, stdout } = oal("gates");
  assert.equal(code, 0);
  assert.match(stdout, /G1\.1 /);
  assert.match(stdout, /RT\.1 /);
  assert.equal(JSON.parse(oal("gates", "--json").stdout).controls.length, 45);
});
