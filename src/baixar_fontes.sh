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
# mapas, fotos e outras traduções
mkdir -p geo/{tr,ac,ui,px,fi,img,orig}; cd geo
OB=openbibleinfo/Bible-Geocoding-Data/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f; EB=BibleNLP/ebible/2bde52b4c2cfd7056cf4ed07c48969647df79744
baixa "$RAW/$OB/data/ancient.jsonl" ancient.jsonl
for f in land lakes rivers_lake_centerlines; do baixa "$RAW/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_$f.geojson" "ne_10m_$f.json"; done
for f in porblt porbrbsl portft; do baixa "$RAW/$EB/corpus/por-$f.txt" "tr/$f.txt"; done
baixa "$RAW/$EB/metadata/vref.txt" tr/vref.txt
baixa "$RAW/scrollmapper/bible_databases/$SM/formats/json/PorNVA.json" tr/PorNVA.json
baixa "$TAR/BibleAquifer/ACAI/tar.gz/d63ac077f8dcfaebc53ec26c483b85928341ea6c" acai.tgz; tar xzf acai.tgz -C ac --strip-components 1 --wildcards '*/places/json/*'; rm acai.tgz
U="$RAW/BibleAquifer/UBSImages/790c43c1f8fe9260d47de44d25bca3bd3574dec3/por"
for n in $(seq -f %03g 1 1057); do echo "json/$n.content.json pdf/$n.content.pdf"; done | tr ' ' '\n' | xargs -P 24 -I{} sh -c 'curl -sfL --retry 3 "$1/$2" -o "ui/${2#*/}"' _ "$U" {}
for f in ui/*.pdf; do echo "$f"; done | xargs -P 6 -I{} sh -c 'pdfimages -all "$1" "px/$(basename "$1" .content.pdf)"' _ {}  # pacote poppler-utils
F="$RAW/BibleAquifer/FIAImages/9d62719bc01015edd7e8fa127ead8d9325f5643a/por/json"
for n in $(seq -f %03g 1 21); do baixa "$F/$n.content.json" "fi/por_json_$n.content.json"; done
# algumas fotos não estão mais no ar: as que faltarem ficam de fora
python3 -I "$AQUI/lista_fotos.py" fi | xargs -P 16 -n 2 sh -c 'curl -sfL --retry 2 "$1" -o "img/$0" || true'
# as mesmas fotos no tamanho original, muitas em 4K (cerca de 1,1 GB)
python3 -I "$AQUI/lista_fotos.py" fi | sed 's#/1000\.jpg$#/original.jpg#' | xargs -P 16 -n 2 sh -c 'curl -sfL --retry 2 "$1" -o "orig/$0" || true'
cd ..
echo "Arquivos da coleção Aquifer: $(find aq -name '*.json' | wc -l) (esperado: $(wc -l < "$AQUI/aquifer.txt"))"
