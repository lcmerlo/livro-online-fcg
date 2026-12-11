# Projeto

Livro interativo online de **Fundamentos de Cálculo e Geometria - FCG**,  desenvolvido em [Quarto](https://quarto.org/) pelo corpo docente do GGM-IME-UFF e publicado em GitHub Pages.

## Status
Em desenvolvimento. O site publicado leva o aviso "Material em construção". Os capítulos estão sendo escritos do zero. Os de antes saíram do site em 2026-11-22 e do projeto em 2026-11-30 (`_interno/diretrizes/diretrizes-tecnicas.md`, §1.4).

## Componentes de um capítulo
Repertório, não roteiro obrigatório: cada capítulo usa os componentes de que precisa, na ordem que o conteúdo pedir (ver Autoria de capítulos, "O esqueleto de um capítulo", no site de autoria).

Objetivo
Pré-requisitos
Ideia central intuitiva
Formalização
Interpretação algébrica e geométrica
Exemplos gradativos resolvidos
Applet guiado
Erros comuns
Exercícios com ajuda
Exercícios de fixação

## Bibliografia
	- Ainda não utilizada
	- Para ativar: criar na raiz 'references.bib', com as obras, e 'references.qmd', com o título da página e um bloco '::: {#refs}', listar 'references.qmd' ao fim de 'chapters' e pôr 'bibliography: references.bib' em '_quarto.yml'
	- Exemplo de citação: ... @autor2024, ...


## Linguagens de desenvolvimento
	- Markdown / QMD
	- LaTeX / BibTeX / KaTeX
	- HTML, CSS/SCSS, JavaScript


## Plataforma de desenvolvimento - Quarto

### Arquivos principais
index.qmd 		- Página inicial
acessibilidade.qmd 	- O que cada opção do painel de acessibilidade faz (o ícone do cabeçalho leva a ela sem JavaScript)
_quarto.yml 	- Configuração principal do livro
_quarto-autoria.yml - Perfil autoria: o site de autoria, com a parte Autoria (as instruções, com os exemplos funcionando) e as páginas dos testes automáticos (Componentes), gerado em docs-autoria/ e fora do site publicado
_quarto-rascunhos.yml - Perfil rascunhos (fora do git): a lista dos rascunhos de rascunhos/, usada junto com o perfil autoria
copiar-rascunhos.sh - Copia os rascunhos (rascunhos/, applets/rascunhos/ e _quarto-rascunhos.yml), que ficam fora do git, para o repositório privado lcmerlo/livro-fcg-rascunhos, a cópia de segurança deles
_brand.yml 		- Identidade visual
_language.yml 	- Traduções dos títulos de definições, proposições etc.
styles/ 		- Estilos próprios: as cores pelo que significam e as preferências do leitor (tokens.scss), a página (page.scss), os blocos (blocks.scss), as fórmulas comentadas (annotations.scss), os applets (applet.scss), o painel de acessibilidade (settings.scss) e, só no site de autoria, o Índice dos applets e a tabela do capítulo Cores (autoria.scss)
src/site/ 		- O que roda em toda página (boot.js, posto por filters/applet.lua): o painel de acessibilidade (settings.js, prefs.js), aberto pelo ícone do cabeçalho, pela segunda parada do Tab e pelo botão acima de cada quadro; a seção atual no menu, o ícone que recolhe o menu e as abas das dicas e soluções; numa página com fórmula comentada, annotations.js; numa página com applet, os applets
src/applet/ 	- O que roda onde há applet: o quadro, o estado, os controles, as alternativas ao arraste (sem compilação)
src/elements/ 	- Os elementos novos do JSXGraph: handle, vector, marcas
src/math/ 		- Contas e escrita de números, sem desenho
applets/ 		- Os applets didáticos, um arquivo por applet, os únicos no site publicado; o nome do arquivo é o nome usado no capítulo; applets/autoria/, as demonstrações e ferramentas, só no site de autoria (name="autoria/nome"); applets/rascunhos/, fora do git, os dos rascunhos; cada um, menos os rascunhos, tem uma ficha no Índice dos applets
tests/ 			- As verificações: testes de unidade (tests/unit/, também o catálogo dos applets e as regras dos nomes), as fontes e o site gerado (tests/check-site.mjs) e o site de autoria no Chrome (tests/browser.mjs, com o Playwright e o axe-core de tests/package.json)
math/macros.json 	- As macros do livro, expandidas em toda fórmula por filters/macros.lua (a lista, com o uso de cada uma: Autoria de capítulos, "As macros")
tools/prerender-math.ts - Desenha as fórmulas depois do render (post-render em '_quarto.yml'): as páginas não levam o KaTeX ao navegador; os applets o carregam quando precisam
tools/sidebar-sections.ts - Depois do render, põe as seções de cada capítulo no menu lateral (não há coluna "Neste capítulo")
filters/ 		- Filtros Lua: as macros (macros.lua), os blocos (blocks.lua: objetivo, observação, dicas e soluções em abas), as larguras de figuras e quadros (widths.lua), as fórmulas comentadas (annotations.lua) e os applets (applet.lua, que também põe o script de toda página)
capitulos/ 		- Capítulos listados em '_quarto.yml'
em-teste/ 		- O que sai de um rascunho e se prepara para o livro, com todas as verificações; só no site de autoria
rascunhos/ 		- Textos em andamento, fora do git (só o _metadata.yml vai para o git); um rascunho só precisa deixar o site de autoria ser gerado
autoria/ 		- A parte Autoria, as instruções para quem escreve: organização do material, autoria de capítulos, o JavaScript e o JSXGraph para quem começa, autoria de applets, o índice dos applets, cores e as tabelas de conversão; só no site de autoria
componentes/ 		- As páginas dos testes do navegador (tests/browser.mjs): cada componente que o estudante vê, com todas as regras do livro, e três capítulos de exemplo; só no site de autoria (até 2026-12-11, modelos/)
vendor/ 		- KaTeX, JSXGraph, fontes e um recorte da fonte de ícones, copiados para que o site não dependa de outro servidor (versões e licenças em vendor/VERSIONS.md)
docs/ 			- Site gerado por 'quarto render' (não versionado)
docs-autoria/ 	- Site de autoria (não versionado nem publicado)
_interno/ 		- Material interno fora do livro: diretrizes/ (princípios, diretrizes técnicas, decisões, pendências), glossario.md (os nomes do código), livro-base/ (os registros do livro-base, congelados) e referencia/ (material anterior aos princípios, que não orienta o trabalho atual)
.github/workflows/publish.yml - Verifica cada push na main e cada pull request (testes de unidade, render, check-site.mjs, também no site de autoria, e browser.mjs, que não roda de novo num conteúdo já aprovado); depois de um push na main, publica no GitHub Pages só se tudo passar
AGENTS.md 		- Modo de trabalho dos assistentes de IA com o autor (as regras ficam nas diretrizes)

### Comandos principais
quarto preview      - preview local
quarto preview --profile axe - preview local com a verificação de acessibilidade do Quarto (resultado no console do navegador)
quarto preview --profile autoria - preview local do site de autoria (partes Autoria e Componentes); com `--profile autoria,rascunhos`, também os rascunhos; com `--profile autoria,axe`, também a verificação de acessibilidade
quarto render       - gera o site HTML completo em docs/ (o projeto não tem saída em PDF)
node tests/check-site.mjs - verifica fontes e docs/ após o render, também os links internos e as âncoras (--strict trata avisos como erros)
node --test "tests/unit/*.test.mjs" - testes de unidade (a paleta, as fórmulas comentadas e as contas e a escrita dos números dos applets, src/math/)
quarto render --profile autoria --to html e node tests/check-site.mjs --autoria - geram e verificam o site de autoria, em docs-autoria/ (nos rascunhos, todo erro vira aviso)
./copiar-rascunhos.sh - atualiza a cópia de segurança dos rascunhos no repositório privado lcmerlo/livro-fcg-rascunhos (como recuperar: o README.md de lá)
(cd tests && npm ci && node browser.mjs) - o site de autoria no Chrome, sem os rascunhos: larguras, teclado, toque, painel, applets e o axe-core (a parte Autoria, fora das regras de acessibilidade, só a 1280 px e sem o axe-core), com até quatro páginas ao mesmo tempo (alguns minutos; depois do render do site de autoria). Roda no GitHub a cada envio; no computador, só um trecho, para reproduzir uma falha: node browser.mjs "trecho do nome"


## Applets

Os applets são JSXGraph próprios: um arquivo em `applets/`, com o que vem pronto em `src/` (o sistema que veio do livro-base na fase 5 da migração, sem compilação: os arquivos são servidos como estão). Os didáticos, para o estudante, ficam em `applets/`, e só eles vão ao site publicado; as demonstrações e as ferramentas, em `applets/autoria/`, só no site de autoria. Um applet novo nasce num rascunho, em `applets/rascunhos/`, e passa a uma das duas pastas com a ficha dele no catálogo (Índice dos applets).

- Como inserir um applet num capítulo (o bloco `::: {.applet}`, as partes, os arranjos): Autoria de capítulos, "Um applet no capítulo", com os arranjos funcionando, no site de autoria.
- O que cada applet garante, como é aceito e por quê: `_interno/diretrizes/diretrizes-tecnicas.md`, §4.
- Como criar um applet, passo a passo: Autoria de applets, "Um applet novo", no site de autoria.

## Versionamento e Repositório Remoto - Git e GitHub

### Fluxo recomendado
Uma mudança pequena, de um assunto só, vai num commit direto na `main`: o GitHub Actions a verifica e só então publica (se algo falhar, o site anterior continua no ar), e `git revert` desfaz o commit.

git status                        - verifica alterações
git add <arquivos>                - adiciona ao commit os arquivos da mudança
git commit -m "Descrição da alteração realizada"
git push                          - envia à `main`, que o GitHub verifica e publica

Trabalho em etapas vai num branch (`git switch -c nome-da-mudanca`, `git push -u origin nome-da-mudanca`) e entra por pull request, integrado só com a verificação aprovada.

### Mensagens de commit devem ser curtas e descritivas, por exemplo:
- Adiciona capítulo sobre segmentos
- Corrige links internos
- Ajusta estilos dos blocos didáticos
- Inclui applet de ponto na reta

### Checklist antes de commit
O que rodar depende do que mudou (Organização do material, "Verificação", no site de autoria); numa página do site ou em código:

- [ ] O projeto renderiza sem erro.
- [ ] `node tests/check-site.mjs` (e, com `--autoria`, no site de autoria) não acusa erros, e `node --test "tests/unit/*.test.mjs"` passa.
- [ ] O site de autoria renderiza sem erro (`quarto render --profile autoria --to html`).
- [ ] Um capítulo novo passou por `em-teste/` (listado em `_quarto-autoria.yml`) e, aprovado, foi para `capitulos/`, listado em `_quarto.yml`.
- [ ] Fórmulas, imagens e links funcionam.
- [ ] Applets carregam localmente.
- [ ] O conteúdo funciona em tela estreita.
- [ ] Não há arquivos temporários no commit.
- [ ] Se houve decisão nova, ela está em `_interno/diretrizes/decisoes.md` e todo o material foi ajustado a ela.

### Arquivos principais Git

.gitignore (pastas e arquivos que não devem ir para o commit): ver o arquivo na raiz.
Grupos principais: cache e saída do Quarto (`.quarto/`, `docs/`, `docs-autoria/`, `index.tex`, `*_files/`), os rascunhos (`rascunhos/`, menos o `_metadata.yml`, `applets/rascunhos/` e `_quarto-rascunhos.yml`: o git não os protege; a cópia de segurança é o repositório privado `lcmerlo/livro-fcg-rascunhos`, atualizado por `./copiar-rascunhos.sh`), `node_modules/`, `.DS_Store`, `*.code-workspace`, `_scratch/` (local, não versionado) e HTML gerado em `_interno/`, temporários do LaTeX.

## Licença
	Definir antes da divulgação (`_interno/diretrizes/pendencias.md`, §5).