#!/usr/bin/env bash
# Renders one still per scene (at 90% of its narration) into out/stills/, for a visual check.
# Usage: bash scripts/stills.sh            (all scenes)
#        bash scripts/stills.sh 4 7 12     (only these scenes)
set -euo pipefail
cd "$(dirname "$0")/.."

TIMINGS="1:0:7400 2:7850:7880 3:16180:10280 4:26910:9520 5:36880:9360 6:46690:10080 7:57220:10080 8:67750:8800
9:77000:12680 10:90130:11360 11:101940:8720 12:111110:10680 13:122240:7400 14:130090:7880 15:138420:8600
16:147470:8080 17:156000:8840 18:165290:9760 19:175500:6080 20:182030:8120 21:190600:7240 22:198290:8520
23:207260:8000 24:215710:12360 25:228520:7160 26:236130:11160 27:247740:11640 28:259830:11040 29:271320:10640
30:282410:10160 31:293020:11600 32:305070:13640"

WANTED=" ${*:-all} "
mkdir -p out/stills
npx --cache ../.npm-cache remotion bundle src/index.ts --out-dir build > /dev/null

for entry in $TIMINGS; do
  IFS=: read -r id start duration <<< "$entry"
  if [[ "$WANTED" != " all " && "$WANTED" != *" $id "* ]]; then continue; fi
  from=$(( (start * 30 + 500) / 1000 ))
  frames=$(( (duration * 30 + 500) / 1000 ))
  frame=$(( from + frames * 9 / 10 ))
  npx --cache ../.npm-cache remotion still build EmsExplainer "out/stills/scene-$(printf '%02d' "$id").png" --frame="$frame" --log=error
  echo "scene $id -> frame $frame"
done
