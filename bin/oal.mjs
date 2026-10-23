#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { GATE_IDS, check, format, gateForState, gates } from "../src/check.mjs";
import { isDate } from "../src/validate.mjs";

const USAGE = `Usage:
  oal check <record.json>... [--gate G1|G2|G3|G4|OP|RT] [--as-of YYYY-MM-DD] [--json] [--verbose]
  oal gates [--json]

Without --gate, each record is checked against the gates its lifecycle_state claims:
design needs G1, build needs G2, pilot needs G3, production needs G4 and OP, retired needs RT.
Gates are cumulative, so --gate G3 checks G1, G2 and G3. Text output lists only controls
that did not plainly pass; --verbose lists all of them. --as-of sets the date used for
waiver expiry and recertification (default: today).

Exit codes: 0 every record is ready, 1 at least one is not, 2 usage or input error.`;

function usageError(message) {
  console.error(`oal: ${message}\n\n${USAGE}`);
  process.exitCode = 2;
}

function parse(argv) {
  const options = { files: [], gate: undefined, asOf: undefined, json: false, verbose: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const [flag, inline] = arg.startsWith("--") && arg.includes("=") ? [arg.slice(0, arg.indexOf("=")), arg.slice(arg.indexOf("=") + 1)] : [arg, undefined];
    const value = () => {
      const next = inline ?? argv[++i];
      if (next === undefined || next.startsWith("--")) throw new Error(`${flag} needs a value`);
      return next;
    };
    if (flag === "--help" || flag === "-h") options.help = true;
    else if (flag === "--json") options.json = true;
    else if (flag === "--verbose" || flag === "-v") options.verbose = true;
    else if (flag === "--gate") options.gate = value().toUpperCase();
    else if (flag === "--as-of") options.asOf = value();
    else if (flag.startsWith("-")) throw new Error(`unknown option ${flag}`);
    else options.files.push(arg);
  }
  return options;
}

function runGates(options) {
  if (options.json) {
    console.log(JSON.stringify(gates, null, 2));
    return;
  }
  for (const gate of gates.gates) {
    console.log(`${gate.id} ${gate.name}: before ${gate.before} (unlocks state "${gate.state}")`);
    for (const control of gates.controls.filter((c) => c.gate === gate.id)) {
      const scope = control.appliesTo ? ` [${control.appliesTo} agents only]` : "";
      console.log(`  ${control.id.padEnd(6)} ${control.title}${scope}  (evidence: ${control.evidence})`);
    }
  }
}

function runCheck(options) {
  if (!options.files.length) return usageError("check needs at least one record file");
  if (options.gate !== undefined && !GATE_IDS.includes(options.gate)) {
    return usageError(`unknown gate "${options.gate}"; use one of ${GATE_IDS.join(", ")}`);
  }
  if (options.asOf !== undefined && !isDate(options.asOf)) return usageError(`--as-of must be a date in YYYY-MM-DD form`);

  const reports = [];
  for (const file of options.files) {
    let record;
    try {
      record = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      console.error(`oal: could not read ${file}: ${error.message}`);
      process.exitCode = 2;
      return;
    }
    const state = record && typeof record === "object" ? record.lifecycle_state : undefined;
    const target = options.gate ?? gateForState(state);
    reports.push({ file, ...check(record, target, options.asOf ? { asOf: options.asOf } : {}) });
  }

  if (options.json) console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
  else console.log(reports.map((report) => (reports.length > 1 ? `${report.file}\n` : "") + format(report, { verbose: options.verbose })).join("\n\n"));
  process.exitCode = reports.every((report) => report.ok) ? 0 : 1;
}

let options;
const [command, ...rest] = process.argv.slice(2);
try {
  options = parse(rest);
} catch (error) {
  usageError(error.message);
}

if (options) {
  if (command === undefined) usageError("no command given");
  else if (command === "--help" || command === "-h" || command === "help" || options.help) console.log(USAGE);
  else if (command === "check") runCheck(options);
  else if (command === "gates") runGates(options);
  else usageError(`unknown command "${command}"`);
}
