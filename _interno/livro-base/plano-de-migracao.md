# Plano de migração

Como levar a base ao `livro-quarto` em passos pequenos. Cada fase é um branch, com a verificação no fim, e o site continua funcionando entre uma e outra. As fases 1 a 3 trazem ganho sem depender de nenhuma decisão sobre o resto: dá para parar depois de qualquer uma.

O rumo foi aceito pelo autor em 2026-11-22 (questão D1): a fase 1 começa quando ele pedir. Até lá, applet novo se escreve na base, e não no sistema atual do `livro-quarto`. O autor pediu o começo no mesmo dia, só da fase 1 (juntada à `main` pelo #11); as outras fases esperam outro pedido.

No mesmo dia, o autor decidiu reescrever do zero os capítulos do `livro-quarto`, e a ordem mudou: os 20 capítulos de hoje saem do site e ficam como modelo, e os novos se escrevem depois do lado do texto da migração, já na sintaxe da base (Apêndice B).

## A ordem

| Passo | O quê |
|---|---|
| Preparação | as alterações pendentes e dois branches juntados à `main` do `livro-quarto`; as versões novas na base; os capítulos fora do site e o piloto antigo apagado |
| Fases 1 a 4 | o que o estudante não usa, outros servidores, fórmulas prontas, larguras e estilos |
| Fase 7 | blocos e fórmulas comentadas: o que falta para escrever na sintaxe da base |
| Capítulos novos | só o texto, escrito pelo autor; ao mesmo tempo, a lista "Antes da fase 5" e as fases 5 (applets novos), 6 (painel de acessibilidade) e 8 (testes e documentos) |
| Fase 9 | os applets dos capítulos, a começar pelo piloto novo |

As fases guardam os números de antes da mudança, porque as decisões e a auditoria as citam por eles; por isso a fase 7 vem antes da 5. Ela trocava, por um comando, o nome das classes nos 20 capítulos; com os capítulos fora do site, essa troca perdeu o objeto, e a fase ficou com o filtro dos blocos, que antes vinha implícito nela.

## Por que esta ordem

No `livro-quarto`, há 3 applets JSXGraph de teste e nenhum em capítulo, e os 16 applets do GeoGebra estão em capítulos que vão ser reescritos. Escritos depois da fase 7, os capítulos novos já nascem na sintaxe da base: nenhum precisa da troca das classes nem do GeoGebra. Toda página escrita antes, no sistema atual, seria escrita duas vezes.

Com os capítulos fora, o site publica só a Apresentação (`index.qmd`, sem fórmulas e sem blocos) até os capítulos novos. Por isso, as fases 1 a 4 e a 7 se conferem também nas páginas do laboratório (`laboratorio/`, no perfil lab, desde 2026-11-24; antes, `_interno/oficina/testes/`), que saem com a configuração do livro. O modelo de capítulo completo tem um bloco de cada tipo, exercícios e referências cruzadas, mas quase nenhuma fórmula: a fase 3 leva para lá uma página com as fórmulas de `modelos/formulas.qmd` da base.

## O piloto

O piloto antigo, a combinação linear de `_interno/oficina/testes/`, é apagado na preparação, depois de entrar no histórico do Git (decisão do autor, 2026-11-22). Ele ia responder a três questões das `pendencias.md` do `livro-quarto`: as opções de acessibilidade, a alternativa ao arraste e o caso paralelo da combinação linear. As duas primeiras já têm resposta na base (D3 e D4; as opções "Campos para digitar os pontos e os valores" e "Tocar no ponto e depois no destino") e chegam ao livro nas fases 5 e 6; a terceira é daquele applet, e só volta se ele voltar. A página-modelo que o Princípio 37 pede antes de produzir conteúdo em quantidade também já existe: `modelos/capitulo.qmd`, com todos os blocos e um applet.

O piloto novo vem depois dos textos de vários capítulos, talvez de outro assunto, e abre a fase 9: é o primeiro capítulo novo a ganhar applet, escrito já no livro. Por isso ele não está na lista "Antes da fase 5", e as fases 5, 6 e 8 não esperam os capítulos novos.

A cópia da base, `capitulos/combinacao-linear.qmd`, fica como exemplo da base, e não como piloto: os testes do navegador e os Apêndices B, C e E a usam.

## Versões

Depois da preparação: Quarto 1.11.9, JSXGraph 1.14.3 e KaTeX 0.19.1. Nenhuma muda até o fim da fase 8, para que o que mudar numa fase venha só dela. Uma versão de correção (a que muda só o último número, como de 1.14.3 para 1.14.4) que conserte algo que nos afeta entra entre duas fases, nunca no meio de uma.

No `livro-quarto`, o KaTeX e o JSXGraph da base chegam com as fases 2 e 5. O KaTeX 0.19.1 chegou com a fase 2 (#13, 2026-11-24), em `vendor/katex/`. O JSXGraph 1.14.3 chegou com a fase 5 (#17, 2026-11-25), em `vendor/jsxgraph/`. O Quarto 1.11.9 já está na publicação desde 2026-11-22 (#8).

## Antes da fase 1: a preparação

No `livro-quarto`, três branches, um sobre o outro, e um pull request do autor para cada, nesta ordem (pedido do autor em 2026-11-22). Cada caixa se marca quando o pull request entra na `main`.

- [x] Antes: as alterações sem commit do branch `piloto-combinacao-linear` entram como estão, num commit à parte (aprovado pelo autor em 2026-11-22; `916fd4f`).
- [x] 1º: o `piloto-combinacao-linear`, com o piloto dentro: assim ele fica no histórico antes de ser apagado (#9, juntado em 2026-11-22).
- [x] 2º: o `quarto-1.11`, com o piloto juntado e os conflitos resolvidos (`df30e19`): o Quarto 1.11.9 na publicação (era o 1.9.35), a faixa "Material em construção" no lugar que o 1.11 lê (`book.announcement`) e o axe fora do site publicado (#8, juntado em 2026-11-22).
- [x] 3º: o conteúdo antigo sai (branch `capitulos-nao-publicados`; #10, juntado em 2026-11-22). Os 20 capítulos vão para `_interno/oficina/nao-publicados/`, com o mesmo nome de arquivo, e saem da lista do livro: ficam como modelo, com a marcação antiga, e nenhum projeto os renderiza. Um capítulo novo do mesmo assunto reaproveita o nome, e o endereço continua valendo. O piloto antigo é apagado: a página `_interno/oficina/testes/piloto-combinacao-linear.qmd` e o applet `applets-src/src/applets/combinacao-linear.js`, com o item dele em `pendencias.md`.

Na base, independentes dos três:

- [x] JSXGraph 1.14.3 (2026-11-22). Com ele, os boards de escala comum guardam a região comum (`setAttribute`), porque o 1.14.3 os refaz pela região guardada ao entrar e ao sair da impressão.
- [x] KaTeX 0.19.1 (2026-11-22). A verificação que a troca pedia (arrastar um ponto num applet com uma expressão mais alta que a reserva inicial, e conferir que a linha em volta não se move) já existia: "expressões sem pular", em `tests/browser.mjs`, falha sem o ajuste das classes que a 0.18 renomeou e passa com ele. Os applets antigos do `livro-quarto` só usam `katex.render` e `.katex-display`, que não mudaram: a fase 2 pode levar o 0.19.1 para lá.

## O ensaio já feito

Numa cópia, os 20 capítulos reais rodaram sobre a base, com o nome das classes trocado por um comando e o shortcode do GeoGebra mantido:

- renderizou em 9,5 s, sem erro;
- **as 1110 fórmulas publicadas foram desenhadas**, nenhuma com erro;
- os 8 capítulos sem GeoGebra ficaram com **335 KB, em média** (hoje, cerca de 790 KB), sem nenhum outro servidor;
- a 320 px, só as páginas com GeoGebra passaram da largura, porque o ensaio não levou a regra `.geogebra-container`;
- o Quarto não reclamou de nada além dos links do índice de exemplo.

Isso mostra que o caminho funciona. Os capítulos do ensaio saem do site na preparação: os números ficam como registro, e não como base de comparação das fases.

## Antes da fase 5: o que melhorar aqui

Conferir na base, onde um erro não atinge nada:

- [x] **Decisões** D2 a D10, tomadas em 2026-11-10 ([decisoes-para-o-autor.md](decisoes-para-o-autor.md)).
- [x] **Decisões** E1 a E5, tomadas em 2026-11-12; E6 e E8, em 2026-11-13; E9 a E12, em 2026-11-15.
- [x] **Decisão** D1, tomada em 2026-11-22: o rumo, com o início a pedido do autor.
- [ ] **Decisões** que faltam: E7.
- [ ] **Safari e Firefox.** Até agora, só o Chrome. O Firefox sem janela não respondeu no teste automático.
- [ ] **Celular de verdade**, um iPhone e um Android: `quarto preview --host 0.0.0.0` e abrir o endereço na mesma rede. Conferir o toque, o teclado do campo e o painel.
- [ ] **Leitor de tela de verdade:** VoiceOver (Cmd+F5 no Mac) e, se possível, NVDA e TalkBack. Em especial: se as setas chegam aos pontos, e se a descrição é anunciada.
- [ ] **Mais dois applets**, de naturezas diferentes das que já estão aqui (reta e círculo, por exemplo), para testar se os sete objetos bastam.

Até 2026-11-22, a lista pedia também um capítulo inteiro reescrito como teste de autoria. Ele virou o piloto novo, que abre a fase 9 (seção "O piloto").

A fase 5 começou em 2026-11-25, a pedido do autor, com esta lista aberta. O que essas conferências mudarem aqui chega ao `livro-quarto` à mão, até a fase 9, quando o applet passa a se escrever lá.

## Fase 1. Tirar o que o estudante não usa

Uma tarde. Nenhuma mudança visível.

- [x] **Feita em 2026-11-22**, no branch `fase-1-enxugar` do `livro-quarto` (quatro commits, a partir da `main` em `700475e`): #11, juntado em `a1b4c38` no mesmo dia. A publicação passou, e no ar a Apresentação não pede a fonte inteira de ícones, a folha escura nem o axe.

| Mudança | Arquivo | Ganho medido |
|---|---|---|
| Tirar `axe: true`. No `_quarto.yml`, veio pronto do `quarto-1.11`, na preparação: o perfil `axe` (`_quarto-axe.yml`). No projeto de testes, um perfil igual, `_interno/oficina/testes/_quarto-axe.yml` (`quarto render ARQUIVO.qmd --profile axe`) | `_interno/oficina/testes/_quarto.yml` e `_quarto-axe.yml` | só nas páginas de testes: −566 KB (−153 KB pela rede) e 6 pedidos a menos |
| `brand: { light: _brand.yml }` | os dois `_quarto.yml` | −510 KB (−70 KB pela rede) na Apresentação; −434 KB (−60 KB) numa página de testes |
| Recorte da fonte de ícones: 10 ícones (os 3 em uso, 2 que o conteúdo pode trazer, 5 da busca), dentro de um `@font-face` | `assets/css/custom.scss`, seção 2 | −175 KB na Apresentação (a fonte já é comprimida); as páginas de testes não mostram ícones e ganham 1.6 KB |

Os números são de páginas abertas no Chrome, contra a `main` de antes, em KB de 1024 bytes; "pela rede" é o tamanho comprimido, como o GitHub Pages envia. A Apresentação passou de 1671 KB (441 KB pela rede) a 987 KB (197 KB); a página de testes `modelo-capitulo-completo`, de 2799 KB (628 KB) a 1801 KB (417 KB). Os números previstos aqui (−553 KB, −69 KB, −176 KB) misturavam as duas medidas: o axe em milhares de bytes do arquivo, a folha escura pela rede.

O recorte não ficou em `vendor/icons/`, como estava previsto: o Quarto procura o arquivo de um `url()` do tema a partir da pasta do projeto, e o `custom.scss` serve também ao projeto de `_interno/oficina/testes/`, onde o render falhava. Ele vai dentro da regra, como `data:` (1.5 KB), e o comentário da regra tem a lista dos ícones e o comando para refazê-lo.

## Antes da fase 2: o laboratório

O item da fase 8 que troca `_interno/oficina/testes/` por um perfil do Quarto veio para cá, a pedido do autor (2026-11-24), como a base fez em 2026-11-22. A cópia da configuração do livro mudaria junto em cada fase; a pasta diferente fez falhar o render na fase 1; e as páginas, fora do livro, saíam sem o cabeçalho e o menu que a fase 4 muda.

- [x] No branch `perfil-laboratorio` do `livro-quarto` (três commits a partir da `main` em `a1b4c38`): #12, juntado em `f1cb476` em 2026-11-24; a publicação passou, e no ar o site continua só com a Apresentação, sem o laboratório. As seis páginas vão para `laboratorio/` e entram pela parte Laboratório de `_quarto-lab.yml`, gerada em `docs-lab/`; sai a cópia da configuração (o axe passa a `--profile lab,axe`). O `livro-quarto` não tem `resources`, e o problema da barra inicial não aparece: `docs/` sai igual ao da `main`, byte a byte, antes e depois do render do perfil. O verificador ganha `--lab` (o que acha nas páginas do laboratório é listado, sem reprovar: são testes e modelos, alguns com exemplos que não funcionam de propósito, e passam à sintaxe nova na fase 7), e o `publish.yml` renderiza e verifica o laboratório.

**Verificar:** `quarto render`, `node tests/verificar-site.mjs`, as páginas de testes uma a uma, e abrir uma página: nenhum pedido a `bootstrap-icons.woff` na aba Rede. **Feito:** sem erro; o verificador com "1 páginas, 1 fontes, 0 avisos"; a 375, 768 e 1280 px, no topo, com o menu aberto e no pé, a Apresentação e um livro com os 20 capítulos antigos iguais aos de antes, pixel a pixel, sem pedido à fonte inteira. **Desfazer:** reverter os commits do branch.

## Fase 2. Parar de depender de outros servidores

Uma tarde.

- [x] No branch `fase-2-servidores` do `livro-quarto` (seis commits a partir da `main` em `f1cb476`; o último registra que esta versão não usa tema escuro): #13, juntado em `33df857` em 2026-11-24. A publicação passou, e no ar a Apresentação não faz nenhum pedido a outro servidor.

| Mudança | Arquivo |
|---|---|
| Copiar o KaTeX da base para `vendor/katex/` (o que a página usa e a licença); `url: "vendor/katex/"` e `resources: /vendor/katex/**` (com a barra inicial, por causa do perfil lab) em `_quarto.yml`, e `url: "../vendor/katex/"` no `_metadata.yml` de `capitulos/` e de `laboratorio/` | `_quarto.yml`, dois `_metadata.yml` novos |
| Copiar as fontes da base para `vendor/fonts/`; `source: file` em `_brand.yml` | `_brand.yml` |
| `$web-font-path: false` | `custom.scss` |
| O verificador desenha as fórmulas com `vendor/katex/katex.min.js` (antes, com o KaTeX de `applets-src/`, comparando a versão com a de `_quarto.yml`) e acusa como erro o que uma página carrega de outro servidor, no HTML e nas folhas de estilo | `tests/verificar-site.mjs` |

**Para o estudante:** o site funciona mesmo com outros servidores fora do ar, e o Google deixa de receber o endereço de cada visita. **Verificar:** na aba Rede do navegador, nenhum pedido a outro servidor. **Feito:** a Apresentação fazia 7 pedidos a outros servidores, e as páginas do laboratório com fórmulas de 10 a 13; agora nenhuma faz. Com o KaTeX novo, as páginas saem iguais às de antes, byte a byte; com as fontes, o texto sai igual pixel a pixel, e os títulos mudam em poucos pixels (o Google mandava a Source Serif 4 variável, de 51 KB, e a base usa a estática de 600, de 21 KB, da mesma versão). O `display=swap` do Google some: o Quarto não o aceita com `source: file`. As duas diferenças foram aceitas pelo autor, como na base. A licença das fontes ficou com três dúvidas (o nome reservado "Source" num recorte da Source Serif 4, o texto da licença fora do site e a linha de copyright errada no arquivo de licença dela), nas pendências do `livro-quarto`, §6; valem também para a base, de onde vêm os arquivos. **Desfazer:** voltar os commits do branch.

## Fase 3. Fórmulas prontas e macros num só lugar

Um dia.

- [x] No branch `fase-3-formulas` do `livro-quarto` (cinco commits a partir da `main` em `33df857`): #14, juntado em `b02868f` em 2026-11-25. A publicação passou, e no ar a Apresentação não baixa o script do KaTeX nem as macros, e não faz pedido a outro servidor.

| Mudança | Arquivo |
|---|---|
| Uma página de conferência no laboratório, com as fórmulas de `modelos/formulas.qmd` daqui (29: 25 no texto, 4 em destaque), uma definição e uma equação com referência cruzada (para as prévias) | `laboratorio/formulas.qmd`, `_quarto-lab.yml` |
| As macros de `components/macros.html` vão para `math/macros.json`, como estavam (`\vet` continua `\overset{\rightarrow}`: a troca da E6 vem na fase 4), e `filters/macros.lua`, igual ao daqui, as expande em toda fórmula, num `filters:` de primeiro nível (vale também para o PDF) | `math/macros.json`, `filters/macros.lua`, `_quarto.yml` |
| `tools/prerender-math.ts` no `post-render`, com três diferenças do daqui, escritas no alto dele: lê `vendor/katex/katex.min.js` como módulo CommonJS (o livro não tem o `katex.mjs`); tira só o bloco do KaTeX do Pandoc e deixa uma folha do KaTeX só; numa página do laboratório, uma fórmula que o KaTeX não desenha não para o render | `tools/prerender-math.ts`, `_quarto.yml` |
| Os applets antigos recebem o KaTeX de `vendor/katex/` e as macros de `math/macros.json` de `components/applet-comum.lua`, no lugar da fórmula invisível, cada um numa dependência do Quarto | `components/applet-comum.lua`, `applet.lua`, `applet-bloco.lua`, `custom.scss` |
| O verificador confere as fórmulas já desenhadas (o TeX da anotação passa de novo pelo KaTeX), conta-as e acusa como erro a que ficou em TeX e a página sem applet que carrega o KaTeX | `tests/verificar-site.mjs` |

**Para o estudante:** uma página sem applet não baixa o script do KaTeX (267 KB; 75 KB pela rede), e o leitor não vê TeX cru enquanto a página carrega. O HTML de uma página com fórmulas cresce (a página de conferência passa de 38 KB a 98 KB; de 11 KB a 14 KB pela rede). As macros valem também no PDF: no Typst, as 37 fórmulas do laboratório que saíam como TeX cru ("Could not convert") só por causa das macros do livro passam a sair desenhadas.

**Feito:** a Apresentação e a página de conferência não baixam `katex.min.js`; as páginas com applet o baixam, com as macros. No Chrome, a 1280 e a 375 px, contra a `main` de antes, as fotografias da Apresentação e das sete páginas do laboratório saem iguais byte a byte, menos 1 e 2 pixels na borda do botão "Reiniciar applet" de duas páginas (o botão está na mesma posição, a 1/64 de pixel); as fórmulas desenhadas são as mesmas, menos as invisíveis (uma por applet). As prévias das referências cruzadas mostram as fórmulas; a de uma equação fica 15 px mais baixa (a margem da fórmula em destaque deixou de estar dentro de um `span`). O render do laboratório: "Fórmulas desenhadas: 147", e as 56 de `teste.qmd` (macros do MathJax, de um experimento) ficam para o KaTeX do navegador, como antes. O verificador: "1 páginas, 8 fontes, 0 fórmulas, 0 avisos" e, com `--lab`, "8 páginas, 8 fontes, 203 fórmulas, 0 avisos".

**Atenção:** o sistema antigo de applets, que agora só existe nas páginas do laboratório com applet (`arranjos.qmd`, `teste-controles.qmd` e `teste-cores.qmd`, e o applet de exemplo dos modelos), ainda precisa do KaTeX no navegador até a fase 5. O Quarto 1.11 perde um a cada dois elementos do `head` de uma dependência (`injectHtml`), e cerca o primeiro script do KaTeX da página com as linhas do `window.define`: por isso um elemento por dependência, e o script antes da folha. As macros dos applets entram no `DOMContentLoaded`, e não quando o script carrega: sem o post-render, o KaTeX do Pandoc chega depois, com `defer`, e toma o lugar do outro.

**Desfazer:** apagar a linha `post-render` (as fórmulas voltam a ser desenhadas no navegador, já com as macros expandidas, e os applets continuam com as macros; conferido), ou voltar os commits do branch.

## Fase 4. Larguras e estilos

Um a dois dias.

- [x] No branch `fase-4-larguras` do `livro-quarto` (oito commits a partir da `main` em `b02868f`): #15, juntado em `2155ae2` em 2026-11-25. A publicação passou, e no ar a Apresentação tem o cabeçalho com a busca, os títulos em cinza e o texto com 669 px, sem pedido a outro servidor nem à fonte inteira de ícones.

| Mudança | Arquivo |
|---|---|
| As cores com os nomes daqui (`azul-8` vira `blue-8`), com os mesmos valores; `tests/unit/palette.test.mjs` e a tabela `tests/fixtures/livro-colors.json`, que o `publish.yml` passa a rodar; o tamanho e a entrelinha do texto só em `_brand.yml`, com os valores que já valiam | `_brand.yml`, `tests/`, `publish.yml` |
| `custom.scss` dividido em `styles/tokens.scss`, `page.scss`, `blocks.scss` e `old-applets.scss` (o sistema antigo de applets e o GeoGebra, que saem na fase 5); as variáveis com os nomes daqui (`--cor-dado` vira `--color-given`). Os applets antigos e o verificador leem os nomes novos: nada de dois nomes para a mesma coisa (regra 6 do glossário) | `styles/`, `applets-src/src/cores.js`, `tools/styles.js`, `index.html`, `tests/verificar-site.mjs` |
| Os títulos em `gray-5` (D8); a opacidade dos títulos menores e do título dos avisos; os links de navegação em `--color-text-soft`; o caminho do alto com 24 px de altura | `_brand.yml`, `styles/page.scss`, `styles/blocks.scss` |
| `grid:` no lugar de `max-width: 76ch`, com a grade da página daqui (E4, E8); o cabeçalho (`book.navbar`: o ícone que recolhe o menu, o título e a busca, que antes não aparecia); `toc: false` e `tools/sidebar-sections.ts`; `src/site/boot.js` sem o painel, posto em toda página por `filters/site.lua`, e `scrollers.js`; `apply-prefs.html` só com o menu recolhido; tabelas largas rolando na coluna; o recorte de ícones em `vendor/icons/` | `_quarto.yml`, `styles/page.scss`, `src/site/`, `filters/site.lua`, `tools/`, `vendor/` |
| `\vet` é `\overrightarrow`, com o ajuste da seta (E6); `laboratorio/formulas.qmd` mostra a seta de antes, a do KaTeX e a de agora | `math/macros.json`, `styles/page.scss`, `laboratorio/formulas.qmd` |
| A pedido do autor, as duas frases dos Princípios que citavam `custom.scss` (§32, a medição das cores, e a tabela do §34) | Princípios |

Cada arquivo trazido daqui veio só com o que já tem uso no livro: o painel e as preferências (fase 6), os blocos novos (fase 7), os applets novos (fase 5) e as fichas dos apêndices chegam com a fase de cada um. `scrollers.js` veio igual, com um seletor dos applets novos ainda sem uso.

**Para o estudante:** a busca aparece; o texto fica na mesma largura em qualquer tela larga (669 px; antes ia de 673 a 746 px), e o menu, preso à esquerda, pode ser recolhido; as seções de cada capítulo ficam no menu, no lugar da coluna "Neste capítulo"; os títulos ficam em cinza, com o contraste que o tamanho deles pede; nada passa da largura da tela, nem a 320 px. Uma tabela curta deixa de esticar as linhas até a borda da coluna, como aqui (a tabela vira um bloco que rola).

**Feito:** no Chrome, contra a `main` de antes, a 320, 375, 768, 1280 e 1440 px, na Apresentação e nas sete páginas do laboratório. Com o axe-core (WCAG 2.2 A e AA, a 1280 e 320 px), nenhuma falta de contraste ou de tamanho de alvo (antes, em todas as páginas); ficam as de antes, de outra natureza (atributos ARIA dos avisos recolhíveis e do applet de exemplo). Nenhuma página mais larga que a tela (antes, quatro do laboratório a 320 px, uma com 1056 px). A busca acha resultados; o ícone do menu recolhe e devolve o menu, pelo clique e pela barra de espaço, e o estado volta depois de recarregar; a seção na tela é marcada no menu; no celular, escolher uma seção fecha o menu; os applets desenham os mesmos quadros; nenhum pedido à fonte inteira de ícones, também com a busca aberta. A troca dos nomes e a divisão das folhas, conferidas à parte, não mudam nada à vista (fotografias iguais byte a byte). A seta de `\vet` mede o mesmo que aqui. O verificador: "1 páginas, 8 fontes, 0 fórmulas, 0 avisos" e, com `--lab`, "8 páginas, 8 fontes, 203 fórmulas, 0 avisos".

**Atenção:** sem links à direita no cabeçalho, o Quarto marca as ferramentas com `.tools-end` (`margin-left: auto !important`), e o `page.scss` do livro tem um `!important` a mais para o ícone do menu ficar à esquerda; com o ícone de acessibilidade (fase 6), a classe some. O recorte de ícones do livro não é o daqui: tem o ícone dos resultados da busca (`f3b1`), que falta aqui, e não tinha o do painel (`f826`), que entrou na fase 6 (a lista e o comando, no `vendor/VERSIONS.md` de lá). Os testes de unidade, no CI, rodam com `node --test "tests/unit/*.test.mjs"`: o Node 22 de lá não aceita uma pasta (`node --test tests/unit/`, que funciona com o Node desta máquina, falhou na primeira verificação do pull request). **Desfazer:** voltar os commits do branch; só o cabeçalho e as seções no menu, `toc: true` e tirar `book.navbar` e `tools/sidebar-sections.ts`.

## Fase 7. Blocos e fórmulas comentadas

Um dia. Vem logo depois da fase 4: é o que falta para escrever os capítulos novos na sintaxe da base (Apêndice B, seções "Blocos" e "Fórmulas comentadas").

- [x] No branch `fase-7-blocos` do `livro-quarto` (seis commits a partir da `main` em `2155ae2`; o sexto acerta os comentários depois que os três blocos de antes saíram também daqui): #16, juntado em `941d081` em 2026-11-25. A publicação passou, e no ar a Apresentação continua igual, sem pedido a outro servidor.

| Mudança | Arquivo |
|---|---|
| `filters/blocks.lua` e `styles/blocks.scss` daqui, no lugar de `components/blocos.lua` e do `blocks.scss` da fase 4, sem os três blocos de antes (`.prerequisites`, `.interaction`, `.pitfall`), que saíram também daqui no mesmo dia, e sem a aparência dos avisos do Quarto: nenhum capítulo do livro os usa (escolhas do autor). Em `_quarto.yml`: `reveal: tabs`, `block-labels: run-in`, o filtro antes do Quarto (`at: pre-ast`, E15); saem o tipo `exrr` do `crossref` e o `callout-appearance`. `boot.js` abre e fecha as abas; `apply-prefs.html` as deixa à vista sem JavaScript | `filters/`, `styles/`, `_quarto.yml`, `src/site/` |
| As figuras com legenda passam de `.fig-leg` a `.figure-note`, com as larguras daqui (até `.w100`) | `styles/page.scss` |
| As fórmulas comentadas: o filtro, o módulo e a folha daqui, iguais; as cores `--note-1` a `--note-4`; `boot.js` carrega o módulo só na página que tem uma; os testes de unidade delas; a página `laboratorio/formulas-comentadas.qmd`, a de `modelos/formulas-comentadas.qmd` daqui sem os links para os apêndices e sem o painel | `filters/`, `src/site/`, `styles/`, `tests/unit/`, `laboratorio/`, `_quarto-lab.yml` |
| As páginas do laboratório na sintaxe nova, pela tabela do Apêndice F, [Migração](../apendice/migracao.qmd), seção "No capítulo". Em `modelo-capitulo.qmd` saem os 15 avisos do Quarto que comparavam três aparências (escolha do autor). Em `arranjos.qmd`, a seção "Num capítulo" diz que a instrução vem num parágrafo antes do applet | `laboratorio/` |
| O verificador dá erro, num capítulo, para os blocos que nenhum filtro conhece: os de antes do livro, os três de antes que a base tinha e os avisos do Quarto, também em exemplos de código, com a troca na mensagem | `tests/verificar-site.mjs` |
| README, `arquitetura.md`, `guia-editorial.md` (o §3 passa à sintaxe daqui; a pergunta para conferir, que lá "não é exercício", passa a `#exr`, pela E15), `diretrizes-tecnicas.md` §7, `decisoes.md` | documentos |

O item 3 da lista de antes (em `laboratorio/teste.qmd`, apagar o experimento das setas de `\vet`, com macros do MathJax que o KaTeX não desenha, e com ele a exceção do laboratório em `tools/prerender-math.ts`) não se fez: o autor preferiu manter os dois (2026-11-25). Os blocos de `teste.qmd` passaram à sintaxe nova. Os capítulos movidos ficam como estão, com as classes antigas: não são publicados. Quando o autor reaproveitar um deles, a mesma tabela do Apêndice F diz o equivalente de cada classe.

**Para o estudante:** dicas e soluções continuam em abas que começam fechadas, agora também à vista, cada uma com o nome, sem JavaScript; a aba se chama "Solução" (antes, "Resolução" ou "Resposta"); o rótulo do objetivo e da observação fica na linha do texto; a pergunta para conferir ganha número, como exercício; e as fórmulas comentadas passam a existir.

**Feito:** no Chrome, contra a `main` de antes, a 1280 e a 375 px. A Apresentação sai igual, byte a byte; as páginas do laboratório sem blocos mudam só no item novo do menu. As abas abrem e fecham pelo clique, pelo Enter e pela barra de espaço; abrir uma fecha a outra; o Tab chega a elas; têm 31 px de altura. Sem JavaScript, as partes ficam à vista, com o nome. As 12 fórmulas comentadas saem com a mesma forma e nas mesmas posições que aqui, de 320 a 1440 px; `annotations.js` só na página que as tem. O axe (WCAG 2.2 A e AA, 1280 e 320 px): só a falta de antes do applet de exemplo, e some a dos avisos recolhíveis (19). No PDF (Typst), os blocos saem à vista, com o nome em negrito. Testes de unidade: 15 de 15. O verificador: "1 páginas, 9 fontes, 0 fórmulas, 0 avisos" e, com `--lab`, a mesma lista de antes, com "9 páginas, 9 fontes, 249 fórmulas, 0 avisos".

**Atenção:** o filtro e a folha dos blocos do livro são iguais aos daqui, a menos dos comentários (a folha, desde 2026-11-27, quando os avisos do Quarto saíram também daqui). Uma mudança aqui em `filters/blocks.lua` ou `styles/blocks.scss` chega lá à mão. **Desfazer:** voltar os commits do branch.

## Os capítulos novos

Não fazem parte deste plano: o autor os escreve depois da fase 7, pelo Apêndice B, primeiro só o texto. Se um capítulo novo pedir um applet antes da fase 5, o applet se escreve na base.

## Fase 5. Applets novos

Dois a três dias. É a fase principal. Pode andar enquanto o autor escreve os textos: nenhum capítulo novo depende dela.

- [x] No branch `fase-5-applets` do `livro-quarto` (seis commits a partir da `main` em `941d081`): #17, juntado em `f5fd1b3` em 2026-11-25. A publicação passou, e no ar a Apresentação continua igual, sem pedido a outro servidor, com os módulos dos applets e o JSXGraph servidos.

| Mudança | Arquivo |
|---|---|
| O sistema daqui, sem compilação: `src/applet/`, `src/elements/`, `src/math/` (com os testes de unidade de `src/math/`), o JSXGraph 1.14.3, `filters/applet.lua` (no lugar de `filters/site.lua`), `styles/applet.scss` (sem a parte do apêndice de cores), o `boot.js` daqui, que carrega os applets, sem `initSettings`; os arquivos iguais aos daqui, a menos dos comentários (as decisões daqui com "do livro-base") | `src/`, `vendor/jsxgraph/`, `filters/`, `styles/`, `tests/unit/`, `_quarto.yml` (`resources` com a barra inicial: `/src/**/*.js`, `/applets/*.js`, `/vendor/jsxgraph/**`, `/math/macros.json`) |
| O painel de acessibilidade inteiro, onde há applet: `settings.js` e `prefs.js` (que `applet.js` importa: o botão acima de cada quadro abre o painel), `styles/settings.scss`, as regras das preferências em `tokens.scss` (pontos maiores, contraste alto, tamanho do texto) e `page.scss` (cor do texto, mais espaço, menos movimento), `apply-prefs.html` com as preferências. Assim nenhuma opção do painel fica sem efeito; o painel em toda página fica para a fase 6 | `src/site/`, `styles/` |
| As medidas dos applets e as colunas de `cols="…"` | `styles/tokens.scss`, `styles/page.scss` |
| Os testes na sintaxe nova: `teste-controles` com o `scalar-multiple` daqui, nos quatro arranjos de antes; `teste-cores` com um applet de teste novo, `color-models` (a soma de vetores em três modelos de cor, as pontas ligadas entre os boards pelo evento `drag`, que `access.js` também dispara); `arranjos` a partir de `modelos/arranjos.qmd` daqui; o applet de exemplo dos modelos de capítulo (`nome-do-applet`, que não existe) passa a ser o `scalar-multiple`, como em `modelos/capitulo.qmd` daqui | `applets/`, `laboratorio/` |
| `tools/prerender-math.ts` sem o cuidado com o KaTeX dos applets antigos (item 5 abaixo) | `tools/` |
| O verificador confere o sistema novo e dá erro para a marcação de antes | `tests/verificar-site.mjs` |
| Sai o sistema antigo e o GeoGebra: `applets-src/`, `components/`, a linha `shortcodes:`, `styles/old-applets.scss`, o passo de `npm` do CI | `.github/workflows/publish.yml`, `.gitignore`, `cspell.json` |
| Os documentos e a decisão | README, `AGENTS.md`, `copilot-instructions.md`, `vendor/VERSIONS.md`, `arquitetura.md`, `diretrizes-tecnicas.md`, `guia-editorial.md` (§6, a sintaxe do Apêndice B daqui), `pendencias.md` (§1 fica sem regra adiada; §2 sem a decisão das opções de acessibilidade; §6 sem o aviso de licença do bundle), `decisoes.md` |

Os passos de antes, e o que foi feito de cada um:

1. Trazer o resto de `src/`, `applets/`, `filters/applet.lua`, `styles/applet.scss` e `settings.scss`, `vendor/jsxgraph/`. Feito, com o painel (acima). Dos applets daqui, veio só o `scalar-multiple`: nenhum capítulo novo pediu outro.
2. Fazer os dois sistemas conviverem. Feito por dois commits: o filtro novo deixava o `.applet` com `nome=` para o antigo, e o antigo, o `.applet` sem `nome=` para o novo (ele roda antes, em `format.html.filters`). A regra `.applet-status` daqui valeu também para os applets antigos nesse meio-tempo (o mesmo nome de classe): o texto de estado deles ficou só para o leitor de tela.
3. Levar os testes na sintaxe nova. Feito (acima).
4. Conferir a ficha de aceitação (`diretrizes-tecnicas.md`, §4.6) em cada um. Feito no que se confere sem o autor; ficam Safari, Firefox, celular e leitor de tela de verdade e o daltonismo simulado.
5. `tools/prerender-math.ts` volta a ser igual ao daqui. **Feito em parte:** a premissa estava errada. Os applets novos não usam `vendor/katex/katex.mjs`: `src/applet/tex.js` carrega o `katex.min.js`, como as páginas, e aqui o `katex.mjs` (590 KB) só serve ao Node (`tools/prerender-math.ts`, `tests/check-site.mjs`, `tests/unit/macros.test.mjs`). O do livro perdeu o cuidado com o KaTeX de `components/applet-comum.lua` e ficou a duas diferenças daqui, escritas no alto dele: lê o `katex.min.js` como módulo CommonJS e, numa página do laboratório, uma fórmula que o KaTeX não desenha não para o render (o experimento de `teste.qmd`, escolha do autor na fase 7). O `katex.mjs` fica para a fase 8, se o `check-site.mjs` vier como é.
6. Apagar o sistema antigo. Feito (acima); `filters/site.lua` saiu já no primeiro commit, porque `filters/applet.lua` põe o `boot.js`.

O GeoGebra saiu junto, com a regra `.geogebra-container`: nenhum capítulo publicado o usava. Os 16 applets ficam nos capítulos movidos, como modelo; o verificador dá erro para o shortcode, se ele voltar a um capítulo.

A tabela de conversão (cada função, cada estilo e cada marcação do applet no capítulo, de antes e de agora) está no Apêndice F, [Migração](../apendice/migracao.qmd), seções "No applet" e "No capítulo", desde 2026-11-19. Os 16 applets do GeoGebra da fase 9 têm, no mesmo apêndice, a tabela "Do GeoGebra para a base".

**Para o estudante:** nada muda no site publicado, que só tem a Apresentação, sem applet (as fotografias dela saem iguais, byte a byte). Num capítulo com applet, quando houver: as alternativas ao arraste e as outras opções do painel, e o applet só baixa o JSXGraph e o KaTeX quando chega perto da tela. No PDF, cada applet vira "Conteúdo interativo: consulte a versão online do livro".

**Feito:** no Chrome, nas páginas do laboratório, a 1280, 375 e 320 px, com roteiros que fazem o que os testes do navegador daqui fazem (o `tests/browser.mjs` adaptado às páginas do livro chega na fase 8): todos os applets desenham, sem falha e sem mensagem no console; nada passa da tela; o Tab, as setas, os campos, tocar no destino, a animação, reiniciar, o painel (a escolha vale na hora e depois de recarregar), menos movimento, contraste alto e as pontas ligadas de Teste de cores funcionam. O axe-core (WCAG 2.2 A e AA, a 1280 e 320 px) não acha nada em nenhuma página, também com o painel aberto e todas as opções ligadas (antes, o applet de exemplo dava `aria-prohibited-attr` em três páginas). O verificador: "1 páginas, 9 fontes, 0 fórmulas, 0 avisos" e, com `--lab`, "9 páginas, 9 fontes, 245 fórmulas, 0 avisos".

**Atenção:** o `livro-quarto` não tinha o `initSettings` no `boot.js` até a fase 6: sem applet na página, o painel não se abria; e o botão de acessibilidade de cada quadro fazia a página baixar a fonte inteira de ícones (o `f826` não estava no recorte; achado na fase 6). Os arquivos de `src/` são iguais aos daqui a menos dos comentários: uma mudança aqui chega lá à mão. `quarto preview` não copia de novo um arquivo de `resources` que foi salvo (um `.js` de `src/` ou `applets/`): salvar a página que o usa refaz a página e copia os arquivos de novo (conferido no livro; vale também aqui). **Desfazer:** voltar os commits do branch.

## Fase 6. Painel de acessibilidade em todas as páginas

Meio dia. O painel já vem da fase 5, onde há applet; aqui é levá-lo a toda página.

- [x] No branch `fase-6-painel` do `livro-quarto` (quatro commits a partir da `main` em `f5fd1b3`; o quarto traz daqui o conserto do nome do ícone): #18, juntado em `ea660a9` em 2026-11-26, com o texto de `acessibilidade.qmd` aprovado pelo autor. A publicação passou, e no ar a Apresentação e a página Acessibilidade têm o ícone no cabeçalho, o painel pelo ícone e pelo teclado, sem pedido a outro servidor e só com o recorte de ícones.

| Mudança | Arquivo |
|---|---|
| `initSettings` no `boot.js`: os atalhos do Tab ("Ir para o conteúdo", no lugar do atalho do Quarto, e "Abrir as opções de acessibilidade") e o ícone do cabeçalho, que abre o painel; o desenho do ícone escondido do leitor de tela, que ouvia "Acessibilidade" duas vezes (conserto feito aqui antes, a pedido do autor) | `src/site/boot.js`, `src/site/settings.js` |
| O ícone no cabeçalho (`book.navbar.right`) e a página no índice, depois dos capítulos, sem número | `_quarto.yml` |
| A página daqui, como está (texto aprovado pelo autor) | `acessibilidade.qmd` |
| As regras daqui: `.skip-links` e o cabeçalho com o ícone (`.navbar-nav`, `.bi-universal-access`, `.menu-text`); sai o `!important` a mais do `.tools-end` (fase 4): com um link à direita, o Quarto não marca mais as ferramentas com essa classe | `styles/page.scss` |
| O `f826` (`universal-access`) no recorte de ícones; no comando, `--name-IDs=0,1,2,3,4,5,6`, para o `fonttools` 4.69 dar o mesmo arquivo de antes | `vendor/icons/`, `vendor/VERSIONS.md` |
| O verificador lê a fonte nova | `tests/verificar-site.mjs` |
| Os documentos e a decisão; em `laboratorio/formulas-comentadas.qmd`, volta a frase daqui que manda aumentar o texto no painel | README, `arquitetura.md`, `diretrizes-tecnicas.md` (§4.6), `decisoes.md`, `src/site/annotations.js`, `laboratorio/` |

`pendencias.md`, §1 e §2: as linhas já tinham saído na fase 5, com as alternativas ao arraste.

**Para o estudante:** em toda página, o ícone de acessibilidade no cabeçalho, depois da lupa, e o painel, pelo mouse, pelo toque ou pelo teclado (a segunda parada do Tab); as escolhas valem também nas páginas sem applet (contraste alto, mais espaço entre as linhas, tamanho do texto). A página Acessibilidade diz o que cada opção faz. Numa janela estreita, o cabeçalho fica 9 px mais alto, como aqui. E uma página com applet deixa de baixar a fonte inteira de ícones (176 KB): desde a fase 5, o botão de acessibilidade acima de cada quadro usava o `f826`, que não estava no recorte.

**Feito:** no Chrome, nas páginas do laboratório, na Apresentação e na página nova, a 1440, 1280, 375 e 320 px, com roteiros que fazem o que `tests/browser.mjs` daqui faz no painel e no cabeçalho. O painel abre pelo ícone e pelo teclado em toda página, a 320 e 1440 px, sem passar da tela; Esc fecha; o foco vai para dentro dele; a escolha vale na hora numa página sem applet, em outra página e depois de recarregar; o ícone é botão para o leitor de tela, e a barra de espaço o abre; sem JavaScript, ele leva à página; o cabeçalho passa na conferência de ordem e distâncias daqui; nenhuma página baixa `bootstrap-icons.woff`; nada passa da tela, também a 320 px com todas as opções e o texto a 150%; o axe-core (WCAG 2.2 A e AA, a 1280 e 320 px, com o painel fechado e aberto) não acha nada. As fotografias da coluna do texto saem iguais às de antes, a menos do que a fase muda. O verificador: "2 páginas, 10 fontes, 0 fórmulas, 0 avisos" e, com `--lab`, "10 páginas, 10 fontes, 245 fórmulas, 0 avisos".

**Atenção:** o Quarto põe o `aria-label` do item do cabeçalho no desenho do ícone (`role="img"`), e o texto escondido ao lado repete a palavra: o leitor de tela dizia "Acessibilidade Acessibilidade", lá e aqui. `initSettings` esconde o desenho do leitor de tela, nos dois projetos (aqui, `tests/browser.mjs` confere o nome); sem JavaScript, o nome repetido fica. `src/site/settings.js` é igual nos dois, a menos de um comentário: uma mudança aqui chega lá à mão. **Desfazer:** voltar os commits do branch.

## Fase 8. Testes e documentação

Um a dois dias. Para cumprir a regra fundamental 10: "uma decisão só termina quando todo o material concorda com ela".

- [x] No branch `fase-8-testes` do `livro-quarto` (seis commits a partir da `main` em `ea660a9`): #19, juntado em `3bb2b38` em 2026-11-27, com o ícone da aba, os testes do navegador no GitHub e o texto dos Princípios aprovados pelo autor. A publicação passou, e no ar a Apresentação e a página Acessibilidade têm o ícone da aba, o console limpo (sem o `favicon.ico` 404) e nenhum pedido a outro servidor.

Antes de começar, o autor escolheu o destino dos dois projetos (2026-11-27, depois de ver os rascunhos dos documentos): a base continua como oficina e lugar dos apêndices, e as diretrizes do `livro-quarto` ficam lá, acertadas e enxugadas; juntar os dois projetos (o livro receber `apendice/` e `modelos/`, e a base parar) fica para depois dos capítulos. E aprovou tirar a marca `estado: prototipo` e alterar os Princípios no que tinha ficado velho.

| Mudança | Arquivo |
|---|---|
| Daqui, antes: um `check-site.mjs` que sirva aos dois projetos, igual a menos dos comentários. A pasta do site vem de `output-dir`; o KaTeX, de `katex.min.js` (o livro não tem o `katex.mjs`; `tests/unit/macros.test.mjs` também); vem do verificador do livro o que ele ganhou nas fases 2, 3, 5 e 7 (pedidos a outros servidores também nas folhas de estilo, a anotação das fórmulas desenhadas, a fórmula em TeX como erro, a página que carrega o KaTeX sem precisar, o que os applets carregam e não chegou ao site, a cor sem `#`, a marcação de antes do livro, fora de `modelos/` e `apendice/`, que a mostram de propósito, a página do laboratório no site público, o tema lido do link de `index.html`); os avisos do Quarto são aviso num capítulo onde a folha dos blocos os desenha (aqui) e erro em toda fonte onde não desenha (lá) | `tests/check-site.mjs`, `tests/unit/macros.test.mjs`, Apêndices A, B e F |
| No livro, `check-site.mjs` e o teste das macros daqui no lugar de `verificar-site.mjs`: mais os links internos e as âncoras (o lychee sai do workflow) e os nomes do código na prosa (E16); com `--lab`, um problema no laboratório reprova, como aqui, e só as fórmulas do experimento de `teste.qmd` continuam listadas | `tests/`, `.github/workflows/publish.yml`, comentários de `_quarto-lab.yml`, `filters/`, `tools/prerender-math.ts`, `vendor/VERSIONS.md` |
| `tests/browser.mjs` daqui, com `lib.mjs` e `package.json`, adaptado às páginas do livro: lê sempre `docs-lab/` (que tem também as páginas do site público), na porta 8211; as páginas daqui viram o modelo de capítulo, Arranjos, Fórmulas, Fórmulas comentadas e Teste de cores; saem as verificações dos applets que o livro não tem (combinação linear, seno e cosseno, figuras inteiras, números que não pulam, valores exatos) e a do apêndice de cores. Roda também no GitHub, com as capturas de tela guardadas | `tests/`, `.github/workflows/publish.yml`, `.gitignore` |
| O ícone da aba daqui: sem ele, o console mostrava o `favicon.ico` 404 que todas as fases anotaram | `_quarto.yml`, `src/site/favicon.svg` |
| Os documentos: `arquitetura.md` reduzido (de 53 KB para 23 KB) ao que o código não diz, como o Apêndice A daqui; a marca `estado: prototipo` sai (§1.4 vira "Os capítulos antigos"); a página-modelo é `laboratorio/modelo-capitulo-completo.qmd`; "texto de estado" vira "descrição" (E20) | `arquitetura.md`, `diretrizes-tecnicas.md`, `guia-editorial.md`, `pendencias.md`, README, `AGENTS.md`, `copilot-instructions.md`, `cspell.json`, `modelo-capitulo-completo.qmd`, `decisoes.md` |
| Os Princípios, com a aprovação do autor: §23 e §37 (a pergunta para conferir, as abas Dica e Solução), §32 (a alternativa ao arraste), §34 (`src/`, `applets/` e `filters/`), §43 (o GeoGebra fora do livro, o JSXGraph com as licenças ao lado), §44 (os capítulos antigos) | Princípios |

**Para o estudante:** a aba do navegador ganha o ícone; fora isso, nada muda (o site gerado sai igual ao da `main`, a menos do ícone).

**Feito:** daqui, os dois renders sem aviso, 86 de 86 testes de unidade, `check-site` com as mesmas 375 fórmulas e 0 avisos, e `--lab` com 0 avisos; cada regra nova conferida numa cópia com arquivos de propósito. No livro, do zero: testes de unidade 47 de 47; os dois renders sem aviso; `check-site.mjs` com "2 páginas, 0 fórmulas, 0 applets usados, 0 avisos" (também com `--strict`) e, com `--lab`, "8 páginas, 245 fórmulas, 2 applets usados, 0 avisos", com a mesma lista das 44 fórmulas de `teste.html` que o verificador dava; com um capítulo antigo copiado para `capitulos/`, um erro por marcação de antes; `browser.mjs` com 68 de 68, em uns 4 minutos (eram 80 aqui; saíram 13, e 16 foram adaptadas).

**Atenção:** `tests/check-site.mjs` é igual nos dois projetos a menos de quatro comentários, e `browser.mjs` é uma adaptação: uma verificação nova começa aqui e chega lá à mão, quando a página existe nos dois. O passo do navegador no GitHub usa o Chrome da máquina de lá (`/usr/bin/google-chrome`), sem `playwright install`: no #19, 68 de 68 em 4 min 30 s, e a verificação inteira em 4 min 55 s (antes, uns 30 s). **Desfazer:** voltar os commits do branch.

## Fase 9. Os applets dos capítulos

Começa pelo piloto novo (seção "O piloto"), depois dos textos de vários capítulos. Continua, sem pressa, conforme cada capítulo novo pedir um applet: `pendencias.md`, §5. Antes da fase 5, o applet se escreve na base; depois dela, no próprio livro, e já nasce com todas as alternativas. Se um elemento se repetir em dois applets, ele entra na biblioteca (regra de entrada no [Apêndice A](../apendice/organizacao.qmd), seção "Diretrizes", e no Apêndice C, seção "O que não é elemento"). O destino de cada comando, expressão e marca do arquivo do GeoGebra está no Apêndice F, [Migração](../apendice/migracao.qmd); cada applet reescrito ganha a sua ficha no Apêndice E, [Catálogo dos applets](../apendice/applets.qmd). Quando o último applet do GeoGebra sair, o Apêndice F sai também.

## Resumo do esforço

Na ordem em que as fases acontecem:

| Fase | O quê | Tempo | Depende de | Para o estudante |
|---|---|---|---|---|
| 1 | Tirar o que não se usa | uma tarde | nada | −245 KB (e o axe, −553 KB, já na preparação) |
| 2 | Sem outros servidores | uma tarde | nada | site independente |
| 3 | Fórmulas prontas | um dia | 2 | sem TeX cru na tela |
| 4 | Larguras e estilos | 1 a 2 dias | E4 | tela grande, contraste e seções no menu |
| 7 | Blocos e fórmulas comentadas | um dia | 3, 4; D5, D6; E2, E3, E15 | dicas e soluções em abas, fórmulas comentadas |
| — | Capítulos novos, só o texto | do autor | 7 | o livro |
| 5 | Applets novos | 2 a 3 dias | 2, 3, 4, 7; lista "Antes da fase 5" | applets melhores |
| 6 | Painel | meio dia | 5; D3, D4 | alternativas |
| 8 | Testes e documentos | 1 a 2 dias | 5, 7 | o ícone da aba; o resto, nada direto (feita: #19) |
| 9 | Applets dos capítulos, a começar pelo piloto | contínua | 5; os textos de vários capítulos | o livro |

As fases 5, 6 e 8 não dependem dos capítulos novos: andam enquanto o autor escreve. Os tempos são estimativas para trabalho com um assistente de IA, e servem para comparar as fases entre si.
