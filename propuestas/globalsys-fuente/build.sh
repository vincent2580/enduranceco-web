#!/bin/bash
# Reconstruye las propuestas de GlobalSys y las copia en propuestas/globalsys/ (lo que se publica).
#   bash propuestas/globalsys-fuente/build.sh                 # textos + las cuatro propuestas
#   bash propuestas/globalsys-fuente/build.sh p02-producto    # textos + solo esa propuesta
# Necesita Node 22 o superior y Python 3. La primera vez descarga las dependencias (node_modules, nunca se suben).
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"
PUB="$SRC/../globalsys"
export ASTRO_TELEMETRY_DISABLED=1

python3 "$SRC/_content/build_content.py"

if [ $# -eq 0 ]; then set -- p01-clasico p02-producto p03-perfil p04-historia; fi
for p in "$@"; do
  echo "== $p"
  cd "$SRC/$p"
  [ -d node_modules ] || npm ci --no-audit --no-fund
  rm -rf dist
  npm run build
  test -f dist/index.html
  rm -rf "${PUB:?}/$p"
  cp -R dist "$PUB/$p"
  rm -rf dist .astro
done

cd "$SRC/../.."
python3 tools/web_check.py .
