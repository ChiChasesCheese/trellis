import { useL } from "../../kernel/hooks";
import { hrefOf, type Place } from "../../kernel/place";
import { Key } from "../../ui/Key";
import { Source } from "../Source";
import { literal, type Trip } from "./trace";

/** The last move as the call it was: what went into the state machine, what came out, and the address of it. */
export function Step({ trip, place }: { trip: Trip | null; place: Place }) {
  const l = useL();
  return (
    <div class="making-step">
      <p>
        <Source file="atlas/app/src/lab/kernel/place.ts" />
        <span>{!trip ? l("起点", "The start") : trip.key ? <Key of={trip.key} /> : l("零件报告的", "Reported by the part")}</span>
      </p>
      <pre tabIndex={0} aria-label={l("上一步", "The last move")}>
        {trip ? `step(${literal(trip.from)},\n     ${literal(trip.move)})\n` : `parsePlace(${literal(hrefOf(place))})\n`}
        <b>{`= ${literal(trip?.to ?? place)}`}</b>
        {`\n${hrefOf(place)}`}
      </pre>
    </div>
  );
}
