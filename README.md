# Aplicativo de Bíblia exegética comentada

Bíblia em português para estudo versículo a versículo, em perspectiva reformada, feita para o celular. Toque em um versículo para ler a exegese, o original em hebraico ou grego, os comentários clássicos, as referências cruzadas e as suas notas.

## Pastas

- `site/`: a página (`index.html` e `app.js`). Os dados ficam em `site/dados/`, que é gerada e não vai para o Git.
- `src/comentario/`: exegese em português, um arquivo por capítulo. Em cada versículo, `E` é exegese, `D` doutrina e `A` aplicação.
- `src/glossario.txt`: glossário de hebraico e grego (número de Strong) para o português.
- `src/baixar_fontes.sh` e `src/gill.txt`: baixam as fontes, em versões fixas.
- `src/build.py`: monta `site/dados/`.
- `testes/`: testes no navegador, com Playwright.

## Montar e abrir

```sh
src/baixar_fontes.sh fontes
python3 src/build.py fontes
python3 -m http.server 8765 --directory site
```

Abra http://localhost:8765. Com o servidor ligado, rode `node testes/celular.js` e `node testes/completo.js`.

A geração de exegeses, a tradução, as notas e os marcadores usam recursos dos artefatos do Claude e só funcionam na página hospedada lá. As exegeses e traduções geradas ficam no banco de dados daquela página, não neste repositório.

## Situação

Há exegese redigida para 110 versículos: Gênesis 1, Salmos 1 e 23, João 1.1-18, Romanos 8 e Efésios 2.1-10. Os demais são gerados pelo Claude quando o leitor pede. A exegese é escrita por IA: confira tudo pela Escritura (At 17.11).

## Fontes

- Texto: Bíblia Livre (CC BY), via scrollmapper/bible_databases
- Hebraico e grego: STEPBible, Tyndale House Cambridge (CC BY 4.0)
- Referências cruzadas: OpenBible.info (CC BY)
- John Gill, Jamieson-Fausset-Brown e João Calvino: domínio público
