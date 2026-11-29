// O catálogo dos applets (apendice/applets.qmd) contra o código e as páginas: cada
// applet tem uma ficha, e os campos "Elementos", "Recebe" e "Onde aparece" dizem o que
// o arquivo do applet cria, o que ele pede e as páginas que o põem. Um applet novo,
// um elemento a mais ou uma página nova com o applet fazem o teste falhar até a ficha
// ser atualizada.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
// Uma pasta que ainda não existe (em-teste/, antes da primeira página) não tem nada.
const list = (folder, ending) => (existsSync(new URL(folder, root)) ? readdirSync(new URL(folder, root)).filter((file) => file.endsWith(ending)).map((file) => `${folder}${file}`) : []);

const catalogFile = 'apendice/applets.qmd';
const appletNames = list('applets/', '.js').map((file) => posix.basename(file, '.js'));
// As páginas do livro e as do site de autoria que estão no git; os rascunhos (e os applets
// deles, em applets/rascunhos/) ficam de fora: não precisam de ficha.
const pages = ['index.qmd', 'acessibilidade.qmd', ...['capitulos/', 'em-teste/', 'modelos/', 'apendice/'].flatMap((folder) => list(folder, '.qmd'))];

const sorted = (values) => [...new Set(values)].sort();
const ticked = (text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

// ---- Leitura do catálogo ----

// As fichas: cada título "## `nome`: ..." com .catalog, e os campos da lista de
// definições logo abaixo. O campo vai do termo até o próximo termo (uma linha sem
// recuo que não começa com ":").
function readCatalog() {
  const fichas = new Map();
  for (const section of read(catalogFile).split(/^(?=## )/m)) {
    const title = section.match(/^## `([^`]+)`.*\{[^}]*\.catalog[^}]*\}/);
    if (!title) continue;
    const fields = {};
    let term = null;
    for (const line of section.split('\n').slice(1)) {
      if (/^[^\s:]/.test(line)) {
        term = line.trim();
        fields[term] = '';
      } else if (term) fields[term] += `${line}\n`;
    }
    fichas.set(title[1], fields);
  }
  return fichas;
}

// ---- Leitura do código e das páginas ----

// Os tipos criados com board.create (ou plane.create, circle.create...).
const createdTypes = (source) => sorted([...source.matchAll(/\.create\(\s*'([a-z]+)'/gi)].map((m) => m[1].toLowerCase()));

// As funções pedidas na primeira linha do applet: export default function ({ a, b }).
function requested(source) {
  const head = source.match(/export default function\s*\(([^)]*)\)/);
  assert.ok(head, 'sem "export default function"');
  const names = head[1].match(/\{([^}]*)\}/);
  return names ? sorted(names[1].split(',').map((name) => name.trim()).filter(Boolean)) : [];
}

// As páginas que põem cada applet: ::: {.applet name="..."}, fora de comentários HTML
// e de blocos de código, também os recuados ou abertos logo depois do ":" de uma
// lista de definições (o "Exemplo" de uma ficha).
function placements() {
  const found = new Map(appletNames.map((name) => [name, new Set()]));
  for (const page of pages) {
    let fence = null;
    for (const line of read(page).replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
      const mark = line.match(/^(?::\s+|\s*)(`{3,}|~{3,})/);
      if (mark && (fence === null || mark[1].startsWith(fence))) {
        fence = fence === null ? mark[1] : null;
        continue;
      }
      if (fence !== null) continue;
      const block = line.match(/^\s*:{3,}\s*\{([^}]*)\}/);
      const name = block?.[1].match(/\bname="([^"]+)"/);
      if (name && /(^|\s)\.applet(\s|$)/.test(block[1])) found.get(name[1])?.add(page);
    }
  }
  return found;
}

// Os links de um campo, como caminhos a partir da raiz e sem a âncora.
const linkedPages = (text) => sorted([...text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)].map((m) => posix.normalize(posix.join(posix.dirname(catalogFile), m[1]))));

// ---- Testes ----

const catalog = readCatalog();
const placed = placements();

test('catálogo dos applets: cada applet tem uma ficha, e cada ficha, um applet', () => {
  assert.deepEqual(sorted(catalog.keys()), sorted(appletNames), `as fichas de ${catalogFile} e os arquivos de applets/ não batem`);
});

for (const name of appletNames) {
  const fields = catalog.get(name);
  if (!fields) continue;
  const source = read(`applets/${name}.js`);

  test(`catálogo dos applets, ${name}: os campos esperados`, () => {
    for (const field of ['O que mostra', 'Partes', 'Casos especiais', 'Elementos', 'Recebe', 'Onde aparece', 'Código']) {
      assert.ok(field in fields, `a ficha não tem o campo "${field}"`);
    }
    assert.ok(fields['Código'].includes(`\`applets/${name}.js\``), `"Código" deve dizer applets/${name}.js`);
  });

  test(`catálogo dos applets, ${name}: "Elementos" diz o que o applet cria`, () => {
    assert.deepEqual(sorted(ticked(fields['Elementos'] ?? '')), createdTypes(source));
  });

  test(`catálogo dos applets, ${name}: "Recebe" diz as funções que o applet pede`, () => {
    assert.deepEqual(sorted(ticked(fields['Recebe'] ?? '')), requested(source));
  });

  test(`catálogo dos applets, ${name}: "Onde aparece" diz as páginas que o põem`, () => {
    assert.deepEqual(linkedPages(fields['Onde aparece'] ?? ''), sorted(placed.get(name)));
  });
}
