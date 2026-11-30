// Quantas expressões passam da altura de partida de drawSteady (em linha: 1.038em acima
// e 0.345em abaixo da linha de base), com 'tenths' (opção 1) e 'none' (opções 2 e 3).
const [katexPath, formatPath] = process.argv.slice(2);
const katex = (await import(katexPath)).default;
const { tex, notation } = await import(formatPath);
const macros = { '\\vet': '\\overrightarrow{#1}', '\\norm': '\\lVert #1 \\rVert' };
const values = []; for (let i = -30; i <= 30; i++) if (i % 10) values.push(i / 10);
const kinds = {
  'número': (v) => tex.number(v),
  'ponto': (v) => `P = (${tex.number(v)},\\, ${tex.number(-v / 2)})`,
  'múltiplo': (v) => `${tex.number(v)}\\vet{u} = (${tex.number(2 * v)},\\, ${tex.number(-v)})`,
  'norma com o passo': (v) => `\\norm{\\vet{u}} = \\sqrt{${tex.number(v)}^2 + ${tex.number(1.5)}^2} = ${tex.sqrt(v * v + 2.25)}`,
  'produto interno': (v) => `\\vet{u}\\cdot\\vet{v} = ${tex.number(v)} \\cdot ${tex.number(0.5)} + ${tex.number(-v)} \\cdot ${tex.number(1.5)} = ${tex.number(v * 0.5 - v * 1.5)}`,
};
for (const mode of ['tenths', 'none']) {
  notation.fractions = mode;
  const row = [];
  for (const [name, make] of Object.entries(kinds)) {
    let over = 0;
    for (const v of values) {
      const html = katex.renderToString(make(v), { macros: { ...macros }, strict: 'ignore' });
      let h = 0, d = 0;
      for (const m of html.matchAll(/class="(?:katex-)?strut" style="height:([\d.]+)em;(?:vertical-align:(-?[\d.]+)em;)?/g)) {
        const total = parseFloat(m[1]), depth = -parseFloat(m[2] ?? 0);
        h = Math.max(h, total - depth); d = Math.max(d, depth);
      }
      if (h > 1.038 + 1e-3 || d > 0.345 + 1e-3) over++;
    }
    row.push(`${name}: ${over}/${values.length}`);
  }
  console.log(mode.padEnd(7), row.join(' | '));
}
