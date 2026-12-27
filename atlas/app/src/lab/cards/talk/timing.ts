// How long an answer should take to say, and which part of it the speaker should be in by now.

/** Spoken Chinese runs near four characters a second, and a spoken answer is about half of what is written on the card. */
export function targetOf(answer: string): number {
  const said = answer
    .replace(/<details[\s\S]*?<\/details>|```[\s\S]*?```|<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>|[*`|#>-]/g, "")
    .replace(/\s+/g, "").length;
  return Math.min(150, Math.max(40, Math.round(said / 8 / 10) * 10)) * 1000;
}

export type Part = 0 | 1 | 2;
/** the point first, then how it works, then what it costs */
export const PARTS = [0.15, 0.6, 0.25] as const;

/** share: how much of the measure is filled, never past its end. over: the time to stop has come */
export function paceAt(ms: number, target: number): { share: number; part: Part; over: boolean } {
  const share = Math.min(1, Math.max(0, ms / target));
  return { share, part: share < PARTS[0] ? 0 : share < PARTS[0] + PARTS[1] ? 1 : 2, over: ms >= target };
}

export const clock = (ms: number): string => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
