#!/usr/bin/env bash
# Idempotent environment setup for the Remix Atlas pipeline.
set -euo pipefail
cd "$(dirname "$0")/.."
pip install -q -r PRODUCTION_PIPELINE/requirements.txt
mkdir -p ASSETS/models ASSETS/flags_png
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s "ASSETS/models/$f" ] || curl -sL -o "ASSETS/models/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
python3 - <<'PY'
import glob, os, cairosvg
for f in glob.glob("ASSETS/flags/*.svg"):
    o = "ASSETS/flags_png/" + os.path.basename(f)[:-4] + ".png"
    if not os.path.exists(o):
        cairosvg.svg2png(url=f, write_to=o, output_width=900)
print("setup ok")
PY
