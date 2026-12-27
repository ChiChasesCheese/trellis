import type { Structure } from "../structure";

/** Parts, and this page, which is held to the same rule. */
export const isPart = (unit: string): boolean => unit.includes("/") || unit === "making";

/** Imports from one part to another: the number the rule keeps at zero. */
export const crossings = ({ units, uses }: Pick<Structure, "units" | "uses">): number =>
  units.filter(isPart).reduce((n, a) => n + units.filter((b) => isPart(b) && b !== a).reduce((m, b) => m + (uses[a]?.[b] ?? 0), 0), 0);

export const kb = (bytes: number): string => (bytes / 1024).toFixed(1);
