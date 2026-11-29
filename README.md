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
_quarto-autoria.yml - Perfil autoria: o site de autoria, com os modelos, os capítulos de exemplo e os apêndices (as instruções), gerado em docs-autoria/ e fora do site publicado
_quarto-rascunhos.yml - Perfil rascunhos (fora do git): a lista dos rascunhos de rascunhos/, usada junto com o perfil autoria
_brand.yml 		- Identidade visual
_language.yml 	- Traduções dos títulos de definições, proposições etc.
styles/ 		- Estilos próprios: as cores pelo que significam e as preferências do leitor (tokens.scss), a página (page.scss), os blocos (blocks.scss), as fórmulas comentadas (annotations.scss), os applets (applet.scss), o painel de acessibilidade (settings.scss) e, só no site de autoria, as fichas e a tabela das cores dos apêndices (autoria.scss)
src/site/ 		- O que roda em toda página (boot.js, posto por filters/applet.lua): o painel de acessibilidade (settings.js, prefs.js), aberto pelo ícone do cabeçalho, pela segunda parada do Tab e pelo botão acima de cada quadro; a seção atual no menu, o ícone que recolhe o menu e as abas das dicas e soluções; numa página com fórmula comentada, annotations.js; numa página com applet, os applets
src/applet/ 	- O que roda onde há applet: o quadro, o estado, os controles, as alternativas ao arraste (sem compilação)
src/elements/ 	- Os elementos novos do JSXGraph: handle, vector, marcas
src/math/ 		- Contas e escrita de números, sem desenho
applets/ 		- Um arquivo por applet; o nome do arquivo é o nome usado no capítulo, e cada um tem uma ficha no Apêndice E; applets/rascunhos/, fora do git, os dos rascunhos
tests/ 			- As verificações: testes de unidade (tests/unit/, também o catálogo dos applets e as regras dos nomes), as fontes e o site gerado (tests/check-site.mjs) e o site de autoria no Chrome (tests/browser.mjs, com o Playwright e o axe-core de tests/package.json)
math/macros.json 	- As macros do livro, expandidas em toda fórmula por filters/macros.lua (a lista, com o uso de cada uma: guia editorial, §4)
tools/prerender-math.ts - Desenha as fórmulas depois do render (post-render em '_quarto.yml'): as páginas não levam o KaTeX ao navegador; os applets o carregam quando precisam
tools/sidebar-sections.ts - Depois do render, põe as seções de cada capítulo no menu lateral (não há coluna "Neste capítulo")
filters/ 		- Filtros Lua: as macros (macros.lua), os blocos (blocks.lua: objetivo, observação, dicas e soluções em abas), as fórmulas comentadas (annotations.lua) e os applets (applet.lua, que também põe o script de toda página)
capitulos/ 		- Capítulos listados em '_quarto.yml'
em-teste/ 		- O que sai de um rascunho e se prepara para o livro, com todas as verificações; só no site de autoria
rascunhos/ 		- Textos em andamento, fora do git (só o _metadata.yml vai para o git); um rascunho só precisa deixar o site de autoria ser gerado
modelos/ 		- Cada recurso funcionando, com o que se escreve (o modelo de capítulo, o esqueleto, blocos, fórmulas, arranjos, interação, elementos, cores) e os três capítulos de exemplo; só no site de autoria
apendice/ 		- As instruções para quem escreve, Apêndices A a F: organização do material, autoria de capítulos e de applets, cores, catálogo dos applets e as tabelas de conversão; só no site de autoria
vendor/ 		- KaTeX, JSXGraph, fontes e um recorte da fonte de ícones, copiados para que o site não dependa de outro servidor (versões e licenças em vendor/VERSIONS.md)
docs/ 			- Site gerado por 'quarto render' (não versionado)
docs-autoria/ 	- Site de autoria (não versionado nem publicado)
_interno/ 		- Material interno fora do livro: diretrizes/ (princípios, guia editorial, diretrizes técnicas, decisões, pendências, mapa arquitetural), glossario.md (os nomes do código), livro-base/ (os registros do livro-base, congelados), referencia/ (material anterior aos princípios, que não orienta o trabalho atual) e oficina/ (nao-publicados/ com capítulos ainda fora do índice do livro, referências)
.github/workflows/publish.yml - Verifica cada push na main e cada pull request (testes de unidade, render, check-site.mjs, também no site de autoria, e browser.mjs, que não roda de novo num conteúdo já aprovado); depois de um push na main, publica no GitHub Pages só se tudo passar
AGENTS.md 		- Resumo das diretrizes para assistentes de IA

### Comandos principais
quarto preview      - preview local
quarto preview --profile axe - preview local com a verificação de acessibilidade do Quarto (resultado no console do navegador)
quarto preview --profile autoria - preview local do site de autoria (modelos, capítulos de exemplo, apêndices); com `--profile autoria,rascunhos`, também os rascunhos; com `--profile autoria,axe`, também a verificação de acessibilidade
quarto render       - gera o site HTML completo em docs/ (o projeto não tem saída em PDF)
node tests/check-site.mjs - verifica fontes e docs/ após o render, também os links internos e as âncoras (--strict trata avisos como erros)
node --test "tests/unit/*.test.mjs" - testes de unidade (a paleta, as fórmulas comentadas e as contas e a escrita dos números dos applets, src/math/)
quarto render --profile autoria --to html e node tests/check-site.mjs --autoria - geram e verificam o site de autoria, em docs-autoria/ (nos rascunhos, todo erro vira aviso)
(cd tests && npm ci && node browser.mjs) - o site de autoria no Chrome, sem os rascunhos: larguras, teclado, toque, painel, applets e o axe-core, com até quatro páginas ao mesmo tempo (alguns minutos; depois do render do site de autoria)


## Applets

Os applets são JSXGraph próprios: um arquivo em `applets/`, com o que vem pronto em `src/` (o sistema que veio do livro-base na fase 5 da migração, sem compilação: os arquivos são servidos como estão). Um applet novo nasce num rascunho, em `applets/rascunhos/`, e passa a `applets/` com a ficha dele no catálogo (Apêndice E). Os applets GeoGebra dos capítulos de antes ficam em `_interno/oficina/nao-publicados/`, como modelo; um capítulo novo que pedir um deles o ganha reescrito (lista em `_interno/diretrizes/pendencias.md`, §5).

- Como inserir um applet num capítulo (o bloco `::: {.applet}`, as partes, os arranjos): `_interno/diretrizes/guia-editorial.md`, §6, e a página Arranjos dos modelos, no site de autoria.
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
- [ ] `node tests/check-site.mjs` (e, com `--autoria`, no site de autoria) não acusa erros, e `node --test "tests/unit/*.test.mjs"` passa.
- [ ] Numa mudança de applet ou de `src/`, `node browser.mjs` (em `tests/`) passa.
- [ ] O site de autoria renderiza sem erro (`quarto render --profile autoria --to html`).
- [ ] O capítulo novo está listado em `_quarto.yml`.
- [ ] Fórmulas, imagens e links funcionam.
- [ ] Applets carregam localmente.
- [ ] O conteúdo funciona em tela estreita.
- [ ] Não há arquivos temporários no commit.
- [ ] Se houve decisão nova, ela está em `_interno/diretrizes/decisoes.md` e todo o material foi ajustado a ela (os capítulos antigos, em `_interno/oficina/nao-publicados/`, ficam como estão).

### Arquivos principais Git

.gitignore (pastas e arquivos que não devem ir para o commit): ver o arquivo na raiz.
Grupos principais: cache e saída do Quarto (`.quarto/`, `docs/`, `docs-autoria/`, `index.tex`, `*_files/`), os rascunhos (`rascunhos/`, menos o `_metadata.yml`, `applets/rascunhos/` e `_quarto-rascunhos.yml`: só existem no computador de quem escreve, e o git não os protege), `node_modules/`, `.DS_Store`, `*.code-workspace`, `_scratch/` (local, não versionado) e HTML gerado em `_interno/`, temporários do LaTeX.

## Licença
	Definir antes da divulgação (`_interno/diretrizes/pendencias.md`, §6).