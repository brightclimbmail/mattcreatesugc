#!/usr/bin/env bash
# Usage: tools/add-video.sh raw-clip.mov short-name [poster-second]
# Makes a small web video, a poster and a silent 4.5-second loop in /videos, then prints the line to paste into videos.js.
set -euo pipefail
in="$1"; name="$2"; at="${3:-1}"; dir="$(cd "$(dirname "$0")/.." && pwd)/videos"
ffmpeg -v error -y -i "$in" -vf "scale=720:-2,fps=30" -c:v libx264 -preset slow -crf 26 -maxrate 1800k -bufsize 3600k -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart "$dir/$name.mp4"
ffmpeg -v error -y -ss "$at" -i "$dir/$name.mp4" -frames:v 1 -c:v libwebp -quality 78 "$dir/$name.webp"
ffmpeg -v error -y -ss "$at" -t 4.5 -i "$dir/$name.mp4" -an -vf "scale=360:-2,fps=24" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart "$dir/$name-loop.mp4"
echo "{ src: \"videos/$name.mp4\", poster: \"videos/$name.webp\", loop: \"videos/$name-loop.mp4\", title: \"TITLE\", type: \"TYPE, LENGTH\", note: \"ONE LINE\" },"
