// A small JSON Schema validator covering the keywords the Agent Record schema uses:
// type, required, properties, additionalProperties (schema form), items, enum, minLength,
// minItems, minimum, maximum, and format: date. No dependencies.
//
// Keywords it does not know would be ignored, so the schema must stay inside this subset.
// test/validate.test.mjs checks that it does.

export const SUPPORTED_KEYWORDS = new Set([
  "$schema", "$id", "$comment", "title", "description",
  "type", "required", "properties", "additionalProperties", "items",
  "enum", "minLength", "minItems", "minimum", "maximum", "format",
]);

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for a real calendar date in YYYY-MM-DD form. Rejects 2026-02-30, 2026-13-01 and similar. */
export function isDate(value) {
  const match = typeof value === "string" && DATE.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function typeOf(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  if (Number.isInteger(value)) return "integer";
  return typeof value;
}

function matchesType(value, type) {
  const actual = typeOf(value);
  if (type === "number") return actual === "number" || actual === "integer";
  return actual === type;
}

/** Returns a list of error strings. An empty list means the value is valid. */
export function validate(schema, value, path = "$") {
  const errors = [];
  if (schema.type && !matchesType(value, schema.type)) {
    errors.push(`${path}: expected ${schema.type}, got ${typeOf(value)}`);
    return errors;
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path}: must be one of ${schema.enum.join(", ")}`);
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(schema.minLength === 1 ? `${path}: must not be empty` : `${path}: must be at least ${schema.minLength} characters`);
    }
    if (schema.format === "date" && !isDate(value)) errors.push(`${path}: must be a real date in YYYY-MM-DD form`);
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: must be at least ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: must be at most ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: needs at least ${schema.minItems} item(s)`);
    if (schema.items) value.forEach((item, index) => errors.push(...validate(schema.items, item, `${path}[${index}]`)));
  }
  if (typeOf(value) === "object") {
    for (const key of schema.required ?? []) if (!Object.hasOwn(value, key)) errors.push(`${path}: missing required field "${key}"`);
    for (const [key, child] of Object.entries(value)) {
      if (schema.properties && Object.hasOwn(schema.properties, key)) errors.push(...validate(schema.properties[key], child, `${path}.${key}`));
      else if (schema.additionalProperties && typeof schema.additionalProperties === "object") {
        errors.push(...validate(schema.additionalProperties, child, `${path}.${key}`));
      }
    }
  }
  return errors;
}

/** Lists keywords in a schema that this validator would silently ignore. */
export function unsupportedKeywords(schema, path = "$") {
  const found = [];
  if (!schema || typeof schema !== "object") return found;
  for (const [key, child] of Object.entries(schema)) {
    if (!SUPPORTED_KEYWORDS.has(key)) found.push(`${path}.${key}`);
    if (key === "properties") {
      for (const [name, sub] of Object.entries(child)) found.push(...unsupportedKeywords(sub, `${path}.properties.${name}`));
    }
    if ((key === "items" || key === "additionalProperties") && typeof child === "object") {
      found.push(...unsupportedKeywords(child, `${path}.${key}`));
    }
  }
  return found;
}
