// How wide a line of mixed Chinese and English will be, without asking the browser. Slightly generous; CSS clips the rest.
const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/;
const THIN = /[\sil.,:;'|!()[\]jtfr-]/;

export function textWidth(s: string, px: number): number {
  let em = 0;
  for (const ch of s) em += WIDE.test(ch) ? 1 : THIN.test(ch) ? 0.36 : /[A-Z_mwMW@%&]/.test(ch) ? 0.72 : 0.58;
  return em * px;
}
export const linesOf = (s: string, px: number, width: number): number => Math.max(1, Math.ceil((textWidth(s, px) * 1.06) / Math.max(px, width)));
