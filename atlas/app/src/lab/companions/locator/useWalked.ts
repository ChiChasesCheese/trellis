import { useMemo } from "preact/hooks";
import { useLog } from "../../kernel/hooks";

/** Leaves of this subject read lately, the latest first, without the one being read. */
export function useWalked(domain: string, node: string): string[] {
  const { recent } = useLog();
  return useMemo(() => recent.filter((r) => r.domain === domain && r.node !== node).map((r) => r.node), [recent, domain, node]);
}
