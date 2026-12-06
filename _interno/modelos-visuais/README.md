# Modelos visuais do capítulo e da abertura

Os rascunhos de aparência de 2026-12-05, guardados aqui para que a escolha possa ser
refeita. Em `rascunhos/` eles ficavam fora do git, sem cópia de segurança.

## O que foi escolhido (2026-12-06)

- **O capítulo:** o espaço entre os blocos ficou como estava (`--space-block`). Os
  rótulos passaram a ser os do modelo C: numa linha só deles, pequenos, em maiúsculas e
  azuis, e o da observação cinza. A primeira letra ficou um pouco maior, um ajuste
  pedido depois. Isso vale também para o título dos enunciados
  ("Definição 1.1"). Os blocos continuam sem fundo, borda ou recuo. O que se escreve é
  `block-labels: above`, em `_quarto.yml`; a forma está em `styles/blocks.scss`.
- **A abertura:** o modelo 1, Colunas. O objetivo fica à esquerda; os pré-requisitos (a
  frase "Antes de começar: ...", que `filters/blocks.lua` separa) ficam à direita, com
  uma linha fina entre os dois.
- **A fonte do texto:** a Atkinson Hyperlegible Next, com o negrito em 600 (até então,
  Atkinson Hyperlegible, com o negrito em 700).

## O que ficou de fora

O capítulo (o conteúdo de `modelos/capitulo.qmd`, com as folhas em cima do sistema):

| Página | Folhas | O modelo |
|---|---|---|
| `capitulo-espaco.qmd` | `comum.css`, `espaco.css` | **A, Espaço**: só espaço e tipografia. O rótulo fica numa linha própria, na fonte dos títulos e em azul (exemplo e exercício em cinza); a observação e a demonstração ficam recuadas |
| `capitulo-filete.qmd` | `comum.css`, `filete.css` | **B, Filete**: uma linha vertical à esquerda de cada bloco, azul nos enunciados e cinza na prática; o objetivo fica entre duas linhas horizontais; o rótulo fica na linha do texto |
| `capitulo-cartao.qmd` | `comum.css`, `cartao.css` | **C, Cartão**: os enunciados sobre fundo areia, e o exemplo e o exercício num cartão branco com borda; o rótulo fica pequeno e em maiúsculas, acima do texto (é a parte escolhida) |
| `comparar-modelos.qmd` | `comparar.css`, `comparar.html` | as quatro versões de um rascunho lado a lado (o sistema daquele dia, A, B e C), rolando juntas |

`comum.css` é o ritmo que os três modelos compartilham e que não foi adotado. Com ele,
cada bloco fica a 1,75rem do texto em volta (hoje, 0,75rem) e cada seção ganha 3,25rem
antes do título. A demonstração fica colada ao enunciado, e um quadradinho marca o fim
dela.

A abertura (`abertura-modelos.qmd`, com `abertura.css`): o bloco de antes (o objetivo
com a frase "Antes de começar: ..."); o modelo 1, **Colunas** (o escolhido); o modelo 2,
**Ficha** (os títulos na margem esquerda, entre duas linhas, cada parte numa faixa); e
o modelo 3, **Cartão** (fundo areia, uma parte embaixo da outra).

## Como ver de novo

1. Copiar as páginas para `rascunhos/` e a pasta `estilos/` para `rascunhos/estilos/`.
2. Listar as páginas em `_quarto-rascunhos.yml`.
3. Rodar `quarto preview --profile autoria,rascunhos`.

Os links das páginas apontam para outros rascunhos (`primeiras-nocoes.qmd`,
`operacoes-geometricas.qmd`, `vetores-definicao-geometrica.qmd`), que precisam estar em
`rascunhos/`.

As folhas foram escritas sobre o sistema do commit `9d9fe15`: o rótulo na linha do texto
(`block-labels: run-in`), o objetivo num bloco só e a fonte de antes. As páginas dos
modelos A e C pedem `block-labels: above` no cabeçalho, e a do B pede `run-in` (o B
seguia a escolha do livro, que mudou; a linha foi acrescentada aqui). Com o sistema de
depois, a abertura sai em colunas também nessas páginas e a fonte é a nova. Para ver
tudo exatamente como era, gere o site a partir daquele commit, com estas páginas em
`rascunhos/`.

Para adotar outro modelo, as regras da folha dele passam para `styles/blocks.scss`
(ou para uma folha nova, listada em `_quarto.yml`). Isso é uma decisão, registrada em
`_interno/diretrizes/decisoes.md`.
