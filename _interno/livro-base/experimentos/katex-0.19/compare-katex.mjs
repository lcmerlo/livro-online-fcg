// Compara o que o KaTeX 0.16.47 e o 0.19.1 escrevem para as mesmas fórmulas.
// Uso: node compare-katex.mjs <katex-antigo.mjs> <katex-novo.mjs> <macros.json> <html...>
import { readFileSync } from 'node:fs';

const [oldPath, newPath, macrosPath, ...files] = process.argv.slice(2);
const oldKatex = (await import(oldPath)).default;
const newKatex = (await import(newPath)).default;
const macros = JSON.parse(readFileSync(macrosPath, 'utf8'));
const macroTable = macros.macros ?? macros;

const entities = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' };
const decode = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (w, c) =>
  c[0] !== '#' ? entities[c] ?? w : String.fromCodePoint(c[1].toLowerCase() === 'x' ? parseInt(c.slice(2), 16) : Number(c.slice(1))));

const formulas = new Map();
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  // Já desenhadas (livro-base): o TeX fica na anotação do MathML.
  for (const m of html.matchAll(/<span class="katex(-display)?">[\s\S]*?<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)) {
    const tex = decode(m[2]);
    formulas.set(`${m[1] ? 'D' : 'I'}${tex}`, { tex, display: Boolean(m[1]), file });
  }
  // Por desenhar (livro-quarto): o TeX cru do Pandoc.
  for (const m of html.matchAll(/<span class="math (inline|display)">([\s\S]*?)<\/span>/g)) {
    const tex = decode(m[2]);
    formulas.set(`${m[1] === 'display' ? 'D' : 'I'}${tex}`, { tex, display: m[1] === 'display', file });
  }
}

const renamed = ['newline', 'base', 'strut', 'vbox', 'overline', 'underline', 'thinbox', 'rule', 'smash', 'fix',
  'inner', 'root', 'hline', 'hdashline', 'sizing', 'accent', 'overlay', 'stretchy', 'sout', 'tag'];
const normalize = (html) => html.replace(/class="([^"]*)"/g, (w, list) =>
  `class="${list.split(' ').map((c) => (renamed.includes(c) ? `katex-${c}` : c)).join(' ')}"`);

const trust = ({ command, attributes }) => command === '\\htmlData' && Object.keys(attributes ?? {}).every((k) => k === 'data-note');
const warnings = { old: {}, new: {} };
const render = (katex, which, { tex, display }) => {
  try {
    return katex.renderToString(tex, {
      displayMode: display, throwOnError: true, trust, macros: { ...macroTable },
      strict: (kind, message) => { (warnings[which][kind] ??= new Set()).add(message); return 'ignore'; },
    });
  } catch (error) {
    return `ERRO: ${error.message}`;
  }
};

let same = 0, onlyNames = 0;
const differ = [];
const classHits = {};
for (const formula of formulas.values()) {
  const a = render(oldKatex, 'old', formula);
  const b = render(newKatex, 'new', formula);
  if (a === b) { same++; continue; }
  for (const c of renamed) if (new RegExp(`class="[^"]*\\b${c}\\b`).test(a)) classHits[c] = (classHits[c] ?? 0) + 1;
  if (normalize(a) === b) { onlyNames++; continue; }
  differ.push({ ...formula, a: normalize(a), b });
}

console.log(`fórmulas distintas: ${formulas.size}`);
console.log(`iguais: ${same}; só o nome das classes muda: ${onlyNames}; outras diferenças: ${differ.length}`);
console.log('classes renomeadas presentes (fórmulas):', classHits);
for (const which of ['old', 'new']) for (const [kind, set] of Object.entries(warnings[which])) console.log(`avisos ${which} ${kind}: ${set.size}`, [...set].slice(0, 4));
for (const d of differ.slice(0, 8)) {
  let i = 0;
  while (d.a[i] === d.b[i]) i++;
  console.log(`\n--- ${d.file.split('/').slice(-2).join('/')} ${d.display ? 'display' : 'inline'}: ${d.tex.trim().slice(0, 90)}`);
  console.log('  0.16:', d.a.slice(Math.max(0, i - 60), i + 120));
  console.log('  0.19:', d.b.slice(Math.max(0, i - 60), i + 120));
}
