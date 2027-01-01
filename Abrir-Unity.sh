#!/bin/bash
# Prévia local do RPG em Unity.
set -eu
cd "$(dirname "$0")"
export PORTA_UNITY=8790
url="http://127.0.0.1:$PORTA_UNITY/"
if ! command -v node >/dev/null || [ ! -f UnityMare/Builds/Web/Build/Web.wasm ]; then
  echo "A prévia precisa do Node.js e de uma compilação WebGL. Consulte UnityMare/LEIA-ME.md."
  exit 1
fi
if curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q 'id="mar"'; then
  xdg-open "$url"
  exit
fi
node tools/unity-web.cjs &
jogo=$!
trap 'kill "$jogo" 2>/dev/null || true' EXIT
for passo in {1..50}; do
  kill -0 "$jogo" 2>/dev/null || exit 1
  if curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q 'id="mar"'; then
    xdg-open "$url"
    wait "$jogo"
    exit
  fi
  sleep .18
done
echo "Não foi possível iniciar a prévia."
exit 1
