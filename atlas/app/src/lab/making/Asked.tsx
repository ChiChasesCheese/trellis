import { useL } from "../kernel/hooks";
import { Source } from "./Source";

const LAB = "atlas/app/src/lab/";

/** The owner's demands, and the place in the repository where each one ended up. */
export function Asked() {
  const l = useL();
  const rows = [
    {
      asked: l("只是在罗列，学习体验差，设计保守。", "It only lists things. Learning with it is poor and the design is conservative."),
      became: l("地图和卡片成了同一处的两种看法，按 M 来回。所有移动都经过一个函数。", "The map and the card became two views of one place, and M goes between them. Every move passes through one function."),
      files: [LAB + "kernel/place.ts"],
    },
    {
      asked: l("键盘操作达不到正式产品的水平。", "The keyboard is not at production level."),
      became: l("每个动作只登记一次。按键、搜索面板、快捷键表和按钮上的提示都从那里读。", "Each action is registered once. Keys, the palette, the shortcut sheet and the hints on buttons all read from there."),
      files: [LAB + "kernel/commands.ts"],
    },
    {
      asked: l("多试几个方向，零件要能拼、能换，我看着选。", "Try several directions, with parts that can be assembled and swapped. I will choose by eye."),
      became: l("一份合同，每个位置几种零件。在整个网站里按 X 就能换。", "One contract and several parts for each place. X swaps them anywhere on the site."),
      files: [LAB + "kernel/protocol.ts", LAB + "shelf.ts"],
    },
    {
      asked: l("每张卡要能单独看懂。先给我看样张。", "Each card must stand on its own. Show me samples first."),
      became: l("一个脚本找出先用后教的术语，另一个把样卡排成一页，看过再批量写。", "One script finds terms used before they are taught. Another lays out sample cards on a page, to be seen before the rest are written."),
      files: ["scripts/term_order.py", "scripts/card_gallery.py"],
    },
  ];
  return (
    <section class="making-sec">
      <h2>{l("提了什么要求，落在哪里", "What was asked, and where it went")}</h2>
      <p class="making-lead">{l("左边是站长的要求，经过转述和缩短。", "On the left, the owner's requests, paraphrased and shortened.")}</p>
      <dl class="making-asked">
        {rows.map((r) => (
          <div key={r.files[0]}>
            <dt>{r.asked}</dt>
            <dd>
              <p>{r.became}</p>
              <p>{r.files.map((f) => <Source key={f} file={f} />)}</p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
