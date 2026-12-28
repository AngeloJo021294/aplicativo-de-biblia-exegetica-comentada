#!/usr/bin/env bash
# Envia site/ (já montado) para a ramificação gh-pages, num commit único: o histórico não acumula os dados.
set -euo pipefail
cd "$(dirname "$0")/.."; test -s site/dados/indice.json
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; export GIT_INDEX_FILE="$T/index"
touch "$T/vazio"; git --work-tree=site add -A -f .
git update-index --add --cacheinfo "100644,$(git hash-object -w "$T/vazio"),.nojekyll"
C=$(git commit-tree "$(git write-tree)" -m "${1:-Publica o aplicativo}")
git push -f origin "$C:refs/heads/gh-pages"
