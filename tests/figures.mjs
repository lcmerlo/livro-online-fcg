// Não é um teste: tira as figuras estáticas dos exemplos de código dos apêndices
// (tests/examples.mjs diz quais são). Cada exemplo roda como um applet, num navegador,
// com o site de autoria já gerado, e a figura é a captura do bloco do applet, sem os
// botões de cima do quadro.
//   quarto render --profile autoria --to html   antes, uma vez
//   node figures.mjs              as figuras que faltam ou cujo código mudou
//   node figures.mjs --all        todas
//   node figures.mjs nome         só a do exemplo com esse name
// Grava apendice/figuras/<name>.png e o resumo de cada código em
// apendice/figuras/exemplos.json, que o teste de unidade compara com o texto.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { figures, manifest, readExamples, readManifest } from './examples.mjs';
import { launch, serve } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const site = join(root, 'docs-autoria');
const page = 'apendice/javascript-e-jsxgraph.html';
if (!existsSync(join(site, page))) throw new Error(`sem docs-autoria/${page}: rode \`quarto render --profile autoria --to html\` antes`);

const args = process.argv.slice(2);
const all = args.includes('--all');
const only = args.filter((arg) => !arg.startsWith('--'));
const examples = readExamples();
const saved = readManifest();
const wanted = examples.filter(({ name, hash }) =>
  only.length ? only.includes(name) : all || saved[name] !== hash || !existsSync(join(root, figures, `${name}.png`)),
);

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Uma página do site, com o bloco do applet no lugar do conteúdo: o tema, as fontes e o
// boot.js de sempre. Sem quadros escritos, o applet põe os que pede e os controles.
function pageWith({ spoken, boards, live }) {
  const html = readFileSync(join(site, page), 'utf8');
  const parts = boards.length ? [...boards.map((name) => `<div class="board" data-part="${name}"></div>`), '<div class="controls"></div>'] : [];
  parts.push(...live.map((name) => `<div class="live" data-part="${name}">…</div>`));
  const block = `<div class="applet" data-applet="__figure__" role="group" aria-label="${escape(spoken)}">${parts.join('')}</div>`;
  const style = '<style>.board-tools { visibility: hidden; } .applet { max-width: 34rem; margin: 0; }</style>';
  return html.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/, `$1${style}<div id="figure" style="padding: 12px; background: var(--bs-body-bg)">${block}</div>$2`);
}

const port = 8212;
const server = await serve(site, port);
const browser = await launch();
const result = { ...saved };
let failures = 0;

for (const example of wanted) {
  const context = await browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const tab = await context.newPage();
  const problems = [];
  tab.on('pageerror', (error) => problems.push(String(error)));
  tab.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  await tab.route('**/apendice/__figure__.html', (route) => route.fulfill({ contentType: 'text/html', body: pageWith(example) }));
  await tab.route('**/applets/__figure__.js', (route) => route.fulfill({ contentType: 'text/javascript', body: example.code }));
  await tab.goto(`http://localhost:${port}/apendice/__figure__.html`, { waitUntil: 'load' });
  try {
    await tab.waitForFunction(() => window.bookApplets?.has(document.querySelector('.applet')), null, { timeout: 15000 });
    await tab.evaluate(() => document.fonts.ready);
    await tab.waitForTimeout(400);
    const file = join(root, figures, `${example.name}.png`);
    mkdirSync(dirname(file), { recursive: true });
    await tab.locator('#figure').screenshot({ path: file });
    result[example.name] = example.hash;
    console.log(`  ok    ${example.name} (${example.file})`);
  } catch (error) {
    failures++;
    console.log(`  FALHA ${example.name} (${example.file}): ${problems.join(' | ') || error.message}`);
  }
  await context.close();
}

// As figuras de exemplos que saíram do texto saem também.
for (const name of Object.keys(result)) {
  if (!examples.some((example) => example.name === name)) {
    delete result[name];
    rmSync(join(root, figures, `${name}.png`), { force: true });
    console.log(`  fora  ${name}: o exemplo saiu do texto`);
  }
}
writeFileSync(join(root, manifest), `${JSON.stringify(Object.fromEntries(Object.entries(result).sort()), null, 2)}\n`);
console.log(`${wanted.length - failures} de ${wanted.length} figuras tiradas; ${examples.length} exemplos ao todo.`);
await browser.close();
server.close();
process.exitCode = failures ? 1 : 0;
