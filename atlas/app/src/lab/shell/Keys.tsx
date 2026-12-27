import { useEffect, useState } from "preact/hooks";
import type { Command } from "../kernel/commands";
import { useKernel, useL, useLog } from "../kernel/hooks";
import { Key } from "../ui/Key";
import type { OverlayProps } from "./Overlays";
import { Sheet } from "./Sheet";

/** The keys that work right now, drawn from the same registry that runs them. Press one and see it answer. */
export function Keys({ place, setLayer }: OverlayProps) {
  const { commands, journal, lang } = useKernel();
  const l = useL();
  const { prefs } = useLog();
  const [, redraw] = useState(0);
  useEffect(() => commands.subscribe(() => redraw((n) => n + 1)), [commands]);
  const live = commands.live(place).filter((c) => c.keys?.length && !c.quiet);
  const GROUPS: [Command["group"], string][] = [["read", l("读", "Read")], ["map", l("地图", "Map")], ["go", l("去哪里", "Go")], ["local", l("我的", "Mine")], ["view", l("界面", "View")]];
  return (
    <Sheet title={l("快捷键", "Keyboard shortcuts")} onClose={() => setLayer(null)}>
      {GROUPS.map(([g, name]) => {
        const cs = live.filter((c) => c.group === g);
        return cs.length ? (
          <section key={g}>
            <h3>{name}</h3>
            <ul class="keylist">
              {cs.map((c) => (
                <li key={c.id}>{c.name[lang]}<Key of={c.keys![0]!} /></li>
              ))}
              {g === "read" && <li>{l("第 1 到 9 张", "Cards 1 to 9")}<span class="keys" aria-hidden="true"><kbd>1</kbd><kbd>9</kbd></span></li>}
              {g === "map" && <li>{l("在地图上走", "Walk the map")}<span class="keys" aria-hidden="true"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></span></li>}
            </ul>
          </section>
        ) : null;
      })}
      <section>
        <h3>{l("习惯", "Habits")}</h3>
        <label class="pref">
          <input type="checkbox" checked={prefs.chars} onChange={(e) => journal.pref("chars", e.currentTarget.checked)} />
          <span>{l("单个字母也当快捷键。用读屏软件或语音输入时可以关掉，⌘K 和 Esc 不受影响。", "Single letters are shortcuts. Turn this off with a screen reader or voice control; ⌘K and Esc still work.")}</span>
        </label>
        <label class="pref">
          <input type="checkbox" checked={prefs.open} onChange={(e) => journal.pref("open", e.currentTarget.checked)} />
          <span>{l("答案一开始就展开。只想快速看看内容时用。", "Answers start open, for a quick look around.")}</span>
        </label>
      </section>
    </Sheet>
  );
}
