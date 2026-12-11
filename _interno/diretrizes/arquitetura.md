# Mapa arquitetural do projeto

Desde 2026-11-30, o mapa está no capítulo Organização do material (`autoria/organizacao.qmd`, na parte Autoria do site de autoria; até 2026-12-11, o primeiro apêndice, em `apendice/`): as pastas, o caminho de uma página, as cores, as verificações, os comandos, as receitas e os pontos de atenção. Este arquivo fica para que as citações antigas, como as de `decisoes.md`, tenham destino, e guarda a história do sistema, que saiu daquele capítulo em 2026-12-11.

## O que mudou com o sistema do `livro-base`

O sistema atual foi escrito no `livro-base` e trazido ao livro nas fases da migração; em 2026-11-29, os dois projetos se juntaram (`decisoes.md`). Nos pontos abaixo, o sistema do `livro-base` prevaleceu sobre as diretrizes de antes. Desde a fase 8 da migração (2026-11-27; o plano está em `_interno/livro-base/plano-de-migracao.md`), as diretrizes dizem o mesmo que o sistema em todos eles.

| Ponto das diretrizes | Antes | Com o `livro-base` | Motivo |
|-----|-----|--------|----|
| Nomes no código (§4.5) | em português | em inglês, com os comentários em português | pedido do autor |
| Descrição (§4.4) | sempre à vista | à vista só por escolha; o leitor de tela a recebe sempre | o pedido de uma página enxuta |
| Base (§3) | applets empacotados pelo Vite | módulos servidos como estão | menos um passo |
| Arranjos (§4.7) | sem texto em colunas nem contorno | disponíveis, sem CSS no capítulo; o applet na margem chegou a existir e saiu em 2026-11-19, a pedido do autor | versatilidade, a pedido do autor |
| Alternativa ao arraste (§1.3, nota à regra 4) | adiada | para todos os applets e para as faixas de valores | pedido do autor |
| Abas recolhíveis (decisão de 2026-10-11) | um script por grupo de abas | um script para a página | pedido do autor |
| Seções do capítulo | na coluna "Neste capítulo", à direita | no menu lateral | pedido do autor |

Os números de seção são os das diretrizes de 2026-11-27. Até 2026-12-11, a linha da descrição citava também a "regra 6", que é outra ("Conteúdo separado da aparência").
