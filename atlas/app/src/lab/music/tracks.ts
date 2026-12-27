import type { Words } from "../kernel/protocol";

/** Music to try beside the reading. Every one may be used on a public page; the files are the authors' own, made smaller. */
export interface Track {
  id: string;
  title: string;
  by: string;
  page: string;
  licence: "CC0" | "CC BY 4.0";
  feel: Words;
  /** what was done to the file, when it is more than a smaller format */
  cut?: Words;
}
export const TRACKS: Track[] = [
  { id: "pure-raceway", title: "Pure Raceway", by: "MintoDog", page: "https://opengameart.org/content/pure-raceway", licence: "CC0", feel: { zh: "赛车合成器，每分钟 160 拍", en: "Racing synth, 160 BPM" } },
  { id: "neon-sign-circuit", title: "Neon Sign Circuit", by: "MintoDog", page: "https://opengameart.org/content/neon-sign-circuit", licence: "CC0", feel: { zh: "赛车 techno，每分钟 145 拍", en: "Racing techno, 145 BPM" } },
  { id: "diamond-race", title: "Diamond Race", by: "iamoneabe", page: "https://opengameart.org/content/diamond-race", licence: "CC0", feel: { zh: "低音重，每分钟 120 拍", en: "Heavy bass, 120 BPM" }, cut: { zh: "截取前 64 小节", en: "first 64 bars" } },
  { id: "midnight-cruiser", title: "Midnight Cruiser", by: "Zane Little Music", page: "https://opengameart.org/content/midnight-cruiser", licence: "CC0", feel: { zh: "复古放克，夜里兜风", en: "Retro funk for a night drive" } },
  { id: "drift", title: "Drift", by: "1000 Handz", page: "https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-melodic-rap-instrumentals/drift-3/", licence: "CC BY 4.0", feel: { zh: "说唱伴奏", en: "Rap instrumental" } },
];
declare const __LAB_MUSIC__: string[];
/** The files this build has: `public/lab-music/<id>.m4a`. Without any there is no music button at all. */
export const HERE: Track[] = TRACKS.filter((t) => __LAB_MUSIC__.includes(t.id));
