#!/usr/bin/env bash
# Baixa as fontes, em versões fixas, para a pasta indicada (padrão: fontes/).
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
D="${1:-$AQUI/../fontes}"; mkdir -p "$D/step" "$D/aq"; cd "$D"
RAW=https://raw.githubusercontent.com; TAR=https://codeload.github.com
SM=59b18c5af5845728c275d5b7178ad0d024172b1f
baixa(){ curl -sSfL --retry 3 "$1" -o "$2"; }
baixa "$RAW/scrollmapper/bible_databases/$SM/formats/json/PorBLivre.json" blivre.json
baixa "$RAW/scrollmapper/bible_databases/$SM/sources/extras/cross_references.txt" xr.txt
baixa "$TAR/STEPBible/STEPBible-Data/tar.gz/5de0a47f35f0fc13dfe1430d104e5db8a4285f9c" step.tgz; tar xzf step.tgz -C step --strip-components 1; rm step.tgz
# notas, introduções, temas e dicionários em português: aquifer.txt = coleção, versão, arquivo
cut -d' ' -f1 "$AQUI/aquifer.txt" | sort -u | while read -r r; do mkdir -p "aq/$r"; done
xargs -P 16 -n 3 sh -c 'curl -sSfL --retry 3 --compressed "https://raw.githubusercontent.com/BibleAquifer/$0/$1/por/$2" -o "aq/$0/$(basename "$2")"' < "$AQUI/aquifer.txt"
echo "Arquivos da coleção Aquifer: $(find aq -name '*.json' | wc -l) (esperado: $(wc -l < "$AQUI/aquifer.txt"))"
