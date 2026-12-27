"""Media: an Obsidian embed (`![[clip.mp4]]`) becomes playable media in Anki, and the file travels inside the package."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

_EMBED = re.compile(r"!\[\[([^\]|]+\.(mp4|webm|mov|gif|png|jpe?g|webp))(?:\|[^\]]*)?\]\]", re.I)
USED: set[Path] = set()   # media files the current build embedded; build_package ships them in the .apkg
_VAULT_MEDIA: dict[str, Path] = {}


def _media_index() -> dict[str, Path]:
    if not _VAULT_MEDIA:
        vault = ROOT / "vault"
        for f in vault.rglob("*"):
            if f.suffix.lower() in (".mp4", ".webm", ".mov", ".gif", ".png", ".jpg", ".jpeg", ".webp"):
                _VAULT_MEDIA.setdefault(f.name, f)
    return _VAULT_MEDIA


def _embed(m: re.Match) -> str:
    name, ext = m.group(1).rsplit("/", 1)[-1], m.group(2).lower()
    f = _media_index().get(name)
    if f is None:
        return f'<span class="ref">{name}</span>'
    USED.add(f)
    if ext in ("mp4", "webm", "mov"):
        return (f'<video class="clip" src="{name}" controls playsinline loop preload="metadata"></video>')
    return f'<img class="clip" src="{name}">'


def embed_media(text: str) -> str:
    """Each embed in a stretch of text outside code, on a paragraph of its own."""
    return _EMBED.sub(lambda m: "\n\n" + _embed(m) + "\n\n", text)
