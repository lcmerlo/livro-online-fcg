# AGENTS.md

Livro online de matemática interativa em Quarto (HTML publicado no GitHub Pages), com SCSS e applets JSXGraph próprios, sem etapa de compilação. O projeto está em fase de testes e tem um só autor, que decide o conteúdo e aprova as decisões técnicas, mas não avalia código: explique as consequências. Responda em português do Brasil.

**Antes de qualquer tarefa, leia `_interno/diretrizes/diretrizes-tecnicas.md` (as diretrizes).** Elas têm as regras do projeto, que valem para qualquer pessoa: as fundamentais e as provisórias (§1), como decidir e aplicar uma decisão a todo o material (§2), as dependências (§3), os applets (§4), os nomes e os endereços (§7), as verificações e o caminho curto e o longo (§8) e o que o autor aprova antes de cada tipo de mudança (§9). Ao retomar uma tarefa, ou depois de um resumo da conversa, releia as seções do assunto.

Este arquivo não repete as diretrizes: tem só o modo de trabalho dos assistentes com o autor. Os capítulos da parte Autoria (no site de autoria) informam e podem estar desatualizados: as regras se conferem nas diretrizes; os comandos, as pastas e os nomes, no código. O capítulo Organização do material diz onde está cada coisa.

## Prioridades

1. Corrigir erros reais.
2. Manter a legibilidade do livro e do código.
3. Evitar dependências desnecessárias.
4. Manter os applets em `applets/` e nas subpastas dela (um arquivo por applet) e o texto nos capítulos.
5. Preservar a publicação no GitHub Pages.

## Nas respostas

- **Numere as respostas de um chat.** Cada resposta começa por **R** e o número da rodada (**R1**, **R2**…), recomeçando de 1 em cada chat. Uma rodada é uma mensagem do autor e a resposta a ela. Para citar uma resposta anterior, use o número com o assunto em poucas palavras ("R5, sobre se mudar o `AGENTS.md` atrapalha a tarefa"). Depois de um resumo da conversa, continue do último número. Nos arquivos (`PROGRESSO.md`, `decisoes.md`), cite pela data e pelas palavras do autor, e não pelo número.

## Antes de mudar

- **Primeiro o rascunho, sem commit.** Uma tarefa que gera ou modifica conteúdo ou código é feita primeiro em `rascunhos/` (o applet, em `applets/rascunhos/`), inteira ou em parte, para o autor avaliar e ajustar. O objetivo é não gastar commits e testes longos com algo que ainda pode mudar muito ou ser descartado: o caminho curto ou o longo (abaixo), com os commits e as verificações, só começa depois que o autor aprova o resultado, e a página aprovada segue para `em-teste/`. O código que não cabe num rascunho (`src/`, `styles/`, `filters/`) muda no lugar, também sem commit, para a prévia. Exceção: se o pedido é claro e a mudança é fácil de desfazer, ela pode ir direto pelo caminho curto. Na dúvida, faça ao autor uma pergunta curta antes de começar.
- **Uma tarefa longa tem um `PROGRESSO.md` na raiz**, com o pedido copiado, as etapas e as decisões. Longa é a tarefa que dá muito trabalho ao assistente e, por isso, consome muitos tokens: ler ou mudar muitos arquivos, rodar verificações demoradas, passar por várias rodadas com o autor ou tomar decisões que se perderiam se a sessão caísse. Uma pergunta respondida logo ou uma mudança pequena não têm o arquivo. Na dúvida, ou se a tarefa crescer no meio, crie-o. O arquivo nunca entra num commit, seja no caminho curto, seja no longo.
  - **O arquivo acompanha o trabalho passo a passo.** Cada etapa se divide em subetapas curtas, cada uma com a sua caixa de marcar. Uma subetapa é o que se termina sem pausa: editar um arquivo, reescrever uma seção de um texto longo, rodar uma verificação, fazer um commit. Se uma subetapa crescer no meio do trabalho, divida-a ali mesmo.
  - Ao terminar uma subetapa, marque-a antes de começar a seguinte, com uma nota do resultado (o commit, o arquivo, o que falhou). A marca é a última ação da subetapa: não fica para o fim da etapa nem para o fim da resposta.
  - No alto do arquivo, a linha **Agora** diz qual subetapa está em curso e o que ficou pela metade. Atualize-a ao começar cada subetapa.
  - Registre as decisões do autor no arquivo assim que forem tomadas.
  - Ao retomar, leia a linha **Agora** e confira o disco (`git status`, `git diff`): a última edição pode ter ficado pela metade.
  - Se ao longo do processo forem encontradas informações pertinentes ao projeto (erros, conflitos, código obsoleto etc.) que peçam uma decisão posterior ou não façam parte da demanda atual, crie a seção "Achados" no `PROGRESSO.md` e registre-as lá, como informação, e não como etapa da tarefa atual.
  - Ao terminar, passe para `pendencias.md` o que dos achados continuar em aberto, e só então apague o `PROGRESSO.md`.
- Leia também o documento do assunto (o mapa está nas diretrizes, §1.5).
- Mudanças que tocam muitos arquivos, ou que decidem algo novo, começam por diagnóstico e plano curto.
- Faça o necessário para resolver bem o problema, sem misturar melhorias que não foram pedidas.
- Nunca rode `git clean` nem `git add -f` nos rascunhos (`rascunhos/`, `applets/rascunhos/`, fora do git): o git não os protege. A cópia de segurança deles fica no repositório privado `lcmerlo/livro-fcg-rascunhos`, e `./copiar-rascunhos.sh` a atualiza.

## Commits

O caminho curto e o longo estão nas diretrizes, §8; o curto é o normal. O que cabe ao assistente em cada um:

- **Curto:** o pedido do autor já autoriza o commit direto na `main` e o push. Antes, rode o que a mudança pode reprovar (diretrizes, §8; os comandos, em Organização do material, "Verificação"); depois, acompanhe a verificação do GitHub. Na resposta, uma linha basta: o que o estudante vê e como desfazer. Se o pedido for só para ver, a mudança fica sem commit, para a prévia.
- **Longo:** uma etapa por vez, e ao fim de cada uma, os testes que a cobrem e o commit no branch. Antes de uma alteração em muitos arquivos de uma vez (troca em massa, script), um commit, para que uma queda no meio se desfaça com `git checkout`. Ao concluir, as verificações e o pull request.
- **Teste não vira regra** (diretrizes, §2.2), nem na memória do assistente: só o que o autor disser que é regra.
- **Alteração do autor.** Quando o autor pede para publicar uma alteração que ele mesmo fez, é o caminho curto, sem pedir explicação. Ela só muda num erro de forma (diretrizes, §9, "Forma prevista nas diretrizes"), mostrado no diff; se uma verificação reprovar por outro motivo, diga ao autor o que reprovou e proponha o conserto.
- **Alterações sem commit** que o pedido não menciona, do autor ou de outra rodada (o git não guarda quem as fez), ficam como estão: fora do commit e sem ser desfeitas. Ao fazer um commit, diga numa linha quais ficaram de fora; se uma delas estiver num arquivo que o pedido muda, pergunte ao autor se ela vai junto.
- **Mostre o diff:** o resumo (arquivos e linhas) e os trechos relevantes; o diff completo quando pedido.
