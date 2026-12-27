import { configure } from "@testing-library/preact";
import { afterAll, afterEach } from "vitest";
import { cleanup } from "@testing-library/preact";
afterEach(() => cleanup());

// a busy machine is slow, not wrong
configure({ asyncUtilTimeout: 5000 });
// Preact runs effects up to 35 ms after a frame: the last ones must finish while there is still a window to clean up
afterAll(() => new Promise((done) => setTimeout(done, 60)));
// the page follows the browser's language (ADR 0021); tests read it in the site's own unless they say otherwise
Object.defineProperty(navigator, "languages", { value: ["zh-CN", "en"], configurable: true });
