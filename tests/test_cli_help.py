"""CO-1: the help of every command is the one recorded before trellis/cli.py was split (record it again when a command is added)."""

from __future__ import annotations

import contextlib
import io
import re
import subprocess
import sys
from pathlib import Path

import pytest

from trellis.cli import main
from trellis.kit.cli import TOOLS as KIT_TOOLS

FIXTURE = Path(__file__).parent / "fixtures" / "cli-help.txt"


def _help(argv: list[str]) -> str:
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.suppress(SystemExit):
        main([*argv, "--help"])
    return out.getvalue()


def recorded_help() -> str:
    """The help text of `trellis`, of each command and of each kit tool, one block each."""
    top = _help([])
    commands = re.search(r"\{([^}]*)\}", top).group(1).split(",")
    blocks = [("trellis", top)]
    for name in commands:
        blocks.append((f"trellis {name}", _help([name])))
        if name == "kit":
            blocks += [(f"trellis kit {tool}", _help(["kit", tool])) for tool in KIT_TOOLS]
    return "".join(f"===== {title} =====\n{text}\n" for title, text in blocks)


def words(text: str) -> list[str]:
    """What the help says, without what argparse changed: where a line breaks, and `-o OUTPUT, --output OUTPUT` (`-o, --output OUTPUT` from 3.13)."""
    return re.sub(r"(-\w) (\S+), (--[\w-]+ \2)", r"\1, \3", " ".join(text.split())).split()


def test_CO_1_the_same_command_line(monkeypatch):
    monkeypatch.setenv("COLUMNS", "100")
    assert words(recorded_help()) == words(FIXTURE.read_text(encoding="utf-8"))


def test_CO_2_a_command_lives_in_the_module_of_its_handler():
    from trellis import cli
    from trellis.cli import command

    for module in cli.MODULES:
        for found in command.collect([module]):
            assert found.handler.__module__ == module.__name__, found.name
    names = [c.name for c in command.collect(cli.MODULES)]       # collect refuses a name or a place in --help used twice
    for shared in ("__init__", "common", "command"):             # the entry point and the helpers name no command
        source = (Path(cli.__file__).parent / f"{shared}.py").read_text(encoding="utf-8")
        assert not [n for n in names if f'"{n}"' in source], shared


def test_CO_2_two_commands_cannot_share_a_name_or_a_place_in_help():
    import types

    from trellis.cli import command

    def module(*declared):
        return types.SimpleNamespace(register=lambda add: [add(name, print, help="", order=order) for name, order in declared])

    with pytest.raises(ValueError, match="name"):
        command.collect([module(("a", 1), ("a", 2))])
    with pytest.raises(ValueError, match="order"):
        command.collect([module(("a", 1), ("b", 1))])


def test_CO_2_help_does_not_load_the_anki_client():
    code = "import sys, trellis.cli; trellis.cli.build_parser(); print('trellis.anki' in sys.modules)"
    out = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True).stdout
    assert out.strip() == "False"


if __name__ == "__main__":  # python tests/test_cli_help.py: record the fixture (done once, before the split)
    import os

    os.environ["COLUMNS"] = "100"
    FIXTURE.write_text(recorded_help(), encoding="utf-8")
