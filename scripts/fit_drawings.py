"""Make the words of translated drawings fit: measured in a browser, a label too long for the box it stands in gets a
smaller type size. What would have to go below --floor is listed instead, to be worded shorter by hand.

    uv run --with playwright python scripts/fit_drawings.py [--lang en] [--check] sysdesign leetcode-tree …
"""
from __future__ import annotations

import argparse
import re

import translate as t
from playwright.sync_api import sync_playwright
from trellis import translations as tr

DRAWING = re.compile(r"<svg\b.*?</svg>", re.S)
TEXT = re.compile(r"<text\b[^>]*>")
SIZE = re.compile(r'font-size="([\d.]+)(px)?"')

# For every label: the size it can have (its own when it fits), judged by where the original's label stands.
MEASURE = """([source, done, floor]) => {
  const draw = s => { const d = document.createElement('div'); d.innerHTML = s; document.body.append(d);
    const v = d.querySelector('svg'); v.setAttribute('width', v.viewBox.baseVal.width); v.removeAttribute('height');
    return {v, V: v.getBoundingClientRect(), T: [...v.querySelectorAll('text')]} };
  document.body.innerHTML = ''; document.body.style.margin = 0;
  const a = draw(source), b = draw(done);
  if (a.T.length !== b.T.length) return null;
  const boxes = [...a.v.querySelectorAll('rect')].map(r => r.getBoundingClientRect());
  const dy = b.V.top - a.V.top, size = e => parseFloat(getComputedStyle(e).fontSize), out = b.T.map(size);
  const rect = e => { const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top - dy, b: r.bottom - dy, w: r.width} };
  const slack = (r, o) => [Math.max(0, o.right + 1 - r.right), Math.max(0, r.left - o.left + 1)];
  a.T.forEach((e, i) => {
    const z = e.getBoundingClientRect(), cx = (z.left + z.right) / 2, cy = (z.top + z.bottom) / 2;
    const box = boxes.filter(q => q.left <= cx && q.right >= cx && q.top <= cy && q.bottom >= cy && z.width <= q.width + 2)
      .sort((p, q) => p.width * p.height - q.width * q.height)[0] || a.V;
    const pad = box === a.V ? 1 : Math.min(3, Math.max(0, z.left - box.left, box.right - z.right));
    const L = Math.max(box.left, a.V.left) + pad, R = Math.min(box.right, a.V.right) - pad, r = rect(b.T[i]);
    if (!r.w || (r.l >= L - 1 && r.r <= R + 1)) return;
    const how = getComputedStyle(b.T[i]).textAnchor, x = how === 'middle' ? (r.l + r.r) / 2 : how === 'end' ? r.r : r.l;
    const room = how === 'middle' ? 2 * Math.min(x - L, R - x) : how === 'end' ? x - L : R - x;
    out[i] = size(b.T[i]) * room / r.w; b.T[i].setAttribute('font-size', Math.max(out[i], 1)); });
  const cross = (p, q) => Math.min(p.r, q.r) - Math.max(p.l, q.l) > 2 && Math.min(p.b, q.b) - Math.max(p.t, q.t) > 4;
  const flat = r => ({l: r.left, r: r.right, t: r.top, b: r.bottom}), Z = a.T.map(e => flat(e.getBoundingClientRect()));
  for (let i = 0; i < b.T.length; i++) for (let j = i + 1; j < b.T.length; j++) {
    if (cross(Z[i], Z[j])) continue;
    while (cross(rect(b.T[i]), rect(b.T[j])) && Math.min(out[i], out[j]) >= floor) {
      const k = rect(b.T[i]).w >= rect(b.T[j]).w ? i : j; out[k] = size(b.T[k]) * 0.96; b.T[k].setAttribute('font-size', out[k]); } }
  const Q = boxes.map(flat);
  b.T.forEach((e, i) => Q.forEach(q => {
    if (cross(Z[i], q)) return;
    while (cross(rect(e), q) && out[i] >= floor) { out[i] = size(e) * 0.96; e.setAttribute('font-size', out[i]); } }));
  return b.T.map((e, i) => [e.textContent.trim(), Math.floor(out[i] * 10) / 10]);
}"""


def as_drawn(source: str, done: str) -> str:
    """The translated drawing with the original's type sizes, so that a second run starts afresh."""
    theirs, ours = TEXT.findall(source), TEXT.findall(done)
    if len(theirs) != len(ours):
        return done
    it = iter(SIZE.search(x) for x in theirs)
    return TEXT.sub(lambda m: SIZE.sub(z[0], m[0]) if (z := next(it)) else m[0], done)


def resized(drawing: str, sizes: list[tuple[str, float]], floor: float) -> tuple[str, list[str]]:
    """The drawing with the sizes it can have, and the labels that would become too small."""
    small, it = [], iter(sizes)

    def put(m: re.Match) -> str:
        word, size = next(it)
        now = SIZE.search(m[0])
        if not now or size >= float(now[1]) - 0.05:
            return m[0]
        if size < floor:
            small.append(word)
        return SIZE.sub(f'font-size="{max(size, floor):g}"', m[0])

    return TEXT.sub(put, drawing), small


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("domains", nargs="+")
    ap.add_argument("--lang", default="en")
    ap.add_argument("--floor", type=float, default=8.5, help="the smallest type size (default 8.5)")
    ap.add_argument("--check", action="store_true", help="only say what would change")
    args = ap.parse_args()
    files, bad = t.Folder(t.ROOT / "atlas/app/public/atlas-data"), 0
    with sync_playwright() as p:
        page = p.chromium.launch(channel="chrome").new_page()
        for d in args.domains:
            src, rows, fitted = tr.sources(files, d), tr.load(t.ROOT, d, args.lang), 0
            for key in tr.current(src, t.ROOT, d, args.lang):
                for side in tr.FIELDS[tr.kind(key)]:
                    theirs = iter(DRAWING.findall(src[key].get(side, "")))
                    if key not in rows or side not in rows[key]:
                        continue

                    def fit(m: re.Match) -> str:
                        nonlocal fitted, bad
                        source = next(theirs, "")
                        whole = as_drawn(source, m[0])
                        sizes = page.evaluate(MEASURE, [source, whole, args.floor])
                        if sizes is None:
                            return m[0]
                        new, small = resized(whole, sizes, args.floor)
                        fitted += new != m[0]
                        bad += len(small)
                        for w in small:
                            print(f"{d} {key}: too long for its place: {w}")
                        return new

                    rows[key][side] = DRAWING.sub(fit, rows[key][side])
            if not args.check:
                tr.save(t.ROOT, d, args.lang, rows)
            print(f"{d}: {fitted} drawings {'to fit' if args.check else 'fitted'}")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
