// Puts the committed fixture (tests/fixtures/atlas/data, written by `trellis export`) into dist-e2e/atlas-data,
// replacing whatever the build copied from public/ (a real export, when one is there).
import { cpSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const from = here("../../../tests/fixtures/atlas/data");
const to = here("../dist-e2e/atlas-data");
if (!existsSync(from)) throw new Error(`fixture missing: ${from}`);
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log(`fixture -> ${to}`);
