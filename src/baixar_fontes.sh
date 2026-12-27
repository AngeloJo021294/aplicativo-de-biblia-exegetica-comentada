#!/usr/bin/env bash
# Baixa as fontes, em versões fixas, para a pasta indicada (padrão: fontes/).
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
D="${1:-$AQUI/../fontes}"; mkdir -p "$D/jf" "$D/pillar" "$D/step" "$D/gill"; cd "$D"
RAW=https://raw.githubusercontent.com; TAR=https://codeload.github.com
SM=59b18c5af5845728c275d5b7178ad0d024172b1f
H=SOTW-Historical-Commentaries/historical-commentary-resources; HV=6bfbbb0a33655cd33bdc2a4502a34f688c206070
baixa(){ curl -sSfL --retry 3 "$1" -o "$2"; }
pacote(){ baixa "$TAR/$1/tar.gz/$2" "$3.tgz"; tar xzf "$3.tgz" -C "$3" --strip-components 1; rm "$3.tgz"; }
baixa "$RAW/scrollmapper/bible_databases/$SM/formats/json/PorBLivre.json" blivre.json
baixa "$RAW/scrollmapper/bible_databases/$SM/sources/extras/cross_references.txt" xr.txt
pacote thefrenchpressed/pillar-commentary-data adf3bac604756e0b78a4746ee1f04db5f478d960 pillar
pacote lyteword/jfb-commentary 04cfdf0ccb817b0bf4b1c6ada613f027ece87e89 jf
pacote STEPBible/STEPBible-Data 5de0a47f35f0fc13dfe1430d104e5db8a4285f9c step
# Gill: um arquivo por capítulo, na lista gill.txt
sed -E "s#^(.*/john-gill/([0-9A-Z]+)/([0-9]+)\.json)\$#$RAW/$H/$HV/\1 gill/\2-\3.json#" "$AQUI/gill.txt" > lista.tmp
xargs -P 16 -n 2 sh -c 'curl -sSfL --retry 3 --compressed "$0" -o "$1"' < lista.tmp; rm lista.tmp
echo "Capítulos de Gill: $(ls gill | wc -l) (esperado: 1189)"
