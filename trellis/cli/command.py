"""How a command is declared and run: the `Command` each module registers, and the one place that runs it."""

from __future__ import annotations

import argparse
from collections.abc import Callable
from dataclasses import dataclass

from .common import fail, load_domain, resolve_domains


@dataclass(frozen=True)
class Command:
    """One command, declared by the module that holds its handler.

    `domain`: "each" runs `handler(args, project)` over every chosen domain, "one" does the same but refuses --all,
    None runs `handler(args)` once. `order` is the place in `trellis --help`. `guard` refuses a combination of
    options before any domain is loaded."""

    name: str
    handler: Callable
    help: str
    order: int
    domain: str | None = None
    options: Callable[[argparse.ArgumentParser], None] | None = None
    guard: Callable | None = None


def collect(modules) -> list[Command]:
    """The commands every module declares in its `register(add)`, in the order of `--help`."""
    found: list[Command] = []
    for module in modules:
        module.register(lambda name, handler, **kwargs: found.append(Command(name, handler, **kwargs)))
    for field in ("name", "order"):
        values = [getattr(c, field) for c in found]
        twice = sorted({v for v in values if values.count(v) > 1})
        if twice:
            raise ValueError(f"two commands share the {field} {twice}")
    return sorted(found, key=lambda c: c.order)


def add_command(sub, after_command: argparse.ArgumentParser, command: Command) -> None:
    parser = sub.add_parser(command.name, parents=[after_command], help=command.help)
    if command.options:
        command.options(parser)
    parser.set_defaults(command_spec=command)


def run(args) -> int:
    command = args.command_spec
    if args.all and command.domain == "one":
        fail(f"{command.name} needs a single domain")
    if command.guard:
        command.guard(args)
    if command.domain is None:
        return command.handler(args)
    exit_code = 0
    for domain in resolve_domains(args.root, args):
        exit_code = max(exit_code, command.handler(args, load_domain(args.root, domain)))
    return exit_code
