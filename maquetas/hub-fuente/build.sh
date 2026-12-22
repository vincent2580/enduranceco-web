#!/usr/bin/env bash
# Construye la maqueta del Hub y cambia maquetas/hub/ por la versión nueva. Uso, desde la raíz del repo:
#   bash maquetas/hub-fuente/build.sh
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

npm ci
npm run build
test -s dist/index.html

rm -rf ../hub
cp -R dist ../hub
echo "Listo: maquetas/hub/ actualizada. Ahora: python3 tools/web_check.py ."
