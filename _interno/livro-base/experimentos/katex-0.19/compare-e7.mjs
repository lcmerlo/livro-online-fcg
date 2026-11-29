// As expressões dos applets nas três opções da E7, desenhadas pelo KaTeX 0.16.47 e
// pelo 0.19.1. Uso: node compare-e7.mjs <katex-antigo.mjs> <katex-novo.mjs> <format.js>
const [oldPath, newPath, formatPath] = process.argv.slice(2);
const oldKatex = (await import(oldPath)).default;
const newKatex = (await import(newPath)).default;
const { tex, notation, holdSteady } = await import(formatPath);

const renamed = ['newline', 'base', 'strut', 'vbox', 'overline', 'underline', 'thinbox', 'rule', 'smash', 'fix',
  'inner', 'root', 'hline', 'hdashline', 'sizing', 'accent', 'overlay', 'stretchy', 'sout', 'tag'];
const normalize = (html) => html.replace(/class="([^"]*)"/g, (w, list) =>
  `class="${list.split(' ').map((c) => (renamed.includes(c) ? `katex-${c}` : c)).join(' ')}"`);

// Os pedaços de uma expressão, como os applets os escrevem: números da malha, contas
// exatas (raízes, frações que não acabam), ângulos, pontos, e o modo de animação.
const values = [];
for (let i = -30; i <= 30; i++) values.push(i / 10);
const pieces = () => {
  const list = [];
  for (const v of values) {
    list.push(tex.number(v), tex.exact(v), tex.sqrt(Math.abs(v) * 10), tex.exact(v / 3));
    list.push(`\\vet{u} = (${tex.number(v)},\\, ${tex.number(-v / 2)})`);
    list.push(`${tex.number(v)}\\vet{u} = (${tex.number(2 * v)},\\, ${tex.number(-v)})`);
    list.push(`\\norm{\\vet{u}} = \\sqrt{${tex.number(v)}^2 + ${tex.number(1.5)}^2} = ${tex.sqrt(v * v + 2.25)}`);
  }
  for (const d of [0, 15, 30, 45, 60, 90, 120, 135, 150, 180, 37]) list.push(tex.angle((d * Math.PI) / 180, 'rad'), tex.angle((d * Math.PI) / 180, 'deg'));
  return list;
};

const macros = { '\\vet': '\\overrightarrow{#1}', '\\norm': '\\lVert #1 \\rVert' };
const codes = new Set();
for (const mode of ['tenths', 'none']) {
  notation.fractions = mode;
  pieces().forEach((c) => codes.add(c));
  holdSteady(true); // a escrita durante uma animação
  pieces().forEach((c) => codes.add(c));
  holdSteady(false);
}
// Com o \rule invisível de drawSteady (src/applet/tex.js), nas alturas de partida.
for (const c of [...codes]) codes.add(`${c}\\rule[-0.345em]{0em}{1.383em}`);

let same = 0, onlyNames = 0, errors = 0;
const differ = [];
for (const code of codes) for (const displayMode of [false, true]) {
  const run = (katex) => { try { return katex.renderToString(code, { displayMode, macros: { ...macros }, throwOnError: true, strict: 'ignore' }); } catch (e) { errors++; return `ERRO ${e.message}`; } };
  const a = run(oldKatex), b = run(newKatex);
  if (a === b) same++;
  else if (normalize(a) === b) onlyNames++;
  else differ.push(code);
}
console.log(`expressões: ${codes.size}, cada uma em linha e em destaque`);
console.log(`iguais: ${same}; só o nome das classes muda: ${onlyNames}; outras diferenças: ${differ.length}; erros: ${errors}`);
console.log('exemplos:', [...codes].filter((c) => /tfrac|pi|sqrt/.test(c)).slice(0, 6));
differ.slice(0, 5).forEach((c) => console.log('  difere:', c));
