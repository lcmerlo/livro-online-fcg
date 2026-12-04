# PROGRESSO: apêndices de código (C, E e G)

Branch `apendices-codigo`, caminho longo (AGENTS.md). Apague este arquivo num commit ao concluir.

## O pedido (copiado)

> Melhorar apêndice na parte de código.
> - Teoria mais compacta, mas com frases claras (muitas delas não são claras) e
> com mais exemplos para melhorar a compreensão.
> - Índice categorizado: tipos, funções, métodos, elementos, etc.
> 	-- separar nativos de novos
> 	-- cada comando em um bloco colapsavel.
> 	-- quando viável, apresentar os comandos da forma:
> 		board.create(tipo, pais, atributos);
> 		               │     │     └─ opções
> 		               │     └─ de que depende: [ pontos, números… ]
> 		               └─ explicaçao
> 		(Para não ficar longo, complementar em fixa)
> 		e usar fichas para mais detalhes.
> - Exemplos mais detalhados de código com:
> 	-- figura estática do resultado.
> 	-- comandos que não são repetitivos aparecem com um link que mostra o conteúdo docomando ao passar o cursor e remete ao respectivo índice ao clicar.
> - Catálogo de applets colapsavel

## Respostas do autor (2026-12-04)

- Índice: no Apêndice C, reorganizado (as letras A–G ficam).
- "Tipos": todos os detalhes viáveis: tipos de elemento e tipos de valor.
- Figuras estáticas: geradas por script, com teste que avisa figura velha.
- Diagrama: só ele rola para o lado no celular (desvio da quebra de linha do código, a explicar no commit).

## Decisões técnicas tomadas aqui

- A sanfona é a ficha (`.catalog`, a classe que já existe): toda seção `.catalog` se fecha, com o título como botão (padrão de acordeão do WAI: botão dentro do título, que continua título). Sem JavaScript, tudo fica aberto. Chegar por um link abre a ficha.
- O balão usa o tippy que o Quarto já põe em toda página (sem dependência nova). Mostra o começo da ficha: a frase e o diagrama.
- No diagrama, o código fica em inglês (`board.create(type, parents, attributes)`), como manda o teste de nomes (regra 8 do glossário); as explicações, em português.
- Script só das páginas de `apendice/` (`apendice/_metadata.yml`), em `src/site/catalog.js`.
- O diagrama é desenhado por um filtro (`filters/diagram.lua`): o autor escreve o comando e as linhas "parte | explicação", e as setas saem alinhadas.
- As fichas dos elementos novos passaram de `###` a `####`, como as outras; `tests/unit/names.test.mjs` acompanha.
- Figuras: `tests/figures.mjs` (gera), `tests/examples.mjs` (lê os exemplos), `tests/unit/figures.test.mjs` (confere). Um exemplo é um bloco ```{.js .example name="..."} com um applet inteiro.

## Etapas

- [x] 1. Mecanismo (sanfona, balão, diagrama, links no código dos exemplos) e Catálogo (E) em sanfonas; testes ajustados.
- [x] 2. Apêndice C: índice por categoria (tipos, funções do applet, elementos novos e nativos, atributos, métodos, contas e escrita), nativos e novos separados, cada entrada uma ficha com diagrama; frases mais claras.
- [x] 3. Figuras estáticas: script que gera as imagens dos exemplos e teste que avisa figura velha.
- [ ] 4. Apêndice G: teoria compacta, frases claras, exemplos detalhados com figura e links.
- [ ] 5. Consistência (glossário, Apêndice A, diretrizes §1.5, AGENTS.md, links antigos) e "Ao terminar"; pull request.

## Achados

- O Quarto troca, no navegador, `href="#x"` por o endereço inteiro: os testes procuram `a[href$="#x"]`.
- `addButton`, `onChange`, `cases` e `plain` não têm uso em nenhum applet: os exemplos das fichas foram escritos para elas.
