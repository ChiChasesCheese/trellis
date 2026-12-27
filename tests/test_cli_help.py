"""CO-1: the help of every command is the one recorded before trellis/cli.py was split."""

from __future__ import annotations

import contextlib
import io
import re
from pathlib import Path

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


def test_CO_1_the_same_command_line(monkeypatch):
    monkeypatch.setenv("COLUMNS", "100")
    assert recorded_help() == FIXTURE.read_text(encoding="utf-8")


def test_CO_2_a_command_lives_in_the_module_of_its_handler():
    from trellis import cli
    from trellis.cli import common

    for module in cli.MODULES:
        for command in common.collect([module]):
            assert command.handler.__module__ == module.__name__, command.name
    names = [c.name for c in common.collect(cli.MODULES)]
    assert len(names) == len(set(names)) == 29
    for shared in ("__init__", "common"):          # the entry point and the helpers name no command
        source = (Path(cli.__file__).parent / f"{shared}.py").read_text(encoding="utf-8")
        assert not [n for n in names if f'"{n}"' in source], shared


if __name__ == "__main__":  # python tests/test_cli_help.py: record the fixture (done once, before the split)
    import os

    os.environ["COLUMNS"] = "100"
    FIXTURE.write_text(recorded_help(), encoding="utf-8")
