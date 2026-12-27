// Which names are on the table is a matter of place; how they come and go is a matter of time, never of zoom.
import type { Table } from "./table/table";
import { subjectAt } from "./view/aim";
import type { Camera } from "./view/camera";
import { FACE_PPU, PARTS_PPU } from "./view/labels";

/** a name comes in over this time, wherever the camera is by then */
const NAME_MS = 130;
/** names that are there stay a little below the scale they came in at, so they do not flicker around it */
const KEEP = 0.95;

/** A share between 0 and 1 on its way to where it should be. */
export class Fade {
  now = 0;
  to = 0;
  constructor(private ms: number) {}
  /** true while there is more to come */
  step(dt: number, snap: boolean): boolean {
    const gap = this.to - this.now;
    const step = snap ? 1 : dt / this.ms;
    this.now = Math.abs(gap) <= step ? this.to : this.now + Math.sign(gap) * step;
    return this.now !== this.to;
  }
}

export class Names {
  /** the one in the middle of the view, once it is close enough; further off the open one */
  inner: string | null = null;
  parts = new Fade(NAME_MS);
  faces = new Fade(NAME_MS);

  /** The subject in the middle; the one before it stays until the middle is well past its edge. */
  private centre(open: string | null, t: Table, c: Camera): string | null {
    if (c.ppu < PARTS_PPU * (this.parts.to ? KEEP : 1)) return open;
    const r = t.subjects.find((s) => s.id === this.inner)?.rect;
    const past = 48 / c.ppu;
    if (r && c.x > r.x - past && c.x < r.x + r.w + past && c.z > r.z - past && c.z < r.z + r.d + past) return this.inner;
    return subjectAt(t, c)?.id ?? open;
  }

  /** `flying`: on the way to a place, the ones passed over are not looked at */
  step(dt: number, snap: boolean, open: string | null, table: Table, camera: Camera, flying = false): boolean {
    const inner = flying ? (open ?? this.inner) : this.centre(open, table, camera);
    if (inner && inner !== this.inner) {
      this.inner = inner;
      this.parts.now = this.faces.now = 0;
    }
    this.parts.to = inner && (open || camera.ppu >= PARTS_PPU * (this.parts.to ? KEEP : 1)) ? 1 : 0;
    this.faces.to = inner && camera.ppu >= FACE_PPU * (this.faces.to ? KEEP : 1) ? 1 : 0;
    const more = this.parts.step(dt, snap);
    return this.faces.step(dt, snap) || more;
  }
}
