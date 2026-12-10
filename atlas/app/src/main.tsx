import { render } from "preact";
import { App } from "./App";
import { createLoader, resolveSource } from "./loader";
import { keepLinksOnProxy, onProxy } from "./translate";

const loader = createLoader(resolveSource(location.search, location.href));
// on Google's translation proxy the app's own links must not resolve against the <base> it adds
if (onProxy(location.hostname)) keepLinksOnProxy();
render(<App loader={loader} />, document.getElementById("app")!);
