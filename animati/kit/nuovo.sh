#!/bin/bash
# bash nuovo.sh ritagli|leggenda /tmp/lavoro/<slug>/film   -> cartella di lavoro pronta (prima volta: scarica three.js e le voci, circa 1 minuto)
set -e; K="$(cd "$(dirname "$0")" && pwd)"; S="$1"; D="$2"; [ -d "$K/$S" ] && [ -n "$D" ] || { echo "uso: bash nuovo.sh ritagli|leggenda cartella"; exit 1; }
C="${CACHE_ANIMATI:-$HOME/.cache/animati}"; mkdir -p "$D/scene" "$D/out" "$C"
cp -r "$K/$S/." "$D/"; cp -r "$K"/{comune.js,render.mjs,prepara.py,voci.py,controlla.py,audio} "$D/"
if [ ! -d "$C/node_modules/three" ]; then (cd "$C"; [ -f package.json ] || echo '{"private":true}' > package.json; npm i three@0.170 playwright-core @fontsource/jost @fontsource/fraunces @fontsource/outfit --no-audit --no-fund --loglevel=error); fi
ln -sfn "$C/node_modules" "$D/node_modules"
python3 -c "import onnxruntime,espeakng_loader,phonemizer,soundfile,scipy,pyloudnorm" 2>/dev/null || pip install --break-system-packages -q onnxruntime espeakng-loader phonemizer-fork soundfile scipy numpy pyloudnorm sherpa-onnx
V="https://github.com/k2-fsa/sherpa-onnx/releases/download"; mkdir -p "$C/voci"
[ -f "$C/voci/kokoro-multi-lang-v1_0/model.onnx" ] || curl -fsSL --retry 3 "$V/tts-models/kokoro-multi-lang-v1_0.tar.bz2" | tar xj -C "$C/voci"
# riconoscitore: da' i tempi delle parole alle registrazioni e ricontrolla la voce alla fine. Si scarica in sottofondo (490 MB)
[ -f "$C/voci/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/ort.config" ] || (nohup sh -c "mkdir -p '$C/voci/.p' && curl -fsSL --retry 3 $V/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2 | tar xj -C '$C/voci/.p' && mv '$C/voci/.p/'* '$C/voci/'" >/dev/null 2>&1 &)
ln -sfn "$C/voci" "$D/voci"
fc-list | grep -q "Inter Display" || echo "NOTA: manca il font Inter Display (i testi useranno un sostituto)"
echo "pronto: $D"
