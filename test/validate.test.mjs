import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { isDate, unsupportedKeywords, validate } from "../src/validate.mjs";
import { schema } from "../src/check.mjs";

const load = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), "utf8"));
const voice = () => load("voice-ordering-agent.json");

test("every example record is valid against the schema", () => {
  const files = readdirSync(new URL("../examples/", import.meta.url)).filter((f) => f.endsWith(".json"));
  assert.ok(files.length >= 3);
  for (const file of files) assert.deepEqual(validate(schema, load(file)), [], file);
});

test("the schema only uses keywords the validator understands", () => {
  assert.deepEqual(unsupportedKeywords(schema), []);
});

test("missing top-level required fields are reported", () => {
  const record = voice();
  delete record.owners;
  delete record.kill_switch;
  const errors = validate(schema, record);
  assert.ok(errors.includes('$: missing required field "owners"'), errors.join("\n"));
  assert.ok(errors.includes('$: missing required field "kill_switch"'), errors.join("\n"));
});

test("missing nested required fields are reported with their path", () => {
  const record = voice();
  delete record.owners.business.kpi;
  delete record.identity.revocation_layers;
  const errors = validate(schema, record);
  assert.ok(errors.includes('$.owners.business: missing required field "kpi"'), errors.join("\n"));
  assert.ok(errors.includes('$.identity: missing required field "revocation_layers"'), errors.join("\n"));
});

test("values outside an enum are rejected", () => {
  const record = voice();
  record.lifecycle_state = "live";
  record.channels = ["voice", "fax"];
  record.controls["G1.1"].status = "done";
  const errors = validate(schema, record);
  assert.ok(errors.some((e) => e.startsWith("$.lifecycle_state: must be one of")), errors.join("\n"));
  assert.ok(errors.some((e) => e.startsWith("$.channels[1]: must be one of")), errors.join("\n"));
  assert.ok(errors.some((e) => e.startsWith('$.controls.G1.1.status: must be one of')), errors.join("\n"));
});

test("bad dates are rejected, including impossible calendar dates", () => {
  for (const bad of ["2026-02-30", "2026-13-01", "2026/10/14", "14-10-2026", "2026-10-14T00:00:00Z", "yesterday"]) {
    const record = voice();
    record.kill_switch.last_tested = bad;
    assert.deepEqual(validate(schema, record), ["$.kill_switch.last_tested: must be a real date in YYYY-MM-DD form"], bad);
  }
});

test("isDate accepts real dates and leap days only in leap years", () => {
  assert.equal(isDate("2024-02-29"), true);
  assert.equal(isDate("2026-02-29"), false);
  assert.equal(isDate("2026-12-31"), true);
  assert.equal(isDate(20261231), false);
});

test("wrong types and out-of-range numbers are rejected", () => {
  const record = voice();
  record.risk.tier = "3";
  record.identity.token_ttl_minutes = 240;
  record.evals.pass_k.rate = 1.2;
  const errors = validate(schema, record);
  assert.ok(errors.includes("$.risk.tier: expected integer, got string"), errors.join("\n"));
  assert.ok(errors.includes("$.identity.token_ttl_minutes: must be at most 60"), errors.join("\n"));
  assert.ok(errors.includes("$.evals.pass_k.rate: must be at most 1"), errors.join("\n"));
});

test("empty strings and empty arrays are caught where the schema forbids them", () => {
  const record = voice();
  record.name = "";
  record.id = "ab";
  record.channels = [];
  const errors = validate(schema, record);
  assert.ok(errors.includes("$.name: must not be empty"), errors.join("\n"));
  assert.ok(errors.includes("$.id: must be at least 3 characters"), errors.join("\n"));
  assert.ok(errors.includes("$.channels: needs at least 1 item(s)"), errors.join("\n"));
});

test("a waiver object without an expiry date fails the schema", () => {
  const record = voice();
  record.controls["G2.5"] = { status: "waived", waiver: { business_owner: "A", risk_approver: "B" } };
  assert.ok(validate(schema, record).includes('$.controls.G2.5.waiver: missing required field "expires"'));
});

test("a record that is not an object is rejected without throwing", () => {
  assert.deepEqual(validate(schema, []), ["$: expected object, got array"]);
  assert.deepEqual(validate(schema, null), ["$: expected object, got null"]);
});

test("extension fields are allowed", () => {
  const record = voice();
  record.x_cost_centre = "CC-1234";
  assert.deepEqual(validate(schema, record), []);
});
