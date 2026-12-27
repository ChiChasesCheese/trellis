import structure from "virtual:lab-structure";
import type { Lang } from "../../../contract";
import { useL } from "../../kernel/hooks";
import type { Shelf } from "../../kernel/recipe";
import { Source } from "../Source";
import { crossings, isPart, kb } from "./crossings";
import { useSizes } from "./useSizes";
import "./table.css";

/** Who imports whom, counted from the source when the page was built. The framed square is the rule. */
export function Table({ lang, shelf }: { lang: Lang; shelf: Shelf }) {
  const l = useL();
  const sizes = useSizes();
  const { units, uses, quotes, limit } = structure;
  const parts = units.filter(isPart);
  const GROUPS: Record<string, string> = { maps: l("地图", "Map"), cards: l("读法", "Reader"), companions: l("旁边", "Beside"), homes: l("首页", "Home"), looks: l("外观", "Look") };
  const BLOCKS: Record<string, string> = { app: l("正式网站", "Live site"), kernel: l("合同", "Contract"), ui: l("公用界面", "Shared UI"), making: l("这一页", "This page"), shelf: l("零件架", "Shelf"), shell: l("外壳", "Shell") };
  const byUnit = new Map<string, string>(Object.entries({ maps: shelf.parts.map, cards: shelf.parts.card, companions: shelf.parts.companion, homes: shelf.parts.home, looks: shelf.looks }).flatMap(([g, ps]) => ps.map((p) => [`${g}/${p.id}`, p.name[lang]] as const)));
  const name = (u: string) => BLOCKS[u] ?? byUnit.get(u) ?? u.split("/")[1] ?? u;
  const group = (u: string) => GROUPS[u.split("/")[0]!];
  const edge = (u: string) => (u === parts[0] ? " is-first" : "") + (u === parts.at(-1) ? " is-last" : "");
  const most = Math.max(1, ...Object.values(sizes?.own ?? {}));
  const count = parts.filter((u) => u.includes("/")).length;
  const n = crossings(structure);
  const rows = units.filter((u) => uses[u]);
  return (
    <section class="making-sec">
      <h2>{l("零件之间互不引用", "No part knows another")}</h2>
      <p class="making-lead">
        {l(
          `一行引用了哪些列，格子里是 import 的条数，构建时从源码里数出来。框里除了对角线（自己的文件）都该空着：${count} 个零件之间现在有 ${n} 处引用。这条规则是一个测试，谁破了，构建就不通过。`,
          `Each row shows which columns it imports; a cell is the number of import statements, counted from the source at build time. Inside the frame everything but the diagonal (a part's own files) should be empty: between ${count} parts there are ${n} imports now. The rule is a test, and breaking it fails the build.`,
        )}
      </p>
      <div class="making-who">
      <div class="making-scroll" tabIndex={0} role="region" aria-label={l("引用表", "Import table")}>
        <table class="making-table">
          <thead>
            <tr>
              <th scope="col"><span class="sr">{l("谁在引用", "Importer")}</span></th>
              {units.map((u) => (
                <th key={u} scope="col" class={isPart(u) ? edge(u) : ""}>
                  <span>{name(u)}</span>
                </th>
              ))}
              {sizes && <th scope="col" class="making-size">{l("选中才下载，kB", "Loaded when chosen, kB")}</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a} class={isPart(a) ? edge(a) : ""}>
                <th scope="row">
                  {group(a) && <small>{group(a)}</small>}
                  {name(a)}
                </th>
                {units.map((b) => {
                  const c = uses[a]?.[b] ?? 0;
                  return (
                    <td key={b} class={(isPart(a) && isPart(b) ? "is-part" : "") + (isPart(b) ? edge(b) : "") + (a === b ? " is-own" : "")} style={c && a !== b ? { "--n": Math.min(1, 0.25 + c / 16) } : undefined}>
                      {c || null}
                    </td>
                  );
                })}
                {sizes && (
                  <td class="making-size">
                    {sizes.own[a] !== undefined && (
                      <>
                        <i style={{ width: `${(sizes.own[a]! / most) * 64}px` }} />
                        {kb(sizes.own[a]!)}
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
        <div class="making-rule">
          <p><Source file={quotes.rule.file} line={quotes.rule.line} /></p>
          <pre>{quotes.rule.code}</pre>
        </div>
      </div>
      {sizes && (
        <p class="making-lead">
          {l(
            `大小是 gzip 之后的 JS 和 CSS，只算零件自己的文件。打开外壳要 ${kb(sizes.start)} kB，这里还没有设上限。正式网站的首屏有：JS 超过 ${limit} kB，CI 就不放行。`,
            `Sizes are gzipped JS and CSS, a part's own files only. Opening the shell takes ${kb(sizes.start)} kB, and nothing limits that yet. The live site's first page has a limit: CI refuses more than ${limit} kB of JS.`,
          )}
        </p>
      )}
    </section>
  );
}
