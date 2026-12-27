import type { StopMark } from "./stops";
import "./StopNo.css";

/** The number of a stop on a map: the next one filled, those ahead outlined, those behind faint. */
export const StopNo = ({ of }: { of: StopMark }) => <b class={`stop-no is-${of.state}`} aria-hidden="true">{of.n}</b>;
