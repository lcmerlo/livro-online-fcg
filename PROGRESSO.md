# Progresso: fusão do `livro-quarto` com o `livro-base` (PR 1)

Registro do trabalho em etapas (caminho longo, branch `fusao-perfis`). Ao retomar: ler este
arquivo, o plano (`_scratch/fusao-dos-projetos-plano.md`) e conferir o disco (`git status`,
`git diff`) antes de seguir. Sai no último commit do branch.

## Etapas

- [x] 1. O site de autoria: o perfil `autoria` no lugar do `lab`, as páginas do `livro-base`
  (apêndices, modelos, capítulos de exemplo, applets, imagens) e o fim do laboratório (itens 1
  a 3 da seção 2 do plano, com os destinos da seção 3).
- [x] 2. Os rascunhos: `_quarto-rascunhos.yml` e `rascunhos/` fora do git, as cópias da pasta
  Conteúdo FCG e `teste.qmd`; a tolerância do render e do verificador (item 4).
- [x] 3. As verificações: testes de unidade do `livro-base`, `browser.mjs` do `livro-base` com
  as páginas em paralelo, a impressão digital no `publish.yml` e as ações no Node 24 (item 5 e
  as mudanças 2 e 3 do pedido).
- [x] 4. O `livro-base` congelado: registros em `_interno/livro-base/`, o glossário em
  `_interno/glossario.md`, a E7 em `pendencias.md` (item 6, menos o commit de lá).
- [x] 5. Comentários, regras e documentos (item 7, seção 5 do plano), com a linha em
  `decisoes.md`.
- [ ] 6. Antes do pull request: as verificações completas, a comparação do `docs/` com a
  referência, os tempos; depois, push, pull request e a verificação do GitHub.
- [ ] 7. Depois do "integre" do autor: merge; no `livro-base`, o commit de congelamento;
  apagar `applets-src/` e `_interno/oficina/testes/`; acompanhar a publicação; memória.

## Medidas e referências

- Referência do `docs/` da `main` (`1171a94`), gerada em 2026-11-29: na pasta temporária da
  sessão (`docs-ref/`). A data de `index.html` ("29 de novembro de 2026") muda se o render for
  em outro dia; se a pasta temporária sumir, refazer com um `git worktree` da `1171a94`.
- Antes da fusão, no GitHub (push `1171a94`): 362 s no total, 310 s nos testes do navegador.
- Antes da fusão, neste computador: testes do navegador em 242 s (70 de 70, 8 páginas de
  `docs-lab/`).
- Depois da etapa 3, neste computador: testes do navegador em 334 s (84 de 84, 20 páginas de
  `docs-autoria/`), com até 4 páginas juntas; os laços por todas as páginas (larguras, painel,
  axe, capturas) somam uns 244 s. Sem o paralelo (`PARALLEL=1`), 720 s (12 min), perto dos 13
  que o plano estimava. Testes de unidade: 90 (eram 47).
- Depois da etapa 1, o `docs/` difere da referência só nos 7 applets novos em
  `docs/applets/` (o `resources` do `_quarto.yml` copia todo `applets/*.js`; nenhuma página
  pública os carrega). O trecho só de autoria da `index.qmd` não deixa rastro no `docs/`.

## Decisões e achados

- `primeiras-nocoes`: vai para `rascunhos/` a versão escolhida pelo autor (resposta 2 do plano,
  "retas iguais como paralelas"), a das 18h28 de 25/11, que está no laboratório do
  `livro-base`; a da pasta Conteúdo FCG (18h21) fica lá, como os outros originais.

- Modelo de capítulo (resposta do autor, 2026-11-29): fica o texto do `livro-base`, com as
  duas figuras daqui (escritas no estilo do texto de lá); sem o exercício só com solução.
- `laboratorio/arranjos.qmd` tinha uma seção a mais, "Num capítulo: entre a instrução e a
  pergunta", que nenhum teste conferia e que o modelo de capítulo já mostra: não veio
  (seção 3 do plano: fica o do `livro-base`, mais o que a página daqui confere).
- Rótulos com o prefixo `modelo-`: `esqueleto.qmd` (todos), `blocos.qmd`
  (`exr-modelo-blocos-…`), `combinacao-linear.qmd` e os novos de `formulas.qmd`
  (`def-modelo-norma`, `eq-modelo-multiplo`). Os dos apêndices ficam (não são modelos).
- O texto dos apêndices ainda fala do laboratório, de `_site/` e do `livro-base` como base:
  vai na etapa 5, com os outros documentos.

- Rascunhos: os 10 `.qmd` da pasta Conteúdo FCG copiados para `rascunhos/` (9 iguais aos
  originais; `primeiras-nocoes` na versão das 18h28, como acima), mais `teste.qmd`. O site de
  autoria com os rascunhos é gerado (23 s); o verificador dá 60 avisos, todos neles (43 do
  `teste.qmd`, que usa macros do MathJax; um link para `coordenadas-operacoes-geometricas.qmd`,
  nome antigo de `operacoes-geometricas-com-coordenadas.qmd`; uma âncora; um título de
  definição). Conferido numa cópia: um applet em `applets/rascunhos/` funciona num rascunho, e
  usado fora deles é erro.

- Ações do `publish.yml` no Node 24 (conferido o `runs.using` de cada versão):
  `checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `upload-pages-artifact@v5` (usa o
  `upload-artifact@v7`), `deploy-pages@v5`, `cache/restore@v6` e `cache/save@v6`. A
  `quarto-dev/quarto-actions/setup@v2` é composta e não usa outra ação.
- `browser.mjs`: o do `livro-base`, com as páginas lidas do site gerado (sem os rascunhos), os
  caminhos de `capitulos/` trocados por `modelos/`, a verificação do `color-models` que só o
  daqui tinha e os laços por todas as páginas em paralelo (`PARALLEL`, padrão até 4).
- Repositório privado `lcmerlo/livro-base` criado em 2026-11-29 com o `main` em `818d200`
  (remote `origin` acrescentado lá); as alterações sem commit de lá ficaram como estavam.

- Etapa 5: o `docs/` comparado com a referência (script em
  `compara-docs.py`, na pasta temporária): `index.html`, `acessibilidade.html`, `search.json`
  e o CSS iguais; 7 applets a mais em `docs/applets/`; 4 arquivos diferentes só nos
  comentários (`src/applet/applet.js`, `src/site/annotations.js`, `src/site/boot.js`,
  `applets/color-models.js`). A explicar ao autor antes do pull request.
- Ações desligadas no repositório `lcmerlo/livro-base`: o workflow de lá nunca rodou no GitHub
  e falhou no primeiro push (`node --test tests/unit/`, que o Node 22 não aceita); um arquivo
  congelado não precisa dele, e o commit de congelamento falharia de novo.

## O pedido (copiado)

> Continuo, num chat novo, a fusão do `livro-quarto` com o `livro-base`, aprovada em
> 2026-11-29. Você só vê este texto, o `AGENTS.md`, o `CLAUDE.md` global e a memória; o resto
> está nos arquivos citados. Responda em português do Brasil.
>
> Os projetos:
> - `livro-quarto`: /Users/leandro/Developer/LivroOnline/livro-quarto (este; no GitHub,
>   `lcmerlo/livro-online-fcg`, que publica o site);
> - `livro-base`: /Users/leandro/Developer/LivroOnline/livro-base (só neste computador, sem
>   remote).
>
> ## Onde estamos
>
> O plano está em `_scratch/fusao-dos-projetos-plano.md`, **aprovado**. São três pull
> requests: o PR 1, a fusão técnica (este chat); o PR 2, diretrizes técnicas e Princípios como
> páginas, **adiado**; o PR 3, `arquitetura.md` e `guia-editorial.md` como Apêndices A e B,
> num chat depois deste.
>
> A aprovação veio com mudanças, que valem por cima do plano:
>
> 1. **As da seção 4 de `_scratch/liberdade-para-testar.md`** ("O que muda no plano da
>    fusão"):
>    - "Demanda com mais de uma etapa", do `AGENTS.md` do `livro-base`, entra como parte do
>      caminho longo: o `PROGRESSO.md` só em trabalho num branch, e sem "pergunte ao autor
>      antes do primeiro commit" (vale o item "Alterações sem commit" do `AGENTS.md` daqui);
>    - o Apêndice B e o modelo Fórmulas chegam com `\sen` e `\med` na tabela das macros.
> 2. **Os testes do navegador** (seção "Testar só o que mudou", da mesma análise):
>    - pular os testes do navegador quando o que eles leem não mudou, por uma impressão
>      digital (hash) do `docs-autoria/`, de `tests/` e da versão do Chrome. Ela é a chave de
>      um cache do GitHub, gravada só depois de uma verificação verde, e compara com a última
>      versão aprovada, nunca com o commit anterior;
>    - conferir as páginas em paralelo, para encurtar sem deixar nada sem testar;
>    - medir o tempo antes e depois, aqui e no GitHub (o plano estima uns 13 e 15 minutos sem
>      essas duas mudanças).
> 3. **As ações do `publish.yml` com o Node 20.** Na verificação de 29/11, o GitHub avisou que
>    `actions/deploy-pages@v4` usa o Node 20, que está sendo aposentado. Atualize-a para a
>    versão que roda no Node 24 e confira as outras do arquivo (`checkout@v4`,
>    `setup-node@v4`, `upload-artifact@v4`, `upload-pages-artifact@v3`).
>
> Já feito, antes do branch: `main` = `origin/main` = `1171a94`, com três commits pelo caminho
> curto (`d153c79`, a seção "Caminho curto e caminho longo" do `AGENTS.md`; `eaca0c8`, o fundo
> `sand-0`; `1171a94`, `\sen` e `\med` no `math/macros.json`). Os descartes da resposta 1 do
> plano também já foram feitos: a linha de `primeiras-nocoes` no `_quarto-lab.yml` saiu, e a
> cópia `laboratorio/primeiras-nocoes.qmd` e `assets/js/` foram movidas para `_scratch/`. O
> `livro-base` está em `818d200`, com quatro alterações sem commit (`_quarto-lab.yml`,
> `math/macros.json` e duas cópias de rascunho em `laboratorio/`), que ficam como estão.
>
> ## Minhas respostas (preencha antes de enviar)
>
> 1. Os seis rascunhos da pasta Conteúdo FCG (a metade da pergunta 2 do plano que ficou sem
>    resposta): Atualmenete existem 10 rascunhos no formato .qmd na pasta Conteúdo FCG,
>    copie-os  para `rascunhos/' mantendo os originais na pasta.
> 2. Repositório privado `lcmerlo/livro-base` no GitHub, antes de congelar o `livro-base`: sim.
> 3. Integrar o PR 1: esperar eu dizer "integre", depois de ver o site de autoria no branch
>
> Se algum item ainda tiver colchetes, leia os arquivos, não crie branch nem faça commit e
> pergunte a mim só o que faltar.
>
> ## O que fazer
>
> 1. **Leia:** no plano, o "Estado", as "Respostas do autor" e as seções 1 a 7; na análise, a
>    seção 4 e "Testar só o que mudou"; o `AGENTS.md` daqui (o texto novo) e o do
>    `livro-base`; e as sete decisões em `_scratch/fusao-dos-projetos.md`. Confira com
>    `git log` nos dois projetos e com `gh pr list` se algo mudou desde 2026-11-29.
> 2. **Antes do branch:** gere o `docs/` da `main` (`quarto render --to html`) e guarde uma
>    cópia na pasta temporária da sessão. Ela é a referência da conferência "o `docs/` sai
>    igual antes e depois".
> 3. **Caminho longo:** crie o branch `fusao-perfis` a partir da `main` e um `PROGRESSO.md` na
>    raiz, com este pedido e a lista de etapas, um commit por etapa. Apague o `PROGRESSO.md`
>    no fim.
> 4. **O PR 1:** os itens 1 a 7 da seção 2 do plano, com os destinos da seção 3, as
>    verificações da seção 4, as regras e os documentos da seção 5 (com a linha em
>    `decisoes.md`) e as três mudanças acima. Nas páginas que se juntam (`arranjos`,
>    `formulas`, `formulas-comentadas`, o modelo de capítulo), vale o que a seção 3 já
>    decidiu; se dois textos divergirem no conteúdo matemático ou didático, mostre-me os dois
>    trechos e pergunte qual fica.
> 5. **Antes de abrir o pull request:** testes de unidade, os dois renders (o público e o
>    `autoria`), o verificador nos dois modos, os testes do navegador, `git diff` e a
>    comparação do `docs/` com a referência, que deve sair idêntica; se não sair, explique
>    cada diferença antes de seguir. Depois, push do branch, o pull request e a verificação do
>    GitHub (diga-me quanto levou).
> 6. **Depois do merge:**
>    - no `livro-base`, o último commit, que avisa no alto do `AGENTS.md` e do `README.md` que
>      ele está congelado (`git add` só desses dois);
>    - apagar `applets-src/` (116 MB) e `_interno/oficina/testes/` (91 MB), já aprovados
>      (resposta 4 do plano); confira antes com `git grep` que nada os cita;
>    - acompanhar a publicação na `main` e me dizer o resultado.
> 7. **Memória:** atualize `livro-base-nova-arquitetura` (fusão feita, `livro-base`
>    congelado) e procure nas outras o que cita o laboratório, `--profile lab` ou o
>    `livro-base` como lugar onde uma mudança começa.
> 8. **Ao terminar:** mostre o diff como o `AGENTS.md` pede (o resumo por etapa, porque o diff
>    é grande), os tempos medidos e o prompt do chat do PR 3.
>
> ## Cuidados
>
> - O trabalho leva de 1 a 2 dias. Se o chat ficar longo, avise-me de que vale abrir outro; o
>   `PROGRESSO.md` e o plano bastam para continuar.
> - Os rascunhos (`rascunhos/`, `applets/rascunhos/`, `_quarto-rascunhos.yml`) ficam fora do
>   git, e este computador não tem cópia de segurança: nunca rode `git clean` nem `git add -f`
>   neles.
> - No `livro-base`, só o commit de congelamento; as alterações sem commit de lá ficam como
>   estão.
> - Se eu pedir algo pequeno fora da fusão, vá pelo caminho curto na `main` e traga para o
>   branch com `git merge main`.
> - Neste projeto, o modo automático do Claude Code já recusou editar o `AGENTS.md` (a
>   autorização de push) e apagar arquivos fora do git. Se ele recusar uma ação aprovada aqui,
>   não a contorne: diga-me o que foi recusado e as saídas (eu sair do modo automático, ou eu
>   mesmo fazer a ação).
> - Fora do escopo: o PR 2; o PR 3 (só o prompt dele); mudar o conteúdo dos rascunhos.
> - Se faltar um detalhe nos arquivos, os históricos dos chats de 2026-11-29 estão em
>   `/Users/leandro/.claude/projects/-Users-leandro-Developer-LivroOnline-livro-quarto/` (o
>   desta análise: `6384bf87-6117-4fb3-ae72-e16bad77b757.jsonl`; o anterior:
>   `2e367e1c-754d-4dc9-b643-90b04e0da9d4.jsonl`).
