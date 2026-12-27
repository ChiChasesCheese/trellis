"""The note types outside Anki, for a render check: each format as a page per side, and a page that plays both sides like a client."""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

from planner.quick.cards import all_cards
from planner.quick.fields import fields
from planner.quick.templates import MODELS, css, templates


def substitute(tmpl: str, vals: dict[str, str], back: bool) -> str:
    section = re.compile(r"\{\{([#^])(\w+)\}\}(.*?)\{\{/\2\}\}", re.S)
    while section.search(tmpl):  # sections of other fields nest: resolve the outer ones until none is left
        tmpl = section.sub(lambda m: m.group(3) if bool(vals.get(m.group(2))) == (m.group(1) == "#") else "", tmpl)

    def rep(m):
        key = m.group(1)
        if key.startswith("cloze:"):
            show = r'<span class="cloze">\1</span>' if back else '<span class="cloze">[...]</span>'
            return re.sub(r"\{\{c1::(.*?)\}\}", show, vals[key[6:]])
        return vals.get(key, "")
    return re.sub(r"\{\{([^#^/}][^}]*)\}\}", rep, tmpl)


SIM = """<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html{background:#fbfbfb}%s</style></head><body class="card"><div id="qa"></div>
<script>
var SIDES = %s, side = "", flips = 0;
function put(name) {  // what a client does: replace the card's markup, then run its scripts
  side = name; var qa = document.getElementById("qa"); qa.innerHTML = SIDES[name];
  var old = qa.querySelectorAll("script");
  for (var i = 0; i < old.length; i++) { var n = document.createElement("script"); n.text = old[i].text; old[i].parentNode.replaceChild(n, old[i]); }
}
function turn() { if (side === "front") { flips++; put("back"); } }
if (location.hash !== "#mobile") { window.pycmd = function (c) { if (c === "ans") { turn(); } }; }
// AnkiMobile's rule, as its manual states it: a tap shows the answer unless it lands on a link, a button, an element with onclick, or one of class tappable
document.addEventListener("click", function (e) {
  if (location.hash !== "#mobile") { return; }
  var t = e.target;
  if (!(t.tagName === "A" || t.tagName === "BUTTON" || t.onclick || t.classList.contains("tappable"))) { turn(); }
});
put("front");
</script></body></html>"""


def pages(out: Path) -> None:
    """Per format, two cards: each side as a page, and a page that plays both sides the way a client does
    (add #mobile for AnkiMobile's tap rule)."""
    cards, _ = all_cards(verified_only=False)
    out.mkdir(parents=True, exist_ok=True)
    seen = Counter()
    sides = templates()
    for c in cards:
        if seen[c["fmt"]] >= 2 or (seen[c["fmt"]] == 1 and not c.get("more")):  # the second sample shows an extension line when one exists
            continue
        seen[c["fmt"]] += 1
        key, vals = fields(c, c["_point"])
        v = dict(zip(MODELS[key].fields, vals))
        body = {side: substitute(tmpl, v, side == "back") for side, tmpl in zip(("front", "back"), sides[key])}
        for side, text in body.items():
            page = ('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                    f'<style>html{{background:#fbfbfb}}{css()}</style></head><body class="card">{text}</body></html>')
            (out / f"{c['fmt']}{seen[c['fmt']]}-{side}.html").write_text(page, encoding="utf-8")
        (out / f"{c['fmt']}{seen[c['fmt']]}-sim.html").write_text(SIM % (css(), json.dumps(body, ensure_ascii=False).replace("</",
                "<\\/")), encoding="utf-8")
    print(f"{sum(seen.values()) * 3} pages in {out}")
