import { useEffect, useRef, useState } from "preact/hooks";
import { useL } from "../../kernel/hooks";
import { Pair } from "./Pair";

function Phone({ fixed, title, text }: { fixed: boolean; title: string; text: string }) {
  const l = useL();
  const page = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState({ screen: 0, page: 0 });
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const measure = () => setWide({ screen: el.clientWidth, page: el.scrollWidth });
    measure();
    el.scrollLeft = 48; // the old page slides; the present one has nowhere to go
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, [title]);
  return (
    <>
      <div ref={page} class={`making-phone${fixed ? " is-fixed" : ""}`} {...(fixed ? {} : { tabIndex: 0, role: "region", "aria-label": l("原来的页面，可以左右滑动", "The old page, which slides sideways") })}>
        <b><span>{title}</span></b>
        <p>{text}</p>
      </div>
      <small>{l(`屏幕 ${wide.screen} px，页面 ${wide.page} px`, `Screen ${wide.screen} px, page ${wide.page} px`)}</small>
    </>
  );
}

/** Two small screens with the same content, laid out by the old rule and the present one. */
export function Width() {
  const l = useL();
  const title = l("系统设计：复制、主从切换，切换时会丢什么数据，怎么发现", "System design: replication, failover, what is lost on the way and how to notice");
  const text = l("主节点确认写入时，副本可能还没有收到。", "The leader may confirm a write before any replica has it.");
  return <Pair before={<Phone fixed={false} title={title} text={text} />} after={<Phone fixed title={title} text={text} />} />;
}
