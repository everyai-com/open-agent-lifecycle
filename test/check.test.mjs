import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { check, format, gateForState, gates, gatesThrough } from "../src/check.mjs";

const AS_OF = "2026-10-23";
const load = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), "utf8"));
const voice = () => load("voice-ordering-agent.json");
const freight = () => load("freight-quote-agent.json");
const coding = () => load("coding-agent.json");
const run = (record, gate, asOf = AS_OF) => check(record, gate, { asOf });
const result = (report, id) => report.results.find((r) => r.id === id);

test("gates are cumulative, and retirement is checked on its own", () => {
  assert.deepEqual(gatesThrough("G1"), ["G1"]);
  assert.deepEqual(gatesThrough("G3"), ["G1", "G2", "G3"]);
  assert.deepEqual(gatesThrough("OP"), ["G1", "G2", "G3", "G4", "OP"]);
  assert.deepEqual(gatesThrough("RT"), ["RT"]);
  assert.throws(() => gatesThrough("G9"), /Unknown gate "G9"/);
});

test("each lifecycle state requires the gate that unlocks it", () => {
  assert.equal(gateForState("intake"), null);
  assert.equal(gateForState("design"), "G1");
  assert.equal(gateForState("build"), "G2");
  assert.equal(gateForState("pilot"), "G3");
  assert.equal(gateForState("production"), "OP");
  assert.equal(gateForState("retired"), "RT");
  assert.equal(gateForState("unknown"), null);
});

test("every control belongs to a known gate and has a unique id", () => {
  const gateIds = new Set(gates.gates.map((g) => g.id));
  const ids = gates.controls.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const control of gates.controls) {
    assert.ok(gateIds.has(control.gate), control.id);
    assert.ok(control.id.startsWith(`${control.gate}.`), control.id);
  }
});

test("voice ordering agent: ready for its state (G2) and for G3, not yet for G4", () => {
  const record = voice();
  assert.equal(run(record, gateForState(record.lifecycle_state)).ok, true);
  const g3 = run(record, "G3");
  assert.equal(g3.ok, true);
  assert.deepEqual(g3.summary, { pass: 32, "n/a": 2, waived: 0, fail: 0 });
  assert.equal(result(g3, "G3.9").result, "pass", "voice-only latency control applies to a voice agent");
  const g4 = run(record, "G4");
  assert.equal(g4.ok, false);
  assert.deepEqual(g4.results.filter((r) => r.result === "fail").map((r) => r.id), ["G4.1", "G4.2", "G4.3", "G4.4", "G4.5", "G4.6"]);
});

test("freight quote agent: ready in production with one valid waiver, not retired", () => {
  const record = freight();
  const op = run(record, "OP");
  assert.equal(op.ok, true);
  assert.equal(result(op, "G4.2").result, "waived");
  assert.equal(result(op, "G3.9"), undefined, "voice-only control does not apply to an email agent");
  const rt = run(record, "RT");
  assert.equal(rt.ok, false);
  assert.equal(result(rt, "RT.1").note, "not done");
});

test("coding agent: passes G1, fails G2 with the open control reported", () => {
  const record = coding();
  assert.equal(run(record, "G1").ok, true);
  const g2 = run(record, "G2");
  assert.equal(g2.ok, false);
  assert.equal(result(g2, "G2.1").result, "pass");
  assert.equal(result(g2, "G2.7").note, "not done");
  assert.deepEqual(g2.summary, { pass: 14, "n/a": 5, waived: 0, fail: 6 });
});

test("a waiver without a named business owner or risk approver fails", () => {
  for (const waiver of [
    { risk_approver: "Tom Alvarez", expires: "2027-03-31" },
    { business_owner: "Priya Natarajan", expires: "2027-03-31" },
    { business_owner: "  ", risk_approver: "Tom Alvarez", expires: "2027-03-31" },
  ]) {
    const record = freight();
    record.controls["G4.2"].waiver = waiver;
    const report = run(record, "OP");
    assert.equal(report.ok, false);
    assert.equal(result(report, "G4.2").note, "waiver needs a named business owner and a named risk approver");
  }
  const record = freight();
  delete record.controls["G4.2"].waiver;
  assert.equal(result(run(record, "OP"), "G4.2").result, "fail");
});

test("a waiver signed twice by the same person fails", () => {
  const record = freight();
  record.controls["G4.2"].waiver.risk_approver = "priya natarajan";
  assert.equal(result(run(record, "OP"), "G4.2").note, "waiver needs two different people as business owner and risk approver");
});

test("a waiver fails once it expires", () => {
  const record = freight();
  assert.equal(result(run(record, "OP", "2027-03-31"), "G4.2").result, "waived");
  assert.equal(result(run(record, "OP", "2027-04-01"), "G4.2").note, "waiver expired 2027-03-31");
});

test("a waiver without an expiry date fails", () => {
  const record = freight();
  delete record.controls["G4.2"].waiver.expires;
  const report = run(record, "OP");
  assert.equal(result(report, "G4.2").note, "waiver needs an expiry date (YYYY-MM-DD)");
  assert.ok(report.schemaErrors.length > 0);
});

test("n/a needs a reason and pass needs evidence", () => {
  const record = voice();
  delete record.controls["G2.5"].reason;
  delete record.controls["G2.1"].evidence;
  const report = run(record, "G2");
  assert.equal(result(report, "G2.5").note, "n/a needs a reason");
  assert.equal(result(report, "G2.1").note, "pass needs evidence");
});

test("a pass fails when the record lacks the facts the control needs", () => {
  const record = voice();
  delete record.kill_switch.last_tested;
  record.data = [];
  const report = run(record, "G3");
  assert.equal(result(report, "G3.7").note, "record is missing kill_switch.last_tested");
  assert.equal(result(report, "G1.4").note, "record is missing data");
});

test("recertification fails once recertify_by has passed", () => {
  const record = freight();
  assert.equal(result(run(record, "OP", "2026-12-31"), "OP.4").result, "pass");
  assert.equal(result(run(record, "OP", "2027-01-01"), "OP.4").note, "recertify_by 2026-12-31 has passed");
});

test("unknown statuses fail and unknown control ids only warn", () => {
  const record = voice();
  record.controls["G2.3"] = { status: "done", evidence: "x" };
  record.controls["G2.99"] = { status: "pass", evidence: "x" };
  const report = run(record, "G2");
  assert.equal(result(report, "G2.3").note, 'unknown status "done"');
  assert.deepEqual(report.warnings, ["controls.G2.99 is not a control in gates.json and was ignored"]);
});

test("a record in intake is checked against the schema only", () => {
  const record = coding();
  record.lifecycle_state = "intake";
  record.controls = {};
  const report = run(record, gateForState("intake"));
  assert.equal(report.ok, true);
  assert.deepEqual(report.results, []);
  assert.match(format(report), /schema only/);
});

test("garbage input produces schema errors instead of a crash", () => {
  for (const input of [null, [], "agent", 42]) {
    const report = run(input, "G1");
    assert.equal(report.ok, false);
    assert.ok(report.schemaErrors.length > 0);
  }
});

test("check rejects a malformed as-of date", () => {
  assert.throws(() => check(voice(), "G1", { asOf: "2026-02-30" }), /asOf must be a date/);
});

test("text format lists exceptions by default and everything when verbose", () => {
  const report = run(voice(), "G3");
  const brief = format(report);
  assert.match(brief, /READY/);
  assert.match(brief, /G2 Design: 15 pass, 2 n\/a/);
  assert.doesNotMatch(brief, /G1\.1 /);
  assert.match(format(report, { verbose: true }), /pass   G1\.1 /);
});
