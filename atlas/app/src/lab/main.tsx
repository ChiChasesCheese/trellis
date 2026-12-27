import { render } from "preact";
import { createLoader, resolveSource } from "../loader";
import { Shell } from "./shell/Shell";

render(<Shell loader={createLoader(resolveSource(location.search, location.href))} />, document.getElementById("app")!);
