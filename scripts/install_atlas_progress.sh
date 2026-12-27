#!/bin/sh
# Keep the public Atlas up to date with Anki: a LaunchAgent that runs scripts/atlas_daily.py four times a day (ADR 0018).
# Run it once on the Mac where Anki runs. It uses its own clone, so no working checkout is touched.
#   sh scripts/install_atlas_progress.sh            install or update
#   sh scripts/install_atlas_progress.sh uninstall  stop it (the clone and the log stay)
set -e
label=com.chi.atlas-progress
clone="$HOME/.local/share/trellis-atlas"
state="$HOME/.local/state/trellis-atlas"
plist="$HOME/Library/LaunchAgents/$label.plist"
launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || true
if [ "$1" = uninstall ]; then rm -f "$plist"; echo "stopped"; exit 0; fi

mkdir -p "$state" "$(dirname "$clone")" "$HOME/Library/LaunchAgents"
[ -d "$clone/.git" ] || git clone -q git@github.com:ChiChasesCheese/trellis.git "$clone"
sh "$clone/scripts/install_private_guard.sh" "$clone"
cat > "$plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$label</string>
  <key>WorkingDirectory</key><string>$clone</string>
  <key>ProgramArguments</key><array>
    <string>/bin/sh</string><string>-c</string>
    <string>date; git pull -q --ff-only &amp;&amp; uv run python scripts/atlas_daily.py</string>
  </array>
  <key>EnvironmentVariables</key><dict>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>StartCalendarInterval</key><array>
    <dict><key>Hour</key><integer>7</integer><key>Minute</key><integer>10</integer></dict>
    <dict><key>Hour</key><integer>12</integer><key>Minute</key><integer>10</integer></dict>
    <dict><key>Hour</key><integer>18</integer><key>Minute</key><integer>10</integer></dict>
    <dict><key>Hour</key><integer>23</integer><key>Minute</key><integer>10</integer></dict>
  </array>
  <key>StandardOutPath</key><string>$state/run.log</string>
  <key>StandardErrorPath</key><string>$state/run.log</string>
</dict></plist>
EOF
launchctl bootstrap "gui/$(id -u)" "$plist"
echo "installed: $plist; log: $state/run.log; run now: launchctl kickstart gui/$(id -u)/$label"
