# Progresso: fusão do `livro-quarto` com o `livro-base` (PR 3, um texto só para cada par)

Registro do trabalho em etapas (caminho longo, branch `fusao-textos`, a partir da `main` em
`1dab294`). Ao retomar: ler este arquivo e conferir o disco (`git status`, `git diff`) antes de
seguir; a última edição pode ter ficado pela metade. Sai no último commit do branch.

## O pedido

Copiado de `_scratch/fusao-pr3-prompt.md` (os passos 1 e 2, a leitura e o diagnóstico, foram
feitos no chat anterior; o resumo do diagnóstico está mais abaixo):

> 3. **Caminho longo**, depois das minhas respostas: branch a partir da `main`, `PROGRESSO.md`
>    na raiz com este pedido e as etapas, um commit por etapa (o `AGENTS.md`, "Caminho curto e
>    caminho longo", diz como).
> 4. **O PR 3:**
>    - o `arquitetura.md` entra no Apêndice A, e o `guia-editorial.md`, no B; os dois arquivos
>      de `_interno/diretrizes/` saem, ou ficam com uma linha que aponta para o apêndice (como o
>      `livro-base` fez em 2026-11-15), o que você recomendar;
>    - tudo o que cita os dois arquivos passa a citar os apêndices: `AGENTS.md`, `README.md`,
>      instruções do Copilot, `diretrizes-tecnicas.md` (§1.5 e as referências "guia, §N"),
>      `pendencias.md`, os comentários do código, `tests/`;
>    - atenção às verificações do site de autoria, que os apêndices passam a ter e o Markdown
>      não tinha: os links e as âncoras, e a regra da questão E16 ("board" é quadro, "slider" é
>      faixa de valores…, que proíbe os nomes do código na prosa); um texto que vem do Markdown
>      pode esbarrar nelas;
>    - as referências como "guia editorial, §6" precisam continuar achando o lugar: diga como
>      ficam.
> 5. **Antes do pull request:** as verificações de "Ao terminar" do `AGENTS.md` (os testes do
>    navegador também, porque é caminho longo) e a comparação do `docs/` com o da `main`, que
>    deve sair idêntico (os apêndices não vão ao site público). Depois, push, pull request e a
>    verificação do GitHub; integrar só quando eu disser "integre".
>
> ## Cuidados
>
> - Os rascunhos ficam fora do git, e este computador não tem cópia de segurança: nunca rode
>   `git clean` nem `git add -f` neles.
> - Fora do escopo: o PR 2 (diretrizes técnicas e Princípios como páginas) e o conteúdo dos
>   rascunhos.
> - Se o chat ficar longo, avise-me de que vale abrir outro; o `PROGRESSO.md` basta para
>   continuar.

## Respostas do autor (2026-11-29)

As divergências do par 2 se chamam "Divergência 1" a "Divergência 6", para não confundir com
as questões D1–D10 do `livro-base`.

1. **Divergência 1, onde fica o objetivo:** um por capítulo, logo depois do título (como no
   Apêndice B). O guia punha um por tópico (§1 e o exemplo do §10).
2. **Divergência 2, o que acompanha cada applet:** como o modelo de capítulo
   (`modelos/capitulo.qmd`): a instrução, num parágrafo antes do applet e sem bloco em volta,
   começa por um nome em negrito, que identifica o applet; logo depois do applet, uma pergunta
   de observação. (O diagnóstico não tinha recomendação para ela; o autor respondeu por uma
   pergunta à parte, no chat deste branch.)
3. **Divergência 3, resultados e demonstrações:** ficam o teorema, o lema, o corolário
   (`#thm`, `#lem`, `#cor`) e o `.proof` do Apêndice B.
4. **Divergência 4, a pergunta para conferir:** como no Apêndice B ("Uma pergunta de múltipla
   escolha tem as alternativas como texto e a resposta numa `.solution`"), sem o limite "até três
   itens" do guia.
5. **O que só está no guia** entra no Apêndice B como listado abaixo, sem a política de commits
   do §8 do guia (já está no `AGENTS.md` e nas diretrizes técnicas, §8) e sem o exemplo mínimo
   do §10 (repete o esqueleto do B).
6. **Os três diagramas Mermaid** do `arquitetura.md` saem (o texto, as tabelas e o grafo das
   camadas do Apêndice A já dizem o mesmo).
7. **Os dois arquivos de `_interno/diretrizes/`** ficam, cada um, com uma linha que aponta para
   o apêndice, como o `livro-base` fez: o `decisoes.md`, que não se reescreve, cita os dois.
8. **Princípios** (`_interno/diretrizes/Princípios e Especificações Operacionais-26-10-03.md`,
   linhas 30 e 32, a lista dos documentos): `guia-editorial.md` e `arquitetura.md` trocados
   pelos Apêndices B e A.
9. **Teste de unidade das citações:** confere que cada citação de um apêndice pelo título (a letra e o título entre aspas) dos arquivos
   Markdown e dos comentários corresponde a um título que existe.

Decididas no diagnóstico, sem pergunta: a **Divergência 5** (técnica) fica como no guia, §8:
antes de dar por pronto, sempre os dois sites (`quarto render --to html` e
`quarto render --profile autoria --to html`), porque um capítulo pode quebrar o site de autoria,
e com isso a publicação, sem quebrar o público. A **Divergência 6** é de fato, e o código decide:
sai do Apêndice B a frase "Dos blocos de antes, só os avisos do Quarto ainda funcionam, durante a
migração" (dão erro desde 2026-11-27, como confirma o `check-site.mjs`); duas dicas seguidas
ficam "numa sanfona" (o `filters/blocks.lua` monta um `<details>`).

## O diagnóstico (resumo do chat anterior)

### Par 1: `arquitetura.md` → Apêndice A (`apendice/organizacao.qmd`)

- **Correções de fato (o código decide):** as cores (vale o `arquitetura.md`: o `_brand.yml` tem
  "Cores do livro", as únicas que os papéis usam, e "Cores de teste", do JSX-quarto; o Apêndice A
  dizia "todas as 82 cores do livro-quarto … para testes"); `vendor/` tem também o recorte de
  ícones. O Apêndice D manda ao Apêndice A, "Cores", buscar "o modelo e as regras": a tabela dos
  papéis (dado, resultado, apoio) tem de estar lá. Fora do par: o `README.md` diz "Como criar um
  applet, passo a passo: `arquitetura.md`, §7", mas a receita é o §8; passa a apontar para o
  Apêndice C, "Um applet novo".
- **Entra no A:** o glossário mínimo; a árvore completa das pastas, com legenda (faltam no A
  `_brand.yml`, `_language.yml`, `_quarto-axe.yml`, `cspell.json`, `.github/`, `docs/`,
  `tests/output/`, `_scratch/`); a tabela "qual comando usar"; os "Pontos de atenção"; o
  parágrafo da verificação do GitHub com a impressão digital (um hash do site gerado e dos
  testes, que pula os testes do navegador quando nada mudou); nas verificações, os itens que o A
  não cita (os nomes do código na prosa, a marcação de antes, o axe-core com WCAG 2.2 A e AA).
- **Receitas:** sem duplicar. "Adicionar um capítulo" → link para o Apêndice B, "Um capítulo
  novo"; "Adicionar um applet" e "Adicionar controles" → Apêndice C, "Um applet novo" e
  "Controles". Do `arquitetura.md` fica só o que o C não diz: o applet do rascunho em
  `applets/rascunhos/`, com os `import` subindo dois níveis, o `show="fields"` e a passagem a
  teste.
- **Fica como está no A:** as partes do livro, as diretrizes dos nomes, as camadas do código, as
  telas, a acessibilidade por escolha, as fórmulas (KaTeX e Typst), o que mudou com o
  `livro-base` e o que falta.
- **Regra da questão E16** (os nomes do código, como "board" e "slider", não aparecem na prosa):
  "Os boards de um applet se redesenham juntos" vira "quadros". Os caminhos de `_interno/`
  continuam como código, e não como links, porque não estão no site.

### Par 2: `guia-editorial.md` → Apêndice B (`apendice/autoria-de-capitulos.qmd`)

- Divergências: nas respostas acima.
- **Entra no B, sem mudar a redação, só a forma:** a estrutura do tópico (núcleo, apoio,
  complementar), ajustada à Divergência 1; as referências "(§N)" aos Princípios; títulos,
  rótulos e ids estáveis, com `aliases`; a plica com o apóstrofo do teclado; `\Rightarrow`,
  `\parallel` e `\perp`; a regra do `\color` (a cor nunca é o único modo de distinguir;
  hexadecimal com `#`); a lista do que não se escreve à mão (`\overrightarrow`, `\lVert`,
  `\mathbb{R}`…); "Introduzir a notação antes de usá-la"; a aprovação do autor para conteúdo
  matemático; nas imagens: o nome e a pasta, SVG de preferência, o `fig-alt` que diz "o que ela
  mostra para a aprendizagem", o texto entre colchetes que não é o alt, nada de imagem
  decorativa, a origem das imagens de terceiros; "cada quadro tem um nome lido diferente"; o erro
  comum que "apresenta o equívoco e a correção"; "um capítulo novo pode passar a ser a
  página-modelo".
- **Fica como está no B:** os termos, as diretrizes, "Onde mexer", `reveal` e `block-labels`,
  "Quando não usar", a questão E7, a síntese, `.unlisted` e `.unnumbered`, `.mark-*`, a largura
  padrão das figuras, as referências e links, o catálogo e as tabelas de mensagens.

### As citações

As seções dos apêndices têm numeração automática (B.1, B.2… no site), que muda quando entra uma
seção nova; por isso, cita-se pelo nome da seção, que tem âncora fixa:

| Hoje | Depois |
|---|---|
| guia, §3 | Apêndice B, "Blocos" (`#blocos`) |
| guia, §4 | Apêndice B, "Fórmulas" (`#formulas`) |
| guia, §6 | Apêndice B, "Um applet no capítulo" (`#applet-no-capitulo`) |
| guia, §8 | Apêndice B, "Antes de dar por pronto" (âncora fixa nova) |
| arquitetura, §7 ou §8 | Apêndice A, "Comandos", ou Apêndice C, "Um applet novo" |

O `decisoes.md` e os registros congelados (`_interno/livro-base/`) não se reescrevem.

## Etapas

- [x] 0. O branch, este arquivo e a referência do `docs/` da `main` (com a medida dos testes do
  navegador antes das mudanças).
- [x] 1. O `arquitetura.md` no Apêndice A: o que entra, as correções de fato, as receitas como
  links, sem os diagramas Mermaid; o `arquitetura.md` fica com uma linha que aponta para o A.
  Testes: `check-site.mjs --autoria` depois do render do site de autoria.
- [x] 2. O `guia-editorial.md` no Apêndice B: as divergências como respondidas, o que só está no
  guia, a seção "Antes de dar por pronto"; o `guia-editorial.md` fica com uma linha que aponta
  para o B. Testes: os mesmos da etapa 1.
- [x] 3. As citações: `AGENTS.md`, `README.md` (com o erro do "§7"), instruções do Copilot,
  `diretrizes-tecnicas.md` (§1.5 e as referências "guia, §N"), `pendencias.md`, os Princípios
  (linhas 30 e 32), os comentários do código e dos modelos, `tests/`; o Apêndice D, "Cores"; uma
  linha em `decisoes.md`. Procurar o termo antigo com `git grep`.
- [x] 4. O teste de unidade das citações dos apêndices pelo título.
- [ ] 5. Antes do pull request: as verificações de "Ao terminar" (com os testes do navegador e
  o tempo deles, comparado com o da etapa 0) e a comparação do `docs/` com a referência (deve
  sair idêntico); levar ao `_interno/` o que este arquivo tiver de útil e apagá-lo num commit;
  push, pull request e a verificação do GitHub.
- [ ] 6. Depois do "integre" do autor: merge, acompanhar a publicação, a memória
  (`livro-base-nova-arquitetura` diz que falta o PR 3).

## Medidas e referências

- Referência do `docs/` da `main` (`1dab294`), gerada em 2026-11-30: na pasta temporária da
  sessão (`scratchpad/docs-ref/`). Se ela sumir, refazer com um `git worktree` da `1dab294`; a
  data de `index.html` muda se o render for em outro dia.
- Na `main`, neste computador (2026-11-30): testes de unidade 90 de 90; `check-site.mjs` sem
  avisos (2 páginas); `--autoria` com 20 páginas e 1 aviso, num rascunho
  (`rascunhos/vetores-definicao-geometrica.qmd:41`, título de definição); testes do navegador
  84 de 84 em 332 s.

## Decisões e achados

- Etapa 1: a legenda da árvore das pastas (✏️ ⚙️ 🏭 🔒) virou texto e linhas na tabela do
  Apêndice A, e não emojis, que o leitor de tela lê como "lápis", "fábrica"…; o diagrama das
  cores virou uma frase ("O caminho de uma cor"); "Mudar uma cor" e "Testar cores num applet"
  ficaram dentro de "Cores", e as outras receitas numa seção "Receitas". Os nomes do código na
  prosa viraram "quadro(s)" em três frases (os boards se redesenham, o toque, a depuração). O
  Apêndice B ganhou a âncora `{#capitulo-novo}`, para o link do A. `check-site.mjs --autoria`
  sem avisos novos.

- Etapa 2, para mostrar ao autor no pull request (texto didático decorrente das respostas):
  (a) na estrutura do tópico, "objetivo, pré-requisitos" saíram do núcleo, que diz agora "o
  objetivo e os pré-requisitos ficam no objetivo do capítulo" (Divergência 1); (b) o "objetivo
  breve" que o guia pedia em cada applet saiu, porque o modelo de capítulo não o tem
  (Divergência 2); (c) os exemplos ganharam o nome em negrito e a pergunta: em "O caso mais
  simples", "O que acontece com $a\vec{u}$ quando $a$ é negativo?", e no esqueleto o marcador
  "Uma pergunta sobre o que se vê no applet.".
- Etapa 2, forma: as macros numa tabela só (a do guia), na seção nova "As macros" (`#macros`),
  no lugar das três definições e da lista do B; o §7 do guia (acessibilidade e telas) virou uma
  frase em "Antes de dar por pronto"; as referências aos Princípios entram como "(§N)" no texto.
  `check-site.mjs --autoria` sem avisos novos.

- O commit da etapa 1 deixou um teste de unidade reprovado (`names.test.mjs`, "os applets e os
  textos não usam os nomes trocados": o termo "Elemento" do A trazia
  `board.create(tipo, pais, atributos)`, e o teste pede os nomes em inglês); corrigido no commit
  seguinte (`55e5a4d`). Lição: rodar os testes de unidade a cada etapa, não só o `check-site`.
- Etapa 3: as instruções do Copilot não citavam os dois arquivos (nada a mudar); `tests/` e os
  comentários do código também não, fora `modelos/esqueleto.qmd`. O Apêndice D já mandava ao A,
  "Cores", que agora tem o modelo e as regras. Ficam como estão: `decisoes.md` e os registros
  congelados de `_interno/livro-base/`, e a frase dos Princípios (§36, linha 529) que pede "um
  guia editorial curto", que é um princípio, e não uma citação do arquivo. Em
  `_interno/referencia/biblioteca-estruturas-site-diretrizes.qmd`, o aviso do início mandava ao
  `guia-editorial.md` e aos modelos de `laboratorio/`, que já não existia: passou ao Apêndice B
  e a `modelos/`.

- Etapa 4: `tests/unit/citations.test.mjs` (2 testes; 92 no total). Lê as letras dos apêndices
  na ordem de `_quarto-autoria.yml` e aceita três formas (a letra seguida de vírgula, de
  vírgula e "seção", ou de parêntese, e o título entre aspas retas ou curvas). Fora: `decisoes.md`, `_interno/livro-base/`,
  `_interno/oficina/`, os rascunhos, o gerado e o próprio arquivo do teste. Todas as citações
  de hoje passam (as de `_interno/livro-base/` também, mas não são conferidas).
- Etapa 5: `check-site.mjs` sem `--autoria` (que confere as fontes de `apendice/`) avisou
  `\color{993300}` no exemplo do B, vindo do guia, onde o verificador não olhava: a frase passou
  a "Sem o `#`, só o KaTeX aplica a cor". Lição: rodar as duas verificações a cada etapa.
