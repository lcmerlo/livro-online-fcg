# Glossário dos nomes do código

Para quem escreve applets ou mexe na base. Diz como escolher um nome novo, o que significam os nomes que já existem e com o que cada um pode ser confundido. Os nomes são em inglês; as explicações, em português (Organização do material, "Diretrizes"; `diretrizes-tecnicas.md`, §4.5). Veio do `livro-base` com a fusão dos dois projetos (2026-11-29) e continua ativo aqui.

A explicação de cada elemento novo e de cada atributo, e a de cada função do applet, estão no Índice dos applets, `autoria/indice-applets.qmd`; os termos do JavaScript e do JSXGraph, em JavaScript e JSXGraph, "Os termos". Aqui ficam o critério de cada nome e os cuidados.

**Situação em 2026-11-15.** As oito regras estão em vigor no código e nos textos (decisões E10, E11 e E12, em `_interno/livro-base/decisoes-para-o-autor.md`), e `tests/unit/names.test.mjs` confere as que um teste alcança. Não há pendência aberta: a última, P10, levou o `spoken` do código para o capítulo. As pendências resolvidas ficam na tabela de [Pendências](#pendências), com o que mudou: é onde se acha o nome antigo de cada coisa.

## As regras

| # | Regra | Por quê | Situação |
|---|---|---|---|
| 1 | Uma palavra de outro programa só com o sentido que ela tem lá. Se a ideia é a mesma, use a palavra de lá; se é outra, outra palavra. | Quem conhece o JSXGraph, o HTML ou o React lê a palavra com o sentido de lá. | em vigor; os casos estão em [Confusões com outros programas](#confusões-com-outros-programas) |
| 2 | Função tem nome de verbo; coisa, de substantivo. | O nome diz se aquilo é uma ação ou um objeto, e uma função nunca tem o nome do objeto que devolve. | em vigor nas funções do applet desde 2026-11-15 |
| 3 | Uma ideia, uma palavra, em todo lugar. | Quem aprendeu a palavra num objeto acerta nos outros. | em vigor desde 2026-11-15, também no capítulo (P10) |
| 4 | Uma palavra, uma ideia. | É o inverso da regra 3. | em vigor desde 2026-11-15 (P1, P3) |
| 5 | O nome diz o formato do conteúdo: TeX, texto lido em voz alta ou texto à vista. O TeX vai sempre sem cifrões. | Um TeX que pede cifrões num lugar e não no outro faz errar sem aviso. | em vigor desde 2026-11-15 (P2, P4, P5) |
| 6 | Nada de dois nomes para a mesma coisa, nem apelido para um nome antigo. Um nome trocado sai de todo lugar no mesmo commit. | Com dois nomes, procura-se duas vezes, e um deles acaba esquecido nos documentos. | em vigor desde 2026-11-15 (P6) |
| 7 | Os nomes da web também têm dono: `label`, `status`, `live`, `change`, `radio`. | É a regra 1, para o HTML e o ARIA. | em vigor desde 2026-11-15 (P1) |
| 8 | As regras se conferem com teste. Nos documentos, os nomes de exemplo dentro do código são os parâmetros do código. | A atenção falha; o teste, não. | em vigor desde 2026-11-15: os testes em `tests/unit/names.test.mjs` (P7) e os nomes de exemplo em inglês (P8) |

### As formas de um texto (regra 5)

Cada forma tem as suas palavras, e o nome de uma opção diz a forma do que ela recebe:

| Forma | Um nome | Um valor escrito por uma função |
|---|---|---|
| TeX, sem cifrões, desenhado pelo KaTeX | `name`: o nome de um elemento ou de uma faixa, `'\\vec{u}'` | `tex`: o valor ao lado da faixa, os números de um eixo, os valores do `leaders`, o texto do `measure` |
| texto simples, que o leitor de tela diz | `spoken`: o nome que só se ouve, `'ponta de u'` | `text`: o valor que o leitor de tela diz numa faixa, o número no campo da alternativa |
| texto à vista, com fórmulas entre cifrões, como numa frase do capítulo | `caption`: `'mostrar a reta de $\\vec{u}$'` | — |

Os nomes `tex` e `text` são os mesmos dos módulos de `src/math/format.js`, que fazem a escrita: `tex: (v) => tex.number(v)`. O leitor de tela ouve um `caption` sem os cifrões e sem as macros (`plain`, em `src/math/format.js`).

## Os prefixos das funções do applet

| Forma | Quando usar | O que devolve | Funções |
|---|---|---|---|
| `add` + o que se põe | Põe uma parte do applet na página: no lugar que o capítulo marcou ou, se o capítulo não marcou nenhuma parte, no lugar padrão. | A parte criada, quando há uma para devolver. `addBoard` devolve `null` se o capítulo deixou aquele quadro de fora; `addLive` e `addStatus` não devolvem nada. | `addBoard`, `addSlider`, `addCheckbox`, `addRadio`, `addNumberField`, `addButton`, `addPlayButton`, `addLive`, `addStatus` |
| `make` + o que se constrói | Constrói um objeto que o applet guarda e usa, sem pôr nada na página. | O objeto. | `makeState`, `makeAnimation`; e `makeExpr`, em `src/math/format.js` |
| `on` + o acontecimento | Registra uma reação: a função passada roda a cada vez que o acontecimento se dá. | Nada. | `onChange` |
| outro verbo | Uma ação sobre partes que já existem. | Nada. | `shareScale` |
| substantivo | Um objeto ou um valor, nunca uma função que cria. | — | `JXG`; e, nos applets, as variáveis: `board`, `s` (o state), `u` |

### `add` ou `make`?

Se o estudante vê o resultado no lugar em que a função é chamada, é `add`. Se o resultado só serve para o applet ler ou para ser passado a outra função, é `make`: `makeState` só guarda valores, e `makeAnimation` não mostra nada até ir para `addPlayButton`.

```js
const s = makeState({ a: 1.5 });                       // make: guarda os valores
const board = addBoard('board', { region: [-5, 4, 5, -4] }); // add: põe o quadro
const U = board.create('handle', [2, 1]);              // create: o do JSXGraph
addSlider('a', { min: -2, max: 2, step: 0.1 });         // add: põe a faixa
addPlayButton(makeAnimation('a', { min: -2, max: 2 })); // make constrói; add põe o botão
```

### Com ponto antes ou sem ponto

- **Sem ponto**, como `addSlider(…)` e `makeState(…)`: função do livro, que o applet recebe.
- **Com ponto**, como `board.addChild(…)`, `board.addGrid()` e `P.makeGlider(c)`: método do JSXGraph. Um `add…` do JSXGraph liga uma coisa ao objeto antes do ponto; um `make…` do JSXGraph transforma esse objeto (`P.makeGlider(c)` prende o ponto `P` à curva `c`).
- **`add` sozinho** não é nome de nada. A soma de vetores de `src/math/vec.js` é `vectorSum` (até 2026-12-09, `add`). O campo de número é `addNumberField`, e não `addNumber`, que se leria como "somar um número".

### Prefixos que não usamos

| Prefixo | Onde ele já tem dono | O que daria errado aqui |
|---|---|---|
| `create` | No JSXGraph, `board.create(type, parents, attributes)` cria um elemento no board. | Uma função `createSlider` no applet pareceria criar um elemento do JSXGraph. Dentro da base, `createBoard`, `createApplet`, `createControls`, `createState` e `createAnimation` existem, mas o applet não as vê (ver [Nomes dentro da base](#nomes-dentro-da-base)). |
| `use` | No React, marca os hooks: `useState`, `useEffect`. Eles devem ser chamados sempre na mesma ordem, no início do componente, e `useState(0)` devolve um par, `[valor, setter]`. | O state do livro é um objeto em que se lê e escreve direto: `s.a` e `s.a = 2`. Quem conhece React escreveria `const [a, setA] = useState(…)`, e o applet pararia com o erro "is not iterable". Por isso `makeState`. |
| `set`, `get` | No React, `setStatus` e `setValue` são os nomes típicos do setter de um valor. No JSXGraph, `setAttribute`, `setPosition` e `getAttribute` são métodos dos elementos. | O applet não troca valores por uma função: escreve no state. Um `setStatus` pareceria o setter do React. Por isso `addStatus`. |
| `describe` | No `node:test`, no Jest e no Mocha, `describe('…', () => …)` agrupa testes. Neste projeto, é também a chave da preferência "descrição em texto visível" (`src/site/prefs.js`). | Seriam três coisas com o mesmo nome. Por isso a descrição é `addStatus`. |
| `animate`, `update` | No JSXGraph, `board.animate()` e `element.animate(…)` animam elementos, e `board.update()` redesenha o board. | Até 2026-11-15, `animate('a', …)` era a função do applet. O nome sugeria que a animação começava na hora, e ela só começa a pedido do estudante. |
| `render` | `quarto render`; no React, `render`. | O applet não gera páginas. |

## As funções do applet

| Função | Até 2026-11-15 | O que faz | Não confundir com |
|---|---|---|---|
| `addBoard(name, { region, spoken, axis, grid, ratio, optional })` | `board` | Põe um quadro e devolve o board do JSXGraph, ou `null` se o capítulo não o pôs. `spoken` é o nome que o leitor de tela diz (até 2026-11-15, `label`). | `board`, o board do JSXGraph, que agora pode ser o nome de uma variável; `JXG.JSXGraph.initBoard`, que cria um board em qualquer página |
| `shareScale(board, board, …)` | `sameScale` | Dá a mesma escala a quadros que mostram o mesmo plano. Um `null` fica de fora. | — (é o mesmo nome da função interna de `src/applet/board.js`, que faz o mesmo) |
| `makeState({ a: 1 })` | `state` | Constrói o state: os valores que o estudante controla, com os valores do reinício. Um só por applet. | `useState` do React (ver acima); `reactive` do Vue, que funciona do mesmo jeito |
| `makeAnimation('a', { min, max, speed, mode })` | `animate` | Constrói a animação do valor `a`. Ela só começa pelo botão. Pede um `makeState` antes. | `board.animate()`, `element.animate(…)`, `board.addAnimation(…)` e `slider.startAnimation()`, do JSXGraph |
| `addSlider('a', { min, max, step, … })` | `slider` | Põe a faixa, em HTML, ligada a `s.a`. | `slider` e `htmlslider` do JSXGraph |
| `addCheckbox('show', { caption })` | `checkbox` | Põe uma caixa de marcar, ligada a um valor verdadeiro ou falso. `caption` é o texto à vista (até 2026-11-15, `label`). | `checkbox` do JSXGraph |
| `addRadio('unit', { options, spoken })` | `radio` | Põe uma escolha exclusiva: o grupo inteiro de opções. Cada opção é `[valor, caption]`; `spoken` é o nome do grupo, que só se ouve (até 2026-11-15, `label`). | `<input type="radio">` do HTML, que é um botão só |
| `addNumberField('a', { caption, min, max })` | `number` | Põe um campo de texto para um número, sempre à vista, com o `caption` antes dele (até 2026-11-15, `label`). Uma faixa não leva um ao lado (`diretrizes-tecnicas.md`, §4.5). | `input` do JSXGraph; `<input type="number">` do HTML; `add(u, v)` |
| `addButton(caption, action, { icon })` | `button` | Põe um botão. Com `icon`, o `caption` não aparece: vira o nome lido e o texto que surge sob o cursor. | `button` do JSXGraph |
| `addPlayButton(animation, { captions })` | `playButton` | Põe o botão que liga e pausa uma animação. `captions` troca o nome de cada desenho: `{ play, pause, step }`. | — |
| `addLive('product', () => tex)` | `live` | Escreve a expressão no lugar marcado com `[product]{.live}` e a refaz a cada mudança. Sem a marca, não mostra nada. | `aria-live` do HTML |
| `addStatus(() => text)` | `status` | O texto que diz o que a figura mostra: sempre para o leitor de tela, e à vista para quem escolheu. Um só por applet: um segundo `addStatus` troca o primeiro. | `setStatus` do React |
| `onChange(listener)` | igual | Roda `listener` a cada mudança da figura ou do state, inclusive a cada passo de um arraste. | `onChange` do React e evento `change` do HTML |
| `JXG` | igual | O próprio JSXGraph. | — |

## Confusões com outros programas

### JSXGraph (1.14.3, em `vendor/`)

Nenhum dos sete elementos do livro tem o nome de um elemento do JSXGraph. Os parecidos:

| Nosso | Do JSXGraph | A diferença |
|---|---|---|
| `addSlider`, `addCheckbox`, `addButton`, `addNumberField` | `slider`, `htmlslider`, `checkbox`, `button`, `input`, criados com `board.create` | Os do JSXGraph ficam dentro do board, em coordenadas do plano. Os do livro ficam fora dele, em HTML, ligados ao state, com teclado, leitor de tela e alternativas. O livro não usa os do JSXGraph. |
| `makeAnimation` | `board.animate()`, `element.animate(…)`, `board.addAnimation(…)`, `slider.startAnimation()` | Os do JSXGraph animam um elemento ou um atributo. O do livro anima um valor do state, e só a pedido do estudante. |
| `measure` | `measurement`, um texto com uma medida que o próprio JSXGraph calcula; `tapemeasure`, uma régua que se arrasta | O `measure` do livro é um texto preso a um ponto, a um segmento ou a um ângulo, com o que o applet escrever. |
| `vector` | `arrow`, a seta sobre a qual o `vector` é feito; `vectorfield`, um campo de vetores | O JSXGraph não tem `vector`. |
| `handle` | `point`, `glider` | O `handle` é um `point` (ou um `glider`) do JSXGraph com o que todo ponto livre ou restrito do livro precisa. |
| `rightangle` | `angle`, `nonreflexangle` | O `rightangle` é um `nonreflexangle` com tamanho fixo na tela, que some quando o ângulo não existe. |
| `translatable` | `group`, pontos que andam juntos | Num applet do livro, use `translatable`: é ele que traz o teclado, o nome lido e a parada na borda. |
| `region` | `boundingbox` | Num quadro sozinho, é o mesmo recorte. Com `shareScale`, passa a ser o mínimo que o quadro mostra. A palavra diferente marca essa diferença. |
| `face`, `arrowTip` | `face` | `face` é o do JSXGraph, com os mesmos valores e os nomes por extenso (`'square'`); o livro só acerta o tamanho de cada forma, no `handle` e nos pontos nativos. `arrowTip: true` é do livro: o `handle` na ponta de um vetor, só com o anel. Até 2026-11-15, o livro tinha `shape`, com `'arrow'` entre as formas (P6). |
| `label` | `label`, o rótulo de um ponto | Nos elementos, vai para o JSXGraph com o sentido de lá. As funções do applet não o usam (até 2026-11-15, era o nome lido e o texto à vista dos controles: P1). |
| `name` | `name` | O mesmo sentido, o nome em TeX, nos elementos e em `addSlider`: o slider do JSXGraph também mostra "name = valor". Até 2026-11-15, o `name` de `addSlider` era o nome lido (hoje `spoken`), e o nome em TeX era `symbol`. |
| `board`, `create`, `parents`, `attributes`, `visible`, `snapToGrid`, `on`, `update` | os mesmos | O mesmo sentido. O livro não os redefine. |

### HTML e ARIA

| Nosso | Da web | A diferença |
|---|---|---|
| `addStatus` | `role="status"` | O mesmo sentido: o parágrafo do status é um `role="status"`, e o leitor de tela anuncia o que muda nele. |
| `addLive` e `[nome]{.live}` | `aria-live` | A expressão não é anunciada ao leitor de tela a cada mudança. O anúncio é o do status. |
| `addRadio` | `<input type="radio">`, um botão; `role="radiogroup"`, o grupo | O `addRadio` põe o grupo inteiro. |
| `addNumberField` | `<input type="number">` | O campo é de texto, para aceitar 3/2 e pi/6. |
| `label` | `<label>`, `aria-label` | O mesmo sentido. Dentro da base, `labelled` monta o `<label>` do HTML de um controle, e `filters/applet.lua` põe o `aria-label` do applet e do quadro a partir do `spoken="..."` do capítulo. Até 2026-11-15, o capítulo escrevia `label="..."` (P10); hoje o filtro não o lê e avisa. |
| `onChange` | evento `change` | O `change` é de um campo, quando o valor é confirmado. O `onChange` do applet é do applet inteiro, a cada mudança. |

### React e Vue

| Nosso | Deles | A diferença |
|---|---|---|
| `makeState` | `useState` (React), `reactive` (Vue) | O `useState` devolve um par `[valor, setter]`. O state do livro é um objeto: `s.a` lê, `s.a = 2` escreve e redesenha, como no `reactive` do Vue. Escrito como no React, `const [a, setA] = makeState(…)`, o applet para com um erro. |
| `addStatus` | `setStatus` | No React, é o setter de um valor chamado `status`. Aqui não há setter. |
| `onChange` | a propriedade `onChange` de um campo, no React | No React, é de um campo; aqui, do applet inteiro. |
| — | `use…`, os hooks | Não usamos o prefixo. |

### Testes e ferramentas

| Palavra | Onde | O cuidado |
|---|---|---|
| `describe` | `node:test`, Jest, Mocha; a preferência "descrição em texto visível" | Não é nome de função do applet. |
| `render` | `quarto render` | Não é nome de função do applet. |
| `autoria` | o perfil do Quarto que gera o site de autoria (`--profile autoria`, `_quarto-autoria.yml`), a pasta do site dele (`docs-autoria/`), a opção `--autoria` de `tests/check-site.mjs`, com a variável `autoria` dentro dele, a pasta dos applets só dele (`applets/autoria/`, chamados no capítulo por `name="autoria/nome"`) e a das páginas da parte Autoria (`autoria/`, desde 2026-12-11; antes, `apendice/`); junto com ele, o perfil `rascunhos` (`_quarto-rascunhos.yml`) acrescenta os rascunhos | Desde 2026-11-29, no lugar de `lab`, o perfil do laboratório (de 2026-11-22 até a fusão dos dois projetos; a pasta das páginas era `laboratorio/`). As pastas do site de autoria têm nome em português (`autoria/`, `componentes/`, `em-teste/`, `rascunhos/`; até 2026-12-11, também `modelos/`), porque o nome aparece no endereço. "Perfil" é o *profile* do Quarto: um arquivo `_quarto-<nome>.yml` que se junta ao `_quarto.yml` (as listas se somam). |
| `solution` | o ambiente `.solution` do Quarto, do tipo da demonstração, que deixa o texto à vista | Aqui, a classe do que se abre com a solução (`filters/blocks.lua`; no site, a aba "Solução"), no lugar de `.resolution` e `.answer` desde 2026-11-19 (questão E15). O filtro de blocos roda antes do Quarto (`at: pre-ast`, em `_quarto.yml`) para ficar com ela. Os nomes antigos, e também `.checkpoint` e `#exrr`, não voltam: `tests/check-site.mjs` dá erro. |

### Dentro do próprio projeto

| Palavra | Sentidos | O cuidado |
|---|---|---|
| `add` | o prefixo das funções que põem uma parte na página | Até 2026-12-09, também a soma de vetores, hoje `vectorSum`. Ver [Com ponto antes ou sem ponto](#com-ponto-antes-ou-sem-ponto). |
| `board` | o board do JSXGraph; num applet, o quadro do plano, na variável e no nome da parte: `const board = addBoard('board', …)` e `[]{.board name="board"}` | Até 2026-12-09, o quadro do plano se chamava `plane`. Um outro quadro do mesmo applet tem o nome do que mostra (`number`, `graph`, `circle`). Num texto que fala de qualquer board, `board`, como no JSXGraph. Desde 2026-11-15, nunca uma função. |
| `handlevector`, `parallelvector` | os elementos novos de vetor: o vetor com as duas pontas móveis, que são dois `handle` (`handlevector`), e o vetor desenhado a partir de outra origem, ou k vezes ele (`parallelvector`) | Até 2026-12-09, `freevector` e `vectorcopy` (pedido do autor). `parallelvector` não é o `parallel` do JSXGraph, que é uma reta: o `vector` no nome diz que é uma seta. |
| `vectorCoords`, `vectorSum`, `vectorMultiple` | as contas de `src/math/vec.js`: as coordenadas do vetor de A a B, a soma de vetores e um número vezes um vetor | Até 2026-12-09, `between`, `add` e `scale` (pedido do autor). Com `vector` no começo, não se confundem com o prefixo `add` das funções do applet nem com o `scale` do JSXGraph e do CSS, que muda a escala de um desenho. `tests/unit/names.test.mjs` falha se os nomes antigos voltarem. |
| `state` | o objeto que `makeState` devolve; num comentário, "o state" | `on`, `reset`, `snapshot` e `restore` são nomes reservados dentro dele: um valor com um desses nomes dá erro. |
| `tex`, `text` | os módulos de `src/math/format.js`: TeX para as expressões, texto simples para o status; e, com o mesmo sentido, o par de atributos que escreve um valor: `tex` em TeX (o valor ao lado da faixa, os números de um eixo, os valores do `leaders`, o texto do `measure`) e `text` em texto simples (o valor que o leitor de tela diz numa faixa, o número no campo da alternativa) | Desde 2026-11-15 (P4 e P5). Antes: `text` no `measure`, que recebe TeX; `say` em `addSlider`; `format` no campo e no eixo; `formatX` e `formatY` no `leaders`. |
| `step` | o incremento de um valor: o passo da faixa (`addSlider`), o dos ▲▼ no campo da alternativa (`field.step`) e no `handle` (`step`), e o de uma grade (`grid: { step }`) e de um eixo (`axis: { x: { step } }`) | Desde 2026-11-15 (P3). `animation.step()` e o desenho `'step'` aplicam esse incremento, como o `stepUp()` de um `<input>` do HTML aplica o `step` dele; ficam. |
| `field` | o campo de digitar: o da alternativa ao arraste (a opção `field` de `addSlider`) e o de `addNumberField` | O mesmo sentido. |
| `spoken` | o nome que só se ouve, em texto simples: o do `handle`, do `handlevector`, de uma figura com `translatable`, de `addBoard`, de `addSlider` e do grupo de `addRadio`; no capítulo, o do applet e o do quadro, `spoken="..."`, que vira `aria-label` | Desde 2026-11-15, a única palavra para essa ideia, no código (P1) e no capítulo (P10). |
| `caption` | o texto à vista de um controle ou de um campo, com fórmulas entre cifrões, como numa frase do capítulo: o do `handle` (antes dos campos das coordenadas), de `addCheckbox`, de `addNumberField`, de `addButton` e de cada opção de `addRadio` | Desde 2026-11-15 (P1). O leitor de tela ouve o mesmo texto, sem os cifrões e as macros (`plain`, em `src/math/format.js`). O `<caption>` do HTML, o título de uma tabela, tem o mesmo espírito: um texto à vista que dá nome a uma coisa. |
| `annotated`, `beside`, `legend` | as formas das fórmulas comentadas (`filters/annotations.lua`, `src/site/annotations.js`): sem outra classe, os comentários em volta da fórmula; `.beside`, a lista ao lado dela; `.legend`, só os rótulos em volta e os comentários na lista embaixo | Desde 2026-11-17 (E18). O autor chegou a pedir `.compactLegend` para a lista ao lado; não entrou: as classes do projeto são em minúsculas com hífen, e "legend" ficaria com dois sentidos (regra 4). `.legend` não é o `<legend>` do HTML, o título de um grupo de campos: aqui é a legenda de um mapa, com marcas na figura e a explicação delas numa lista. Desde 2026-12-07, `.beside` também nos controles de um applet, com o mesmo sentido (regra 3): `[]{.controls .beside}`, os controles ao lado do quadro. |
| `samples` | a tabela de todas as cores do capítulo Cores (`autoria/cores.qmd`, `applets/autoria/color-samples.js`): uma linha por cor, a coluna Cor (as subcélulas são `color-facts`) e uma coluna por visão; os menus do cabeçalho são `samples-menu`, com o `popover` do HTML, e o que o leitor escolheu neles fica em `choices` | Desde 2026-11-21, uma tabela só: `swatches` (`applets/color-swatches.js`, a lista pequena de todas as cores com o contraste) saiu, e a função que lê as cores do CSS passou de `brandColors` a `readBrandColors` (regra 2). Os filtros desta tabela não são os filtros Lua do Quarto (`filters/`): no código, a escolha é `choices`, e o teste de cada linha, `passes`. As contas são `compute…` (`computeContrast`, `computeDistance`), e não `measure…`, que já é o elemento `measure` e a função de `src/applet/theme.js` que lê uma medida; `write…` devolve um texto ou um trecho de HTML (`writeRatio`, `writeMenu`); `draw…`, um SVG. |
| `note-label` | o rótulo: o número de um comentário, num círculo da cor da parte. Aparece no começo de cada item da lista e, na legenda, também em volta da fórmula (aí é uma cópia, escondida do leitor de tela) | Não é o `<label>` do HTML, o texto de um campo (regra 7). |
| `is-drawn`, `is-beside`, `is-labeled` | o que `src/site/annotations.js` põe no bloco quando arranja: comentários em volta da fórmula, lista ao lado, rótulos em volta | Sem nenhuma delas, o bloco é só a lista. |
| `layoutAround`, `layoutBeside` | os dois arranjos de `src/site/annotations.js`: em volta da fórmula (comentários, ou rótulos na legenda) e ao lado | Verbo `layout`, como a regra 2. |
| `term` | um termo do Índice dos applets (`autoria/indice-applets.qmd`): um nome e as explicações dele, numa lista de definições. `term-index` é a classe da página; `term-toggle`, o botão em que `src/site/terms.js` transforma o nome; `term-preview`, o balão de um link para um termo; e `term-link`, um comando do código de um exemplo que leva ao termo. O estilo está em `styles/autoria.scss` | Desde 2026-12-05, no lugar de `catalog`, a classe das fichas que o índice substituiu. `catalog` ficou só no teste do catálogo dos applets, `tests/unit/catalog.test.mjs`. As funções de `terms.js` seguem a regra 2 (`addToggles`, `addPreview`, `addCodeLinks`, `linkExamples`; `reveal` abre o termo de um endereço). Não é o termo de uma soma, que `expr` monta. |
| `diagram` | o bloco ```` ```{.diagram} ```` da parte Autoria: o comando numa linha e, embaixo, uma linha por parte, ligada à explicação; `filters/diagram.lua` desenha as linhas a partir de "parte \| explicação" | Desde 2026-12-04. Não é um diagrama do Mermaid nem uma figura: é texto, com as linhas escondidas do leitor de tela. |
| `example` | o bloco ```` ```{.js .example name="..."} ```` da parte Autoria: um applet inteiro, com a figura estática em `autoria/figuras/<name>.png`, que `tests/figures.mjs` tira e `tests/unit/figures.test.mjs` confere; na página, `example-figure` é a figura | Desde 2026-12-04. `tests/examples.mjs` lê os blocos. Não é o "Ex.:" de um termo do índice, só com nomes, nem o bloco didático de exemplo de um capítulo. |
| `width`, `caption-width`, `text-width` | no capítulo, a largura de uma figura (`::: {.figure-note}`) ou de um quadro (`[]{.board}`), em % da coluna de texto do computador, `width="50%"`, e a da legenda de uma figura, `caption-width`; `--text-width`, a coluna de texto em rem (`styles/tokens.scss`), a medida dos dois. `filters/widths.lua` faz a conta | Desde 2026-12-07, no lugar das classes `.w30` a `.w100` das figuras e do `width` em rem dos quadros. `width` tem o nome do CSS (regra 1), mas o % não é o do CSS: mede a coluna do computador, e não a caixa em volta, e por isso não encolhe com a coluna. `caption-width`, e não `legend-width`: `legend` já é das fórmulas comentadas, e `caption` é o texto à vista (ver `caption`). `--text-width` lembra o `\textwidth` do LaTeX. |
| `block-label`, `run-in`, `objective-part` | o que `filters/blocks.lua` põe num bloco: o rótulo do objetivo e da observação (`block-label`); a marca do rótulo na linha do texto (`run-in`), no rótulo e, desde 2026-12-06, no enunciado do Quarto (`.theorem.run-in`); cada parte do objetivo dividido, Objetivo e Pré-Requisitos (`objective-part`, com o título num `block-label`) | `run-in` tem o sentido do `display: run-in` do CSS (regra 1): o título entra na primeira linha do texto. O nome da parte é `objective-part`, e não `prerequisites`, o bloco que saiu em 2026-11-25 e que o verificador acusa. |

## Nomes dentro da base

- **`create…`** (`createApplet`, `createBoard`, `createControls`, `createState`, `createAnimation`): a montagem interna. Recebem a página, o JSXGraph ou o `signal`, e o applet não as vê. As funções do applet chamam essas: `addBoard` chama `createBoard`; `makeState`, `createState`; `makeAnimation`, `createAnimation`.
- **`make…`** em `src/math/format.js` (`makeExpr`): o mesmo sentido do `make` do applet.
- **`attachControls`** (`src/applet/applet.js`, desde 2026-12-07): prende os controles a um quadro, embaixo dele ou, com `.beside`, ao lado. No JSXGraph, `attach` só aparece em `attachEvent`, dos eventos do navegador.
- **As auxiliares antigas** com nome de substantivo (`frame`, `stepper`, `sliderField`, `boardElement`) ficam como estão. Uma função nova segue a regra 2.

## Os nomes no texto do site

No código e nos comentários, o nome do código; no texto que o leitor do site vê, inclusive na parte Autoria e nos nomes lidos pelo leitor de tela, o nome em português (questão E16, decidida pelo autor em 2026-11-16). O nome do código aparece no site só como código, onde é preciso escrevê-lo.

| No código | No texto do site | Cuidado |
|---|---|---|
| `board` | quadro | No capítulo, `[]{.board}` marca o lugar de um quadro. |
| `slider`, `addSlider` | faixa de valores | Sempre por inteiro: "faixa" sozinha tem outros sentidos no site ("uma faixa fina demais"). |
| `handle` | ponto livre | O `handle` com uma curva nos pais é um ponto restrito; onde a frase vale para os dois, "pontos livres e restritos (`handle`)". |
| `glider` | ponto restrito | O leitor de tela diz "ponto livre" ou "ponto restrito" (`aria-roledescription`, em `src/elements/handle.js`). |
| `state`, `makeState` | estado | Os valores que o estudante controla, no momento atual; não as posições dos pontos, nem tudo o que o applet pode mostrar (JavaScript e JSXGraph, "Os termos"). |
| `status`, `addStatus` | descrição | O que a figura mostra, em palavras, com os pontos: não é o estado. É a palavra do painel ("Mostrar a descrição em texto do que muda"); "texto de estado" saiu dos apêndices com a questão E20 (2026-11-22). |
| `element` (`src/elements/`, `registerElements`) | elemento | O que `board.create` cria, nativo ou novo. "Objeto" fica para o sentido do JavaScript: `{ ... }`, uma lista, uma função, o estado (pedido de 2026-11-21). Num texto sobre a página, "elemento" pode ser também um elemento do HTML. |

`tests/check-site.mjs` falha se a prosa das fontes disser um dos nomes do código, ou os nomes de antes (ponto móvel, ponto deslizante, texto de estado). "Ponto móvel" fica de fora no texto didático, em `capitulos/`, `em-teste/` e `rascunhos/`: ali é o ponto variável da geometria analítica, e não o `handle` (o autor, em 2026-11-26).

## Pendências

| # | O que contraria as regras | Proposta | Tipo |
|---|---|---|---|
| P1 | O nome lido pelo leitor de tela tem três palavras: `spoken` (`handle`, `handlevector`, figuras com `translatable`), `name` (`addSlider`) e `label` (`addBoard`, `addCheckbox`, `addRadio`, `addNumberField` e o 1º argumento de `addButton`). E `label` é também do JSXGraph e do HTML. | **Feito em 2026-11-15:** `spoken` para o nome que só se ouve (`addBoard`, `addSlider`, o grupo de `addRadio`); `caption` para o texto à vista de um controle (`addCheckbox`, `addNumberField`, `addButton`, as opções de `addRadio`), que aceita fórmulas entre cifrões em todos eles, botão incluído. | muda código |
| P2 | O nome em TeX antes de um campo é `caption` no `handle`, com cifrões, e `symbol` em `addSlider`, sem cifrões. | **Feito em 2026-11-15, de outra forma:** o `caption` do `handle` é texto à vista ("ponta de $\vec{u}$"), como o de uma caixa de marcar, e fica com cifrões. O nome em TeX da faixa, `symbol`, virou `name`, como o do `handle` e o do slider do JSXGraph. | muda código |
| P3 | `step` é o passo dos ▲▼ no `handle`; o passo da faixa em `addSlider`, cujos ▲▼ andam `field.jump`; o texto do botão "Avançar um passo" em `addPlayButton`; e o desenho desse botão (`icon: 'step'`). | **Feito em 2026-11-15:** `field.jump` virou `field.step`; os textos de `addPlayButton` foram para um grupo, `captions: { play, pause, step }`. O desenho `'step'` e `animation.step()` ficam: aplicam o incremento. | muda código |
| P4 | O atributo `text` do `measure` recebe TeX. | **Feito em 2026-11-15:** `tex`. | muda código |
| P5 | As funções que escrevem um valor têm quatro nomes: `tex` e `say` (`addSlider`), `format` (`field`), `formatX` e `formatY` (`leaders`). E um quinto, achado na troca: `format`, nas opções de um eixo (`axis: { x: { step, format } }`). | **Feito em 2026-11-15, com outro par:** `tex` e `text`, como os módulos de `src/math/format.js` (`spoken` ficou só para nomes, P1). `say` virou `text`; o `format` do campo, `text`; o do eixo, `tex`; `formatX` e `formatY` viraram um só `tex`, que escreve os dois valores. | muda código |
| P6 | `shape` e `face` funcionam os dois; com `face`, o ponto perde o acerto de tamanho das formas cheias. | **Feito em 2026-11-15:** só `face`, com o acerto para qualquer forma e para os nomes por extenso do JSXGraph; a ponta de seta é `arrowTip: true`, só no `handle`. | muda código |
| P7 | Nada confere as regras. | **Feito em 2026-11-15:** `tests/unit/names.test.mjs` falha se um objeto novo tiver o nome de um objeto do JSXGraph (regra 1); se uma função do applet não começar por `add`, `make` ou `on`, ou usar um prefixo com dono (regra 2); se as funções do applet em [As funções do applet](#as-funções-do-applet) e no guia de autoria não forem as do código; se um atributo de um objeto não estiver explicado em `apendice/objetos-novos.qmd`, ou o apêndice explicar um que não existe; se um nome trocado voltar (regra 6: `label` nas funções do applet, `symbol`, `say`, `format`, `formatX`, `formatY`, `jump`, `shape`, `writeLabel`); se um `name` levar cifrões (regra 5); e se um texto escrever `quadro.create` ou `b.create` no exemplo (regra 8). | código de teste |
| P8 | Os nomes de exemplo nos documentos variam: `quadro.create(tipo, parents, atributos)` (`apendice/objetos-novos.qmd`), `b.create` (`apendice/guia-de-autoria.qmd`), `board.create(tipo, pais, atributos)` (`laboratorio/objetos.qmd`); e `curva`, `origem`, `nome`, `chave`, `ação`, `animação`, `função`, `valor`, `texto`, `applets/meu-applet.js`. | **Feito em 2026-11-15:** inglês, com os parâmetros do código: `board.create(type, parents, attributes)`, `curve`, `vector`, `origin`, `name`, `key`, `action`, `animation`, `listener`, `value`, `text`, `applets/my-applet.js`. | só documento |
| P9 | Duas imprecisões no apêndice: em `objetos-novos.qmd`, a linha 34 diz que o `leaders` devolve "a lista das partes", e o código devolve `{ parts }`; no guia, a lista de funções de `tex.` não traz `sqrt`, `exact`, `equalsSqrt` e `equalsExact`. | **Feito em 2026-11-15.** | só documento |
| P10 | No capítulo, o nome lido do applet e do quadro é `label="..."` (`filters/applet.lua` o transforma em `aria-label`); no código, a mesma ideia é `spoken` (P1). E `label` tem outros donos: o `<label>` do HTML, à vista, e o `#| label:` do Quarto, de referência cruzada. | **Feito em 2026-11-15 (decisão E12):** `spoken="..."` no applet e no quadro, nas 53 ocorrências de 11 arquivos, e no plano de migração. `filters/applet.lua` lê `spoken`; um `label=` esquecido não é lido e dá um aviso no `quarto render`, e `tests/unit/names.test.mjs` falha se ele voltar a um texto. | muda código |

## Para dar um nome novo

1. Procure a ideia aqui. Se ela já tem nome, use esse (regra 3).
2. Procure a palavra no JSXGraph (os elementos, os atributos, os métodos do board), no HTML e no ARIA, e no React (regras 1 e 7).
3. Função: um verbo, com `add` ou `make` quando servir. Objeto ou valor: um substantivo.
4. Registre aqui o nome, uma linha com o sentido e, se houver, com o que ele se confunde. Se o leitor do site vai ler sobre a ideia, dê a ela também um nome em português, em [Os nomes no texto do site](#os-nomes-no-texto-do-site).
5. Rode `node --test tests/unit/`. Uma função nova do applet entra também na tabela [As funções do applet](#as-funções-do-applet) e no Índice dos applets, `autoria/indice-applets.qmd`; um atributo novo de um elemento, no termo dele, no mesmo índice; um nome trocado, na lista `retired` de `tests/unit/names.test.mjs`.

## Para trocar um nome que já está em uso

Como foi feito em 2026-11-15, na decisão E11:

1. Um commit por troca, com o nome tirado de todo lugar de uma vez: código, applets, capítulos de Autoria, páginas da parte Componentes, plano de migração e este glossário (regra 6). A linha da troca vai para a tabela de [Pendências](#pendências) ou para a seção do nome, com "até tal data, `nome antigo`".
2. Uma troca só de nome não muda nada para quem lê. Para conferir, compare uma impressão digital dos applets antes e depois da troca: em cada página com applet e com três conjuntos de preferências (o padrão; campos, toque e descrição ligados; menos movimento), o que se vê e se ouve (rótulos, `aria-label`, descrições, valores dos campos) e a aparência de cada elemento do JSXGraph (forma, tamanho, cores, traço, malha). As duas devem ser iguais. Uma diferença é um erro ou uma mudança de comportamento, que precisa de aprovação: em P6, foi assim que apareceu o ponto de um glider que perdia a cor.
3. O nome antigo entra na lista `retired` de `tests/unit/names.test.mjs`, para não voltar.
