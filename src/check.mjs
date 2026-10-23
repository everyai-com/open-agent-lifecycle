import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDate, validate } from "./validate.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const schema = JSON.parse(readFileSync(join(root, "schema/agent-record.schema.json"), "utf8"));
export const gates = JSON.parse(readFileSync(join(root, "gates/gates.json"), "utf8"));

// Gates are cumulative: checking G3 checks G1, G2 and G3. Retirement is checked on its own.
export const GATE_ORDER = ["G1", "G2", "G3", "G4", "OP"];
export const GATE_IDS = [...GATE_ORDER, "RT"];

export function gatesThrough(target) {
  if (target === "RT") return ["RT"];
  const index = GATE_ORDER.indexOf(target);
  if (index === -1) throw new Error(`Unknown gate "${target}". Use one of ${GATE_IDS.join(", ")}.`);
  return GATE_ORDER.slice(0, index + 1);
}

/**
 * The gate a record must already have passed to sit in a lifecycle state, taken from the
 * "state" field in gates.json: design needs G1, build needs G2, pilot needs G3, production
 * needs G4 and the operate controls, retired needs RT. Intake needs no gate yet, so it returns null.
 */
export function gateForState(state) {
  const unlocking = gates.gates.filter((gate) => gate.state === state);
  return unlocking.length ? unlocking[unlocking.length - 1].id : null;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const blank = (value) => typeof value !== "string" || value.trim() === "";
const samePerson = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

function lookup(record, path) {
  return path.split(".").reduce((node, key) => (isObject(node) ? node[key] : undefined), record);
}

function present(record, path) {
  const value = lookup(record, path);
  if (value === undefined || value === null || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

function applies(control, record) {
  if (control.appliesTo === "voice") return Array.isArray(record.channels) && record.channels.includes("voice");
  return true;
}

const fail = (note) => ({ result: "fail", note });

function judgeWaiver(waiver, asOf) {
  if (!isObject(waiver) || blank(waiver.business_owner) || blank(waiver.risk_approver)) {
    return fail("waiver needs a named business owner and a named risk approver");
  }
  if (samePerson(waiver.business_owner, waiver.risk_approver)) {
    return fail("waiver needs two different people as business owner and risk approver");
  }
  if (!isDate(waiver.expires)) return fail("waiver needs an expiry date (YYYY-MM-DD)");
  if (waiver.expires < asOf) return fail(`waiver expired ${waiver.expires}`);
  return { result: "waived", note: `by ${waiver.business_owner} and ${waiver.risk_approver} until ${waiver.expires}` };
}

function judge(control, record, asOf) {
  const entry = isObject(record.controls) ? record.controls[control.id] : undefined;
  if (!isObject(entry) || entry.status === "open") return fail("not done");
  switch (entry.status) {
    case "n/a":
      return blank(entry.reason) ? fail("n/a needs a reason") : { result: "n/a", note: entry.reason };
    case "waived":
      return judgeWaiver(entry.waiver, asOf);
    case "pass": {
      if (blank(entry.evidence)) return fail("pass needs evidence");
      const missing = (control.record ?? []).filter((path) => !present(record, path));
      if (missing.length) return fail(`record is missing ${missing.join(", ")}`);
      if (control.due) {
        const due = lookup(record, control.due);
        if (isDate(due) && due < asOf) return fail(`${control.due} ${due} has passed`);
      }
      return { result: "pass", note: entry.evidence };
    }
    default:
      return fail(`unknown status "${entry.status}"`);
  }
}

/**
 * Checks a record against the schema and every control up to and including the target gate.
 * A null target checks the schema only (used for records still in intake).
 */
export function check(record, target, { asOf = today() } = {}) {
  if (!isDate(asOf)) throw new Error(`asOf must be a date in YYYY-MM-DD form, got "${asOf}"`);
  const rec = isObject(record) ? record : {};
  const schemaErrors = validate(schema, record);
  const gateIds = target == null ? [] : gatesThrough(target);
  const included = new Set(gateIds);
  const results = gates.controls
    .filter((control) => included.has(control.gate) && applies(control, rec))
    .map((control) => ({ id: control.id, gate: control.gate, title: control.title, ...judge(control, rec, asOf) }));

  const known = new Set(gates.controls.map((control) => control.id));
  const warnings = Object.keys(isObject(rec.controls) ? rec.controls : {})
    .filter((id) => !known.has(id))
    .map((id) => `controls.${id} is not a control in gates.json and was ignored`);

  const count = (kind) => results.filter((r) => r.result === kind).length;
  const summary = { pass: count("pass"), "n/a": count("n/a"), waived: count("waived"), fail: count("fail") };
  return {
    agent: rec.id ?? null,
    name: rec.name ?? null,
    version: rec.version ?? null,
    state: rec.lifecycle_state ?? null,
    target: target ?? null,
    gates: gateIds,
    asOf,
    ok: schemaErrors.length === 0 && summary.fail === 0,
    summary,
    schemaErrors,
    warnings,
    results,
  };
}

const MARK = { pass: "pass  ", "n/a": "n/a   ", waived: "waived", fail: "FAIL  " };
const KINDS = ["pass", "n/a", "waived", "fail"];

function tally(results) {
  return KINDS.map((kind) => [kind, results.filter((r) => r.result === kind).length])
    .filter(([, n]) => n > 0)
    .map(([kind, n]) => `${n} ${kind}`)
    .join(", ") || "no controls";
}

/**
 * Human-readable report. By default each gate gets one summary line and only controls that
 * did not plainly pass are listed; verbose lists every control.
 */
export function format(report, { verbose = false } = {}) {
  const verdict = report.ok ? "READY" : "NOT READY";
  const who = [report.agent ?? "(no id)", report.name, report.version].filter(Boolean).join("  ");
  const lines = [`${who}  (state: ${report.state ?? "unknown"})`];
  if (report.target) {
    const gate = gates.gates.find((g) => g.id === report.target);
    lines.push(`Gate ${gate.id} ${gate.name}, checking ${report.gates.join(", ")} as of ${report.asOf}: ${verdict}`);
  } else {
    lines.push(`No gate applies to this state yet; schema only, as of ${report.asOf}: ${verdict}`);
  }
  for (const error of report.schemaErrors) lines.push(`  schema   ${error}`);
  for (const warning of report.warnings) lines.push(`  warning  ${warning}`);
  for (const id of report.gates) {
    const gate = gates.gates.find((g) => g.id === id);
    const results = report.results.filter((r) => r.gate === id);
    lines.push(`  ${id} ${gate.name}: ${tally(results)}`);
    for (const r of results) {
      if (r.result === "pass" && !verbose) continue;
      lines.push(`    ${MARK[r.result]} ${r.id.padEnd(6)} ${r.title}${r.result === "pass" ? "" : `\n                  -> ${r.note}`}`);
    }
  }
  const s = report.summary;
  const schemaNote = report.schemaErrors.length ? `, ${report.schemaErrors.length} schema error(s)` : "";
  lines.push(`  Total: ${s.pass} pass, ${s["n/a"]} n/a, ${s.waived} waived, ${s.fail} fail${schemaNote}`);
  return lines.join("\n");
}
