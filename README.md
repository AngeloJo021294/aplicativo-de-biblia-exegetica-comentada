# Aplicativo de Bíblia exegética comentada

Bíblia de estudo em português, comentada versículo a versículo, feita para o celular. Abre direto, sem conta nem login, pode ser instalada na tela inicial e funciona sem internet depois de baixada.

## O que há em cada versículo

- **Comentário**: exegese reformada (110 versículos), notas de estudo, expressões explicadas, visão do trecho e o capítulo em perspectiva reformada (os 1.189 capítulos) e costumes da época. Todos os 31.104 versículos têm pelo menos uma nota.
- **Palavras**: hebraico e grego palavra por palavra, com sentido em português e dicionário hebraico.
- **Contexto**: temas, pessoas e introdução ao livro.
- **Referências** cruzadas e **Minha nota**, guardada só no aparelho.

## Pastas

- `site/`: o aplicativo. `site/dados/` é gerada e não vai para esta ramificação.
- `src/capitulos/`: visão de cada capítulo. `# GEN` abre o livro e cada linha é `capítulo texto`.
- `src/comentario/`: exegese por versículo (`E` exegese, `D` doutrina, `A` aplicação).
- `src/costumes.txt`: notas histórico-culturais, `título | versículos | texto`.
- `src/glossario.txt` e `src/glossario-grego.txt`: número de Strong para o português.
- `src/baixar_fontes.sh` e `src/aquifer.txt`: baixam as fontes em versões fixas.
- `src/build.py` e `src/notas.py`: montam `site/dados/`.
- `testes/celular.js`: teste em tela de celular, com Playwright.

## Montar e abrir

```sh
src/baixar_fontes.sh fontes
python3 src/build.py fontes
python3 -m http.server 8765 --directory site
```

## Autoria e licenças

Os textos de `src/capitulos/`, `src/comentario/` e `src/costumes.txt` foram escritos por IA (Claude): confira tudo pela Escritura (At 17.11).

- Aquifer Open Study Notes (notas, introduções, temas, pessoas) e Aquifer Open Bible Dictionary, © 2026 Mission Mutual, adaptação de obras © 2023 Tyndale House Publishers: CC BY-SA 4.0
- Biblica Study Notes, © 2023 Biblica Inc.: CC BY-SA 4.0
- unfoldingWord Translation Notes, © 2022 unfoldingWord, aqui resumidas: CC BY-SA 4.0
- UBS Dictionary of Biblical Hebrew, © 2023 United Bible Societies: CC BY-SA 4.0
- Bíblia Livre: CC BY. STEPBible, Tyndale House Cambridge: CC BY 4.0. Referências: OpenBible.info, CC BY
- Letras Figtree, Literata e Noto Serif Hebrew: SIL Open Font License 1.1

O que está em `site/dados/` e vem das obras CC BY-SA segue a mesma licença.
