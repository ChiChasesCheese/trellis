import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Atlas } from "../../kernel/protocol";
import { Engine } from "./engine";
import { paletteOf, readTokens } from "./scene/palette";
import { createScene } from "./scene/scene";
import { createLabels } from "./ui/label-layer";
import type { Box, Viewport } from "./view/camera";

/** a lost context usually comes back at once; after this long the words take over */
const PATIENCE_MS = 1200;

/** everything but this box: names end where the tray begins, as the sheets under them do */
const around = ({ x, y, w, h }: Box): string =>
  `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x}px ${y}px, ${x + w}px ${y}px, ${x + w}px ${y + h}px, ${x}px ${y + h}px, ${x}px ${y}px)`;

/** The engine, for as long as the map is mounted: its canvas, its size, its colours, and what to do when the GPU goes away. */
export function useStage(atlas: Atlas) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [view, setView] = useState<Viewport>({ w: 0, h: 0 });
  const [blind, setBlind] = useState(false);

  useLayoutEffect(() => {
    const at = root.current!;
    const c = canvas.current!;
    let made: Engine;
    try {
      const label = createLabels(names.current!);
      let had = -1;
      let cut = "";
      made = new Engine(createScene(c), (labels, dealt, tray) => {
        label(labels);
        const clip = tray ? around(tray) : "none";
        if (clip !== cut) names.current!.style.clipPath = cut = clip;
        if (dealt !== had) at.style.setProperty("--stacks-dealt", (had = dealt).toFixed(2));
      });
    } catch {
      return setBlind(true); // refused although the test context worked: too many contexts, a blocked driver
    }
    let timer = 0;
    const lost = () => (made.setLost(true), (timer = window.setTimeout(() => setBlind(true), PATIENCE_MS)));
    const back = () => (clearTimeout(timer), setBlind(false), made.setLost(false));
    c.addEventListener("webglcontextlost", lost);
    c.addEventListener("webglcontextrestored", back);
    const measure = () => {
      const v = { w: at.clientWidth, h: at.clientHeight };
      if (!v.w || !v.h) return;
      made.setView(v);
      setView((had) => (had.w === v.w && had.h === v.h ? had : v));
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(at);
    setEngine(made);
    return () => {
      clearTimeout(timer);
      size.disconnect();
      c.removeEventListener("webglcontextlost", lost);
      c.removeEventListener("webglcontextrestored", back);
      made.dispose();
    };
  }, []);

  engine?.setStill(atlas.still);
  useEffect(() => {
    if (!engine) return;
    const paint = () => root.current && engine.setColours(paletteOf(readTokens(root.current), atlas.dark));
    paint();
    // the theme is written on the page after this effect, and a look's stylesheet may land a frame later still
    let again = requestAnimationFrame(() => (paint(), (again = requestAnimationFrame(paint))));
    return () => cancelAnimationFrame(again);
  }, [engine, atlas.skin, atlas.dark]);

  return { root, canvas, names, engine, view, blind };
}
