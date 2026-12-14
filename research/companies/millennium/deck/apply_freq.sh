#!/usr/bin/env bash
# Chi (2026-12-04, 「先不加 你先把脚本准备好 之后再说」): bring the most asked patterns into 7 Millennium 力扣 and/or
# deal its unseen pattern cards most asked first. Run only after Chi says so and while he is not studying.
#
#   research/companies/millennium/deck/apply_freq.sh <off|hot|all> <spread|freq>
#     hot  = +11 patterns that hold a hot-list problem (0-1 背包, 定长滑窗进阶, 位运算基础, …)
#     all  = +18 (also the long-tail greedy / DP ones)
#     freq = unseen 00 模式卡 most asked first, still spread across branches; 01 打桩 follows 00
# Preview first: uv run python research/companies/millennium/deck/build_plan.py --dry-run --add-freq=hot --order=freq
set -euo pipefail
ADD=${1:?off|hot|all}; ORDER=${2:?spread|freq}
cd "$(dirname "$0")/../../../.."
DECK="7 Millennium 力扣"
COL="$HOME/Library/Application Support/Anki2/User 1/collection.anki2"
BACKUP="$HOME/.local/state/anki-backup-$(date +%Y-%m-%d-%H%M)-mlp-freq"
ac() { curl -s 127.0.0.1:8765 -X POST -d "{\"action\":\"$1\",\"version\":6}"; }
sync() { for _ in $(seq 20); do ac sync | grep -q '"error": null' && return 0; sleep 6; done; echo "sync failed" >&2; return 1; }

sync
mkdir -p "$BACKUP" && cp sources/local/plan/millennium/lc_plan.json "$BACKUP/lc_plan.before.json"
uv run python research/companies/millennium/deck/build_plan.py --add-freq="$ADD" --order="$ORDER"
uv run python scripts/company_deck.py --deck "$DECK" deal          # moves the new patterns' cards in
sync

ac guiExitAnki >/dev/null || true                                  # positions need desktop Anki closed
osascript -e 'quit app "Anki"' >/dev/null 2>&1 || true
# The main process is "Anki" (capital A); "Anki.app" also matches its web helpers. Never write while it runs: on
# 2026-12-14 the old check timed out, the script repositioned under a running Anki, and its WAL was orphaned.
for _ in $(seq 90); do pgrep -xq Anki || break; sleep 2; done
if pgrep -xq Anki; then echo "Anki is still running: quit it, then rerun (nothing was repositioned)" >&2; exit 1; fi
mkdir -p "$BACKUP" && cp "$COL"* "$BACKUP"/
uv run --no-project --with anki==26.9.3 python -I scripts/reposition_new.py "$COL" sources/local/plan/millennium/lc_plan.json "$DECK"
open -a Anki
for _ in $(seq 60); do ac version | grep -q result && break; sleep 2; done
sync
uv run python scripts/company_deck.py --deck "$DECK" status | tail -5
echo "backup: $BACKUP"
