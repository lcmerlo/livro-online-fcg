# Projeto

Livro interativo online de **Fundamentos de Cálculo e Geometria - FCG**,  desenvolvido em [Quarto](https://quarto.org/) pelo corpo docente do GGM-IME-UFF e publicado em GitHub Pages.

## Status
Em desenvolvimento. O site publicado leva o aviso "Material em construção". Os capítulos estão sendo escritos do zero. Os de antes saíram do site em 2026-11-22 e ficam em `_interno/oficina/nao-publicados/`, como modelo, sem conferência (`_interno/diretrizes/diretrizes-tecnicas.md`, §1.4).

## Componentes de um capítulo
Repertório, não roteiro obrigatório: cada capítulo usa os componentes de que precisa, na ordem que o conteúdo pedir (ver `_interno/diretrizes/guia-editorial.md`).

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
	- Ainda não utilizada: 'references.bib' e 'references.qmd' estão em '_interno/oficina/'
	- Para ativar: mover os dois para a raiz, listar 'references.qmd' ao fim de 'chapters' e restaurar 'bibliography: references.bib' em '_quarto.yml'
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
_quarto-lab.yml - Perfil lab: acrescenta ao livro a parte Laboratório (as páginas de laboratorio/), gerada em docs-lab/ e fora do site publicado
_brand.yml 		- Identidade visual
_language.yml 	- Traduções dos títulos de definições, proposições etc.
styles/ 		- Estilos próprios: as cores pelo que significam e as preferências do leitor (tokens.scss), a página (page.scss), os blocos (blocks.scss), as fórmulas comentadas (annotations.scss), os applets (applet.scss) e o painel de acessibilidade (settings.scss)
src/site/ 		- O que roda em toda página (boot.js, posto por filters/applet.lua): o painel de acessibilidade (settings.js, prefs.js), aberto pelo ícone do cabeçalho, pela segunda parada do Tab e pelo botão acima de cada quadro; a seção atual no menu, o ícone que recolhe o menu e as abas das dicas e soluções; numa página com fórmula comentada, annotations.js; numa página com applet, os applets
src/applet/ 	- O que roda onde há applet: o quadro, o estado, os controles, as alternativas ao arraste (do livro-base, sem compilação)
src/elements/ 	- Os elementos novos do JSXGraph: handle, vector, marcas
src/math/ 		- Contas e escrita de números, sem desenho
applets/ 		- Um arquivo por applet; o nome do arquivo é o nome usado no capítulo
tests/ 			- As verificações, do livro-base: testes de unidade (tests/unit/), as fontes e o site gerado (tests/check-site.mjs) e o site no Chrome (tests/browser.mjs, com o Playwright e o axe-core de tests/package.json)
math/macros.json 	- As macros do livro, expandidas em toda fórmula por filters/macros.lua (a lista, com o uso de cada uma: guia editorial, §4)
tools/prerender-math.ts - Desenha as fórmulas depois do render (post-render em '_quarto.yml'): as páginas não levam o KaTeX ao navegador; os applets o carregam quando precisam
tools/sidebar-sections.ts - Depois do render, põe as seções de cada capítulo no menu lateral (não há coluna "Neste capítulo")
filters/ 		- Filtros Lua, vindos do livro-base: as macros (macros.lua), os blocos (blocks.lua: objetivo, observação, dicas e soluções em abas), as fórmulas comentadas (annotations.lua) e os applets (applet.lua, que também põe o script de toda página)
capitulos/ 		- Capítulos listados em '_quarto.yml'
laboratorio/ 	- Páginas de teste e modelos de capítulo, com a configuração do livro; só no perfil lab
vendor/ 		- KaTeX, JSXGraph, fontes e um recorte da fonte de ícones, copiados para que o site não dependa de outro servidor (versões e licenças em vendor/VERSIONS.md)
docs/ 			- Site gerado por 'quarto render' (não versionado)
docs-lab/ 		- Site do perfil lab, com o laboratório (não versionado nem publicado)
_interno/ 		- Material interno fora do livro: diretrizes/ (princípios, guia editorial, diretrizes técnicas, decisões, pendências, mapa arquitetural), referencia/ (material anterior aos princípios, que não orienta o trabalho atual) e oficina/ (nao-publicados/ com capítulos ainda fora do índice do livro, referências)
.github/workflows/publish.yml - Verifica cada push na main e cada pull request (testes de unidade, render, check-site.mjs e browser.mjs, também no laboratório); depois de um push na main, publica no GitHub Pages só se tudo passar
AGENTS.md 		- Resumo das diretrizes para assistentes de IA

### Comandos principais
quarto preview      - preview local
quarto preview --profile axe - preview local com a verificação de acessibilidade do Quarto (resultado no console do navegador)
quarto preview --profile lab - preview local com o laboratório (páginas de teste e modelos de capítulo); com `--profile lab,axe`, também com a verificação de acessibilidade
quarto render       - gera o site HTML completo em docs/ (o projeto não tem saída em PDF)
node tests/check-site.mjs - verifica fontes e docs/ após o render, também os links internos e as âncoras (--strict trata avisos como erros)
node --test "tests/unit/*.test.mjs" - testes de unidade (a paleta, as fórmulas comentadas e as contas e a escrita dos números dos applets, src/math/)
quarto render --profile lab --to html e node tests/check-site.mjs --lab - geram e verificam o laboratório, em docs-lab/ (só as fórmulas do experimento de teste.qmd são listadas, sem reprovar)
(cd tests && npm ci && node browser.mjs) - o site do laboratório no Chrome: larguras, teclado, toque, painel, applets e o axe-core (alguns minutos; depois do render do laboratório)


## Applets

Os applets são JSXGraph próprios: um arquivo em `applets/`, com o que vem pronto em `src/` (o sistema do livro-base, desde a fase 5 da migração, sem compilação: os arquivos são servidos como estão). Os applets GeoGebra dos capítulos de antes ficam em `_interno/oficina/nao-publicados/`, como modelo; um capítulo novo que pedir um deles o ganha reescrito (lista em `_interno/diretrizes/pendencias.md`, §5).

- Como inserir um applet num capítulo (o bloco `::: {.applet}`, as partes, os arranjos): `_interno/diretrizes/guia-editorial.md`, §6, e a página Arranjos do laboratório.
- O que cada applet garante, como é aceito e por quê: `_interno/diretrizes/diretrizes-tecnicas.md`, §4.
- Como criar um applet, passo a passo: `_interno/diretrizes/arquitetura.md`, §7.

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
- [ ] O projeto renderiza sem erro.
- [ ] `node tests/check-site.mjs` (e, com `--lab`, no laboratório) não acusa erros, e `node --test "tests/unit/*.test.mjs"` passa.
- [ ] Numa mudança de applet ou de `src/`, `node browser.mjs` (em `tests/`) passa.
- [ ] O laboratório renderiza sem erro (`quarto render --profile lab --to html`).
- [ ] O capítulo novo está listado em `_quarto.yml`.
- [ ] Fórmulas, imagens e links funcionam.
- [ ] Applets carregam localmente.
- [ ] O conteúdo funciona em tela estreita.
- [ ] Não há arquivos temporários no commit.
- [ ] Se houve decisão nova, ela está em `_interno/diretrizes/decisoes.md` e todo o material foi ajustado a ela (os capítulos antigos, em `_interno/oficina/nao-publicados/`, ficam como estão).

### Arquivos principais Git

.gitignore (pastas e arquivos que não devem ir para o commit): ver o arquivo na raiz.
Grupos principais: cache e saída do Quarto (`.quarto/`, `docs/`, `docs-lab/`, `index.tex`, `*_files/`), `node_modules/`, `.DS_Store`, `*.code-workspace`, `_scratch/` (local, não versionado) e HTML gerado em `_interno/`, temporários do LaTeX.

## Licença
	Definir antes da divulgação (`_interno/diretrizes/pendencias.md`, §6).