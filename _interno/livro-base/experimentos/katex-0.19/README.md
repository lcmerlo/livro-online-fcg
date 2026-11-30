# Como repetir a comparação do KaTeX 0.16.47 com o 0.19.1

Roteiros da comparação feita em 2026-11-22, antes da troca do KaTeX (etapa 6 do registro de progresso daquele dia). São para consulta: nada aqui faz parte do site.

Resultado em 2026-11-22: nas 694 fórmulas distintas publicadas (116 da base e 578 do `livro-quarto`) e nas 1634 expressões dos applets, o desenho é idêntico nas duas versões, a menos do nome das classes, sem erro e sem aviso novo. Refeita no mesmo dia, depois da troca (o 0.16.47 tirado do Git, o 0.19.1 de `vendor/katex/`, as 578 do `livro-quarto` das páginas antigas que ficaram no `docs/capitulos/` do checkout do autor): o mesmo resultado. A tabela das setas de `modelos/formulas.qmd` (`#vet`) sai, na tela, idêntica pixel a pixel nas duas versões. Na altura, com `'tenths'`, a norma com a conta à vista passou da reserva de partida em 54 de 54 valores; com `'none'`, nenhuma das 270 expressões da amostra passou.

Cada roteiro desenha as mesmas fórmulas com as duas versões e compara o HTML, depois de trocar, na saída da versão antiga, as 20 classes que a 0.18 renomeou (`strut` passou a `katex-strut`, e assim por diante). Os caminhos vão inteiros (absolutos), porque cada roteiro carrega o KaTeX e o `format.js` pelo caminho recebido. A versão antiga sai do Git: `git show <commit de antes da troca>:vendor/katex/katex.mjs > <pasta temporária>/katex-0.16.47.mjs`.

**As fórmulas publicadas.** Com as mesmas opções de `tools/prerender-math.ts` e as macros de `math/macros.json`; o TeX vem da anotação `<annotation encoding="application/x-tex">` (no `_site/` da base) ou de `<span class="math inline">` e `<span class="math display">` (no `docs/` do `livro-quarto`):

```bash
node compare-katex.mjs <katex-antigo.mjs> <katex-novo.mjs> <math/macros.json> <páginas .html…>
```

**As expressões dos applets.** As que `src/math/format.js` escreve (números da malha, pontos, múltiplos, normas, frações, ângulos, a escrita durante a animação), nas três opções da questão E7:

```bash
node compare-e7.mjs <katex-antigo.mjs> <katex-novo.mjs> <src/math/format.js>
```

**A altura das expressões que não pulam.** Quantas passam da altura reservada de partida (em linha, 1.038em acima e 0.345em abaixo da linha de base), com `'tenths'` (opção 1 da E7) e com `'none'` (opções 2 e 3):

```bash
node heights-e7.mjs <katex.mjs> <src/math/format.js>
```
