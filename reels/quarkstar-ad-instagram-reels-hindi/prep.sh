#!/bin/bash
# Cuts the muted sample videos in assets/quarkstar-ad/videos into JPEG frames (15 per second) under frames/<id>/ so index.html can draw them.
# Only the picture is used: the videos' own sound is never added to the ad. Runs automatically from render.mjs.
V="${GITHUB_WORKSPACE:-$(cd ../.. && pwd)}/assets/quarkstar-ad/videos"
cp "$(dirname "$V")/views.json" ./views.json 2>/dev/null || echo '{}' > views.json
ex() {
  id="$1"
  f=$(find "$V" -maxdepth 1 -type f -name "$2" | head -1)
  if [ -z "$f" ]; then echo "sample $id not found ($2)"; return 0; fi
  mkdir -p "frames/$id"
  ffmpeg -loglevel error -y -i "$f" -an -vf "fps=15,scale=480:-2" -q:v 5 "frames/$id/%04d.jpg" || echo "sample $id failed"
  echo "$id: $(ls frames/$id | wc -l) frames"
}
ex stick 'END 2026*'
ex kahani 'Khud se pyar*'
ex nature 'जब*'
ex dfm 'We save hundreds*'
ex facts 'A magnetar*'
exit 0
