// What a wheel means on every map: it moves the picture. Zooming is always asked for: a pinch (which arrives as ctrl + wheel)
// or ⌘/ctrl held down. A plain wheel that zoomed, and then came to rest somewhere else, was the thing readers lost control of.
export type Wheel = { kind: "pan"; dx: number; dy: number } | { kind: "zoom"; factor: number };

const LINE = 16;
const PAGE = 400;
/** the most one event may change the scale: a mouse notch is one event of 100 or more, a pinch is many of one to ten */
const MOST = 0.16;

export function wheelOf(e: Pick<WheelEvent, "deltaX" | "deltaY" | "deltaMode" | "ctrlKey" | "metaKey" | "shiftKey">): Wheel {
  const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? PAGE : 1;
  const x = e.deltaX * unit;
  const y = e.deltaY * unit;
  if (e.ctrlKey || e.metaKey) return { kind: "zoom", factor: Math.exp(Math.max(-MOST, Math.min(MOST, -y * 0.01))) };
  // some systems turn shift + wheel sideways themselves, some leave it to us
  return e.shiftKey && !x ? { kind: "pan", dx: y, dy: 0 } : { kind: "pan", dx: x, dy: y };
}
