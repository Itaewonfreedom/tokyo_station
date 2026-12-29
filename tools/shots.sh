#!/bin/bash
# tools/shots.sh <outdir> <scene> [quality] [size] [html] — run one scene per argument list in parallel for studio
# usage: THREE_DIR=... tools/shots.sh out studio high 1280x720
D=$(cd "$(dirname "$0")" && pwd); O=$1; SC=$2; Q=${3:-high}; WH=${4:-1280x720}; H=${5:-$D/../index.html}; mkdir -p "$O"
if [ "$SC" = studio ]; then
  for g in "'yamanote','keihin','chuo'" "'ueno','tokaido','hikari'" "'tohoku','komachi','tsubasa'" "'kagayaki','yamabiko'"; do
    n=$(echo "$g" | tr -dc a-z); { echo "globalThis.TYPES=[$g];globalThis.VIEWS=${VIEWS:-undefined};"; cat "$D/scenes/studio.js"; } > "$O/_$n.js"
    node "$D/run.js" "$O/_$n.js" "$O/s" "$WH" "$Q" "$H" &
  done; wait
elif [ "$SC" = env ]; then
  for g in "'auto1','auto2'" "'plat','platend','night'" "'plaza','street','dusk'" "'air','yaesu'"; do
    n=$(echo "$g" | tr -dc a-z0-9); { echo "globalThis.PICK=[$g];"; cat "$D/scenes/env.js"; } > "$O/_$n.js"
    node "$D/run.js" "$O/_$n.js" "$O/e" "$WH" "$Q" "$H" &
  done; wait
else node "$D/run.js" "$D/scenes/$SC.js" "$O/$SC" "$WH" "$Q" "$H"; fi
