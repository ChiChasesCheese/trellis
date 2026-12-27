// The shelf finds the parts by itself: adding one is adding a folder with a `part.ts`, and nothing else changes.
// The small `part.ts` files are read at once (the picker needs their names); what they `load` is a chunk of its own.
import { directions } from "./directions";
import type { Look, Part, Slot } from "./kernel/protocol";
import type { Shelf } from "./kernel/recipe";

const found = <T extends { order: number }>(files: Record<string, unknown>): T[] => (Object.values(files) as T[]).sort((a, b) => a.order - b.order);
const all = found<Part>(import.meta.glob(["./homes/*/part.ts", "./maps/*/part.ts", "./cards/*/part.ts", "./companions/*/part.ts"], { eager: true, import: "default" }));
const on = <S extends Slot>(slot: S) => all.filter((p) => p.slot === slot) as unknown as Part<S>[];

export const shelf: Shelf = {
  parts: { home: on("home"), map: on("map"), card: on("card"), companion: on("companion") },
  looks: found<Look>(import.meta.glob("./looks/*/part.ts", { eager: true, import: "default" })),
  directions,
};
