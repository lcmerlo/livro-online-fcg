# Instruções para o GitHub Copilot

Responda sempre em português do Brasil.

As orientações do projeto valem para todos os assistentes e estão em `_interno/diretrizes/diretrizes-tecnicas.md` (as diretrizes); o modo de trabalho dos assistentes com o autor está no `AGENTS.md`, na raiz. Este arquivo acrescenta o que é próprio do Copilot.

Neste repositório, atue sobre a parte de software do projeto: JavaScript, JSXGraph, CSS, SCSS, HTML, JSON e arquivos de configuração (não há etapa de compilação: `src/` e `applets/` são servidos como estão). O Copilot fica desligado nos arquivos de texto (`.vscode/settings.json`).

Não sugira alterações de conteúdo matemático, texto didático, capítulos `.qmd`, arquivos Markdown narrativos ou LaTeX, salvo pedido explícito. Quando houver pedido, siga os tipos de mudança das diretrizes, §9.

Os applets são JSXGraph próprios. Um applet GeoGebra é só inspiração: escreva o código em JSXGraph nativo, sem rastros do GeoGebra, salvo pedido explícito para imitá-lo.

Priorize minimalismo pragmático: soluções simples, modulares, legíveis e fáceis de manter.

Ao escolher entre código puro e biblioteca externa:

- Use código puro quando a solução nativa for clara, curta e sustentável.
- Recomende ferramenta ou biblioteca quando ela reduzir complexidade, bugs ou manutenção futura. Biblioteca que chega ao navegador do estudante só entra por decisão do autor.
- Justifique brevemente a escolha com: “Optei por código puro porque...” ou “Optei por ferramenta porque...”.

Nomes públicos (nomes dos arquivos de capítulo, labels, ids e títulos de seção) ficam estáveis a partir da divulgação. Os nomes da linguagem de autoria (as classes e os atributos que os capítulos escrevem) e os internos (o código de `src/` e `applets/`) podem mudar, dentro de um plano, com todas as referências ajustadas na mesma mudança (`_interno/diretrizes/diretrizes-tecnicas.md`, §7).

As regras das diretrizes são fundamentais (uma lista curta, que não se contorna) ou provisórias (siga ou explique); ver as diretrizes, §1.2.

Quando sugerir mudanças relevantes, indique como testar, conforme o que mudou: as diretrizes, §8 (os comandos estão em Organização do material, "Verificação"). Os testes do navegador (`tests/browser.mjs`) rodam no GitHub a cada push e pull request; no computador, só um trecho, para reproduzir uma falha.
