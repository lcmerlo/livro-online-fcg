# PROGRESSO: verificações mais rápidas

Tarefa em etapas, começada em 2026-12-06. As etapas 1 a 3 seguem o caminho curto (commit direto na `main`, com este arquivo **fora** do commit); a etapa 4 segue o caminho longo (branch e pull request, com este arquivo **no** branch). Ao retomar: ler este arquivo, `git status` e `git diff` (a última edição pode ter ficado pela metade).

## Pedido do autor (copiado)

> Quero tornar mais ágil e eficiente a produção do livro. As verificações estão demorando demais, mesmo depois que a pasta rascunhos/ reduziu as exigências.
>
> O QUE QUERO CONSIDERAR
> - Deixar alguns testes só para o que vai para o livro.
> - O material só para autores (modelos, apêndices) não precisa seguir as mesmas regras do livro; por exemplo, não precisa atender aos quesitos de acessibilidade.
> - Ter um branch específico para a autoria, ou até para os rascunhos, sem que isso aumente a demora.
> - Independentemente disso, achar um caminho mais ágil para produzir o livro.
>
> O QUE JÁ FOI LEVANTADO (confira antes de usar)
> - Cada verificação no GitHub (.github/workflows/publish.yml) leva de 8 a 9 minutos: testes de unidade, quarto render dos dois sites (publicado e autoria), check-site nos dois e tests/browser.mjs. O browser.mjs já é pulado quando um cache por impressão digital mostra que o mesmo conteúdo já passou.
> - tests/browser.mjs (cerca de 2.200 linhas) percorre todas as páginas de capitulos/, em-teste/, modelos/ e apendice/ em 8 larguras (de 320 a 1920 px), com o axe-core. Os testes dos componentes (applets, painel, blocos) rodam quase todos em páginas de modelos/.
> - O AGENTS.md ("Ao terminar") manda rodar no computador, antes do commit, as mesmas verificações, incluindo o browser.mjs numa mudança de applet ou de src/. O GitHub roda tudo de novo depois e só publica se tudo passar.
> - Os rascunhos estão fora do git e sem cópia de segurança: existem só no disco.
>
> HIPÓTESES DO CHAT ANTERIOR (para confirmar ou refutar; não são decisões)
> 1. Parar de rodar o browser.mjs no computador antes do commit e deixá-lo só para o GitHub.
> 2. Tirar os apêndices do axe-core e das 8 larguras. Nos modelos, manter os testes dos componentes, que são os mesmos que o estudante vê nos capítulos, mas com menos larguras.
> 3. Verificações em níveis, conforme o que mudou: rascunho, texto de capítulo, applet/src/estilos.
> 4. Um branch separado para a autoria provavelmente atrasa: modelos e apêndices mudam junto com src/ e os estilos, e haveria trabalho para juntar os branches. Para os rascunhos, um repositório privado daria cópia de segurança. Confira se o repositório do livro é público antes de sugerir um branch para os rascunhos.

Depois do diagnóstico (abaixo), o autor respondeu: "Aprovo as propostas com as recomendações na ordem sugerida."

## Decisões do autor (2026-12-06)

- **P1:** os testes do navegador desenham os applets indo direto a cada um, sem percorrer a página inteira.
- **P3:** o `browser.mjs` deixa de rodar no computador antes do commit (fica para o GitHub), e o que se confere no computador depende do que mudou (tabela da etapa 2).
- **P4, opção (b):** os apêndices saem das regras de acessibilidade: fora do axe-core, da conferência de rolagem lateral e da varredura a 320 px com todas as opções; continuam conferidos quanto a erros no console, pedidos a outros servidores, quadros desenhados e o painel abrir, numa largura (1280). Os modelos continuam com tudo: são onde os componentes do estudante são testados enquanto `capitulos/` e `em-teste/` estão vazias. Muda o alcance de uma regra fundamental (§1.2 das diretrizes: as regras "valem para todo o material do livro: o código, os capítulos, as páginas da raiz e o site de autoria").
- **P2:** a impressão digital do `publish.yml` deixa de fora a data da página inicial e os arquivos de `tests/` que o navegador não lê; o passo do navegador ganha limite de tempo de 20 min. Caminho longo.
- **P5, opção (a):** cópia de segurança dos rascunhos num repositório privado no GitHub, como tarefa à parte.
- **Não agora:** branch separado para a autoria (13 dos 22 commits que mexeram em `modelos/` ou `apendice/` desde 2026-11-29 mexeram também em código, estilos ou testes); branch para os rascunhos (o repositório `lcmerlo/livro-online-fcg` é público); menos larguras e cache por página (rever com uns dez capítulos).

## Etapas

- [x] **1. P1: ir direto a cada applet** (caminho curto; `tests/browser.mjs`)
  - Na função `mountAll`: para cada `.applet[data-applet]` ainda não montado, `scrollIntoView({ block: 'center', behavior: 'instant' })` e 60 ms de espera; numa página sem applet, nenhuma rolagem; manter `openTerms` e a espera final (até 10 s) pela montagem de todos.
  - Comentário: só os applets são montados perto da tela (`src/applet/runtime.js`, o único `IntersectionObserver` de `src/`); se outra parte passar a carregar assim, a função acompanha.
  - Testado no diagnóstico (script só de leitura, nas 22 páginas): todos os quadros desenhados nas duas larguras, e o tempo de abrir e montar caiu de 59,6 s para 7,0 s a 320 px e de 32,2 s para 6,6 s a 1280 px (soma das páginas, uma de cada vez, no Mac).
  - Procurar com `git grep` texto que descreva a rolagem pela página inteira (comentários, Apêndice A) e acertar.
  - Verificar: "Ao terminar" inteiro, com o `browser.mjs` completo no computador uma vez (a regra da etapa 2 ainda não vale, e aqui é o próprio teste que muda); anotar abaixo o tempo total antes e depois.
  - Depois do push: anotar o tempo do passo "Testes no navegador" no GitHub (antes: 377–504 s).
- [x] **2. P3: o navegador só no GitHub; o que conferir conforme o que mudou** (caminho curto; só regras)
  - Tabela para "Ao terminar":

    | O que mudou | No computador, antes do commit |
    |---|---|
    | Rascunho (`rascunhos/`, `applets/rascunhos/`) | só a prévia gerar a página (já é a regra), sem commit |
    | Só documentos fora do site (`_interno/`, `AGENTS.md`, `README.md`, `.github/copilot-instructions.md`) | `node --test "tests/unit/*.test.mjs"` (confere os números de seção citados) e `git diff` |
    | Texto de páginas do site (`capitulos/`, `em-teste/`, `modelos/`, `apendice/`, páginas da raiz) | os dois renders e os dois `check-site`, testes de unidade e `git diff` |
    | Applet, `src/`, estilos, filtros, configuração, `tests/` | o mesmo; do navegador, só um trecho (`node browser.mjs "trecho"`), quando for preciso reproduzir uma falha |

    O GitHub roda tudo, também o navegador, e só publica com tudo verde; um commit reprovado na `main` se conserta com outro commit ou `git revert`.
  - Arquivos: `AGENTS.md` ("Ao terminar"; conferir "Caminho curto e caminho longo"), `.github/copilot-instructions.md`, `README.md` (linha do `browser.mjs` e a lista de conferência), `diretrizes-tecnicas.md` §8 (e conferir §4.6), Apêndice A (`apendice/organizacao.qmd`, "Verificação" e "Comandos"), Apêndice B ("Antes de dar por pronto", em `apendice/autoria-de-capitulos.qmd`), Apêndice C (`apendice/autoria-de-applets.qmd`, "Quem mexeu num applet…"), linha nova em `decisoes.md`. Procurar o termo antigo com `git grep -n "browser.mjs\|testes do navegador"`.
  - Verificar: pelo nível "texto de páginas do site" (os apêndices mudam).
- [x] **3. P4 (b): apêndices fora das regras de acessibilidade** (caminho curto; regra e `tests/browser.mjs` no mesmo commit)
  - `browser.mjs`: separar as páginas dos apêndices das outras. Apêndices: só a 1280 px, com erros no console, pedidos a outros servidores e quadros desenhados (sem a rolagem lateral); o painel abre a 1280 px; fora das larguras 320–1920, da varredura de 320 px com todas as opções, do botão a 320 px e das 3 varreduras do axe-core. Ficam os testes próprios dos apêndices (Índice dos applets, apêndice de cores).
  - `check-site.mjs`: ver se algo de acessibilidade (alt, títulos, contraste das cores dos applets) **reprova** nos apêndices; se reprovar, passar a aviso nos apêndices, ou registrar em "Achados" para o autor.
  - Regras: §1.2 das diretrizes (a exceção dos apêndices), conferir §1.3 (regras 4 e 7) e §4.6; Apêndice A, "Verificação" (o trecho "o axe-core … em toda página"); `README.md`; o comentário do início do `browser.mjs`; linha em `decisoes.md`; `AGENTS.md`, se ele repetir o alcance.
  - Verificar: "Ao terminar" pela tabela da etapa 2 (mudança em `tests/`).
- [x] **4. P2: impressão digital e limite de tempo** (caminho longo: branch, por exemplo `impressao-digital`; este arquivo vai para o branch no primeiro commit)
  - `publish.yml`, passo "Impressão digital": de `tests/`, deixar de fora `tests/unit/` e `tests/check-site.mjs` (um arquivo novo de `tests/` entra por padrão: é o lado seguro); de `docs-autoria/index.html`, tirar a data antes de calcular (hoje `<p class="date">6 de dezembro de 2026</p>`, de `date: today` no `_quarto.yml`). Conferir que o padrão casa com a data no `index.html` gerado.
  - Passo "Testes no navegador": `timeout-minutes: 20`.
  - Comentários do `publish.yml`, §8 das diretrizes ("o site de autoria gerado, `tests/` e o Chrome"), Apêndice A, "Verificação" (o parágrafo "No GitHub"), `README.md` (linha do `publish.yml`).
  - Verificar: o pull request verde; um segundo commit no mesmo branch, sem mudar o site nem os testes do navegador (por exemplo, a marca desta etapa), deve pular o navegador.
  - Ao concluir: o que ficar em aberto daqui (achados, a etapa 5 se não estiver feita) vai para `pendencias.md`, e este arquivo é apagado num commit do branch, antes da integração.
- [ ] **5. P5: cópia dos rascunhos num repositório privado** (tarefa à parte; não muda o tempo das verificações)
  - Copiar `rascunhos/`, `applets/rascunhos/` e `_quarto-rascunhos.yml` para um repositório privado (como a cópia privada do `livro-base`), com um comando para repetir a cópia. Antes de criar o repositório no GitHub, confirmar com o autor o nome e onde fica o comando.
  - Continua valendo: nunca `git clean` nem `git add -f` nos rascunhos, no repositório do livro.

## Medidas de base (2026-12-06)

- **GitHub, 18 execuções desde 2026-11-30:** 431–540 s por verificação, das quais 377–504 s no passo "Testes no navegador"; gerar o site de autoria, 16–26 s; o resto, menos de 5 s por passo. O navegador foi pulado em 2 execuções (43–47 s no total).
- **Dentro do `browser.mjs`** (média de 4 execuções; cada verificação imprime o seu tempo no log): 8 larguras, 142 s; 3 varreduras do axe-core, 87 s; 320 px com todas as opções, 53 s; capturas, 25 s; painel e botão em todas as páginas, 24 s; os cerca de 70 testes dos componentes, 113 s. Total de cerca de 444 s, 86 verificações.
- **Páginas:** 22 (2 da raiz, 13 de `modelos/`, 7 de `apendice/`); `capitulos/` e `em-teste/` vazias. Os 7 apêndices levam 60–66% do tempo de abrir e montar e 49% do axe-core; a 320 px, têm de 22 mil a 60 mil px de altura; 88% do tempo de abrir e montar era a pausa de 60 ms a cada meia tela.
- **No computador:** o `browser.mjs` levava 4 min em 2026-11-27, com 68 verificações (`decisoes.md`).

## Resultados

(preencher a cada etapa: tempos antes e depois, verificações, commits)

- **Etapa 1** (commit `af86684`, 2026-12-06): `mountAll` leva cada applet ainda não montado ao meio da tela (`scrollIntoView`, 60 ms), em vez de percorrer a página a cada meia tela. Nenhum outro texto descrevia a rolagem pela página inteira (procurado com `git grep`): só o comentário da função mudou.
  - No Mac, `npm ci` + `node browser.mjs` completo: **343 s antes, 172 s depois**, 86 de 86 nas duas vezes. Por verificação (antes → depois): cada largura, 11–22 s → 4–5 s; 320 px com todas as opções, 52 s → 4 s; axe-core, 14/26/20 s → 7/7/7 s; capturas, 16 → 12 s; os testes dos componentes, sem mudança.
  - "Ao terminar": testes de unidade (111 de 111), os dois renders e os dois `check-site` sem erro (os 74 avisos do site de autoria são todos dos rascunhos), `git diff`.
  - GitHub (execução 47722520761, push na `main`, verde e publicado): passo "Testes no navegador" **277 s** (antes, 377–504 s); a verificação inteira, 336 s (antes, 431–540 s). Por verificação: as 8 larguras, 68 s (antes, 142 s em média); 320 px com todas as opções, 8 s (antes, 53 s); as 3 varreduras do axe-core, 53 s (antes, 87 s); capturas, 21 s (antes, 25 s). O que sobra é sobretudo os cerca de 70 testes dos componentes (cerca de 113 s), que esta etapa não toca.
- **Etapa 2** (commit `4d98391`, 2026-12-06): a tabela, com duas mudanças em relação ao plano: `vendor/` entra na linha do código, e o trecho do navegador serve também para "conferir uma verificação nova" (quem muda o `browser.mjs`). Material: `AGENTS.md` ("Ao terminar"; "Caminho curto e caminho longo" já dizia "as verificações de 'Ao terminar'" e ficou), diretrizes §8 e §4.6 (o item das verificações: "no GitHub, os testes do navegador"), Apêndice A ("Verificação", com a tabela; "Comandos"; a receita "Um applet novo", passo 2), Apêndice B ("Antes de dar por pronto", com os testes de unidade na lista, como a tabela pede para texto de páginas do site), Apêndice C ("Antes de dar por pronto"), `README.md` (linha do `browser.mjs` e a lista de conferência), instruções do Copilot, `vendor/VERSIONS.md` (achado pelo `git grep`: a versão nova se integra com o pull request verde), linha em `decisoes.md`; e a memória do assistente (tempo do navegador).
  - Verificado pelo nível "texto de páginas do site": testes de unidade (111 de 111), os dois renders e os dois `check-site` sem erro (74 avisos, todos dos rascunhos), `git diff`.
  - GitHub (execução 47724052414, push na `main`, verde e publicado): passo "Testes no navegador" 241 s (rodou, porque os apêndices mudaram); a verificação inteira, 296 s.
- **Etapa 3** (commit `556f05f`, 2026-12-06): no `browser.mjs`, os apêndices saem das 8 larguras, da varredura a 320 px com todas as opções, do botão a 320 px e das 3 do axe-core (`accessiblePages`, as outras páginas); ganham uma verificação própria, "apêndices, a 1280 px: sem erros, sem outros servidores e com os quadros desenhados", e o painel os abre só a 1280 px. Saiu também o axe-core de dentro do teste da tabela das cores (o menu aberto). Ficaram os testes próprios dos apêndices, inclusive a conferência do Índice de que um diagrama que rola fica ao alcance do Tab: é barata e confere o código de `terms.js`. No `check-site.mjs`, um `iframe` sem `title` e um applet sem `spoken` viram avisos nos apêndices (`failAccess`); conferido à mão: sem o nome lido, aviso no apêndice de cores e erro em `modelos/multiplo-escalar.html`. Material: diretrizes §1.2 (§1.3, §4.6 e §8 conferidos, sem mudança), Apêndice A ("Verificação": o parágrafo do `browser.mjs` e o do site de autoria), `README.md`, linha em `decisoes.md`; `AGENTS.md` e as instruções do Copilot não repetem o alcance.
  - Verificado pelo nível "código": testes de unidade (111 de 111), os dois renders e os dois `check-site` sem erro (74 avisos, todos dos rascunhos), `git diff`; e o `browser.mjs` inteiro uma vez, por ser o próprio teste que muda: **87 de 87, 157 s** (depois da etapa 1, 172 s).
  - GitHub (execução 47726153419, push na `main`, verde e publicado): passo "Testes no navegador" **246 s** (etapa 2: 241 s); a verificação inteira, 311 s. As verificações que passam por todas as páginas caíram de 129 s para 115 s (as larguras, de cerca de 7,3 s para 6,5 s cada; o axe-core, de 44 s para 35 s), mas as outras variaram +15 s de uma execução para a outra (capturas, +4 s), e o total ficou igual. O ganho de tempo desta etapa é pequeno porque a etapa 1 já tinha tirado quase todo o custo dos apêndices (a pausa a cada meia tela); o ganho que fica é o de nenhuma falha só de acessibilidade num apêndice parar a publicação.

- **Etapa 4** (branch `impressao-digital`, 2026-12-06): no passo "Impressão digital", a conta deixa de fora `tests/unit/` e `tests/check-site.mjs` (de `tests/`, ficam `browser.mjs`, `lib.mjs`, `examples.mjs`, `figures.mjs`, `fixtures/`, `package.json` e `package-lock.json`: um arquivo novo entra, o lado seguro) e a data de `docs-autoria/index.html`: a página inicial entra com `<p class="date">…</p>` esvaziado por `sed` antes do hash. O passo "Testes no navegador" ganha `timeout-minutes: 20`. Material: comentários do `publish.yml`, diretrizes §8, Apêndice A ("Verificação"); o `README.md` ("browser.mjs, que não roda de novo num conteúdo já aprovado") continua certo e ficou. Sem linha em `decisoes.md`: muda uma técnica, não uma regra.
  - Conferido no Mac, no `docs-autoria/` gerado: o padrão casa com a data (linha 527, `<p class="date">6 de dezembro de 2026</p>`); com a data trocada por "17 de janeiro de 2027", a impressão digital sai igual; com outra mudança na página inicial, sai diferente. A data só aparece nessa página (nas outras, "2026-12-06" é texto do Apêndice B e de `modelos/blocos.qmd`).
  - Verificado pelo nível "código" (o `publish.yml` é configuração): testes de unidade (111 de 111), os dois renders e os dois `check-site` sem erro (74 avisos, todos dos rascunhos), `git diff`.
  - GitHub, pull request #26 (commit `7a8e924`, execução 47729489354, verde): o navegador rodou, porque o Apêndice A mudou e a conta da impressão digital é nova: **285 s**; a verificação inteira, 330 s. Chave aprovada: `navegador-aprovado-8107d8e1…`. O commit seguinte, só com esta marca, deve pular o navegador.

## Achados

- **O teste das citações lê também o que está fora do git:** `tests/unit/citations.test.mjs` percorre o disco, e reprovou duas citações deste arquivo que citavam o Apêndice A por um trecho entre aspas, e não pelo título de uma seção (corrigidas aqui, na etapa 1). No GitHub, onde este arquivo não existe, passaria. Vale para qualquer `PROGRESSO.md`: citar apêndice só pelo título exato da seção.

- **Travamento sem limite:** em 2026-12-06, na primeira tentativa do PR #25, os testes do navegador pararam depois de "largura 320" e ficaram 71 min parados, até o cancelamento; o `publish.yml` não tem limite (o padrão do GitHub é 6 h). Tratado na etapa 4.
- **Rodada dupla nos pull requests:** a impressão digital aprovada num pull request não vale para o push da `main` (o GitHub não deixa a `main` ler o cache de um PR); cada integração roda o navegador de novo (PR #25: 408 s no PR e 490 s na `main`). Fica como está: evitar exigiria buscar o resultado de outra execução, o que não compensa.
- **Bloqueio por página de autoria:** em 2026-12-05, o PR dos apêndices reprovou 4 vezes seguidas (cerca de 35 min) pelo axe-core no Índice dos applets (um diagrama `pre` 1 px mais largo que a caixa, "scrollable-region-focusable"). É o caso que a etapa 3 evita.
