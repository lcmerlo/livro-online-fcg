# Avaliação: KaTeX e Typst

Pergunta: vale usar o Typst nas fórmulas do livro, junto com o KaTeX ou no lugar dele?

**Resposta: no site, não. Para gerar PDF, sim, quando houver PDF.** O texto continua em TeX, o KaTeX desenha as fórmulas do site, e o Typst fica pronto para o dia em que o livro precisar de um PDF. Essa combinação já funciona neste projeto, com uma só fonte de texto e uma só lista de macros.

Medido em 2026-11-08, com as fórmulas reais do livro: **1650 fórmulas, 847 diferentes**, nos 20 capítulos publicados, em `index.qmd` e nos 8 não publicados. Versões: Typst 0.15.1 (a instalada) e 0.14.2 (a que vem com o Quarto 1.9.35), Pandoc 3.8.3, KaTeX 0.16.47, typst.ts 0.7.0, Chrome 156.

## As quatro formas de usar o Typst num site

A comparação visual está no Apêndice A, `apendice/organizacao.qmd`, seção "Por que o KaTeX, e onde entra o Typst".

| | KaTeX ao gerar o site | Typst: MathML | Typst: imagem SVG | Typst no navegador |
|---|---|---|---|---|
| **Aparência** | boa | ruim: setas largas sobre as letras, barras de norma altas demais; muda com o navegador | muito boa, inclusive a seta sobre `AB` | muito boa |
| **Peso para o estudante** | KaTeX não é baixado; fontes de até 27 KB cada, só as usadas | exigiria uma fonte matemática de algumas centenas de KB, para sair igual em todo aparelho | 8,8 KB por fórmula, em média, antes da compressão | **10,8 MB** do compilador, comprimido, mais cerca de 5 MB de fontes |
| **Leitor de tela** | lê (MathML embutido) | lê | não lê, sem descrição à mão em cada fórmula | não lê, sem descrição à mão |
| **Selecionar e copiar** | sim | sim | não | não |
| **Texto maior e zoom** | sim | sim | só zoom | só zoom |
| **Expressões que mudam nos applets** | sim, 0,1 ms por fórmula | sem como gerar no navegador | sem como gerar no navegador | sim, depois do download |
| **Nomes nos quadros do JSXGraph** | nativo (`useKatex`) | sem suporte | sem suporte | sem suporte |
| **Situação** | estável | experimental; o próprio Typst avisa: "não confie nisto para uso em produção" | estável, mas é imagem | projeto de terceiros |

### Por que cada alternativa fica de fora

- **Typst só com MathML:** é a ideia mais interessante a longo prazo, porque não precisa de programa nenhum no navegador. Hoje, o resultado na tela é visivelmente pior, e a exportação para HTML é experimental.
- **Typst só com imagens:** as fórmulas ficam lindas, mas deixam de ser texto. Isso contraria a regra fundamental 3 ("fórmulas como texto"): o leitor de tela não as lê, e nada se seleciona. Além disso, os nomes nos quadros e as expressões que mudam continuariam precisando de outra coisa.
- **Typst no navegador:** 10,8 MB para o compilador, contra 74 KB do KaTeX. Num celular com a rede simulada na auditoria, são mais de um minuto de download.
- **Só Typst, sem o Quarto:** significaria reescrever 1650 fórmulas e abandonar o Quarto, com referências cruzadas, busca e navegação. Não há ganho que pague isso.

## Onde o Typst entra: o PDF

O Quarto já gera PDF com o Typst, a partir do mesmo texto em TeX.

| Medição | Resultado |
|---|---|
| Livro inteiro em PDF, na cópia de `livro-quarto` | **menos de 5 s**, 1,3 MB |
| Fórmulas que o Typst do Quarto compila | **847 de 847** (28 com aviso de comando antigo) |
| Fórmulas que viram texto cru no PDF do livro de hoje | **76 ocorrências**, a maioria porque as macros só existem no navegador |
| Com as macros expandidas antes (base nova) | **nenhum aviso de conversão** |

Dois cuidados, para quando o PDF for meta:

- **Nove fórmulas não convertem, mesmo com as macros.** Saem como texto cru: 6 com `\color`, 2 com `\\` fora de um ambiente e 1 com `\footnotesize`. Das 15 fórmulas com `\color`, as outras 9 convertem, mas perdem a cor, sem aviso. Nada disso se vê no site, que usa KaTeX. Convém evitar essas formas nos capítulos reescritos.
- **O Typst mais novo é mais exigente.** Com a versão 0.15.1, instalada à parte, 28 fórmulas falham: 27 porque `\cap` vira `sect`, comando que essa versão já retirou, e 1 por `\otimes`. Com o Typst do Quarto, elas só geram aviso. Convém usar sempre o do Quarto (`quarto typst`).

A aparência do PDF ainda é a padrão: falta acertar a fonte e o estilo dos blocos. Como o PDF não é meta atual (decisão de 2026-10-04), nada disso foi feito.

## O que mudou no KaTeX

A avaliação mostrou dois ganhos que não dependem do Typst, e os dois já estão neste projeto.

**Fórmulas desenhadas ao gerar o site.** O `tools/prerender-math.ts` roda depois do `quarto render` e usa o programa que vem com o Quarto, sem instalar nada.

| Página com 113 fórmulas, em celular simulado | KaTeX no navegador | Ao gerar o site |
|---|---|---|
| TeX cru à vista | cerca de 0,9 s | **nenhum** |
| KaTeX baixado | 74 KB | **não, se a página não tiver applet** |
| Tamanho do HTML (comprimido) | 9 KB | 19 KB |
| Total da página | 586 KB | 522 KB |
| Funciona sem JavaScript | não | **sim** |

No livro inteiro, são 85 KB a mais de HTML, divididos por 20 capítulos (cerca de 4 KB por capítulo), para deixar de baixar 74 KB em cada página sem applet. Uma fórmula com erro agora aparece na hora de gerar o site, com a página e a fórmula. Se o passo não rodar, o KaTeX do navegador desenha tudo: o site não quebra. Nos testes, o `quarto preview` também roda esse passo.

**Macros num só lugar, sem função secreta.** Até aqui, as macros dependiam de `katex.__defineMacro`, função não pública. Agora `filters/macros.lua` as expande antes de qualquer formato, e o JSXGraph as recebe pela opção oficial (`katexMacros`). A fonte é uma: `math/macros.json`.

## A questão da seta do vetor

A comparação traz uma pista para a pendência sobre a seta (`pendencias.md`, §2). O Typst desenha `arrow(A B)` com uma seta que acompanha o nome, com bom resultado. No KaTeX, `\overset{\rightarrow}{AB}` (a macro `\vet`) mantém a seta curta e deslocada, e `\overrightarrow{AB}` não agradou. Se a seta for prioridade, a saída pode ser uma macro do KaTeX com ajuste fino, e esse é um estudo à parte, que não depende de adotar o Typst.

**Resolvido em 2026-11-13 (decisão E6), sem o Typst:** `\vet` passou a ser `\overrightarrow`, com a seta ajustada no estilo do site. A comparação está em `modelos/formulas.qmd`, seção "A seta de `\vet`".

## Quando reavaliar

Vale olhar de novo quando as duas coisas acontecerem: a exportação para HTML do Typst deixar de ser experimental, e o MathML no navegador sair bem sem precisar de uma fonte pesada. Nesse dia, o caminho seria trocar só o `tools/prerender-math.ts`: o texto em TeX, as macros e os capítulos não mudam, porque o Pandoc já converte TeX para Typst. As expressões que mudam nos applets continuariam precisando de uma solução no navegador.

## Como repetir

Os roteiros usados estão em `_interno/experimentos/typst/`.
