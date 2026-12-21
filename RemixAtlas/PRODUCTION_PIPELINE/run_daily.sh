#!/usr/bin/env bash
# Scripted half of the daily loop. Claude does the judgement half (see CLAUDE.md "Daily loop").
set -uo pipefail
cd "$(dirname "$0")"
D=$(date -u +%F)
echo "== Remix Atlas daily run $D"
if [ -f ~/.config/remixatlas/token.json ]; then
  python3 -m remix.youtube whoami
  python3 -m remix.youtube verify
  python3 -m remix.youtube comments
  python3 -m remix.youtube analytics
else
  echo "YouTube NOT authorized (no ~/.config/remixatlas/token.json): skipping verify/comments/analytics."
fi
echo "Rendered but not yet uploaded:"
python3 - <<'PY'
import json
for e in json.load(open("../CONTENT_CALENDAR.json"))["items"]:
    if not e.get("youtube_id"): print(" ", e["id"], e["status"], e["planned_publish_utc"])
PY
