"""The claims can be checked: specs have tests, runs are on the page, the README's quickstart runs."""
import re
import shlex
import sys
from pathlib import Path

import pytest

from trellis import cli

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import check_spec_ids  # noqa: E402


@pytest.fixture
def repo(tmp_path):
    def write(rel: str, text: str) -> None:
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / rel).write_text(text, encoding="utf-8")
    write("changes/001-a/tasks.md", "- [x] T1\n")
    write("changes/001-a/specs/x/spec.md", "# x\n\n### AA-1 One\n- **THEN** a\n\n### AA-2 Two\n- **THEN** b\n")
    write("changes/002-b/tasks.md", "- [ ] T1\n")
    write("changes/002-b/specs/y/spec.md", "### BB-1 Not started\n")
    write("docs/runs/README.md", "# Runs\n\n## 1 First\n")
    write("tests/test_a.py", "def test_AA_1_one():\n    pass\n")
    write("atlas/app/src/a.test.ts", 'it("AA-2 two", () => {});\n')
    return tmp_path, write


def test_EV_1_a_complete_set_passes_and_a_change_not_started_does_not_count(repo):
    root, _ = repo
    assert check_spec_ids.problems(root) == []


def test_EV_1_a_requirement_without_a_test_is_named(repo):
    root, write = repo
    write("tests/test_a.py", "def test_other():\n    pass\n")
    assert check_spec_ids.problems(root) == ["AA-1: no test"]


def test_EV_1_a_test_for_nothing_is_named(repo):
    root, write = repo
    write("tests/test_b.py", "def test_ZZ_9_gone():\n    pass\n")
    assert check_spec_ids.problems(root) == ["ZZ-9: a test names it, no spec has it"]


def test_EV_1_a_run_can_stand_for_a_test_only_if_it_is_there(repo):
    root, write = repo
    write("changes/001-a/specs/x/spec.md", "### AA-1 One\n\n### AA-2 Two\n\n### AA-3 By hand\n- **CHECKED BY** [run 1](x)\n\n### AA-4 Nowhere\n- **CHECKED BY** [run 7](x)\n")
    assert check_spec_ids.problems(root) == ["AA-4: run 7 is not in docs/runs/README.md"]


def test_EV_1_this_repository():
    assert check_spec_ids.problems(ROOT) == []


def test_EV_2_every_run_is_in_the_table_and_has_its_section():
    page = (ROOT / "docs/runs/README.md").read_text(encoding="utf-8")
    table = [int(n) for n in re.findall(r"^\| \[(\d+)\]\(#", page, re.M)]
    sections = [int(n) for n in re.findall(r"^## (\d+) ", page, re.M)]
    assert table == sections == list(range(1, len(table) + 1))
    folders = {p.name for p in (ROOT / "docs/runs").iterdir() if p.is_dir()}
    assert folders == {f for f in folders if f in page}


def quickstart() -> list[str]:
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    block = re.search(r"## Quickstart.*?```bash\n(.*?)```", readme, re.S)[1]
    return [line.split("#")[0].strip() for line in block.splitlines() if line.startswith("uv run trellis ")]


@pytest.mark.parametrize("line", quickstart())
def test_EV_3_a_quickstart_command_ends_well(line, tmp_path, capsys):
    words = shlex.split(line)[3:]
    if "-o" not in words and "build" in words:
        words += ["-o", str(tmp_path / "deck.apkg")]
    assert cli.main(words) == 0, capsys.readouterr().err


def example(tmp_path) -> Path:
    import shutil
    return Path(shutil.copytree(ROOT / "examples/http-caching", tmp_path / "example"))


def check(root: Path, capsys) -> tuple[int, str]:
    try:
        code = cli.main(["--root", str(root), "--all", "validate"])
    except SystemExit as stop:  # a skeleton that cannot be read stops the command at once
        code = stop.code
    said = capsys.readouterr()
    return code, said.out + said.err


def test_EV_3_the_example_is_clean_and_a_card_on_a_missing_topic_is_an_error(tmp_path, capsys):
    root = example(tmp_path)
    assert check(root, capsys)[0] == 0
    card = next(root.rglob("http-revalidation-304.md"))
    card.write_text(card.read_text(encoding="utf-8").replace("node: reuse.revalidation", "node: reuse.etags"), encoding="utf-8")
    code, said = check(root, capsys)
    assert code == 1 and "http-revalidation-304" in said and "reuse.etags" in said


def test_EV_3_a_topic_taught_before_what_it_needs_is_an_error(tmp_path, capsys):
    root = example(tmp_path)
    skeleton = root / "skeleton/http-caching.yaml"
    skeleton.write_text(skeleton.read_text(encoding="utf-8").replace("requires: [basics.permission]", "requires: [reuse.revalidation]"), encoding="utf-8")
    code, said = check(root, capsys)
    assert code == 1 and "reuse.freshness" in said and "reuse.revalidation" in said
