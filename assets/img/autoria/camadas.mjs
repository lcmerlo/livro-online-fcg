// Gera camadas.svg, o grafo de Organização do material, "As camadas do código"
// (autoria/organizacao.qmd): node assets/img/autoria/camadas.mjs
// As caixas e as setas são escritas aqui, à mão: não são tiradas do código. Uma seta
// diz que uma camada usa a outra, por um import ou pelo que a outra deixa pronto (os
// Elementos usam o board.theme e o board.handles que o Quadro grava no board). Uma
// camada nova, ou uma dependência nova entre duas camadas, pede uma caixa ou uma seta
// aqui e uma linha na tabela do capítulo.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const W = 760;
const H = 550;
const boxH = 46;

// [id, título, arquivos, x central, y central, largura, externo?]
const nodes = [
  ['pagina', 'Página', 'src/site/', 160, 45, 150],
  ['geracao', 'Geração', 'tools/*.ts', 640, 45, 150],
  ['partida', 'Carregador', 'src/applet/runtime.js', 380, 135, 200],
  ['applet', 'Montagem', 'src/applet/applet.js', 200, 235, 180],
  ['conteudo', 'Applets', 'applets/**/*.js', 595, 235, 150],
  ['alternativas', 'Alternativas', 'access.js', 128, 345, 130],
  ['estado', 'Estado e controles', 'state.js, controls.js', 315, 345, 192],
  ['quadro', 'Quadro', 'board.js', 470, 345, 110],
  ['elementos', 'Elementos', 'src/elements/', 640, 345, 140],
  ['aparencia', 'Aparência', 'theme.js, icons.js, tex.js', 230, 455, 230],
  ['contas', 'Contas', 'src/math/', 470, 455, 120],
  ['jsxgraph', 'JSXGraph', 'vendor/jsxgraph/', 640, 455, 150, true],
];
const byId = Object.fromEntries(nodes.map(([id, title, files, x, y, w, external]) => [id, { id, title, files, x, y, w, external }]));

// [de, para, tracejada?, caminho próprio (SVG, sem o fim da seta)?]
const edges = [
  ['pagina', 'partida', true],
  ['partida', 'applet', true],
  ['partida', 'conteudo', true],
  ['partida', 'elementos', true, 'M 445 158 C 500 250, 535 300, 590 318'],
  ['partida', 'jsxgraph', true, 'M 482 135 C 755 135, 755 455, 723 455'],
  ['partida', 'aparencia', false, 'M 278 140 C 0 150, 0 455, 107 455'],
  ['conteudo', 'applet', false],
  ['conteudo', 'elementos', false],
  ['conteudo', 'contas', false, 'M 552 260 C 548 330, 548 390, 516 425'],
  ['applet', 'pagina', false],
  ['applet', 'alternativas', false],
  ['applet', 'estado', false],
  ['applet', 'quadro', false],
  ['applet', 'aparencia', false],
  ['alternativas', 'estado', false],
  ['alternativas', 'aparencia', false],
  ['alternativas', 'contas', false],
  ['estado', 'aparencia', false],
  ['estado', 'contas', false],
  ['quadro', 'aparencia', false],
  ['quadro', 'jsxgraph', false],
  ['elementos', 'quadro', false],
  ['elementos', 'contas', false],
  ['elementos', 'jsxgraph', false],
];

// O ponto da borda da caixa na direção de (tx, ty).
function border(node, tx, ty) {
  const dx = tx - node.x;
  const dy = ty - node.y;
  const hw = node.w / 2 + 2;
  const hh = boxH / 2 + 2;
  const s = Math.min(Math.abs(dx) ? hw / Math.abs(dx) : Infinity, Math.abs(dy) ? hh / Math.abs(dy) : Infinity);
  return [node.x + dx * s, node.y + dy * s];
}

const f = (n) => Math.round(n * 10) / 10;

function path(from, to, kind) {
  const a = byId[from];
  const b = byId[to];
  if (kind) return kind;
  const [x1, y1] = border(a, b.x, b.y);
  const [x2, y2] = border(b, a.x, a.y);
  // Recua o fim para a ponta da seta não entrar na caixa.
  const len = Math.hypot(x2 - x1, y2 - y1);
  const k = (len - 6) / len;
  return `M ${f(x1)} ${f(y1)} L ${f(x1 + (x2 - x1) * k)} ${f(y1 + (y2 - y1) * k)}`;
}

const ink = '#212529';
const line = '#495057';
const out = [];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Atkinson Hyperlegible Next', 'Helvetica Neue', Arial, sans-serif">`);
out.push('<title>As camadas do código e o que cada uma usa</title>');
out.push(`<defs><marker id="tip" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${line}"/></marker></defs>`);
for (const [from, to, dashed, kind] of edges) {
  out.push(`<path d="${path(from, to, kind)}" fill="none" stroke="${line}" stroke-width="1.4"${dashed ? ' stroke-dasharray="6 4"' : ''} marker-end="url(#tip)"/>`);
}
for (const node of Object.values(byId)) {
  const x = node.x - node.w / 2;
  const y = node.y - boxH / 2;
  out.push(`<rect x="${x}" y="${y}" width="${node.w}" height="${boxH}" rx="6" fill="${node.external ? 'none' : '#f1f3f5'}" stroke="${node.external ? '#868e96' : ink}" stroke-width="1.2"${node.external ? ' stroke-dasharray="3 3"' : ''}/>`);
  out.push(`<text x="${node.x}" y="${node.y - 4}" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">${node.title}</text>`);
  out.push(`<text x="${node.x}" y="${node.y + 14}" text-anchor="middle" font-size="13" fill="${ink}" font-family="Menlo, Consolas, monospace">${node.files}</text>`);
}
// Legenda.
const lx = 560;
const ly = 505;
out.push(`<line x1="${lx}" y1="${ly}" x2="${lx + 36}" y2="${ly}" stroke="${line}" stroke-width="1.4" marker-end="url(#tip)"/>`);
out.push(`<text x="${lx + 48}" y="${ly + 5}" font-size="13" fill="${ink}">usa</text>`);
out.push(`<line x1="${lx}" y1="${ly + 26}" x2="${lx + 36}" y2="${ly + 26}" stroke="${line}" stroke-width="1.4" stroke-dasharray="6 4" marker-end="url(#tip)"/>`);
out.push(`<text x="${lx + 48}" y="${ly + 31}" font-size="13" fill="${ink}">carrega quando precisa</text>`);
out.push('</svg>');
writeFileSync(fileURLToPath(new URL('camadas.svg', import.meta.url)), `${out.join('\n')}\n`);
