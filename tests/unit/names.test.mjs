// As regras dos nomes (_interno/glossario.md) que um teste confere (regra 8): nomes que
// não se confundem com os do JSXGraph, funções do applet com nome de verbo, cada opção
// explicada nos textos de referência, e os nomes trocados que não voltam.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import JXG from '../../vendor/jsxgraph/jsxgraphcore.mjs';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
// Uma pasta que ainda não existe (em-teste/, antes da primeira página) não tem nada.
const list = (folder, ending) => (existsSync(new URL(folder, root)) ? readdirSync(new URL(folder, root)).filter((file) => file.endsWith(ending)).map((file) => `${folder}${file}`) : []);

const elementFiles = list('src/elements/', '.js');
const appletFiles = [...list('applets/', '.js'), ...list('applets/autoria/', '.js')];
const codeFiles = [...list('src/applet/', '.js'), ...list('src/site/', '.js'), ...list('src/math/', '.js'), ...elementFiles, ...appletFiles];
// Sem os rascunhos, fora do git: as regras valem neles como orientação.
const textFiles = ['autoria/', 'componentes/', 'em-teste/', 'capitulos/'].flatMap((folder) => list(folder, '.qmd'));
// O Índice dos applets: as funções, os elementos e os atributos, um termo para cada um.
const indexFile = 'autoria/indice-applets.qmd';

// Os nomes trocados em 2026-11-15 (pendências P1 a P6 do glossário) e o que ficou no
// lugar de cada um. Nenhum volta como opção de uma função do applet ou de um elemento.
const retired = {
  label: 'spoken (o nome que só se ouve) ou caption (o texto à vista)',
  symbol: 'name',
  say: 'text',
  format: 'tex ou text',
  formatX: 'tex',
  formatY: 'tex',
  jump: 'step',
  shape: 'face, ou arrowTip na ponta de um vetor',
};

// Os nomes trocados em 2026-12-09, a pedido do autor: dois elementos e três contas de
// src/math/vec.js. Não são opções; o teste dos textos, abaixo, os procura.
const renamed = {
  freevector: 'handlevector',
  vectorcopy: 'parallelvector',
  between: 'vectorCoords',
  add: 'vectorSum',
  scale: 'vectorMultiple',
};

// ---- Leitura do código ----

// O trecho entre o parêntese, colchete ou chave em `open` e o que o fecha. Pula o que
// está entre aspas; um template literal vai inteiro, até a crase que o fecha.
function enclosed(source, open) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (let i = open; i < source.length; i++) {
    const char = source[i];
    if (char === "'" || char === '"' || char === '`') {
      i = source.indexOf(char, i + 1);
      continue;
    }
    if (pairs[char]) stack.push(pairs[char]);
    else if (char === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0) return source.slice(open + 1, i);
    }
  }
  throw new Error(`sem fechamento a partir de ${open}`);
}

// Divide nas vírgulas de fora de qualquer parêntese, colchete, chave ou aspas.
function splitTop(text) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "'" || char === '"' || char === '`') i = text.indexOf(char, i + 1);
    else if ('([{'.includes(char)) depth++;
    else if (')]}'.includes(char)) depth--;
    else if (char === ',' && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

// As opções de uma função: as chaves do último parâmetro { ... } da lista que começa
// no "(" com que `start` termina. register('handle', ( -> color, face, arrowTip...
function optionsOf(source, start) {
  const at = source.indexOf(start);
  assert.notEqual(at, -1, `não achei "${start}"`);
  const params = splitTop(enclosed(source, at + start.length - 1));
  const object = params.findLast((param) => param.startsWith('{'));
  if (!object) return [];
  return splitTop(enclosed(object, 0))
    .filter((entry) => !entry.startsWith('...'))
    .map((entry) => entry.match(/^\w+/)[0]);
}

// Os elementos novos: register('nome', ...) em src/elements/.
const elements = elementFiles.flatMap((file) => {
  const source = read(file);
  return [...source.matchAll(/register\('(\w+)', \(/g)].map(([, name]) => ({ name, file, options: optionsOf(source, `register('${name}', (`) }));
});

// As funções que o applet recebe: as chaves de `const api = { ... }`, em applet.js.
const appletSource = read('src/applet/applet.js');
// Os comentários saem antes: as vírgulas e os apóstrofos deles confundiriam a divisão.
const api = splitTop(enclosed(appletSource, appletSource.indexOf('const api = {') + 'const api = '.length).replace(/\/\/.*$/gm, ''))
  .map((entry) => entry.match(/^\w+/)[0]);

// As opções das funções do applet e das partes que elas montam.
const controlsSource = read('src/applet/controls.js');
const themeSource = read('src/applet/theme.js');
const apiOptions = {
  addBoard: optionsOf(appletSource, 'function addBoard('),
  addSlider: optionsOf(controlsSource, 'function addSlider('),
  'addSlider, field': optionsOf(controlsSource, 'function sliderField('),
  addCheckbox: optionsOf(controlsSource, 'function addCheckbox('),
  addRadio: optionsOf(controlsSource, 'function addRadio('),
  addNumberField: optionsOf(controlsSource, 'function addNumberField('),
  addButton: optionsOf(controlsSource, 'function addButton('),
  addPlayButton: optionsOf(controlsSource, 'function addPlayButton('),
  'addBoard, axis': optionsOf(themeSource, 'const axis = ('),
  'addBoard, grid': optionsOf(themeSource, 'const grid = ('),
  'ponto nativo': optionsOf(themeSource, 'function point('),
  'elemento nativo': optionsOf(themeSource, 'export function styleNative('),
};

// ---- Leitura dos textos ----

// Uma seção de um .qmd: do título que contém `heading` até o próximo título do mesmo nível.
function section(text, level, heading) {
  const marker = `${'#'.repeat(level)} `;
  const start = text.split('\n').findIndex((line) => line.startsWith(marker) && line.includes(heading));
  assert.notEqual(start, -1, `não achei a seção "${heading}"`);
  const lines = text.split('\n').slice(start + 1);
  const end = lines.findIndex((line) => /^#{1,6} /.test(line) && line.indexOf(' ') <= level);
  return lines.slice(0, end === -1 ? undefined : end).join('\n');
}

// Os termos do Índice dos applets: "[`nome`]{#id}" e o texto até o próximo termo ou título.
const indexTerms = () =>
  read(indexFile)
    .split(/^(?=\[|#)/m)
    .flatMap((text) => {
      const term = text.match(/^\[`?([^`\]]+)`?\]\{#([^}]+)\}/);
      return term ? [{ name: term[1], id: term[2], text: text.slice(term[0].length) }] : [];
    });

// ---- Regra 1: os nomes do JSXGraph têm dono ----

test('nenhum elemento novo tem o nome de um elemento do JSXGraph', () => {
  const native = new Set(Object.keys(JXG.elements).map((name) => name.toLowerCase()));
  assert.ok(native.size > 100, 'a lista de elementos do JSXGraph não foi lida');
  assert.deepEqual(
    elements.map(({ name }) => name).sort(),
    ['handle', 'handlevector', 'leaders', 'measure', 'parallelvector', 'rightangle', 'vector'],
    'os sete elementos do livro (JavaScript e JSXGraph, "Os termos": "os sete que o livro acrescenta")',
  );
  for (const { name } of elements) assert.ok(!native.has(name), `"${name}" já é um elemento do JSXGraph`);
});

// ---- Regra 2: função tem nome de verbo ----

test('as funções do applet começam por add, make ou on, sem os prefixos que têm dono', () => {
  const others = ['shareScale', 'JXG']; // outro verbo; o próprio JSXGraph
  for (const name of api) {
    assert.ok(/^(add|make|on)[A-Z]/.test(name) || others.includes(name), `"${name}" não segue os prefixos do glossário`);
    assert.ok(!/^(create|use|set|get|describe|animate|render|update)/.test(name), `"${name}" usa um prefixo que já tem dono`);
  }
});

// ---- Regra 8: o código e os textos de referência dizem o mesmo ----

test('o glossário e o Índice dos applets listam as mesmas funções que o applet recebe', () => {
  const glossary = section(read('_interno/glossario.md'), 2, 'As funções do applet');
  const inGlossary = [...glossary.matchAll(/^\| `(\w+)/gm)].map(([, name]) => name);
  assert.deepEqual([...inGlossary].sort(), [...api].sort(), '_interno/glossario.md, "As funções do applet"');

  // No índice, as funções do applet são as marcadas "nova, do applet", e o JXG.
  const listed = indexTerms().filter(({ text }) => /^:   \*(nova, do applet|nativo, o próprio JSXGraph)\*/m.test(text)).map(({ name }) => name);
  assert.deepEqual(listed.sort(), [...api].sort(), `${indexFile}, "Funções"`);
});

test('cada atributo de um elemento novo está no Índice dos applets, e o índice só tem atributos que existem', () => {
  const index = indexTerms();
  const general = index.filter(({ id }) => id.startsWith('atributo-'));
  assert.ok(general.length > 10, `${indexFile}: não achei os termos de "Atributos"`);
  for (const { name, options } of elements) {
    const term = index.find(({ id }) => id === `elemento-${name}`);
    assert.ok(term, `${indexFile}: falta o elemento "${name}"`);
    for (const option of options) {
      assert.ok(new RegExp(`\\b${option}\\b`).test(term.text) || general.some((attribute) => attribute.name === option), `${name}: "${option}" não está no índice`);
    }
  }
  // O que o livro não usa vai para o JSXGraph (um elemento aceita tudo o que o JSXGraph aceita: Autoria de applets, "O que não é elemento"): o índice pode citar esses.
  const ours = new Set([...elements.flatMap(({ options }) => options), ...apiOptions['elemento nativo'], ...apiOptions['ponto nativo'], 'translatable']);
  const native = new Set(['elements', 'point', 'text', 'line', 'angle'].flatMap((type) => Object.keys(JXG.Options[type]).map((name) => name.toLowerCase())));
  for (const { name } of general) assert.ok(ours.has(name) || native.has(name.toLowerCase()), `${indexFile}: o atributo "${name}" não existe`);
});

// ---- Regra 6: um nome trocado sai de todo lugar ----

test('os nomes trocados não voltam como opção de uma função do applet nem de um elemento', () => {
  const all = { ...apiOptions, ...Object.fromEntries(elements.map(({ name, options }) => [name, options])) };
  for (const [owner, options] of Object.entries(all)) {
    assert.ok(options.length > 0 || owner === 'parallelvector', `${owner}: nenhuma opção lida (a leitura do código falhou?)`);
    for (const option of options) assert.ok(!(option in retired), `${owner}: "${option}" foi trocado por ${retired[option]}`);
  }
});

test('os applets e os textos não usam os nomes trocados', () => {
  const patterns = [
    // Como chave de um objeto, no começo da linha ou depois de { e de vírgula: um
    // "x ? symbol : y" não conta.
    [/(?:^\s*|[{,]\s*)(shape|symbol|say|jump)\s*:/m, (name) => `${name}: foi trocado por ${retired[name]}`],
    [/\b(formatX|formatY)\b/, (name) => `${name} foi trocado por ${retired[name]}`],
    [/\b(writeLabel)\b/, () => 'writeLabel virou writeCaption'],
    [/\b(freevector|vectorcopy)\b/, (name) => `${name} foi trocado por ${renamed[name]}`],
    // Uma conta de vec.js com o nome antigo, pedida no import ou chamada como função
    // solta: "board.add(…)" e "addBoard(…)" não contam.
    [/import \{[^}]*\b(between|add|scale)\b[^}]*\} from '[^']*vec\.js'/, (name) => `${name}, de vec.js, foi trocado por ${renamed[name]}`],
    [/(?<![\w.$-])(between|add|scale)\(/, (name) => `${name}, de vec.js, foi trocado por ${renamed[name]}`],
    // O label de JSXGraph continua valendo nos elementos; nas funções do applet, não.
    [/\badd(?:Board|Slider|Checkbox|Radio|NumberField)\(\s*[^,]+,\s*\{[^}]*?\b(label)\s*:/, () => `label: foi trocado por ${retired.label}`],
    // Regra 5: o TeX vai sem cifrões. Um name com $ é um caption.
    [/(?:^\s*|[{,]\s*)name\s*:\s*(['"])[^'"\n]*\$/m, () => 'um name em TeX não leva cifrões (o texto à vista com fórmulas é o caption)'],
  ];
  // Regra 8: nos textos, os nomes de exemplo são os parâmetros do código.
  const examples = [
    [/\b(quadro|b)\.create\(|\.create\((tipo|type), (pais|parents), atributos\)/, () => 'o exemplo é board.create(type, parents, attributes)'],
    // Decisão E12: no capítulo, o nome lido do applet e do quadro é spoken, como no código.
    [/\{[^}\n]*\.(applet|board)\b[^}\n]*\slabel=/, (part) => `label= no .${part} foi trocado por spoken= (decisão E12)`],
  ];
  for (const file of [...codeFiles, ...textFiles]) {
    const source = read(file);
    for (const [pattern, message] of textFiles.includes(file) ? [...patterns, ...examples] : patterns) {
      const found = source.match(pattern);
      assert.ok(!found, found && `${file}: ${message(found[1])}\n    ${found[0].split('\n').at(-1).trim()}`);
    }
  }
});
