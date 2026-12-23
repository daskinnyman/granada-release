#!/usr/bin/env bash
# Renders the README demo videos: ./render.sh <out-dir> [en zh]
# Needs macOS `say` (voices Samantha and Meijia), ffmpeg, node and Chrome.
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
out="${1:?usage: render.sh <out-dir> [en zh]}"
shift
langs=("$@")
[ ${#langs[@]} -gt 0 ] || langs=(en zh)
export DO_NOT_TRACK=1 HYPERFRAMES_NO_TELEMETRY=1
for lang in "${langs[@]}"; do
  voice=Samantha rate=185
  if [ "$lang" = zh ]; then voice=Meijia rate=190; fi
  dir="$out/work/$lang"
  mkdir -p "$dir"
  cp -R "$src/fonts" "$dir/"
  # One narration line per scene, voiced into scene-<n>.wav.
  n=0
  while IFS= read -r line; do
    n=$((n + 1))
    say -v "$voice" -r "$rate" -o "$dir/scene-$n.aiff" "$line"
    ffmpeg -nostdin -v error -y -i "$dir/scene-$n.aiff" -ar 44100 -ac 1 "$dir/scene-$n.wav"
  done < <(node -e 'for (const s of require(process.argv[1]).scenes) console.log(s.narration)' "$src/$lang.json")
  (cd "$dir" && node "$src/build.mjs" "$lang" && npx -y hyperframes@0.8.127 render --quality looks --crf 24 -o raw.mp4)
  ffmpeg -v error -y -i "$dir/raw.mp4" -c copy -movflags +faststart "$out/granada-intro-$lang.mp4"
done
