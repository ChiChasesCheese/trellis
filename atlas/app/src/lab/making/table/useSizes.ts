import { useEffect, useState } from "preact/hooks";
import type { Sizes } from "../structure";

/** Written beside the page by the build; null while loading and on the development server, which has no such file. */
export function useSizes(): Sizes | null {
  const [sizes, set] = useState<Sizes | null>(null);
  useEffect(() => {
    let live = true;
    fetch("./lab-sizes.json")
      .then((r) => (r.ok ? (r.json() as Promise<Sizes>) : null))
      .then(
        (s) => live && set(s),
        () => {},
      );
    return () => {
      live = false;
    };
  }, []);
  return sizes;
}
