// Renders crosswalk/crosswalk.md from crosswalk/crosswalk.json and gates/gates.json.
//   node src/crosswalk.mjs          print the markdown
//   node src/crosswalk.mjs --write  write crosswalk/crosswalk.md
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const crosswalkPath = join(root, "crosswalk/crosswalk.json");
export const markdownPath = join(root, "crosswalk/crosswalk.md");

export function load() {
  return {
    crosswalk: JSON.parse(readFileSync(crosswalkPath, "utf8")),
    gates: JSON.parse(readFileSync(join(root, "gates/gates.json"), "utf8")),
  };
}

const FRAMEWORKS = ["nist_ai_rmf", "iso_42001", "owasp_agentic", "eu_ai_act", "other"];
const ALL_ASI = Array.from({ length: 10 }, (_, i) => `ASI${String(i + 1).padStart(2, "0")}`);
const cell = (text) => String(text).replace(/\|/g, "\\|").replace(/\n/g, " ");

function refList(crosswalk, framework, ids) {
  let list = [...ids];
  const parts = [];
  if (framework === "owasp_agentic" && ALL_ASI.every((id) => list.includes(id))) {
    parts.push("ASI01 to ASI10");
    list = list.filter((id) => !ALL_ASI.includes(id));
  }
  for (const id of list) {
    const ref = crosswalk.references[framework][id];
    parts.push(ref.status === "unverified" ? `${id} (unverified)` : id);
  }
  return parts.join(", ");
}

export function render({ crosswalk, gates }) {
  const fw = crosswalk.frameworks;
  const lines = [
    "# Crosswalk: gate controls to external frameworks",
    "",
    "<!-- Generated from crosswalk.json by `npm run crosswalk`. Edit the JSON, not this file. -->",
    "",
    `Version ${crosswalk.version}, references checked on ${crosswalk.checked_on}.`,
    "",
    "A mapping means passing the control produces evidence that is relevant to that framework item. It does not mean passing the control makes you compliant with it. Accuracy came first: where no framework item fits, the cell is empty, and partial fits carry a note.",
    "",
    "How each framework was checked:",
    "",
    ...FRAMEWORKS.map((key) => `- **${fw[key].short}**: ${fw[key].name}${fw[key].url ? ` (${fw[key].url})` : ""}. ${fw[key].checked_against}`),
    "",
    "Items marked `(unverified)` are described in words because we could not confirm an identifier. Each reference's status is listed in the tables at the end.",
    "",
  ];

  for (const gate of gates.gates) {
    lines.push(`## ${gate.id} ${gate.name}`, "");
    lines.push(`| Control | ${FRAMEWORKS.map((key) => fw[key].short).join(" | ")} |`);
    lines.push(`|---|${FRAMEWORKS.map(() => "---").join("|")}|`);
    const notes = [];
    for (const control of gates.controls.filter((c) => c.gate === gate.id)) {
      const mapping = crosswalk.mappings[control.id];
      const cells = FRAMEWORKS.map((key) => cell(refList(crosswalk, key, mapping[key])));
      lines.push(`| **${control.id}** ${cell(control.title)} | ${cells.join(" | ")} |`);
      if (mapping.note) notes.push(`- **${control.id}**: ${mapping.note}`);
    }
    lines.push("");
    if (notes.length) lines.push(...notes, "");
  }

  lines.push("## References", "");
  for (const key of FRAMEWORKS) {
    const refs = crosswalk.references[key];
    const hasScope = Object.values(refs).some((ref) => ref.applies_to);
    lines.push(`### ${fw[key].short}`, "");
    lines.push(hasScope ? "| ID | Title | Applies to | Status |" : "| ID | Title | Status |");
    lines.push(hasScope ? "|---|---|---|---|" : "|---|---|---|");
    for (const [id, ref] of Object.entries(refs)) {
      lines.push(hasScope
        ? `| ${cell(id)} | ${cell(ref.title)} | ${cell(ref.applies_to ?? "")} | ${ref.status} |`
        : `| ${cell(id)} | ${cell(ref.title)} | ${ref.status} |`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  const markdown = render(load());
  if (process.argv.includes("--write")) writeFileSync(markdownPath, markdown);
  else process.stdout.write(markdown);
}
