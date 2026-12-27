// The little pictures in the lab's picker: for every direction, its map and its reader at the same place, side by side.
//   node scripts/lab-shots.mjs [base url]      (needs `vite preview` or any server on a build with real data)
// Run it again after a look or a part changes; the pictures are committed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:4173";
const at = process.env.LAB_SHOT_PLACE ?? "kafka/internals.replication-protocol";
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const ids = [...readFileSync(here("../src/lab/directions.ts"), "utf8").matchAll(/^    id: "([\w-]+)"/gm)].map((m) => m[1]);
const out = here("../public/lab-shots/");
mkdirSync(out, { recursive: true });

const [W, H] = [1280, 800];
const CUT = 560; // how much of the page's width each half shows, from x on
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
const page = await browser.newPage({ viewport: { width: W, height: H }, reducedMotion: "reduce", colorScheme: "light" });
const shot = async (url, reading) => {
  await page.goto("about:blank");
  await page.goto(`${base}/lab.html?${url}`);
  await page.waitForTimeout(2500);
  if (!reading) return [(await page.screenshot()).toString("base64"), 60];
  await page.keyboard.press("Space"); // the rehearsal waits to be started; the others show an answer
  await page.waitForTimeout(500);
  // cut where the text begins, whatever stands beside it
  const x = await page.evaluate(() => {
    const boxes = [...document.querySelectorAll(".stage--card :is(h1, h2, h3, p)")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 200 && r.top > 52 && r.top < 500);
    return boxes.length ? Math.min(...boxes.map((r) => r.left)) : 0;
  });
  return [(await page.screenshot()).toString("base64"), Math.max(0, x - 40)];
};
const paper = await browser.newPage();
for (const id of ids) {
  const pair = [await shot(`d=${id}#/map/${at.split("/")[0]}`), await shot(`d=${id}#/read/${at}`, true)];
  const url = await paper.evaluate(
    async ([pair, W, H, CUT]) => {
      const top = 52; // the bar is the same everywhere
      const c = Object.assign(document.createElement("canvas"), { width: 528, height: 330 });
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      for (const [i, [data, x]] of pair.entries()) {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        g.drawImage(img, x, top, CUT, CUT * 1.25, i * 264, 0, 264, 330);
      }
      return c.toDataURL("image/webp", 0.82);
    },
    [pair, W, H, CUT],
  );
  const bytes = Buffer.from(url.split(",")[1], "base64");
  writeFileSync(`${out}${id}.webp`, bytes);
  console.log(id, `${(bytes.length / 1000).toFixed(1)} kB`);
}
await browser.close();
