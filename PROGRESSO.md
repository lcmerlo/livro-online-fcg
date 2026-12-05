# PROGRESSO.md — pasta `applets/` em três

Caminho longo (muda o que vai ao site publicado e as regras de pastas). Branch `applets-autoria`.

## Pedido (copiado)

> Vale a pena reorganizar a pasta de applets como segue?
> applets/              os applets didáticos, para o estudante (os únicos no site publicado);
> applets/autoria/      demonstrações e ferramentas, só no site de autoria;
> applets/rascunhos/    os applets em andamento, fora do git.
> Alguma outra sugestão?

Resposta do assistente (resumo): vale; nenhum dos 12 applets de `applets/` é usado em `capitulos/`, e o
`_quarto.yml` os publica todos em `docs/`. Recomendações: (1) os 12 vão para `applets/autoria/`; (2) caminho de
um applet: `rascunhos/` → `applets/` (didático) ou `rascunhos/` → `applets/autoria/`; (3) ficha no catálogo
(Apêndice G) também para os de autoria, com a pasta indicada.

Autor: "Siga como recomendado."

## Decisões

- **D1.** No capítulo, um applet de autoria se chama `name="autoria/<nome>"`, como o de rascunho é
  `name="rascunhos/<nome>"`: o `name` continua sendo o caminho do arquivo em `applets/`, sem `.js`. O filtro
  (`filters/applet.lua`) e o `src/applet/runtime.js` não mudam.
- **D2.** A ficha do catálogo continua com o nome do arquivo sem a pasta (`applet-scalar-multiple`): os links do
  livro não mudam. Cada ficha ganha o campo "Pasta". O nome do arquivo é único entre as pastas (teste).
- **D3.** Os 12 applets atuais vão para `applets/autoria/`, inclusive os 4 que o catálogo chamava de "Didáticos"
  (`scalar-multiple`, `linear-combination`, `sine-cosine`, `medians`): nenhum está num capítulo; estão em modelos,
  capítulos de exemplo e apêndices. A seção "Didáticos" do catálogo fica para `applets/`, sem fichas por ora.
- **D4.** O verificador acusa erro quando uma página de `capitulos/`, `em-teste/`, `index` ou `acessibilidade` usa
  um applet de `autoria/`, e quando `docs/` (site público) tem `applets/autoria/`.

## Etapas

- [x] 1. Diagnóstico e plano.
- [x] 2. Mover os 12 arquivos (`git mv`), `import` em `../../src/`, `name="autoria/…"` nas páginas, `resources`.
- [x] 3. `tests/check-site.mjs`, `tests/unit/catalog.test.mjs`, `tests/unit/names.test.mjs`.
- [x] 4. Catálogo (Apêndice G): seções por pasta e campo "Pasta".
- [ ] 5. Documentação: Apêndices A, B, C, F; diretrizes; `AGENTS.md`; `README.md`; `.github/copilot-instructions.md`;
      glossário; figura das camadas; `index.qmd`; `decisoes.md`.
- [ ] 6. Verificações de "Ao terminar" (testes de unidade, render dos dois sites, `check-site`, navegador).
- [ ] 7. Pull request, verificação do GitHub verde, integração; passar os achados em aberto para `pendencias.md`
      e apagar este arquivo.

## Achados

- Na resposta ao autor, o assistente disse "13 applets"; são 12 (`ls applets/*.js`).
