#!/usr/bin/env bash
# Usage: tools/add-video.sh raw-clip.mov short-name [poster-second]
# Makes a small web video and a poster in /videos, then prints the line to paste into videos.js.
set -euo pipefail
in="$1"; name="$2"; at="${3:-1}"; dir="$(cd "$(dirname "$0")/.." && pwd)/videos"
ffmpeg -v error -y -i "$in" -vf "scale=720:-2,fps=30" -c:v libx264 -preset slow -crf 26 -maxrate 1800k -bufsize 3600k -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$dir/$name.mp4"
ffmpeg -v error -y -ss "$at" -i "$dir/$name.mp4" -frames:v 1 -c:v libwebp -quality 78 "$dir/$name.webp"
echo "{ src: \"videos/$name.mp4\", poster: \"videos/$name.webp\", title: \"TITLE\", type: \"TYPE, LENGTH\", note: \"ONE LINE\" },"
