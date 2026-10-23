import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load, markdownPath, render } from "../src/crosswalk.mjs";

const { crosswalk, gates } = load();
const FRAMEWORKS = ["nist_ai_rmf", "iso_42001", "owasp_agentic", "eu_ai_act", "other"];
const STATUSES = new Set(["verified", "verified-secondary", "unverified"]);

test("every gate control has exactly one crosswalk entry", () => {
  const controls = gates.controls.map((c) => c.id).sort();
  assert.deepEqual(Object.keys(crosswalk.mappings).sort(), controls);
});

test("every mapped identifier is defined in the references", () => {
  for (const [control, mapping] of Object.entries(crosswalk.mappings)) {
    for (const framework of FRAMEWORKS) {
      assert.ok(Array.isArray(mapping[framework]), `${control}.${framework}`);
      for (const id of mapping[framework]) assert.ok(crosswalk.references[framework][id], `${control}: ${framework} ${id}`);
    }
  }
});

test("every reference is used, has a title and a known verification status", () => {
  for (const framework of FRAMEWORKS) {
    for (const [id, ref] of Object.entries(crosswalk.references[framework])) {
      assert.ok(STATUSES.has(ref.status), `${framework} ${id}: ${ref.status}`);
      assert.ok(ref.title && ref.title.length > 3, `${framework} ${id} title`);
      const used = Object.values(crosswalk.mappings).some((m) => m[framework].includes(id));
      assert.ok(used, `${framework} ${id} is never used`);
    }
  }
});

test("identifiers follow each framework's numbering scheme unless marked unverified", () => {
  const patterns = {
    nist_ai_rmf: /^(GOVERN|MAP|MEASURE|MANAGE) \d+\.\d+$/,
    iso_42001: /^A\.\d+\.\d+(\.\d+)?$/,
    owasp_agentic: /^(ASI(0[1-9]|10)|T\d{1,2}|LLM\d{2}:2025)$/,
    eu_ai_act: /^Art\. \d+(\(\d+\))?$/,
  };
  for (const [framework, pattern] of Object.entries(patterns)) {
    for (const [id, ref] of Object.entries(crosswalk.references[framework])) {
      if (ref.status === "unverified") continue;
      assert.match(id, pattern, `${framework} ${id}`);
    }
  }
});

test("crosswalk.md is up to date with crosswalk.json (run npm run crosswalk)", () => {
  assert.equal(readFileSync(markdownPath, "utf8"), render({ crosswalk, gates }));
});
