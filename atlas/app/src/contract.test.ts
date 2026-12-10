import { readdirSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import { FIXTURE_DIR, fixtureCards, fixtureJson } from "./testkit";

// The same files pytest validates with jsonschema. Schemas travel with the export (data/schema/).
const ajv = new Ajv2020({ strict: false, allErrors: true });
const schema = (kind: string) => fixtureJson(`schema/${kind}.schema.json`);
const compiled = new Map<string, ReturnType<typeof ajv.compile>>();
const validate = (kind: string, doc: unknown) => {
  if (!compiled.has(kind)) compiled.set(kind, ajv.compile(schema(kind)));
  const v = compiled.get(kind)!;
  const ok = v(doc);
  return { ok, errors: ajv.errorsText(v.errors) };
};

describe("fixture against its schemas", () => {
  for (const kind of ["index", "daily", "history", "site"]) {
    it(kind, () => {
      const r = validate(kind, fixtureJson(`${kind}.json`));
      expect(r.errors).toBe("No errors");
    });
  }
  for (const d of readdirSync(FIXTURE_DIR + "d").filter((f) => f.endsWith(".json"))) {
    it(`domain ${d}`, () => {
      const r = validate("domain", fixtureJson(`d/${d}`));
      expect(r.errors).toBe("No errors");
    });
    it(`cards of ${d}`, () => {
      for (const c of fixtureCards(d.replace(".json", ""))) expect(validate("card", c).ok).toBe(true);
    });
  }
  it("rejects what the schema forbids", () => {
    expect(validate("index", { schema: "trellis.index/2" }).ok).toBe(false);
  });
});
