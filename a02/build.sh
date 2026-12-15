set -e
npx --no-install esbuild main.js --bundle --minify --legal-comments=inline --outfile=game.js
python - <<'PY'
from pathlib import Path as P
P('../docs/a02.html').write_text(P('shell.html').read_text().replace('/*BUNDLE*/','/*'+P('../node_modules/three/LICENSE').read_text()+'*/\n'+P('game.js').read_text()))
PY
