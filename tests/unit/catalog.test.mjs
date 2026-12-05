// O catálogo dos applets (a última parte de apendice/indice-applets.qmd) contra o código e
// as páginas: cada applet tem uma ficha, e os campos "Elementos" e "Páginas" dizem o que o
// arquivo do applet cria e as páginas que o põem. Um applet novo, um elemento a mais ou uma
// página nova com o applet fazem o teste falhar até a ficha ser atualizada.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
// Uma pasta que ainda não existe (em-teste/, antes da primeira página) não tem nada.
const list = (folder, ending) => (existsSync(new URL(folder, root)) ? readdirSync(new URL(folder, root)).filter((file) => file.endsWith(ending)).map((file) => `${folder}${file}`) : []);

const catalogFile = 'apendice/indice-applets.qmd';
const appletNames = list('applets/', '.js').map((file) => posix.basename(file, '.js'));
// As páginas do livro e as do site de autoria que estão no git; os rascunhos (e os applets
// deles, em applets/rascunhos/) ficam de fora: não precisam de ficha.
const pages = ['index.qmd', 'acessibilidade.qmd', ...['capitulos/', 'em-teste/', 'modelos/', 'apendice/'].flatMap((folder) => list(folder, '.qmd'))];

const sorted = (values) => [...new Set(values)].sort();
const ticked = (text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

// ---- Leitura do catálogo ----

// As fichas: cada termo "[`nome`]{#applet-nome}" e, até o próximo termo ou título, os
// campos, como "- **Partes:** ...".
function readCatalog() {
  const fichas = new Map();
  for (const entry of read(catalogFile).split(/^(?=\[|#)/m)) {
    const term = entry.match(/^\[`([^`]+)`\]\{#applet-([^}]+)\}/);
    if (!term) continue;
    assert.equal(term[2], term[1], `o id de \`${term[1]}\` deve ser applet-${term[1]}`);
    fichas.set(term[1], Object.fromEntries([...entry.matchAll(/^ {4}- \*\*([^*]+):\*\* (.*)$/gm)].map(([, field, text]) => [field, text])));
  }
  return fichas;
}

// ---- Leitura do código e das páginas ----

// Os tipos criados com board.create (ou plane.create, circle.create...).
const createdTypes = (source) => sorted([...source.matchAll(/\.create\(\s*'([a-z]+)'/gi)].map((m) => m[1].toLowerCase()));

// As páginas que põem cada applet: ::: {.applet name="..."}, fora de comentários HTML
// e de blocos de código, também os recuados ou abertos logo depois do ":" de uma
// lista de definições.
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

// As galerias criam todos os elementos: a ficha diz isso, sem a lista.
const galleries = ['object-gallery', 'native-gallery'];

for (const name of appletNames) {
  const fields = catalog.get(name);
  if (!fields) continue;

  test(`catálogo dos applets, ${name}: "Partes" diz o que o capítulo pode pôr`, () => {
    assert.ok(fields['Partes'], 'a ficha não tem o campo "Partes"');
  });

  if (!galleries.includes(name)) {
    test(`catálogo dos applets, ${name}: "Elementos" diz o que o applet cria`, () => {
      assert.deepEqual(sorted(ticked(fields['Elementos'] ?? '')), createdTypes(read(`applets/${name}.js`)));
    });
  }

  test(`catálogo dos applets, ${name}: "Páginas" diz as páginas que o põem`, () => {
    assert.deepEqual(linkedPages(fields['Páginas'] ?? ''), sorted(placed.get(name)));
  });
}
