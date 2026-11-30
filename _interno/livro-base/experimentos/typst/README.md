# Como repetir a avaliação do Typst

Roteiros usados em `_interno/avaliacao-typst.md`. São para consulta: nada aqui faz parte do site.

**Todas as fórmulas do livro.** Na pasta de um `livro-quarto` renderizado:

```bash
export MATH_OUT=all.jsonl
for f in capitulos/*.qmd index.qmd _interno/oficina/nao-publicados/*.qmd; do
  quarto pandoc -f markdown -t plain --lua-filter=extract.lua "$f" -o /dev/null
done
```

**Conversão para Typst.** Cada linha de `all.jsonl` tem uma fórmula. Monte um Markdown com as macros em `\newcommand` no início e uma fórmula por parágrafo; depois:

```bash
quarto pandoc -f markdown -t typst --wrap=none all.md -o all.typ   # conta os avisos "Could not convert"
quarto typst compile formula.typ formula.pdf                       # o Typst do Quarto
typst compile --features html --format html all.typ all.html       # MathML, experimental
```

**PDF do livro inteiro.**

```bash
quarto render --to typst --output-dir /tmp/pdf
```

**Typst no navegador.** O compilador é o pacote npm `@myriaddreamin/typst-ts-web-compiler`; o tamanho vem de `gzip -c pkg/typst_ts_web_compiler_bg.wasm | wc -c`.
