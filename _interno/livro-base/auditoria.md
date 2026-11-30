# Auditoria: `livro-quarto` e `JSX-quarto`

Data: 2026-11-08. Base: `livro-quarto` no branch `piloto-combinacao-linear` (commit `7974bd1`, mais as alterações ainda não gravadas) e `JSX-quarto` no branch `jsxgraph-1.14.2` (commit `197106f`, mais as alterações ainda não gravadas). Nenhum arquivo dos dois projetos foi alterado: tudo foi renderizado e medido em cópias.

## Resumo

1. **O livro entrega ao estudante coisas que ele não usa.** Toda página baixa 157 KB de uma ferramenta de teste (`axe: true`), 176 KB de fonte de ícones para mostrar cerca de 10 ícones e 69 KB de um tema escuro que nenhuma página usa. Só esses três itens são 402 KB de uma página de 792 KB.
2. **O livro depende de três servidores alheios a cada página:** jsDelivr (fórmulas), Google Fonts e Skypack. Se o jsDelivr não responder, as fórmulas não aparecem. O JSX-quarto depende do jsDelivr até para os applets.
3. **O melhor de cada projeto é complementar.** O `livro-quarto` tem as melhores regras (casos especiais, toque, reinício, nomes para o leitor de tela nos controles, verificador). O `JSX-quarto` tem os melhores resultados na página (expressões no texto, formatos de quadro, vários quadros, objetos reutilizáveis).
4. **O maior custo de manutenção está na fiação repetida.** Cada applet refaz o texto de estado, o reinício e os estilos: o mesmo trecho de texto de estado está copiado em 4 arquivos, e os estilos se espalham por 14 linhas do piloto.
5. **Nenhum dos dois tem alternativa ao arraste nem um lugar para o leitor escolher.** No livro, essa é a pendência mais antiga dos applets.
6. **Este é o momento mais barato de mudar.** Hoje há 3 applets de teste e **nenhum em capítulo**: os 12 capítulos com applet usam os 16 GeoGebra, que serão reescritos de qualquer modo.

A base nova deste projeto trata desses pontos, e o que mudou nos números está na tabela abaixo.

## O que foi medido

Chrome 156, sem janela, com compressão gzip como a do GitHub Pages. "Peso" é o que uma primeira visita baixa.

| Página | `livro-quarto` | `JSX-quarto` (acervo) | Base nova |
|---|---|---|---|
| Capa | 637 KB, 33 pedidos | 795 KB, 28 pedidos | **248 KB**, 26 pedidos |
| Capítulo de texto | 792 KB, 41 pedidos | sem equivalente | **327 KB**, 32 pedidos |
| Página com applet | 764 KB, 33 pedidos | 869 a 885 KB, 47 a 48 pedidos | **694 KB**, 52 pedidos |
| Servidores alheios | 4 (jsDelivr, Google Fonts ×2, Skypack) | 3 (jsDelivr, Google Fonts ×2) | **nenhum** |

Num celular simulado (rede de 1,6 Mbit/s, 150 ms de latência, processador 4× mais lento):

| | `livro-quarto` | `JSX-quarto` | Base nova |
|---|---|---|---|
| Primeiro texto na tela | 1,7 s | 3,4 s | **1,4 s** |
| Primeiro quadro desenhado | **4,8 s** | **4,5 s** | 5,0 s |
| TeX cru à vista antes da fórmula, numa página com 113 fórmulas | cerca de 0,9 s (\*) | não medido | **0 s** |

(\*) Medido numa cópia da base nova com o KaTeX no navegador, o modo do livro hoje.

A base nova é a mais lenta no quadro, por pouco: traz vários arquivos pequenos em vez de um grande. Em troca, o texto chega antes, e uma página sem applet não baixa nada disso. O servidor de teste usa HTTP/1.1; o GitHub Pages usa HTTP/2, que favorece os arquivos pequenos. A diferença real tende a ser menor, mas não foi medida no ar.

### Tamanho do código

Linhas de código, sem comentários nem linhas em branco.

| | `livro-quarto` | `JSX-quarto` | Base nova |
|---|---|---|---|
| Biblioteca JavaScript | 882 | 1129 | 1435 |
| Filtros Lua e includes | 276 | 117 | 259 |
| Estilos | 359 | 140 | 733 |
| O piloto da combinação linear | 290 | não há | **209** (−28%) |
| O applet de teste dos controles | 67 | não há | **40** (−40%) |

**A base é maior que a do livro, porque faz mais:** painel de acessibilidade (cerca de 180 linhas), alternativas ao arraste (cerca de 100), objetos reutilizáveis (190) e carregamento sob demanda. O custo se paga em cada applet: com a economia observada, em torno de dez applets a base nova empata em linhas de código, e o livro tem 16 applets só na lista de reescrita. Parte dos estilos a mais é consequência de escrever uma propriedade por linha, para facilitar a leitura.

### Limites da medição

Conferido no Chrome, com toque simulado. **Não conferido:** Safari e Firefox na base nova, celular de verdade, leitor de tela de verdade (VoiceOver, NVDA, TalkBack). A árvore de acessibilidade do Chrome e o axe-core substituem esses testes só em parte. Estão na lista do [plano de migração](plano-de-migracao.md), antes da fase 5.

## Comparação

| Assunto | `livro-quarto` | `JSX-quarto` | Melhor resultado |
|---|---|---|---|
| Vários quadros num applet | sim, com ids repetidos à mão | sim, ligados à mão (`link`, `attach`) | resultado do JSX, fiação do livro |
| Formato do quadro | só a proporção da região | proporção livre (`aspectRatio`), largura por `style` | JSX |
| Expressões no texto | só em bloco próprio (`.leitura`) | em qualquer lugar, até no meio da frase | JSX |
| Palavra ligada a um objeto | não | sublinhado colorido (`.id-a`) | JSX |
| Arranjos | classes do livro, sem CSS no capítulo | livres, com CSS em cada página | resultado do JSX, regra do livro |
| Telas grandes | texto e applet presos à coluna de 76 caracteres | até 949 px, sem limite de leitura | nenhum dos dois |
| Telas de 320 px | sim (decisão explícita) | 360 px; um gráfico chega a 55 px de altura | livro |
| Toque e rolagem | o dedo fora dos pontos rola a página | o quadro bloqueia a rolagem | livro |
| Casos especiais | "nenhum número enganoso" | o vetor nulo vira 0 | livro |
| Reinício e texto de estado | sim | não | livro |
| Nome dos controles para o leitor de tela | sim | **não: o axe aponta violação crítica** (`lib/ui.js:46`) | livro |
| Nome dos pontos para o leitor de tela | **não** | **não** | nenhum |
| Animação | só a pedido | **começa sozinha** (`applets/seno-cosseno.js:61`) | livro |
| Alternativa ao arraste | não | não | nenhum |
| Código do applet | em arquivo separado | dentro do `.qmd`, com CSS e script | livro |
| Objetos reutilizáveis | não (estilos soltos) | 24, muitos grandes demais | meio-termo |
| Peso e dependências | bundle único, CDN nas fórmulas | CDN em tudo, em todas as páginas | livro |
| Verificação | verificador de 245 linhas | script por applet | livro |

## Achados no `livro-quarto`

Em ordem de ganho para o estudante. A coluna "Na base nova" diz como cada um foi tratado.

| # | Achado | Onde | Consequência | Na base nova |
|---|---|---|---|---|
| L1 | Ferramenta de teste em produção | `_quarto.yml:25` (`axe: true`) | 157 KB do Skypack em toda página, para todo estudante | o axe roda só nos testes |
| L2 | Fontes do Google a cada página | `_brand.yml:159,164` | a cada visita, o Google recebe o endereço IP do estudante; sem o serviço, a fonte muda | fontes no próprio site |
| L3 | Fórmulas dependem do jsDelivr | `_quarto.yml:30` | sem o CDN, o estudante vê TeX cru; contraria o espírito do §4.7 das diretrizes ("o livro não depende de CDN") | KaTeX no próprio site |
| L4 | Fonte inteira de ícones | gerada pelo Quarto | 176 KB para cerca de 10 ícones | recorte de 1 KB, com a fonte inteira de reserva |
| L5 | Tema escuro que ninguém usa | `brand:` sem `light:` | 69 KB baixados à toa | `brand: { light: ... }` |
| L6 | Todos os applets no mesmo arquivo | `applets-src/src/main.js:25` (`eager: true`) | com 3 applets, são 267 KB; cada applet novo pesa em todas as páginas com applet | um arquivo por applet, baixado só onde é usado |
| L7 | Fórmula aparece como TeX cru e depois muda | KaTeX desenha no navegador | cerca de 0,9 s de `\vec{u}` na tela num celular simulado | desenhada ao gerar o site |
| L8 | Ponto arrastável sem nome | `applets-src/src/tools/styles.js:100` | conferido na árvore de acessibilidade: o leitor de tela não tem o que anunciar | nome em todo ponto (`aria-label`) |
| L9 | Sem atalho para pular a navegação | gerado pelo Quarto | quem usa teclado atravessa todo o menu em cada página (WCAG 2.4.1) | duas primeiras paradas do Tab |
| L10 | Títulos abaixo do contraste | `_brand.yml:177` (`azul-5`) | 4,2:1 sobre a página; abaixo de 24 px, o mínimo é 4,5:1. O axe aponta os `##` a 320 px | decisão D8 |
| L11 | Sem alternativa ao arraste nem lugar para escolher | `pendencias.md`, §1 e §2 | WCAG 2.5.7 sem cumprir em todos os applets | painel e duas alternativas, sem código no applet |
| L12 | Script repetido por grupo de abas | `components/blocos.lua:70` | a página-modelo traz o mesmo script 5 vezes; cada cópia ouve os 5 grupos: 25 ouvintes para 5 conjuntos de abas | um script só para a página inteira, de 12 linhas, desde a escolha das abas (D6) |
| L13 | Macros só existem no navegador | `components/macros.html:29` | no PDF de teste, 76 fórmulas viraram texto cru, a maioria por causa das macros; depende de uma função não pública do KaTeX | `math/macros.json`, expandido antes de qualquer formato |
| L14 | Fórmula invisível para forçar o KaTeX | `components/applet-comum.lua:32` | contorno que exige CSS próprio e tem um risco já documentado | o applet carrega o KaTeX quando precisa |
| L15 | Passo de compilação antes de renderizar | `README.md`, `npm run build` | esquecer o passo mostra o applet antigo; mexer num applet exige dois processos abertos | sem compilação: salvar o arquivo basta |
| L16 | Duas sintaxes para o mesmo applet | `components/applet.lua`, `applet-bloco.lua` | `arranjo="estreito centro"` num caso, `.estreito .centro` no outro; passar de um quadro para dois exige reescrever | uma sintaxe só |
| L17 | Ids repetidos à mão | `piloto-combinacao-linear.qmd:16-41` | cada parte repete `cl-`, e o nome tem de coincidir nos dois arquivos | só o nome da parte |
| L18 | Fiação repetida nos applets | texto de estado em 4 arquivos; `...fixo`, `...ESTILOS`, `...setaComLado` e afins em 14 linhas do piloto | mais código por applet, e um erro corrigido num lugar fica nos outros | o applet recebe tudo pronto |
| L19 | Grade por largura de janela | `.g-col-md-6` | a grade olha a janela, e não o espaço real: com o menu lateral aberto, a coluna é bem mais estreita do que a janela sugere | pela largura real do applet |
| L20 | Coluna presa também para os applets | `assets/css/custom.scss:79` | um applet de três quadros fica com quadros de 311 a 366 px numa tela de 1280 px; a margem tem cerca de 130 px (`guia-editorial.md`, §6) | larguras em `grid`, applet pode crescer |
| L21 | Texto de estado e botão sempre à vista | `components/applet-comum.lua:38-43` | contraria o layout enxuto pedido | estado só para quem pede; o leitor de tela sempre recebe |
| L22 | Configuração duplicada | `_interno/oficina/testes/_quarto.yml` | "ao alterar um, altere o outro" (`arquitetura.md`, §8) | páginas de laboratório usam a mesma configuração |
| L23 | Página de desenvolvimento repete as cores | `applets-src/index.html` | mais um lugar a manter, vigiado pelo verificador | `quarto preview` é a página de desenvolvimento |
| L24 | Código em português e constantes em caixa alta | 21 constantes (`CORES`, `ESTILOS`, `REGIAO_VETORES`...) | contraria o pedido atual; era decisão do livro (`diretrizes-tecnicas.md`, §4.5) | inglês, sem caixa alta |
| L25 | Documentação pesa mais que o código | `_interno/diretrizes`: 184 KB, contra cerca de 2.200 linhas | cada decisão exige acertar muitos arquivos (coluna "material ajustado") | ver plano, fase 8 |
| L26 | O endereço do GeoGebra responde 410 | `components/applet.lua:42` | em 2026-11-08 o applet ainda aparece, mas o servidor já marca esse endereço como extinto | os 16 saem na reescrita; convém trocar o endereço se a reescrita demorar |

## Achados no `JSX-quarto`

| # | Achado | Onde | Consequência |
|---|---|---|---|
| J1 | JSXGraph e KaTeX em toda página, no alto do HTML | `_includes/jsxgraph.html:17-21` | 3,4 s até o primeiro texto no celular simulado, o dobro dos outros |
| J2 | Código, CSS e texto no mesmo arquivo | `applets/decomposicao-de-vetor.qmd:47-163` | difícil reaproveitar; só quem entende de código mexe na página |
| J3 | A maioria dos objetos serve a no máximo um applet | 18 dos 24 objetos aparecem em um applet ou em nenhum, 6 deles em nenhum (tabela abaixo) | a biblioteca cresce para pagar cada applet, e quem lê precisa conhecer 24 nomes |
| J4 | Controles sem nome para o leitor de tela | `lib/ui.js:46` | violação crítica no axe em faixas |
| J5 | Animação começa sozinha | `applets/seno-cosseno.js:61`, `applets/linhas-trigonometricas.qmd:67` | movimento sem pedido; contraria o WCAG 2.2.2 |
| J6 | Gráfico largo fica baixo demais no celular | `aspectRatio: '5 / 1'` | 55 px de altura a 320 px, ilegível |
| J7 | Objetos anunciados que dão erro | `lib/pendentes.js` | código sem função até serem feitos |
| J8 | Fiação à mão | `link(q1, q2, q3); s.attach(q2, q3)` | esquecer uma linha deixa um quadro parado sem aviso |
| J9 | Dois perfis fáceis de confundir | `README.md`, "Sempre indique o perfil" | uma página renderizada no perfil errado sai sem applets |

### Quanto cada objeto é usado

Contagem de `create('objeto'` nas 16 páginas de `applets/`.

| Objeto | Usos | Arquivos | Destino na base nova |
|---|---|---|---|
| `vetor` | 9 | 5 | `vector` |
| `vetorlivre` | 10 | 5 | `freevector` |
| `representante` | 10 | 4 | `vectorcopy` |
| `anguloreto` | 3 | 1, mais 5 usos dentro da lib | `rightangle` |
| `medida` | 2 | 2, mais 12 usos dentro da lib | `measure` |
| `coordenadasponto` | 2 | 1, mais 2 usos dentro da lib | `leaders` |
| `graficocomponto` | 3 | 2 | três comandos: `functiongraph`, `point`, `leaders` |
| `circulotrig`, `funcaorestrita` | 2 cada | 2 e 1 | no arquivo do applet |
| `somavetores` | 2 | 1 | no arquivo do applet |
| `multiploescalar`, `decomposicao`, `angulovetores`, `retaparametrica`, `distanciapontoreta`, `distanciapontos`, `linhastrig`, `textocontido` | 1 cada | 1 cada | no arquivo do applet |
| `paralelogramo`, `projecaoortogonal`, `retanumerica`, `intervalo`, `setorangular`, `pontonaregiao` | 0 | 0 | ficam de fora até haver uso |

Além dos seis objetos que vêm dessa tabela, a base nova tem o `handle`, o ponto que o estudante move: é ele que dá a todo applet as alternativas ao arraste.

## O que aproveitar

**Do `livro-quarto`, sem mudar o comportamento:** o modelo de cor por papéis; "nenhum número enganoso"; o ponto que não sai do quadro; a escolha do ponto mais próximo; a rolagem com o dedo (`touch-action`, `touchstart`); os controles com nome fixo e valor em `aria-valuetext`; o campo que aceita vírgula e ponto; a animação que para quando o estudante mexe; o verificador; o registro de decisões; as regras fundamentais. As contas, os casos especiais e as frases do piloto foram levados como estão.

**Do `JSX-quarto`, pelo resultado:** a expressão no meio da frase; a proporção livre; o sublinhado que liga uma palavra a um objeto; os botões de opção; as paletas de teste; a simulação de daltonismo; os objetos `vetor`, `vetorlivre`, `representante`, `anguloreto`, `medida` e `coordenadasponto`, reescritos.

**De nenhum dos dois, novo aqui:** o painel de acessibilidade; as alternativas ao arraste; a grade pela largura real; as fórmulas prontas; o site sem servidores alheios; o carregamento dos applets só quando se aproximam da tela.
