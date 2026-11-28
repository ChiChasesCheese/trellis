import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { Site } from "./contract";
import type { Loader } from "./loader";

export interface Ctx {
  loader: Loader;
  site: Site;
  external: boolean;
}

export const AppCtx = createContext<Ctx | null>(null);
export const useApp = (): Ctx => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("AppCtx missing");
  return c;
};
