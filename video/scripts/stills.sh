#!/usr/bin/env bash
# Renders one still per scene (at 90% of its narration) into out/stills/, for a visual check.
# Timings are read from a script file, so it works for any language version.
# Usage: bash scripts/stills.sh                       (Malayalam, all scenes)
#        SCRIPT=script.en.json bash scripts/stills.sh  (English, all scenes)
#        bash scripts/stills.sh 4 7 12                 (only these scenes)
set -euo pipefail
cd "$(dirname "$0")/.."

SCRIPT="${SCRIPT:-script.json}"
WANTED=" ${*:-all} "
OUT="out/stills/$(basename "$SCRIPT" .json)"
mkdir -p "$OUT"
npx --cache ../.npm-cache remotion bundle src/index.ts --out-dir build > /dev/null

jq -r '.segments[] | "\(.id) \(.startMs) \(.durationMs)"' "$SCRIPT" | while read -r id start duration; do
  if [[ "$WANTED" != " all " && "$WANTED" != *" $id "* ]]; then continue; fi
  from=$(( (start * 30 + 500) / 1000 ))
  frames=$(( (duration * 30 + 500) / 1000 ))
  frame=$(( from + frames * 9 / 10 ))
  npx --cache ../.npm-cache remotion still build EmsExplainer "$OUT/scene-$(printf '%02d' "$id").png" \
    --frame="$frame" --props="./$SCRIPT" --log=error
  echo "scene $id -> frame $frame"
done
