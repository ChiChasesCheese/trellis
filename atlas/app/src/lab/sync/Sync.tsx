import { useEffect, useState } from "preact/hooks";
import { useKernel, useL, useLog } from "../kernel/hooks";
import type { OverlayProps } from "../shell/Overlays";
import { Sheet } from "../shell/Sheet";
import { apply, look, preview, wake, type Done, type Row, type Skip, type Up } from "./bridge";
import { carry, handed, isHome, waiting, type Mark } from "./marks";
import "./sync.css";

const WHY: Record<Skip, [string, string]> = {
  today: ["今天在 Anki 里已经复习过", "already reviewed in Anki today"],
  newer: ["标过之后又在 Anki 里复习过", "reviewed in Anki since"],
  suspended: ["在 Anki 里是暂停的", "suspended in Anki"],
  buried: ["今天被 Anki 搁置", "buried in Anki today"],
  missing: ["Anki 里没有这张卡", "not in Anki"],
};
const count = <T,>(xs: T[], f: (x: T) => boolean) => xs.filter(f).length;

/** What was marked here becomes a review in Anki. Nothing is written before the reader has seen what it will be. */
export function Sync({ setLayer }: Pick<OverlayProps, "setLayer">) {
  const l = useL();
  const log = useLog();
  const [done, setDone] = useState<Done | null>(null);
  const [marks] = useState(() => waiting(log));
  const here = isHome(location.hostname);
  return (
    <Sheet title={l("同步到 Anki", "Send to Anki")} onClose={() => setLayer(null)}>
      <div class="sync">
        {done ? <After done={done} /> : !marks.length ? (
          <p>{l("没有要同步的。读卡时按「没想起来、一部分、想起来了」，就会记在这里。", "Nothing to send. Mark a card as missed, partly or recalled while reading, and it waits here.")}</p>
        ) : here ? <Here marks={marks} onDone={setDone} onClose={() => setLayer(null)} /> : <Elsewhere marks={marks} />}
        <p class="sync-note">{l("「没想起来」「一部分」「想起来了」在 Anki 里记成重来、困难、良好。下次什么时候复习，仍由 Anki 排。只看过答案、没有标的不算。", "Missed, partly and recalled are answered as Again, Hard and Good. Anki still decides when a card comes back. Cards you only read do not count.")}</p>
      </div>
    </Sheet>
  );
}

function Grades({ marks }: { marks: { g: number }[] }) {
  const l = useL();
  return (
    <ul class="sync-grades">
      {([[1, l("没想起来", "Missed")], [2, l("一部分", "Partly")], [3, l("想起来了", "Recalled")]] as const).map(([g, name]) => (
        <li key={g} data-g={g}><b>{count(marks, (m) => m.g === g)}</b>{name}</li>
      ))}
    </ul>
  );
}

function Here({ marks, onDone, onClose }: { marks: Mark[]; onDone: (d: Done) => void; onClose: () => void }) {
  const l = useL();
  const { journal } = useKernel();
  const [up, setUp] = useState<Up | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState(true);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let live = true;
    let timer = 0;
    const go = async () => {
      const is = await look();
      if (!live) return;
      setUp(is);
      // Anki may be starting: look again until it answers
      if (is === "asleep") return void (timer = window.setTimeout(() => void go(), 2000));
      if (is === "up") await preview(marks).then((x) => live && setRows(x.rows), (e: Error) => live && setError(e.message));
    };
    void go();
    return () => ((live = false), clearTimeout(timer));
  }, [marks, again]);

  if (error)
    return (
      <>
        <p role="alert">{l("没有成功，Anki 说：", "It did not work. Anki says: ")}<q>{error}</q></p>
        <button class="btn" onClick={() => (setError(null), setRows(null), setAgain(again + 1))}>{l("再试一次", "Try again")}</button>
      </>
    );
  if (up === "none")
    return <p>{l("这个网页不是由 Trellis 的本机服务打开的，写不进 Anki。在仓库里运行 ", "This page was not opened by Trellis's own server, so it cannot reach Anki. In the repository run ")}<code>uv run trellis atlas-serve</code>{l("，再刷新。", ", then reload.")}</p>;
  if (up === "asleep")
    return (
      <>
        <Grades marks={marks} />
        <p>{l("Anki 没有打开。", "Anki is not open.")}</p>
        <button class="btn btn--main" onClick={() => void wake().catch((e: Error) => setError(e.message))}>{l("打开 Anki", "Open Anki")}</button>
      </>
    );
  if (!rows) return <p role="status">{l("先把手机上的复习取回来，再对一遍……", "Fetching the reviews from your phone, then comparing…")}</p>;

  const go = rows.filter((r) => !r.skip && (fresh || !r.new));
  const news = count(rows, (r) => !r.skip && r.new);
  const write = () => {
    setBusy(true);
    apply(marks, fresh).then(
      (d) => {
        const keep = new Set([...d.failed, ...d.rows.filter((r) => !r.skip && r.new && !d.written.includes(r.id)).map((r) => r.id)]);
        journal.set(handed(marks, (id) => !keep.has(id)));
        onDone(d);
      },
      (e: Error) => (setBusy(false), setError(e.message)),
    );
  };
  return (
    <>
      {(go.length > 0 || news > 0) && <Grades marks={go} />}
      {news > 0 && (
        <label class="sync-new">
          <input type="checkbox" checked={fresh} onChange={(e) => setFresh(e.currentTarget.checked)} />
          <span>{l(`包括 ${news} 张在 Anki 里还没学过的，写进去以后就开始排复习`, `Include ${news} that Anki has never shown: they start coming up for review`)}</span>
        </label>
      )}
      <Left rows={rows} />
      {go.length || news ? (
        <button class="btn btn--main" disabled={!go.length || busy} aria-busy={busy} onClick={write}>
          {busy ? l("正在写", "Writing") : l(`写进 Anki，${go.length} 张`, `Write ${go.length} into Anki`)}
        </button>
      ) : (
        <button class="btn" onClick={() => (journal.set(handed(marks, () => true)), onClose())}>{l("知道了，不再提醒", "Fine, stop reminding me")}</button>
      )}
    </>
  );
}

function Left({ rows }: { rows: Row[] }) {
  const l = useL();
  const why = (Object.keys(WHY) as Skip[]).map((k) => [k, count(rows, (r) => r.skip === k)] as const).filter(([, n]) => n);
  if (!why.length) return null;
  return (
    <div class="sync-left">
      <p>{l("这些不写：", "Left alone:")}</p>
      <ul>{why.map(([k, n]) => <li key={k}>{l(`${n} 张：${WHY[k][0]}`, `${n} ${WHY[k][1]}`)}</li>)}</ul>
    </div>
  );
}

function After({ done }: { done: Done }) {
  const l = useL();
  return (
    <div role="status">
      <p class="sync-done">{l(`写好了，${done.written.length} 张。`, `${done.written.length} written.`)}</p>
      <p>{done.sent ? l("已经传到 AnkiWeb，手机上的 Anki 同步一下就有。", "Sent to AnkiWeb: sync Anki on your phone to see them.") : l("已经在这台电脑的 Anki 里，但没能传到 AnkiWeb。Anki 下次同步时会带上。", "They are in Anki on this computer but did not reach AnkiWeb. Anki takes them along at its next sync.")}</p>
      {done.failed.length > 0 && <p>{l(`${done.failed.length} 张 Anki 没有接受，还留在这里。`, `Anki refused ${done.failed.length}; they stay here.`)}</p>}
    </div>
  );
}

/** On the public site, or on a phone: the marks travel in a link to the computer where Anki is. */
function Elsewhere({ marks }: { marks: Mark[] }) {
  const l = useL();
  const { toast } = useKernel();
  const link = carry(marks);
  return (
    <>
      <Grades marks={marks} />
      <p>{l("只有装着 Anki 的那台电脑能写进去。先在电脑上运行 ", "Only the computer with Anki on it can write them. On it, first run ")}<code>uv run trellis atlas-serve</code>{l("，再打开这个链接；记录就在链接里，不经过任何服务器。", ", then open this link: the marks are in the link and pass through no server.")}</p>
      <div class="sync-row">
        <a class="btn btn--main" href={link}>{l("就在这台电脑上打开", "Open it on this computer")}</a>
        <button class="btn" onClick={() => void navigator.clipboard?.writeText(link).then(() => toast(l("链接已复制", "Link copied")), () => toast(l("浏览器不允许复制", "The browser refused to copy")))}>{l("复制链接", "Copy the link")}</button>
      </div>
    </>
  );
}

/** In the bar, only while something waits. */
export function SyncButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const l = useL();
  const n = waiting(useLog()).length;
  return n ? (
    <button class="btn btn--sync" aria-expanded={open} onClick={onOpen} title={l("把标过的卡写进 Anki", "Write what you marked into Anki")}>
      {l(`同步 ${n} 张`, `Send ${n}`)}
    </button>
  ) : null;
}
