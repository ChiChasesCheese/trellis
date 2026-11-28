import { render } from "preact";
import { App } from "./App";
import { createLoader, resolveSource } from "./loader";

const loader = createLoader(resolveSource(location.search, location.href));
render(<App loader={loader} />, document.getElementById("app")!);
