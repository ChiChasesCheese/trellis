// The only file that talks to the GPU. It knows sheets, flats and a camera; it knows nothing of subjects or readers.
import { DynamicDrawUsage, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PerspectiveCamera, RawShaderMaterial, Scene, Vector2, Vector3, Vector4, WebGLRenderer, type BufferGeometry } from "three";
import { FOV, poseOf, type Camera, type Viewport } from "../view/camera";
import { thickOf } from "../view/optics";
import { SHEET } from "../table/measure";
import { flatGeometry, sheetGeometry } from "./geometry";
import { Instances } from "./instances";
import type { Palette, Rgba } from "./palette";
import { FLAT_FRAG, FLAT_VERT, SHADOW_FRAG, SHADOW_VERT, SHEET_FRAG, SHEET_VERT } from "./shaders";

/** Things that change while the reader works: few, and rewritten each time. */
export interface Loose {
  /** rings and empty places on the table, under the sheets */
  marks: Instances;
  /** the tray and its shadow, over the table */
  tray: Instances;
  /** sheets on their way to the tray, on it, or on their way back */
  hand: Instances;
}
export interface Shot {
  camera: Camera;
  view: Viewport;
  loose: Loose;
  /** index of the open subject (the others fade by `fade`), or -1 */
  open: number;
  fade: number;
  /** pixels from the top between which sheets in the hand may show */
  clip: readonly [number, number];
}
export interface TableScene {
  setTable: (sheets: Instances, flats: Instances, shadows: Instances) => void;
  /** takes sheets or shadows off the table, or puts them back as `setTable` had them */
  setHidden: (what: "sheets" | "shadows", first: number, count: number, hidden: boolean) => void;
  setColours: (p: Palette) => void;
  draw: (s: Shot) => void;
  dispose: () => void;
}

const LOOSE = 64;
export const looseSet = (): Loose => ({ marks: new Instances(LOOSE), tray: new Instances(4), hand: new Instances(LOOSE) });

class Batch {
  private geometry = new InstancedBufferGeometry();
  readonly mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial>;
  constructor(shape: BufferGeometry, material: RawShaderMaterial, order: number, scene: Scene) {
    this.geometry.index = shape.index;
    for (const [name, a] of Object.entries(shape.attributes)) this.geometry.setAttribute(name, a);
    this.geometry.instanceCount = 0;
    this.mesh = new Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  set(x: Instances): void {
    for (const name of ["a", "b", "c"] as const) {
      const had = this.geometry.getAttribute(name);
      if (had?.array === x[name]) had.needsUpdate = true;
      else this.geometry.setAttribute(name, new InstancedBufferAttribute(x[name], 4).setUsage(DynamicDrawUsage));
    }
    this.geometry.instanceCount = x.n;
    this.mesh.visible = x.n > 0;
  }
  touch(first: number, count: number): void {
    const b = this.geometry.getAttribute("b");
    if (!(b instanceof InstancedBufferAttribute)) return;
    b.addUpdateRange(first * 4, count * 4);
    b.needsUpdate = true;
  }
  /** new instance arrays replace the old ones, whose GPU copies go with the geometry */
  reset(): void {
    this.geometry.dispose();
  }
}

/** where the shadow of something one unit high ends: the light comes from the upper left, from behind the table */
const CAST = new Vector2(0.95, 0.5);
const vec3 = (c: Rgba) => new Vector3(c[0], c[1], c[2]);

export function createScene(canvas: HTMLCanvasElement): TableScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.debug.checkShaderErrors = import.meta.env?.DEV ?? false;
  const scene = new Scene();
  scene.matrixWorldAutoUpdate = false;
  const lens = new PerspectiveCamera((FOV * 180) / Math.PI, 1, 0.1, 100);
  const shared = { uOpen: { value: -1 }, uFade: { value: 0 } };
  const paint = { uFace: { value: new Vector3() }, uSide: { value: new Vector3() }, uSeam: { value: new Vector3() }, uDoneFace: { value: new Vector3() }, uDoneSide: { value: new Vector3() }, uDoneSeam: { value: new Vector3() }, uTab: { value: new Vector3() }, uInk: { value: new Vector3() }, uMat: { value: new Vector3() } };
  const pal = { uPal: { value: Array.from({ length: 7 }, () => new Vector4()) } };
  const clip = { value: new Vector2(0, 1e6) };
  const lamp = { uLamp: { value: new Vector4(0, 0, 1, 1) }, uDim: { value: 0 } };
  // what lies on the tray is in the reader's hand, not under the lamp, and as thick as paper is
  const held = { uLamp: { value: new Vector4(0, 0, 1, 1) }, uDim: { value: 0 }, uThick: { value: 1 } };
  const thick = { value: 1 };
  let dim = 0;
  const paper = (clip: { value: Vector2 }, light: object) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG, uniforms: { ...shared, ...paint, ...light, uClip: clip } });
  const wash = (vertexShader: string, fragmentShader: string, more: object) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader, fragmentShader, uniforms: { ...shared, ...pal, ...more }, depthTest: false, depthWrite: false });
  const flat = wash(FLAT_VERT, FLAT_FRAG, lamp);
  const flatHeld = wash(FLAT_VERT, FLAT_FRAG, held);
  const shade = wash(SHADOW_VERT, SHADOW_FRAG, { uCast: { value: CAST }, uThick: thick });
  const lying = paper({ value: new Vector2(0, 1e6) }, { ...lamp, uThick: thick });
  const inHand = paper(clip, held);
  const materials = [flat, flatHeld, shade, lying, inHand] as const;
  // the painter's order; everything goes through one list, so an opaque sheet is not drawn before the table under it
  for (const m of materials) m.transparent = true;
  // each batch has a shape of its own: a geometry that is disposed takes its buffers with it
  const sheetShape = () => sheetGeometry(SHEET.w / SHEET.d);
  const flats = new Batch(flatGeometry(), flat, 0, scene);
  const shadows = new Batch(flatGeometry(), shade, 1, scene);
  const marks = new Batch(flatGeometry(), flat, 2, scene);
  const sheets = new Batch(sheetShape(), lying, 3, scene);
  const tray = new Batch(flatGeometry(), flatHeld, 4, scene);
  const hand = new Batch(sheetShape(), inHand, 5, scene);
  hand.mesh.onBeforeRender = () => renderer.clearDepth();
  const all = [flats, shadows, marks, sheets, tray, hand];
  const kept: { [K in "sheets" | "shadows"]?: { live: Instances; b: Float32Array; batch: Batch } } = {};
  let size = "";

  return {
    setTable(s, f, d) {
      for (const b of [sheets, flats, shadows]) b.reset();
      kept.sheets = { live: s, b: s.b.slice(), batch: sheets };
      kept.shadows = { live: d, b: d.b.slice(), batch: shadows };
      sheets.set(s);
      flats.set(f);
      shadows.set(d);
    },
    setHidden(what, first, count, hidden) {
      const k = kept[what];
      if (!k) return;
      if (hidden) k.live.b.fill(0, first * 4, (first + count) * 4);
      else k.live.b.set(k.b.subarray(first * 4, (first + count) * 4), first * 4);
      k.batch.touch(first, count);
    },
    setColours(p) {
      p.flats.forEach((c, i) => pal.uPal.value[i]?.set(...c));
      dim = p.dim;
      const to = { uFace: p.face, uSide: p.side, uSeam: p.seam, uDoneFace: p.studiedFace, uDoneSide: p.studiedSide, uDoneSeam: p.studiedSeam, uTab: p.tab, uInk: p.ink, uMat: p.flats[0]! };
      for (const k of Object.keys(to) as (keyof typeof to)[]) paint[k].value.copy(vec3(to[k]));
    },
    draw({ camera, view, loose, open, fade, clip: [top, bottom] }) {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const now = `${view.w} ${view.h} ${ratio}`;
      if (now !== size) {
        size = now;
        renderer.setPixelRatio(ratio);
        renderer.setSize(view.w, view.h, false);
      }
      const p = poseOf(camera, view);
      lens.aspect = view.w / view.h;
      lens.near = p.dist * 0.3;
      lens.far = p.dist * 2.5;
      lens.updateProjectionMatrix();
      lens.position.set(camera.x, p.dist * p.cos, camera.z + p.dist * p.sin);
      lens.rotation.set(-Math.atan2(p.cos, p.sin), 0, 0);
      lens.updateMatrixWorld();
      thick.value = thickOf(camera.ppu);
      lamp.uDim.value = dim;
      lamp.uLamp.value.set(view.w * 0.5, view.h * 0.54, view.w * 0.62, view.h * 0.72).multiplyScalar(ratio);
      shared.uOpen.value = open;
      shared.uFade.value = fade;
      clip.value.set((view.h - bottom) * ratio, (view.h - top) * ratio);
      marks.set(loose.marks);
      tray.set(loose.tray);
      hand.set(loose.hand);
      renderer.render(scene, lens);
    },
    dispose() {
      for (const b of all) b.reset();
      for (const m of materials) m.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
