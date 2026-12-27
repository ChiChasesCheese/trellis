// Which names are on the table is a matter of place; how they come and go is a matter of time, never of zoom.
import type { Table } from "./table/table";
import { subjectAt } from "./view/aim";
import type { Camera } from "./view/camera";
import { FACE_PPU, PARTS_PPU } from "./view/labels";

/** a name comes in over this time, wherever the camera is by then */
const NAME_MS = 130;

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
  /** the open subject, or on the whole table the one in the middle of the view, once it is close enough */
  inner: string | null = null;
  parts = new Fade(NAME_MS);
  faces = new Fade(NAME_MS);

  step(dt: number, snap: boolean, open: string | null, table: Table, camera: Camera): boolean {
    const inner = open ?? (camera.ppu >= PARTS_PPU ? (subjectAt(table, camera)?.id ?? null) : null);
    if (inner && inner !== this.inner) {
      this.inner = inner;
      this.parts.now = this.faces.now = 0;
    }
    this.parts.to = inner ? 1 : 0;
    this.faces.to = inner && camera.ppu >= FACE_PPU ? 1 : 0;
    const more = this.parts.step(dt, snap);
    return this.faces.step(dt, snap) || more;
  }
}
