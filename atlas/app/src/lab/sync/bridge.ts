import type { Mark } from "./marks";

export type Skip = "today" | "newer" | "suspended" | "buried" | "missing";
export interface Row {
  id: string;
  g: number;
  skip: Skip | null;
  /** Anki has never shown it: writing it starts its reviews */
  new: boolean;
}
export interface Done {
  rows: Row[];
  written: string[];
  failed: string[];
  sent: boolean;
}
export type Up = "none" | "asleep" | "up";

async function ask<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(`/api/anki${path}`, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok || !r.headers.get("Content-Type")?.includes("json")) throw new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? String(r.status));
  return (await r.json()) as T;
}
/** none: this page was not served by `trellis atlas-serve` */
export const look = (): Promise<Up> => ask<{ bridge?: number; anki?: boolean }>("").then((x) => (x.bridge !== 1 ? "none" : x.anki ? "up" : "asleep"), () => "none");
export const wake = () => ask("/open", {});
export const preview = (marks: Mark[]) => ask<{ rows: Row[] }>("/preview", { marks });
export const apply = (marks: Mark[], fresh: boolean) => ask<Done>("/apply", { marks, new: fresh });
