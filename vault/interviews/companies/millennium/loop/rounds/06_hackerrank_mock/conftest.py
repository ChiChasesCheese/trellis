"""Shared fixture for DevOps questions: a throwaway Ubuntu container with the needed apt packages.

The image is built once per package set (about a minute) and reused afterwards.
"""
from __future__ import annotations

import shutil
import subprocess

import pytest

BASE = "ubuntu:24.04"


class Box:
    def __init__(self, cid: str):
        self.cid = cid

    def sh(self, cmd: str, stdin: str | None = None) -> subprocess.CompletedProcess:
        """Run a bash command inside the container (as root, so no sudo)."""
        return subprocess.run(["docker", "exec", "-i", self.cid, "bash", "-c", cmd],
                              input=stdin, capture_output=True, text=True)

    def put(self, path: str, text: str) -> None:
        r = self.sh(f'mkdir -p "$(dirname {path})" && cat > {path}', stdin=text)
        assert r.returncode == 0, r.stderr


@pytest.fixture(scope="module")
def ubuntu(request):
    """Module sets `APT = "puppet"` (space-separated packages); yields a Box."""
    if not shutil.which("docker") or subprocess.run(["docker", "info"], capture_output=True).returncode:
        pytest.skip("docker is not running; DevOps questions need an Ubuntu container")
    apt = getattr(request.module, "APT", "")
    tag = "trellis-mock:" + ("-".join(apt.split()) or "base")
    dockerfile = (f"FROM {BASE}\nENV DEBIAN_FRONTEND=noninteractive\n"
                  f"RUN apt-get update && apt-get -y install {apt} && rm -rf /var/lib/apt/lists/*\n")
    build = subprocess.run(["docker", "build", "-q", "-t", tag, "-"], input=dockerfile,
                           capture_output=True, text=True)
    assert build.returncode == 0, build.stderr
    cid = subprocess.run(["docker", "run", "-d", "--rm", tag, "sleep", "600"],
                         capture_output=True, text=True, check=True).stdout.strip()
    yield Box(cid)
    subprocess.run(["docker", "rm", "-f", cid], capture_output=True)
