"""The lower half of a test card's back: the card's place among its neighbours (图谱) and the source card in full (原卡). They follow
the source cards, which are edited later, so every back can be written again."""
from __future__ import annotations

import html
import re
from typing import Callable

from trellis.anki import invoke, notes_info

from ..inputs import sources as source_inputs
from ..model.backs import GRAPH_CSS, graph_block, lc_number, plain, some
from .bank import RECOG_MODELS, SETS, AlgorithmTree, records


def tree_back(card: dict) -> str:
    """The recognition back's lower half: the problem's place on the algorithm tree (图谱), then its own card."""
    return graph_block(card.get("graph", []), None) + f'{card["front"]}<hr>{card["back"]}'


def with_graph(tree: dict[str, dict], algorithm: AlgorithmTree) -> dict[str, dict]:
    """Each tree card gets its pattern (the leaf's path) and the other problems of that leaf, in the leaf's order."""
    by_slug = {c["slug"]: c for c in tree.values()}
    name = {c["slug"]: html.escape(plain(re.sub(r'<span class="meta">.*?</span>', "", c["front"].split("</p>")[0], flags=re.S),
            60)) for c in tree.values()}
    for leaves in algorithm.lists:
        for leaf in leaves:
            here = [s for s in leaf.problems if s in by_slug]
            for s in here:
                others = [name[x] for x in here if x != s]
                by_slug[s]["graph"] = [("套路", [html.escape(" › ".join(leaf.path))]), ("同套路", some(others, 4, "题"))]
    return tree


def refresh_recog(algorithm: AlgorithmTree, call: Callable = invoke) -> int:
    """Copy each problem's tree card onto the back of its recognition question again (the tree card may have changed)."""
    tree = with_graph(source_inputs.tree_cards(call), algorithm)
    for name in RECOG_MODELS:   # the 图谱 block's styling, once
        css = call("modelStyling", modelName=name)["css"]
        if GRAPH_CSS not in css:
            mark = css.find("/* ---- test decks: where the card sits")
            call("updateModelStyling", model={"name": name, "css": (css[:mark] if mark >= 0 else css).rstrip() + "\n" + GRAPH_CSS})
    nids = call("findNotes", query="tag:recog")   # wherever they sit: sprint decks borrow them
    changed, missing = 0, []
    for n in notes_info(nids, call):
        if "Full" not in n["fields"]:
            continue
        title = plain(n["fields"]["Question"]["value"], 60)
        card = tree.get(lc_number(title))
        if not card:
            missing.append(title[:40])
            continue
        want = tree_back(card)
        if n["fields"]["Full"]["value"] != want:
            call("updateNoteFields", note={"id": n["noteId"], "fields": {"Full": want}})
            changed += 1
    print(f"{len(nids)} recognition questions; {changed} backs updated; {len(missing)} with no tree card yet")
    for t in missing:
        print("  no card:", t)
    if changed:
        call("sync")
    return 0


def _name(s: dict, titles: dict[str, str]) -> str:
    """A neighbour's name in the 图谱 block: the title of its test question once it has one, else its own first sentence."""
    if s["id"] in titles:
        return titles[s["id"]]
    text = plain(re.sub(r'<span class="meta">.*?</span>', "", s["front"], flags=re.S), 400)
    m = re.match(r".{6,60}?[？?。；]", text)
    return m.group(0) if m else text[:60]


def source_back(s: dict, group: list[dict], titles: dict[str, str]) -> str:
    """A source card's back: its place and its neighbours' names (the source cards that share its deck), then the card."""
    others = [html.escape(_name(x, titles)) for x in group if x["id"] != s["id"]]
    return graph_block([("位置", [html.escape(s["crumb"] or s["deck"])]), ("同组", some(others, 4, "张"))]) + \
        f'{s["front"]}<hr>{s["back"]}'


def neighbours(src: list[dict]) -> dict[str, list[dict]]:
    """The source cards by the deck they sit in."""
    by: dict[str, list[dict]] = {}
    for s in src:
        by.setdefault(s["deck"], []).append(s)
    return by


def done(kind: str) -> dict[str, dict]:
    """The questions already imported, by the id of their source card."""
    return {q["source"]: q for q in records(SETS[kind].questions)}


def refresh_sources(kind: str, src: list[dict], call: Callable = invoke) -> int:
    by_id, groups, have = {s["id"]: s for s in src}, neighbours(src), done(kind)
    titles = {k: v["title"] for k, v in have.items()}
    changed, gone = 0, 0
    notes = {n["noteId"]: n for n in notes_info([q["note"] for q in have.values()], call)}
    for source, q in have.items():
        n, s = notes.get(q["note"]), by_id.get(source)
        if not n:
            continue
        if not s:
            gone += 1
            continue
        want = source_back(s, groups[s["deck"]], titles)
        if n["fields"]["Full"]["value"] != want:
            call("updateNoteFields", note={"id": n["noteId"], "fields": {"Full": want}})
            changed += 1
    print(f"{kind}: {len(have)} questions; {changed} backs updated; {gone} whose source card is gone or suspended")
    if changed:
        call("sync")
    return 0
