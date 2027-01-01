#!/usr/bin/env bash
# Build the 1024x640 tiles used by the hero (3D ribbon + landing grid) from public/shots.
# Web projects use one screenshot; mobile ones lay three phone screens over a flat colour.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
SHOTS=public/shots
OUT=public/ribbon
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

web() { # id shot
  magick "$SHOTS/$2.webp" -resize 1024x640^ -gravity north -extent 1024x640 "$TMP/$1.png"
  cwebp -quiet -q 80 "$TMP/$1.png" -o "$OUT/$1.webp"
}

phones() { # id background shot shot shot
  local id=$1 bg=$2 i=0 args=()
  shift 2
  for shot in "$@"; do
    # Round the screen corners so each phone reads as a device, not a crop.
    magick "$SHOTS/$shot.webp" -resize 288x -gravity north -extent 288x620 \
      \( -size 288x660 xc:black -fill white -draw 'roundrectangle 0,0 287,659 30,30' -crop 288x620+0+0 +repage \) \
      -alpha off -compose CopyOpacity -composite "$TMP/$id-$i.png"
    args+=("$TMP/$id-$i.png" -geometry "+$((44 + i * 324))+$((56 + (i % 2) * 44))" -compose over -composite)
    i=$((i + 1))
  done
  magick -size 1024x640 "xc:$bg" "${args[@]}" "$TMP/$id.png"
  cwebp -quiet -q 80 "$TMP/$id.png" -o "$OUT/$id.webp"
}

web rais-store raisstore-1
web velys velys-1
web binetna binetna-1
web farhty farhty-1
web calyrox calyrox-1
web hydro hydro-1
web glowy glowy-1
web isp isp-1
web john-coffee john-coffee-1
phones pet-sitter '#1C5A3C' pet-sitter-1 pet-sitter-2 pet-sitter-5
phones khademni '#F2742B' khademni-1 khademni-3 khademni-5
phones calyrox-mobile '#A6F000' calyrox-mobile-2 calyrox-mobile-5 calyrox-mobile-4

du -ch "$OUT"/*.webp | tail -1
