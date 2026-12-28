# Aplicativo de Bíblia exegética comentada

Bíblia de estudo em português, comentada versículo a versículo, feita para o celular. Abre direto, sem conta nem login, pode ser instalada na tela inicial e funciona sem internet depois de baixada.

Abrir: https://angelojo021294.github.io/aplicativo-de-biblia-exegetica-comentada/

## O que há em cada versículo

- **Comentário**: exegese reformada (110 versículos), notas de estudo, expressões explicadas, visão do trecho e o capítulo em perspectiva reformada (os 1.189 capítulos) e costumes da época. Todos os 31.104 versículos têm pelo menos uma nota.
- **Palavras**: hebraico e grego palavra por palavra, com sentido em português e dicionário hebraico.
- **Panorama**: autor, destinatários, data, contexto, intenção, doutrinas, esboço e o ensino de cada capítulo, nos 66 livros.
- **Curiosidades** e costumes da época no meio da leitura (podem ser escondidos).
- **Mapas e fotos**: mapa interativo com 1.029 lugares, 17 viagens passo a passo e 1.251 fotos, cada uma com a explicação de por que está ali e versão em alta, até 4K.
- **Traduções**: cinco em português, três com a Bíblia inteira e duas só com o Novo Testamento. ARA, NVI, NVT e ARC têm direitos reservados: botões abrem o mesmo versículo no Bible.com.
- **Referências** cruzadas e **Minha nota**, guardada só no aparelho.

## Pastas

- `site/`: o aplicativo. `site/dados/` e `site/fotos/` são geradas e não vão para esta ramificação.
- `src/capitulos/`: visão de cada capítulo. `# GEN` abre o livro e cada linha é `capítulo texto`.
- `src/comentario/`: exegese por versículo (`E` exegese, `D` doutrina, `A` aplicação).
- `src/costumes.txt`: notas histórico-culturais, `título | versículos | texto`.
- `src/glossario.txt` e `src/glossario-grego.txt`: número de Strong para o português.
- `src/baixar_fontes.sh` e `src/aquifer.txt`: baixam as fontes em versões fixas.
- `src/livros.txt`, `src/curiosidades.txt` e `src/fotos.txt`: panoramas, curiosidades e motivo de cada foto. Foto sem motivo não entra.
- `src/viagens.txt`: paradas das viagens. `src/midia.py`: mapas, fotos e traduções.
- `src/build.py` e `src/notas.py`: montam `site/dados/`.
- `testes/celular.js`, `testes/mapas.js`, `testes/estudo.js` e `testes/sem-internet.js`: testes em tela de celular, com Playwright.

## Montar e abrir

```sh
# precisa de Python 3 com Pillow e do poppler-utils
src/baixar_fontes.sh fontes
python3 src/build.py fontes
python3 -m http.server 8765 --directory site
```

## Publicar

A ramificação `gh-pages` guarda só o aplicativo pronto (`site/` com `site/dados/` e `site/fotos/`), e o GitHub Pages serve essa ramificação. Depois de montar: `src/publicar.sh`.

## Autoria e licenças

Os textos de `src/capitulos/`, `src/comentario/`, `src/costumes.txt`, `src/livros.txt`, `src/curiosidades.txt` e `src/fotos.txt` foram escritos por IA (Claude): confira tudo pela Escritura (At 17.11).

- Aquifer Open Study Notes (notas, introduções, temas, pessoas) e Aquifer Open Bible Dictionary, © 2026 Mission Mutual, adaptação de obras © 2023 Tyndale House Publishers: CC BY-SA 4.0
- Biblica Study Notes, © 2023 Biblica Inc.: CC BY-SA 4.0
- unfoldingWord Translation Notes, © 2022 unfoldingWord, aqui resumidas: CC BY-SA 4.0
- UBS Dictionary of Biblical Hebrew, © 2023 United Bible Societies: CC BY-SA 4.0
- Nova Versão de Acesso Livre: CC BY-SA 4.0. Bíblia Portuguesa Mundial: domínio público. Bíblia Livre Para Todos, © 2022 Free Bible Ministry, e Tradução para Tradutores, © 2018 Ellis W. Deibler Jr.: CC BY-SA 4.0
- Lugares: ACAI, © 2024 BiblioNexus (CC BY-SA 4.0), e OpenBible.info (CC BY 4.0). Contornos: Natural Earth, domínio público
- Fotos: UBS Images, © United Bible Societies (CC0 e CC BY-SA 4.0), e FIA Images, © 2025 Word Collective (CC BY-SA 4.0), convertidas
- Bíblia Livre: CC BY. STEPBible, Tyndale House Cambridge: CC BY 4.0. Referências: OpenBible.info, CC BY
- Letras EB Garamond, Figtree, Literata e Noto Serif Hebrew: SIL Open Font License 1.1

O que está em `site/dados/` e vem das obras CC BY-SA segue a mesma licença.
