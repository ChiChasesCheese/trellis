// Sentences the page says more than once, kept out of the markup. `l` is the kernel's ("中文", "English") picker.
import type { Leg } from "./planning";

export type L = (zh: string, en: string) => string;
/** A title without its glosses: 「日志（journal）」 is 「日志」. For places too narrow for the whole name, so that none is ever
 * cut inside a bracket. `f(x)` keeps its own. */
export const short = (title: string): string => title.replace(/（[^（）]*）|(?<=[\s\u3400-\u9fff])\([^()]*\)/g, "").replace(/\s+/g, " ").trim() || title;

const pct = (x: number) => `${Math.round(x * 100)}%`;
const many = (n: number, one: string, more = one + "s") => `${n} ${n === 1 ? one : more}`;

/** one topic by name, and how many there are with it */
const rest = (name: string, n: number) => `「${short(name)}」${n > 1 ? `等 ${n} 个主题` : ""}`;
const restEn = (name: string, n: number) => `“${short(name)}”${n > 1 ? ` and ${n - 1} more` : ""}`;

export function reason(l: L, { why: w }: Leg): string {
  if (!w) return "";
  switch (w.k) {
    case "stumbled":
      return l(`上次有 ${w.n} 张没讲上来。`, `Last time ${many(w.n, "card")} did not come back to you.`);
    case "weak":
      if (w.bearing && w.opens) return l(`只记住 ${pct(w.hold)}，${rest(w.opens, w.bearing)}靠它。`, `Only ${pct(w.hold)} kept, and ${restEn(w.opens, w.bearing)} ${w.bearing > 1 ? "rest" : "rests"} on it.`);
      return l(`只记住 ${pct(w.hold)}。`, `Only ${pct(w.hold)} kept.`);
    case "thin":
      return l(`学过，但记得不牢：${pct(w.hold)}。`, `Studied, but thinly kept: ${pct(w.hold)}.`);
    case "after":
      return l(`接着「${w.title}」往下讲。`, `Follows on from “${w.title}”.`);
    case "half":
      return l(`学了一半：${w.of} 张里的 ${w.seen} 张。`, `Half done: ${w.seen} of ${many(w.of, "card")}.`);
    case "ready":
      if (w.bearing && w.opens) return l(`可以开始了，学会它能打开${rest(w.opens, w.bearing)}。`, `Ready to start, and it opens ${restEn(w.opens, w.bearing)}.`);
      return w.core ? l("可以开始了，是这个学科的核心。", "Ready to start, and core to the subject.") : l("先修都齐了，可以直接读。", "Its prerequisites are in place.");
  }
}

const DAY = 86400_000;
const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);
export function ago(l: L, at: number, now: number): string {
  const days = Math.round((midnight(now) - midnight(at)) / DAY);
  if (days <= 0) return now - at < 3600_000 ? l("刚才", "just now") : l("今天", "today");
  if (days === 1) return l("昨天", "yesterday");
  return days < 30 ? l(`${days} 天前`, `${days} days ago`) : l(`${Math.round(days / 30)} 个月前`, `${many(Math.round(days / 30), "month")} ago`);
}

export function length(l: L, ms: number): string {
  const s = Math.round(ms / 1000);
  const [m, r] = [Math.floor(s / 60), s % 60];
  return m ? l(`${m} 分${r ? ` ${r} 秒` : "钟"}`, `${m} min${r ? ` ${r} s` : ""}`) : l(`${r} 秒`, `${r} s`);
}
