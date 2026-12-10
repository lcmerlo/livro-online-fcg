# AGENTS.md

Livro online de matemática interativa em Quarto (HTML publicado no GitHub Pages), com SCSS e applets JSXGraph próprios, sem etapa de compilação (os arquivos de `src/` e `applets/` são servidos como estão). O projeto está em fase de testes e tem um só autor, que decide o conteúdo e aprova as decisões técnicas, mas não avalia código: explique as consequências.

Este arquivo resume `_interno/diretrizes/diretrizes-tecnicas.md` (as diretrizes). Responda em português do Brasil.

## Como as regras valem

- **Fundamentais:** uma lista curta (diretrizes, §1.3). Ninguém faz diferente sem decisão do autor. Se uma delas atrapalha, proponha mudá-la; não a contorne.
- **Provisórias:** todo o resto, pela regra "siga ou explique". Vale por padrão; se atrapalhar o que foi pedido, faça diferente e explique o porquê no commit e na resposta. Um desvio que se repete vira proposta de mudar a regra.
- **Código que funciona:** não mexa sem pedido, a menos que a mudança mostre ganho real (diretrizes, §1.6).
- As diretrizes dizem o quê e o porquê; o como (medidas, nomes de funções, valores) fica no código, e o Apêndice A (`apendice/organizacao.qmd`) diz onde. Não acrescente detalhes de implementação às diretrizes.

## O site de autoria e os rascunhos

- O site publicado é o `docs/`, gerado sem perfil. O perfil `autoria` (`_quarto-autoria.yml`, em `docs-autoria/`) gera o site de autoria, que não vai ao ar: o livro, mais os modelos (`modelos/`: cada recurso funcionando, com o que se escreve, e os capítulos de exemplo), os apêndices A a G (`apendice/`: as instruções para quem escreve) e o que está em teste (`em-teste/`). O GitHub também o gera e o confere a cada envio, e uma falha nele para a publicação. Nenhuma página pública leva link para ele.
- Um capítulo nasce em `rascunhos/`, com o applet em `applets/rascunhos/`, fora do git, listado em `_quarto-rascunhos.yml` (`quarto preview --profile autoria,rascunhos`): um rascunho só precisa deixar o site de autoria ser gerado. Daí vai para `em-teste/`, com todas as verificações, e para `capitulos/`. Nunca rode `git clean` nem `git add -f` nos rascunhos: o git não os protege. A cópia de segurança deles fica no repositório privado `lcmerlo/livro-fcg-rascunhos`, e `./copiar-rascunhos.sh` a atualiza.
- Os modelos mostram, os apêndices dizem a regra. Os rótulos dos modelos começam por `modelo-`, para não coincidir com os de um capítulo.
- Os registros do `livro-base`, de onde veio o sistema atual, estão congelados em `_interno/livro-base/` (as questões D1–D10 e E1–E20 que os comentários citam).

## Antes de mudar

- **Primeiro o rascunho, sem commit.** Uma tarefa que gera ou modifica conteúdo ou código é feita primeiro em `rascunhos/` (o applet, em `applets/rascunhos/`), inteira ou em parte, para o autor avaliar e ajustar. O objetivo é não gastar commits e testes longos com algo que ainda pode mudar muito ou ser descartado: o caminho curto ou o longo (abaixo), com os commits e as verificações, só começa depois que o autor aprova o resultado, e a página aprovada segue para `em-teste/`. O código que não cabe num rascunho (`src/`, `styles/`, `filters/`) muda no lugar, também sem commit, para a prévia. Exceção: se o pedido é claro e a mudança é fácil de desfazer, ela pode ir direto pelo caminho curto. Na dúvida, faça ao autor uma pergunta curta antes de começar.
- **Toda tarefa com mais de uma etapa, ou com uma etapa complexa, tem um `PROGRESSO.md` na raiz**, com o pedido copiado, as etapas e as decisões. Uma etapa é complexa quando é demorada ou envolve decisões que se perderiam se a sessão caísse. O arquivo fica fora do commit, exceto no caminho longo.
  - **O arquivo acompanha o trabalho passo a passo.** Cada etapa se divide em subetapas curtas, cada uma com a sua caixa de marcar. Uma subetapa é o que se termina sem pausa: editar um arquivo, reescrever uma seção de um texto longo, rodar uma verificação, fazer um commit. Se uma subetapa crescer no meio do trabalho, divida-a ali mesmo.
  - Ao terminar uma subetapa, marque-a antes de começar a seguinte, com uma nota do resultado (o commit, o arquivo, o que falhou). A marca é a última ação da subetapa: não fica para o fim da etapa nem para o fim da resposta.
  - No alto do arquivo, a linha **Agora** diz qual subetapa está em curso e o que ficou pela metade. Atualize-a ao começar cada subetapa.
  - Registre as decisões do autor no arquivo assim que forem tomadas.
  - Ao retomar, leia a linha **Agora** e confira o disco (`git status`, `git diff`): a última edição pode ter ficado pela metade.
  - Se ao longo do processo forem encontradas informações pertinentes ao projeto (erros, conflitos, código obsoleto etc.) que peçam uma decisão posterior ou não façam parte da demanda atual, crie a seção "Achados" no `PROGRESSO.md` e registre-as lá, como informação, e não como etapa da tarefa atual.
  - Ao terminar, passe para `pendencias.md` o que dos achados continuar em aberto, e só então apague o `PROGRESSO.md`.
- Leia o documento do assunto (mapa em `diretrizes-tecnicas.md`, §1.5).
- Mudanças que tocam muitos arquivos, ou que decidem algo novo, começam por diagnóstico e plano curto.
- Ao propor uma decisão técnica, diga em linguagem simples o problema, as opções, a recomendação, o que muda para o estudante, o custo de manutenção e como desfazer.
- Faça o necessário para resolver bem o problema, sem misturar melhorias que não foram pedidas.

## Prioridades

1. Corrigir erros reais.
2. Manter a legibilidade do livro e do código.
3. Evitar dependências desnecessárias.
4. Manter os applets em `applets/` e nas subpastas dela (um arquivo por applet) e o texto nos capítulos.
5. Preservar a publicação no GitHub Pages.

## O que se pode mudar

| Tipo | Exemplos | O que fazer |
|---|---|---|
| Conteúdo matemático | enunciados, definições, demonstrações, resoluções, valores, fórmulas, contas dos applets, notação nova | propor; alterar só com aprovação do autor |
| Texto didático | explicações, instruções, perguntas, legendas, textos alternativos | propor; alterar só com aprovação do autor |
| Forma prevista nas diretrizes | macro no lugar da escrita à mão, erro evidente de digitação, link quebrado, classe ou bloco no formato do guia | num capítulo, alterar e mostrar no diff |
| Técnica | código, estilos, configuração, verificações, documentação técnica | alterar dentro do plano combinado |
| Estrutura do livro | ordem e divisão de capítulos e tópicos, renomeação de capítulos e labels | só por decisão do autor |

Nomes públicos (arquivos de capítulo, labels, ids) ficam estáveis a partir da divulgação; para renomear um capítulo publicado, use `aliases` (`diretrizes-tecnicas.md`, §7).

## Applets

- Os applets são JSXGraph. Os applets GeoGebra são inspiração, não modelo: reescreva-os do zero em JSXGraph nativo, sem rastros do GeoGebra (nomes, ids, textos, cores, pixels, ordem de construção, funções de conversão).
- Expressões do GeoGebra usadas pelo autor num pedido são lidas pela intenção e escritas em JSXGraph. Imite o GeoGebra só se o autor pedir explicitamente.
- Um applet é um arquivo de `applets/`, escrito com o que `src/applet/` e `src/elements/` dão prontos (desde a fase 5 da migração); no capítulo, `::: {.applet name="..." spoken="..."}` (Apêndice B, "Um applet no capítulo"). Três pastas, uma para cada tipo: `applets/`, os didáticos, para o estudante, e os únicos no site publicado; `applets/autoria/`, as demonstrações e as ferramentas, só no site de autoria (o `name` leva a pasta: `autoria/nome`), e um capítulo não as usa (o verificador acusa); `applets/rascunhos/`, os em andamento, fora do git. Um applet nasce num rascunho e passa a `applets/` ou a `applets/autoria/`, com a ficha dele no catálogo (Apêndice G, conferido por `tests/unit/catalog.test.mjs`); o nome do arquivo não se repete entre as pastas.
- **Nomes novos seguem `_interno/glossario.md`:** função com verbo, `add…` quando põe uma parte na página e `make…` quando constrói sem pôr (`addBoard`, `makeState`); objeto ou valor com substantivo. `create`, `use`, `set`/`get` e `describe` já têm dono no JSXGraph, no React e nos testes. Antes de dar um nome, procure a ideia no glossário; depois, registre o nome lá.
- Garantias e ficha de aceitação: `diretrizes-tecnicas.md`, §4.

## Decisões e consistência

- Uma decisão só está concluída quando todo o material está de acordo com ela: diretrizes, glossário, `README.md`, este arquivo, instruções do Copilot, apêndices, modelos, capítulos, configuração, filtros, estilos, `src/`, applets e verificações (com as pastas, nas diretrizes, §2.3). Procure o termo antigo com `git grep`. O que não der para ajustar agora vai para `pendencias.md`.
- Registre a decisão em `_interno/diretrizes/decisoes.md` (data, decisão, motivo, material ajustado). Trocar um valor ou uma técnica sem mudar uma regra não precisa de registro: basta o commit.
- Dependências que chegam ao estudante só entram por decisão; ferramentas de desenvolvimento entram quando automatizam uma verificação útil (`diretrizes-tecnicas.md`, §3).

## Caminho curto e caminho longo

O GitHub só publica depois de todas as verificações (se algo falha, o site anterior fica no ar), e um `git revert` desfaz um commit. Por isso, o caminho curto é o normal.

- **Curto:** a mudança fica pronta num commit, de um assunto só. Commit direto na `main` e push, sem branch nem pull request; o pedido do autor já autoriza os dois. Registro em `decisoes.md` só se a mudança for uma decisão ("Decisões e consistência"). Antes, as verificações de "Ao terminar"; depois, acompanhe a do GitHub. Na resposta, uma linha basta: o que o estudante vê e como desfazer. Se o pedido for só para ver, a mudança fica sem commit, para a prévia.
- **Longo:** trabalho em etapas, que passa por estados que não devem ir ao ar (a fusão, um sistema novo), ou que muda como o site é publicado (`publish.yml`, as pastas de saída). Branch e pull request, integrado com a verificação verde. A sessão pode cair no meio, e o que só estava na conversa se perde; por isso, no branch:
  - antes de começar, o `PROGRESSO.md` (em "Antes de mudar"), que entra no primeiro commit do branch;
  - uma etapa por vez, com cada subetapa marcada assim que termina; ao fim da etapa, os testes que a cobrem e o commit, que leva junto o arquivo com as marcas;
  - antes de uma alteração em muitos arquivos de uma vez (troca em massa, script), um commit, para que uma queda no meio se desfaça com `git checkout`;
  - ao concluir, rode "Ao terminar", leve ao `_interno/` o que o arquivo tiver de útil e apague-o num commit.
- **Teste não vira regra.** Testar uma ideia ou trocar um valor fica no commit. Só vira regra, com linha em `decisoes.md` e todo o material de acordo, o que o autor disser que é regra; vale também para a memória do assistente.
- **Alteração do autor.** Quando o autor pede para publicar uma alteração que ele mesmo fez, é o caminho curto, sem pedir explicação. Ela só muda num erro de forma (tabela "O que se pode mudar"), mostrado no diff; se uma verificação reprovar por outro motivo, diga ao autor o que reprovou e proponha o conserto.
- **Alterações sem commit** que o pedido não menciona, do autor ou de outra rodada (o git não guarda quem as fez), ficam como estão: fora do commit e sem ser desfeitas. Ao fazer um commit, diga numa linha quais ficaram de fora; se uma delas estiver num arquivo que o pedido muda, pergunte ao autor se ela vai junto.

## Ao terminar

- No computador, antes do commit, rode o que a mudança pode reprovar, conforme o que mudou; numa mudança de mais de um tipo, vale a linha mais exigente:

  | O que mudou | O que rodar |
  |---|---|
  | Rascunho (`rascunhos/`, `applets/rascunhos/`) | só a prévia gerar a página (`quarto preview --profile autoria,rascunhos`); não há commit |
  | Só documentos fora do site (`_interno/`, `AGENTS.md`, `README.md`, `.github/copilot-instructions.md`) | `node --test "tests/unit/*.test.mjs"` (confere as seções citadas) e `git diff` |
  | Texto de páginas do site (`capitulos/`, `em-teste/`, `modelos/`, `apendice/`, páginas da raiz) | `node --test "tests/unit/*.test.mjs"`; `quarto render --to html` e `node tests/check-site.mjs`; `quarto render --profile autoria --to html` e `node tests/check-site.mjs --autoria` (o site de autoria, em `docs-autoria/`); `git diff` |
  | Applet, `src/`, `vendor/`, estilos, filtros, configuração, `tests/` | o mesmo; dos testes do navegador, só um trecho, para reproduzir uma falha ou conferir uma verificação nova: `(cd tests && npm ci && node browser.mjs "trecho do nome")` |

- Os testes do navegador (`tests/browser.mjs`, alguns minutos, no site de autoria, sem os rascunhos) ficam para o GitHub, que roda tudo a cada push e pull request e só publica com tudo verde. Um commit reprovado na `main` não vai ao ar: conserte com outro commit ou `git revert`. Enquanto um trecho roda no computador, não edite nada nem rode `quarto render`.
- Mostre o diff: o resumo (arquivos e linhas) e os trechos relevantes; o diff completo quando pedido.
- Mensagens de commit curtas, no imperativo, com um assunto por commit.
