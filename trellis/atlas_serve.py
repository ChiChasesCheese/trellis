"""The Atlas on this machine, with a way to Anki (ADR 0020): `trellis atlas-serve`.

    GET  /...                 the built site
    GET  /api/anki            {"bridge": 1, "anki": bool}
    POST /api/anki/open       start Anki
    POST /api/anki/preview    {marks} -> what would be written; reads only (after a sync)
    POST /api/anki/apply      {marks, new} -> writes them as reviews, then syncs

A web page elsewhere must not be able to write into the collection, so a write needs our own Origin, our own Host (a
foreign name may be pointed at 127.0.0.1) and a JSON body, and no CORS header is ever sent.
"""
from __future__ import annotations

import json
import subprocess
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Callable

from . import marks as m
from .anki import AnkiConnectError, invoke

BODY = 256 * 1024


def open_anki() -> None:
    subprocess.run(["open", "-g", "-a", "Anki"], check=True, capture_output=True)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, call: Callable, opener: Callable, lock: threading.Lock, log: Path, **kw):
        self.call, self.opener, self.lock, self.log = call, opener, lock, log
        super().__init__(*args, **kw)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _ours(self) -> bool:
        port = self.server.server_address[1]
        return self.headers.get("Host") in (f"127.0.0.1:{port}", f"localhost:{port}")

    def list_directory(self, path):
        self.send_error(404)

    def do_GET(self):
        if not self._ours():
            return self._json(403, {"error": "host"})
        if self.path != "/api/anki":
            return super().do_GET()
        try:
            self.call("version", retries=0)
            up = True
        except AnkiConnectError:
            up = False
        self._json(200, {"bridge": 1, "anki": up})

    def do_POST(self):
        size = self.headers.get("Content-Length") or ""
        if not self._ours() or self.headers.get("Origin") != f"http://{self.headers.get('Host')}":
            return self._json(403, {"error": "origin"})
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json" or not size.isdigit() or int(size) > BODY:
            return self._json(400, {"error": "body"})
        try:
            body = json.loads(self.rfile.read(int(size)) or b"{}")
            if not isinstance(body, dict):
                raise ValueError("an object")
            if self.path == "/api/anki/open":
                self.opener()
                return self._json(200, {})
            if self.path not in ("/api/anki/preview", "/api/anki/apply"):
                return self._json(404, {"error": "not found"})
            marks = m.read_marks(body.get("marks"))
            with self.lock:  # two tabs: the second sees what the first has written
                done = m.preview(marks, self.call) if self.path.endswith("preview") else m.apply(marks, body.get("new") is True, self.call, self.log)
            self._json(200, done)
        except ValueError as exc:
            self._json(400, {"error": str(exc)})
        except (AnkiConnectError, OSError, subprocess.CalledProcessError) as exc:
            self._json(503, {"error": str(exc)})


def serve(dist: Path, port: int = 4300, call: Callable = invoke, opener: Callable = open_anki, log: Path = m.LOG) -> ThreadingHTTPServer:
    if not (dist / "index.html").is_file():
        raise FileNotFoundError(f"{dist} has no built site: run `pnpm build` in atlas/app")
    handler = partial(Handler, directory=str(dist), call=call, opener=opener, lock=threading.Lock(), log=log)
    return ThreadingHTTPServer(("127.0.0.1", port), handler)
