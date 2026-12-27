import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { importsOf, membersOf, quote, readStructure, unitOf } from "../../../scripts/structure";
import { crossings } from "./table/crossings";

const real = readStructure(process.cwd());

describe("what the page says about the code", () => {
  it("sorts files into blocks", () => {
    expect(["lab/maps/mind/nav.ts", "lab/kernel/place", "lab/shelf.ts", "lab/making", "tree", "lab/testkit.ts"].map(unitOf)).toEqual(["maps/mind", "kernel", "shelf", "making", "app", null]);
  });
  it("reads static, dynamic and globbed imports, not stylesheets", () => {
    const src = `import type { A } from "../kernel/protocol";\nimport "./x.css";\nconst p = () => import("./index");\nconst g = import.meta.glob(["./maps/*/part.ts"], { eager: true });`;
    expect(importsOf(src, "/lab/a.ts", ["/lab/maps/mind/part.ts", "/lab/maps/mind/index.tsx", "/lab/maps/a/b/part.ts"])).toEqual(["/kernel/protocol", "/lab/index", "/lab/maps/mind/part.ts"]);
  });
  it("finds the shelf reaching every part, and no part reaching another", () => {
    const parts = real.units.filter((u) => u.includes("/"));
    expect(parts.length).toBeGreaterThan(5);
    for (const p of parts) expect(real.uses.shelf?.[p], p).toBeGreaterThan(0);
    expect(crossings(real)).toBe(0);
    expect(crossings({ units: ["maps/a", "cards/b"], uses: { "maps/a": { "maps/a": 3, "cards/b": 2 } } })).toBe(2);
  });
  it("copies the contract member by member", () => {
    expect(real.contract.MapProps.map((m) => m.name).filter(Boolean)).toContain("onRead");
    expect(real.contract.CardHandle.find((m) => m.name === "reveal")?.code).toBe("reveal: () => boolean;");
    expect(() => membersOf("", "Gone")).toThrow(/Gone/);
  });
  it("refuses to quote what is no longer there", () => {
    const dir = mkdtempSync(join(tmpdir(), "quote-"));
    writeFileSync(join(dir, "a.ts"), "x\n  one\n    two\nend\n");
    expect(quote(dir, "a.ts", "one", "two")).toEqual({ file: "a.ts", line: 2, code: "one\n  two" });
    expect(() => quote(dir, "a.ts", "three")).toThrow(/three/);
    expect(resolve(dir)).toBe(dir);
  });
});
