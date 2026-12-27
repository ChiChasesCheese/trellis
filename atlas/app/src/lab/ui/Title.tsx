import { runs } from "./face";

/** A title with its code words set as code: "`map` 与 `as_completed`" */
export const Title = ({ of }: { of: string }) => <>{runs(of).map((r, i) => (r.code ? <code key={i}>{r.text}</code> : r.text))}</>;
