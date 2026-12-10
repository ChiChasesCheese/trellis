"""Q1 · DevOps · Hello Puppet（目标 10 分钟）

题面
    在目录 /var/save/puppet_hello 下写一个 Puppet 脚本 hellopuppet.pp。
    脚本执行后，把 Hello Puppet（不带引号）写进 /var/save/puppet_hello/hellopuppet.txt。
    Ubuntu 上用 apt-get -y install puppet 安装 Puppet；有 sudo 权限。

考场里敲的命令（三个阶段，每个阶段对应下面一个测试）
    阶段 1  装 Puppet、建目录、写出语法正确的 manifest
        sudo apt-get update && sudo apt-get -y install puppet
        sudo mkdir -p /var/save/puppet_hello && cd /var/save/puppet_hello
        sudo tee hellopuppet.pp > /dev/null <<'EOF'
        （内容见 ANSWER）
        EOF
        puppet parser validate hellopuppet.pp        # 没有输出 = 语法正确
    阶段 2  执行并核对文件内容
        sudo puppet apply hellopuppet.pp
        cat hellopuppet.txt                          # Hello Puppet
    阶段 3  确认可重复执行（判题可能再跑一遍你的脚本）
        sudo puppet apply hellopuppet.pp             # 第二次没有 Notice: ... 行

要点
    - manifest 是 Puppet 语言，要存进 .pp 文件再交给 puppet apply，不能直接敲在 shell 里：
      bash 会把 file 当成 Linux 的 file 命令，把 => 里的 > 当成输出重定向（报 Permission denied）。
    - 目录属于 root：重定向由当前 shell 来做，sudo 管不到，所以用 sudo tee 写文件，
      或者 sudo vim hellopuppet.pp。
    - Puppet 是声明式的：manifest 描述"文件应该是什么样"，不是"执行哪些命令"。
      用 file 资源，不用 exec { 'echo ... > file' }：exec 每次都会重跑，file 只在内容不符时才改。
    - 资源的写法：类型 { '标题': 属性 => 值, }。file 的标题就是路径，必须是绝对路径。
    - ensure => file 表示"必须是普通文件"；present 也能过，但已有同名目录时不会纠正。
    - content 写多少就是多少，Puppet 不补换行。题面只要 Hello Puppet，这里不加 \\n；
      判题怎么比对未知，测试里两种都接受。
    - file 资源不创建父目录。本题的 .pp 就放在同一目录，目录已经在了。
    - puppet apply --detailed-exitcodes：0 = 没有改动，2 = 有改动，4 / 6 = 有失败。

运行
    uv run pytest q1_devops_hello_puppet.py                               # 测参考答案
    ANSWER=work/hellopuppet.pp uv run pytest q1_devops_hello_puppet.py    # 测自己写的

    自己练：开一个干净的 Ubuntu（容器里就是 root，命令去掉 sudo），写出的文件留在 ./work/
    docker run -it --rm -v "$PWD/work:/var/save/puppet_hello" ubuntu:24.04 bash
"""
import os
from pathlib import Path

import pytest

APT = "puppet"  # packages the `ubuntu` fixture installs (conftest.py)

DIR = "/var/save/puppet_hello"
PP = f"{DIR}/hellopuppet.pp"
TXT = f"{DIR}/hellopuppet.txt"

ANSWER = """\
file { '/var/save/puppet_hello/hellopuppet.txt':
  ensure  => file,
  content => 'Hello Puppet',
}
"""


@pytest.fixture(scope="module")
def box(ubuntu):
    """The container with the manifest under test in place (reference answer, or $ANSWER)."""
    own = os.environ.get("ANSWER")
    ubuntu.put(PP, Path(own).read_text() if own else ANSWER)
    return ubuntu


def apply(box):
    return box.sh(f"puppet apply --detailed-exitcodes {PP}")


def test_stage1_manifest_is_valid(box):
    r = box.sh(f"puppet parser validate {PP}")
    assert r.returncode == 0, r.stderr


def test_stage2_apply_writes_the_file(box):
    r = apply(box)
    assert r.returncode == 2, r.stdout + r.stderr  # 2 = applied with changes, no failures
    assert box.sh(f"cat {TXT}").stdout in ("Hello Puppet", "Hello Puppet\n")


def test_stage3_second_run_changes_nothing_and_drift_is_repaired(box):
    apply(box)
    assert apply(box).returncode == 0  # idempotent: nothing left to change
    box.sh(f"echo tampered > {TXT}")
    assert apply(box).returncode == 2  # content drifted, Puppet puts it back
    assert box.sh(f"cat {TXT}").stdout.strip() == "Hello Puppet"


if __name__ == "__main__":
    raise SystemExit(pytest.main([__file__]))
