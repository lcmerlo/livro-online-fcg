# Três modelos visuais de capítulo

## Pedido (2026-12-05)

> A estrutura dos blocos do modelo atual de capítulo tem aspecto muito condensado,
> dificultando a separação visual do conteúdo. Sem acrescentar muitos tipos de blocos,
> gere 3 modelos distintos de capítulo que tenham um aspecto agradável e equilibrado

## Pedido 2 (2026-12-05)

> Corrija os erros e monte uma página com com as 4 versões do capítulo primeiras nocoes.

"Os erros": os três achados da resposta anterior (seção Achados, abaixo).

## Pedido 3 (2026-12-05)

> Gere uma página com com 3 modelos substituindo o atual bloco objetivo
> para algo como um bloco com dois subblocos com títulos Objetivo e Pré-Requisitos
> respectivamente

Decisões:

- Uma página só, `rascunhos/abertura-modelos.qmd`, com a folha
  `rascunhos/estilos/abertura.css`; nada em `filters/` nem em `styles/` muda. O bloco
  é escrito na página já na forma que o filtro produziria (`.opening`, com duas
  `.opening-part`, cada uma com o título em `.opening-label`), e não com
  `.objective`, que o filtro de hoje rotularia de novo. Como o autor escreveria o
  bloco (a frase "Antes de começar:" de hoje, separada pelo filtro, ou um bloco dentro
  do outro) fica para depois da escolha do modelo.
- O exemplo é o objetivo do rascunho `operacoes-geometricas.qmd`; a lista de
  pré-requisitos é um exemplo, tirada dos dois capítulos anteriores, só para ver a
  forma. O caso sem pré-requisitos usa o objetivo de `primeiras-nocoes.qmd`.
- Os três modelos: 1, Colunas (lado a lado; combina com o A); 2, Ficha (títulos na
  margem, entre linhas; combina com o B); 3, Cartão (fundo areia, uma parte embaixo da
  outra; combina com o C).
- O título "Pré-Requisitos" como o autor escreveu.

Etapas do pedido 3:

- [x] A página e a folha, na lista dos rascunhos
- [x] Gerar e conferir em 1280, 375 e 320 px (nada rola para o lado); o verificador
      do site de autoria não dá aviso na página
- [x] Resposta ao autor
- [x] O autor escolhe um modelo e a forma de escrever o bloco (pedido 4)

## Pedido 4 (2026-12-06)

> Troque a fonte como recomendado. Quanto aos pedidos em PRGRESSO.md, use o modelo de
> capítulo atual, mas com os títulos dos blocos como no modelo C (os blocos continuam
> sem recuo como é atualmente). Use o estilo em colunas para a abertura.
> Registre as outras configurações dos modelos de capítulo e abertura para no futuro
> poder escolher novamente.

"Como recomendado" (resposta anterior): Atkinson Hyperlegible Next no lugar da
Atkinson Hyperlegible, com o negrito em 600 em vez de 700, também nos rótulos.

Decisões:

- A fonte: `@fontsource/atkinson-hyperlegible-next` 5.3.0 (a 5.3.1 saiu no dia;
  esperar), recorte latino, 400 e 600, normal e itálico. Os arquivos da antiga saem.
  O negrito do texto (`strong`, `bolder`) cai no 600 sozinho; as regras com 700 passam a
  `$font-weight-bold` (600), um valor só. O monoespaçado (`.diagram-code`) fica em 700.
- O capítulo: o espaço entre os blocos de hoje (`--space-block`, sem `comum.css`); só os
  rótulos mudam, como no C: numa linha só deles, pequenos, em maiúsculas, azuis (o da
  observação, cinza). Também o título dos enunciados do Quarto ("Definição 1.1"). Sem
  fundo, borda nem recuo. A demonstração fica como está (o C não a mudava).
- `block-labels: above` passa a ser a escolha do livro; `run-in` continua funcionando
  e volta à forma de hoje inteira (o filtro marca o enunciado com `.run-in`). É o
  caminho de volta.
- A abertura, modelo 1 (Colunas): o autor continua escrevendo `::: {.objective}` com a
  frase "Antes de começar: ..." (nada muda no que se escreve; o Apêndice B continua
  certo). Com `above`, o filtro divide o bloco: o que vem antes da frase é o Objetivo; o
  que vem depois dela (o resto da frase, e uma lista, se houver), os Pré-Requisitos, com
  a primeira letra maiúscula. Sem a frase, só o Objetivo, na largura toda. Classes:
  `.objective` (o bloco, como hoje), `.objective-part` (cada parte), `.block-label` (o
  título de cada parte).
- O registro das outras configurações: `_interno/modelos-visuais/`, no git (os rascunhos
  não têm cópia de segurança), com as páginas e as folhas dos rascunhos de 2026-12-05 e
  um `README.md` (o que é cada modelo, o que foi escolhido, como ver de novo).
- Primeiro sem commit, para a prévia; o caminho longo (branch, documentos, testes,
  decisão em `decisoes.md`, pull request) depois que o autor aprovar.

Etapas do pedido 4:

- [x] O registro em `_interno/modelos-visuais/` (e a exceção em `.gitignore` para o
      `comparar.html` de lá, porque `_interno/**/*.html` é ignorado)
- [x] A fonte: `vendor/fonts/`, `_brand.yml`, o negrito em 600 nas folhas
      (`$font-weight-bold` em `tokens.scss`) e em `src/site/apply-prefs.html`
- [x] Os rótulos como no C e a abertura em colunas: `filters/blocks.lua`,
      `styles/blocks.scss`, `_quarto.yml`
- [x] Gerar o site de autoria com os rascunhos e conferir em 1280, 375 e 320 px:
      nada rola para o lado; só as faces 400 e 600 da fonte nova são baixadas; o
      `strong` sai igual ao 600 (sem negrito imitado pelo navegador); com
      `block-labels: run-in`, a página volta à forma de antes (só a fonte fica nova).
      Testes de unidade: 111 passam. Verificador: nenhum aviso novo (os 139 são os de
      antes, em `teste.qmd`, nos `JSX-*` e em `vetores-definicao-geometrica.qmd`). O
      filtro conferido à parte: frase quebrada em duas linhas, lista depois da frase,
      link e letra acentuada no começo, `title`, trecho com `run-in`.
- [x] Resposta ao autor, com a prévia; ele aprovou (pedido 5)

## Pedido 5 (2026-12-06)

> Realize as tarefas sugeridas e também 1) Gere pre-requisitos para o capítulo
> Vetores:Definição Geométrica para visualizar a abertura em colunas. e 2) Se possível
> use uma fonte levemente maior para a primeira letra do título dos blocos. Pode
> finalizar sem fazer perguntas. Avise quando concluir.

"As tarefas sugeridas": o caminho longo da resposta anterior (documentos, testes,
`decisoes.md`, "Ao terminar", pull request). "Finalizar": integrar o pull request com a
verificação verde.

Decisões:

- Branch `fonte-rotulos-abertura`; um commit por etapa abaixo.
- A primeira letra maior: `::first-letter` no rótulo acima do texto (o do Quarto e o do
  filtro), 1,2 vezes o tamanho dele, como versaletes. Não vale no título das partes do
  objetivo (na fonte dos títulos, sem maiúsculas) nem no rótulo na linha do texto (o
  `::first-letter` só vale num bloco).
- Os pré-requisitos do rascunho `vetores-definicao-geometrica.qmd` (fora do git, sem
  commit): a frase "Antes de começar:" no fim do objetivo, com links para as seções de
  `primeiras-nocoes.qmd` que o capítulo usa.

Etapas do caminho longo:

- [x] Começo: este arquivo no branch
- [x] O registro dos modelos (`_interno/modelos-visuais/`, `.gitignore`, Apêndice A)
- [ ] A fonte (`vendor/fonts/`, `vendor/VERSIONS.md`, `_brand.yml`, as folhas,
      `apply-prefs.html`, `camadas.svg`, `decisoes.md`)
- [ ] Os rótulos e a abertura (o filtro, `blocks.scss` com a primeira letra maior,
      `_quarto.yml`, Apêndices A e B, `modelos/blocos.qmd`, `tests/browser.mjs`,
      glossário, `decisoes.md`)
- [ ] Os pré-requisitos do rascunho (sem commit)
- [ ] "Ao terminar", com os testes do navegador
- [ ] Os achados para `pendencias.md`; apagar este arquivo; pull request; integrar

## Diagnóstico

- No modelo atual (`modelos/capitulo.qmd`), os blocos ficam a 0,75rem do vizinho
  (`--space-block`), menos que o espaço entre dois parágrafos (1rem): um bloco se lê como
  mais um parágrafo; só o rótulo em negrito o distingue.
- O rótulo vem na linha do texto (`block-labels: run-in`), sem linha, fundo nem recuo
  (`styles/blocks.scss`: "nenhum tem cor, ícone ou fundo próprios").
- Princípios, §23: "Não se cria cor, ícone ou fundo exclusivo para cada tipo; o
  agrupamento por proximidade e espaço em branco tem preferência sobre caixas aninhadas."
  As quatro famílias (abertura, matemática, atividade, apoio) podem ter tratamento comum.

## Decisões

- Nenhum tipo de bloco novo: os três modelos usam o mesmo markdown do modelo atual; só
  muda a folha de estilo (regra fundamental 6: o capítulo diz o que é, não como aparece).
- Tudo em `rascunhos/`, fora do git: as páginas, as folhas (`rascunhos/estilos/`) e a
  lista em `_quarto-rascunhos.yml`. Nada em `styles/` muda agora.
- Cada folha é CSS simples, carregada só pela sua página (`css:` no cabeçalho); usa as
  cores de `_brand.yml` pelas variáveis `--brand-…` e os papéis de `tokens.scss`; nenhuma
  cor nova.
- Os três modelos, do mais leve ao mais marcado:
  - A, Espaço: só espaço e tipografia; rótulo em linha própria.
  - B, Filete: uma linha vertical à esquerda de cada bloco, azul nos enunciados e cinza
    na prática.
  - C, Cartão: enunciados sobre fundo areia; exemplos e exercícios em cartão branco.

- O que os três têm em comum fica em `rascunhos/estilos/comum.css`: 1,75rem em volta de
  todo bloco (o A usa 2rem; o B, 1,6rem; o C, 1,5rem), 3,25rem antes de uma seção, a
  demonstração colada ao enunciado e um quadradinho no fim dela. `--space-block` não
  muda: os applets o usam por dentro.
- A observação fica com o texto no tamanho normal: "Importante" e "Cuidado" também são
  observações, e um texto menor as apagaria.
- Contraste do texto: tudo acima de 5,5:1. As linhas e o fundo areia do C são enfeite
  (o rótulo diz o que é o bloco): o fundo areia tem 1,06:1 com a página, sutil de
  propósito; se sumir num monitor, troca-se `sand-2` por `sand-3`.

## Etapas

- [x] As três páginas e as três folhas, na lista dos rascunhos
- [x] Gerar as páginas e conferir em 1280 px e em 375 px
- [x] Conferir com um rascunho de verdade (vetores-definicao-geometrica, com as folhas
      postas pelo navegador, sem mexer no arquivo do autor)
- [x] Site de autoria inteiro com os rascunhos (gerado, sem aviso nas três páginas);
      verificador sem aviso nelas; a 320 px e com o texto a 150%, nada rola para o
      lado; o foco do Tab nas abas continua com o contorno de 3 px
- [x] Resposta ao autor, com o que muda e como desfazer
- [ ] O autor escolhe um modelo (ou ajustes); depois, o caminho longo para levá-lo ao
      livro

## Achados

Os três da primeira rodada foram corrigidos no pedido 2 (acima). Mais um link do mesmo
tipo apareceu no render e foi corrigido: `JSX-consulta-rapida.qmd`, para
`../referencia/biblioteca.qmd`, outra página do estudo que não veio.

Continuam, só como informação (não são erros; o render e o verificador passam):

- Os avisos que sobram nos rascunhos: `teste.qmd` (o experimento das setas, de propósito);
  nos `JSX-*`, os avisos do Quarto (`.callout-…`) e os nomes do JSXGraph em inglês
  ("slider", "board", "glider"), que nesses textos são nomes da biblioteca; e, em
  `vetores-definicao-geometrica.qmd`, a seção "Definição de Vetor", que o verificador
  toma por título de definição (mudar o nome da seção é decisão do autor).
- Em `primeiras-nocoes.qmd`, várias observações começam com um título em negrito dentro
  do texto (`::: {.note}` seguido de `**Adiante.**`), e o site mostra "Observação.
  Adiante." O guia pede `::: {.note title="Adiante"}`. Nos modelos A e C isso fica mais
  visível: "Observação" numa linha, "Adiante." na seguinte. Com o pedido 4, é o que o
  livro mostra.
- Pedido 4: em `modelos/blocos.qmd`, o objetivo da coluna "Agora" fica em duas colunas
  dentro de meia página, apertado (as colunas descem só pela largura da tela, abaixo
  de 768 px). Num capítulo, o bloco tem a largura do texto e não aperta.
- Pedido 4: `docs-autoria/site_libs/bootstrap/vendor/fonts/` ainda tem os arquivos da
  fonte antiga, que nenhuma página pede (o Quarto não apaga). Somem num site gerado do
  zero; o `docs/` publicado é gerado do zero no GitHub.
