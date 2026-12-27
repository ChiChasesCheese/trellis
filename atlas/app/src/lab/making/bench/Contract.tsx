import structure from "virtual:lab-structure";
import { useL } from "../../kernel/hooks";
import type { CardProps, MapProps } from "../../kernel/protocol";
import { Source } from "../Source";
import { valueText } from "./trace";
import type { Calls } from "./useBench";

/** The contract as it stands in the source, each member followed by what it holds at this moment. */
export function Contract({ map, card, calls }: { map: MapProps | null; card: CardProps | null; calls: Calls }) {
  const l = useL();
  const reading = map?.active === false;
  const props: Readonly<Record<string, unknown>> = Object.fromEntries(Object.entries((reading ? card : map) ?? {}));
  return (
    <div class="making-contract" role="group" aria-label={l("合同", "The contract")}>
      <p>
        <Source file="atlas/app/src/lab/kernel/protocol.ts" />
      </p>
      {(reading ? (["CardProps", "CardHandle"] as const) : (["MapProps", "MapHandle"] as const)).map((name) => (
        <div key={name}>
          <code class="making-line">{`interface ${name} {`}</code>
          {structure.contract[name].map((m, i) => {
            const value = m.name && (calls.text[m.name] ?? valueText(props[m.name]));
            return m.name ? (
              <div key={i} class={`making-member${calls.last === m.name ? " is-last" : ""}`}>
                <code>{m.code}</code>
                {value && <code class="making-value">{value}</code>}
              </div>
            ) : (
              <code key={i} class="making-line making-note">{m.code}</code>
            );
          })}
          <code class="making-line">{"}"}</code>
        </div>
      ))}
    </div>
  );
}
