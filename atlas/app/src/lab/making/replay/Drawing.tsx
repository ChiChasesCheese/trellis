import { useL } from "../../kernel/hooks";
import type { Atlas } from "../../kernel/protocol";
import { CardText } from "../../ui/CardText";
import { drawing } from "./sketch";
import { Pair } from "./Pair";

/** The same drawing in the old and the present spelling, through the real card renderer. */
export function Drawing({ atlas }: { atlas: Atlas }) {
  const l = useL();
  const words = [l("主节点", "Leader"), l("副本", "Replica")] as const;
  const face = (way: "style" | "attribute") => <CardText atlas={atlas} id={`making-${way}`} text={drawing(way, words)} contentLang={atlas.lang} />;
  return <Pair before={face("style")} after={face("attribute")} />;
}
