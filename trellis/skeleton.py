"""Skeleton: the YAML mind map that constrains everything else.

Format (skeleton/<domain>.yaml):

    domain: system-design          # slug, used for deck/vault naming
    title: System Design           # display name, Anki root deck
    lang: en                       # language the cards are written in (default zh)
    nodes:
      - id: storage                # dotted ids; children repeat the parent prefix
        title: Storage
        summary: one-liner shown in node notes and LLM prompts
        children:
          - id: storage.replication
            title: Replication
            requires: [consistency.cap]   # cross-tree prerequisite edges

Rules enforced here:
  * ids unique, non-empty, and prefixed by their parent's id
  * list order == study order (no explicit order field to drift)
  * `requires` must reference existing nodes and form no cycle
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

_ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$")


class SkeletonError(ValueError):
    """Raised when a skeleton file violates the format rules."""


@dataclass
class Node:
    id: str
    title: str
    summary: str = ""
    requires: list[str] = field(default_factory=list)
    children: list["Node"] = field(default_factory=list)
    parent: "Node | None" = None
    order: int | None = None  # stable deck ordinal, top-level only
    # Declared part of the Core: what a learner short of time studies first.
    # On a branch it covers the subtree. Bearing finds the rest (ADR 0010).
    core: bool = False

    @property
    def is_leaf(self) -> bool:
        return not self.children

    def path(self) -> list["Node"]:
        """Ancestors from root to self, inclusive."""
        chain: list[Node] = []
        node: Node | None = self
        while node is not None:
            chain.append(node)
            node = node.parent
        return list(reversed(chain))


STUDY_ORDERS = ("core-first", "skeleton")
STUDY_MIXES = ("new-first", "mixed", "reviews-first")


@dataclass
class Study:
    """How this domain is to be studied in Anki (ADR 0010). `order` shapes
    the Sequence and always applies. The other three are the Pace; each is
    optional, and a domain that sets none leaves Anki's options alone."""

    order: str = "core-first"
    mix: str | None = None              # new cards before, among, or after reviews
    new_per_day: int | None = None
    reviews_per_day: int | None = None

    @property
    def sets_pace(self) -> bool:
        return (self.mix, self.new_per_day, self.reviews_per_day) != (None, None, None)


def _parse_study(raw, errors: list[str]) -> Study:
    if raw is None:
        return Study()
    if not isinstance(raw, dict):
        errors.append(f"study must be a mapping, got: {raw!r}")
        return Study()
    unknown = set(raw) - {"order", "mix", "new_per_day", "reviews_per_day"}
    if unknown:
        errors.append(f"study: unknown keys {sorted(unknown)}")
    study = Study()
    order = raw.get("order", study.order)
    if order in STUDY_ORDERS:
        study.order = order
    else:
        errors.append(f"study.order must be one of {STUDY_ORDERS}, got {order!r}")
    mix = raw.get("mix")
    if mix is None or mix in STUDY_MIXES:
        study.mix = mix
    else:
        errors.append(f"study.mix must be one of {STUDY_MIXES}, got {mix!r}")
    for key in ("new_per_day", "reviews_per_day"):
        value = raw.get(key)
        if value is None or (type(value) is int and value >= 0):
            setattr(study, key, value)
        else:
            errors.append(f"study.{key} must be a whole number, 0 or more, got {value!r}")
    return study


@dataclass
class Skeleton:
    domain: str
    title: str
    roots: list[Node]
    by_id: dict[str, Node]
    # The language cards in this domain are written in. A domain studied
    # from a Chinese book is written in Chinese; there is no English
    # original to keep. Terms of art stay English in any language. The
    # learner reviews in Chinese, so a domain is Chinese unless it says `en`.
    lang: str = "zh"
    # The language the cards are shown in, when it differs from the one they are written in: an English domain whose
    # cards all carry a `## zh` translation shows Chinese (`show: zh`, Chi 2026-11-14: everything he studies is Chinese).
    show: str = ""
    # Where this domain's content lives, relative to vault/. A subject sits
    # under domains/, an interview round under interviews/rounds/; the
    # default is the domain slug itself.
    folder: str = ""
    study: Study = field(default_factory=Study)
    # The Anki deck this domain's decks hang under, when it is not a deck of
    # its own: `deck: LeetCode Tops::24 TikTok` files a company list as one
    # more branch of an existing deck, while `title` stays a plain note name
    # (a `::` in it would end up in the MOC's file name).
    deck: str = ""
    # A vault folder of whole-answer cards (one problem each, header `**LC n 名字**`). When set, a problem this
    # domain's cards mention in a 同模式 / 对应 LeetCode line or at the start of a list item opens in place with
    # that problem's short statement and solution.
    examples_from: str = ""
    fold: bool | str = False  # True: answers render as a foldable outline (sections, then bullets); "bullets": only each bullet folds to its head
    fold_code: int = 0  # code blocks longer than this many lines open on a tap; 0 keeps them open
    # More vault folders whose cards and readings this domain also owns: a merged view over other domains' content
    # (their node ids reappear in this skeleton, placed by topic).
    include: list[str] = field(default_factory=list)
    # Anki decks go at most this many levels below the root; deeper nodes file into their ancestor's deck while
    # positions still follow the full tree. 0 = no limit.
    deck_depth: int = 0
    deck_moves: dict[str, str] = field(default_factory=dict)  # node id -> the deck path its subtree files into instead
    # node id -> the deck for the cards attached to that node itself, not to its subtree: a branch's overview cards
    # can be gathered in a deck of their own, to be read through before the detail below each branch.
    own_decks: dict[str, str] = field(default_factory=dict)
    # Levels below a `deck_moves` node that still get a deck of their own; deeper nodes file into the last one.
    # -1 (the default) follows `deck_depth`; 0 files the whole moved subtree into the move's deck.
    deck_move_depth: int = -1
    # This domain's cards reach Anki only through the named domain, which includes them: pushing it would bring back
    # decks that were merged away.
    anki_via: str = ""

    @property
    def root_deck(self) -> str:
        return self.deck or self.title

    def __post_init__(self) -> None:
        if not self.folder:
            self.folder = self.domain

    def leaves(self) -> list[Node]:
        return [n for n in self.walk() if n.is_leaf]

    def walk(self) -> list[Node]:
        """All nodes in study order (depth-first, list order)."""
        out: list[Node] = []

        def visit(node: Node) -> None:
            out.append(node)
            for child in node.children:
                visit(child)

        for root in self.roots:
            visit(root)
        return out

    def deck_name(self, node: Node) -> str:
        """Anki deck path, e.g. 'System Design::04 Storage::Replication'.

        Top-level branches carry a 1-based ordinal so Anki's alphabetical
        deck list follows study order.
        """
        if node.id in self.own_decks:
            return self.own_decks[node.id]
        parts = [self.root_deck]
        path = node.path()
        moved = next((i for i, n in enumerate(path) if n.id in self.deck_moves), None)
        if moved is not None:  # this subtree lives in another deck; below the moved node, the same depth rule applies
            if self.deck_move_depth >= 0:
                tail = path[moved + 1:moved + 1 + self.deck_move_depth]
            else:
                tail = path[moved + 1:self.deck_depth] if self.deck_depth else path[moved + 1:]
            return "::".join([self.deck_moves[path[moved].id], *(n.title for n in tail)])
        if self.deck_depth:
            path = path[: self.deck_depth]
        for n in path:
            if n.parent is None:
                # explicit order pins the deck name across future branch
                # insertions — deck names are identities in Anki
                ordinal = n.order if n.order is not None else self.roots.index(n) + 1
                parts.append(f"{ordinal:02d} {n.title}")
            else:
                parts.append(n.title)
        return "::".join(parts)


def _parse_node(raw: object, parent: Node | None, errors: list[str], free_ids: bool = False) -> Node | None:
    """free_ids: a merged view (a skeleton with `include`) re-hangs other domains' nodes, whose ids keep their old prefix."""
    if not isinstance(raw, dict):
        errors.append(f"node must be a mapping, got: {raw!r}")
        return None
    node_id = raw.get("id")
    title = raw.get("title")
    if not isinstance(node_id, str) or not _ID_RE.match(node_id):
        errors.append(f"invalid node id: {node_id!r} (want dotted lowercase, e.g. storage.replication)")
        return None
    if parent is not None and not free_ids and not node_id.startswith(parent.id + "."):
        errors.append(f"node {node_id!r} must be prefixed by its parent id {parent.id!r}")
    if not isinstance(title, str) or not title.strip():
        errors.append(f"node {node_id!r}: missing title")
        title = node_id
    unknown = set(raw) - {"id", "title", "summary", "requires", "children", "order", "core"}
    if unknown:
        errors.append(f"node {node_id!r}: unknown keys {sorted(unknown)}")
    order = raw.get("order")
    if order is not None and (parent is not None or not isinstance(order, int)):
        errors.append(f"node {node_id!r}: order must be an integer on top-level nodes only")
        order = None
    core = raw.get("core", False)
    if not isinstance(core, bool):
        errors.append(f"node {node_id!r}: core must be true or false")
        core = False
    requires = raw.get("requires", [])
    if not (isinstance(requires, list) and all(isinstance(r, str) for r in requires)):
        errors.append(f"node {node_id!r}: requires must be a list of node ids")
        requires = []
    node = Node(
        id=node_id,
        title=title.strip(),
        summary=str(raw.get("summary", "") or "").strip(),
        requires=list(requires),
        parent=parent,
        order=order,
        core=core,
    )
    for raw_child in raw.get("children", []) or []:
        child = _parse_node(raw_child, node, errors, free_ids)
        if child is not None:
            node.children.append(child)
    return node


_FOLDER_RE = r"^[a-z0-9_-]+(/[a-z0-9_-]+)*$"


def load_skeleton(path: str | Path) -> Skeleton:
    """Load and fully validate a skeleton file. Raises SkeletonError with
    every problem found (not just the first)."""
    path = Path(path)
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise SkeletonError(f"{path}: top level must be a mapping")

    errors: list[str] = []
    domain, title = _parse_identity(data, errors)
    roots = _parse_roots(data, errors)
    skeleton = Skeleton(domain=domain, title=title, roots=roots, by_id={}, **_parse_settings(data, domain, errors))
    _check_links(skeleton, errors)
    if errors:
        raise SkeletonError(f"{path}:\n  " + "\n  ".join(errors))
    return skeleton


def _parse_identity(data: dict, errors: list[str]) -> tuple[str, str]:
    """The domain slug and the title."""
    domain = data.get("domain")
    title = data.get("title")
    if not isinstance(domain, str) or not re.match(r"^[a-z0-9-]+$", domain or ""):
        errors.append(f"invalid domain: {domain!r} (want a lowercase slug)")
        domain = "unknown"
    if not isinstance(title, str) or not title.strip():
        errors.append("missing title")
        title = domain
    return domain, title.strip()


def _parse_roots(data: dict, errors: list[str]) -> list[Node]:
    """The top-level nodes with their subtrees; their `order` values must be all there or all absent, and distinct."""
    roots = [n for n in (_parse_node(raw, None, errors, bool(data.get("include"))) for raw in data.get("nodes", []) or [])
             if n is not None]
    if not roots:
        errors.append("skeleton has no nodes")
    orders = [n.order for n in roots if n.order is not None]
    if orders and len(orders) != len(roots):
        errors.append("either every top-level node has an order or none do")
    if len(set(orders)) != len(orders):
        errors.append("duplicate top-level order values")
    return roots


def _parse_settings(data: dict, domain: str, errors: list[str]) -> dict:
    """The keyword arguments of `Skeleton` that are not the tree: language, vault folder, deck rules, study settings.
    A bad value is reported and replaced by its default."""
    lang = data.get("lang", "zh") or "zh"
    if not isinstance(lang, str) or not re.match(r"^[a-z]{2}(-[a-z]{2})?$", lang):
        errors.append(f"invalid lang: {lang!r} (want a language code such as en or zh)")
        lang = "zh"

    folder = data.get("vault", domain)
    if not isinstance(folder, str) or not re.match(_FOLDER_RE, folder):
        errors.append(f"invalid vault folder: {folder!r} (want a relative path inside "
                      "vault/, e.g. domains/kafka)")
        folder = domain

    deck = data.get("deck", "") or ""
    if not isinstance(deck, str) or deck != deck.strip() or deck.endswith("::"):
        errors.append(f"invalid deck: {deck!r} (want an Anki deck path such as 'Parent::Child')")
        deck = ""

    examples_from = data.get("examples_from", "") or ""
    if not isinstance(examples_from, str) or (examples_from and not re.match(r"^[a-z0-9_-]+(/[a-z0-9_-]+)*(,[a-z0-9_-]+(/[a-z0-9_-]+)*)*$", examples_from)):
        errors.append(f"invalid examples_from: {examples_from!r} (want relative paths inside vault/, comma-separated)")
        examples_from = ""

    include = data.get("include", []) or []
    if not isinstance(include, list) or not all(isinstance(x, str) and re.match(_FOLDER_RE, x) for x in include):
        errors.append(f"invalid include: {include!r} (want a list of folders inside vault/)")
        include = []
    deck_depth = data.get("deck_depth", 0) or 0
    if not isinstance(deck_depth, int) or deck_depth < 0:
        errors.append(f"invalid deck_depth: {deck_depth!r} (want a non-negative integer)")
        deck_depth = 0
    deck_moves = data.get("deck_moves", {}) or {}
    if not isinstance(deck_moves, dict):
        errors.append(f"invalid deck_moves: {deck_moves!r} (want node id -> deck path)")
        deck_moves = {}
    deck_move_depth = data.get("deck_move_depth", -1)
    if not isinstance(deck_move_depth, int) or isinstance(deck_move_depth, bool) or deck_move_depth < -1:
        errors.append(f"invalid deck_move_depth: {deck_move_depth!r} (want -1 or a non-negative integer)")
        deck_move_depth = -1
    own_decks = data.get("own_decks", {}) or {}
    if not isinstance(own_decks, dict) or not all(isinstance(k, str) and isinstance(v, str) and v.strip() for k, v in own_decks.items()):
        errors.append(f"invalid own_decks: {own_decks!r} (want node id -> deck path)")
        own_decks = {}
    anki_via = data.get("anki_via", "") or ""
    if not isinstance(anki_via, str):
        errors.append(f"invalid anki_via: {anki_via!r}")
        anki_via = ""
    return dict(
        include=list(include), deck_depth=deck_depth, deck_moves=deck_moves, deck_move_depth=deck_move_depth,
        own_decks=own_decks, anki_via=anki_via, lang=lang, show=str(data.get("show", "") or ""), folder=folder, deck=deck,
        examples_from=examples_from,
        fold=data.get("fold") if data.get("fold") == "bullets" else bool(data.get("fold", False)),
        fold_code=int(data.get("fold_code", 0) or 0), study=_parse_study(data.get("study"), errors))


def _check_links(skeleton: Skeleton, errors: list[str]) -> None:
    """Fill `by_id`, then report duplicate ids, `requires` that point nowhere, at itself or in a cycle, an own deck for
    no node, and a node studied before its prerequisite (the tree order is the study order)."""
    for node in skeleton.walk():
        if node.id in skeleton.by_id:
            errors.append(f"duplicate node id: {node.id!r}")
        skeleton.by_id[node.id] = node
    for node in skeleton.walk():
        for req in node.requires:
            if req not in skeleton.by_id:
                errors.append(f"node {node.id!r}: requires unknown node {req!r}")
            elif req == node.id:
                errors.append(f"node {node.id!r}: requires itself")
    for node_id in skeleton.own_decks:
        if node_id not in skeleton.by_id:
            errors.append(f"own_decks: unknown node {node_id!r}")
    cycle = _find_requires_cycle(skeleton)
    if cycle:
        errors.append("requires cycle: " + " -> ".join(cycle))
    order = {n.id: i for i, n in enumerate(skeleton.walk())}
    for node in skeleton.walk():
        for req in node.requires:
            if req in order and req != node.id and order[req] >= order[node.id]:
                errors.append(f"node {node.id!r} is ordered before its prerequisite {req!r} — move it later in the tree")


def _find_requires_cycle(skeleton: Skeleton) -> list[str] | None:
    WHITE, GRAY, BLACK = 0, 1, 2
    color = {n.id: WHITE for n in skeleton.walk()}
    stack: list[str] = []

    def dfs(node_id: str) -> list[str] | None:
        color[node_id] = GRAY
        stack.append(node_id)
        for req in skeleton.by_id[node_id].requires:
            if req not in color:
                continue  # unknown target already reported
            if color[req] == GRAY:
                return stack[stack.index(req):] + [req]
            if color[req] == WHITE:
                found = dfs(req)
                if found:
                    return found
        color[node_id] = BLACK
        stack.pop()
        return None

    for node_id in color:
        if color[node_id] == WHITE:
            found = dfs(node_id)
            if found:
                return found
    return None
