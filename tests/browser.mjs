// O comportamento num navegador de verdade: node browser.mjs (depois de `quarto render
// --profile autoria --to html`).
//   node browser.mjs            tudo
//   node browser.mjs fields     só as verificações cujo nome contém "fields"
//   PARALLEL=1 node browser.mjs uma página de cada vez (o padrão é até 4 juntas)
// Lê o site de autoria (docs-autoria/): ele tem as páginas do site público e as de
// modelos/, autoria/ e em-teste/, onde estão os applets, os blocos e as fórmulas. Os
// rascunhos (rascunhos/, se o site foi gerado com o perfil rascunhos) ficam de fora: um
// rascunho só precisa deixar o site ser gerado. Os capítulos de Autoria passam só pelo que
// não é de acessibilidade (abaixo, em `authoringPart`). Veio do livro-base com a fusão dos
// dois projetos.
// Cada verificação diz o que um leitor notaria se ela falhasse. As capturas de tela
// vão para tests/output/.

import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, serve } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..', 'docs-autoria');
const output = join(here, 'output');
mkdirSync(output, { recursive: true });

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const port = 8211;
const base = `http://localhost:${port}`;
const only = process.argv.slice(2).find((arg) => !arg.startsWith('--'));

// As páginas que o site de autoria gerou, quaisquer que sejam: as da raiz e as de cada
// pasta, menos os rascunhos.
if (!existsSync(join(site, 'modelos'))) throw new Error('sem docs-autoria/modelos/: rode `quarto render --profile autoria --to html` antes');
const pagesIn = (folder) => (existsSync(join(site, folder)) ? readdirSync(join(site, folder)).filter((name) => name.endsWith('.html')).sort().map((name) => `${folder}/${name}`) : []);
const pages = ['index.html', 'acessibilidade.html', ...['capitulos', 'em-teste', 'modelos', 'autoria'].flatMap(pagesIn)];
// Os capítulos de Autoria (autoria/), as instruções para quem escreve, ficam fora das regras
// de acessibilidade (diretrizes técnicas, §1.2, desde 2026-12-06): o estudante não os lê, e
// uma falha só de acessibilidade num deles não deve parar a publicação. Entram numa largura só, 1280 px,
// com o console, os pedidos a outros servidores, os quadros desenhados e o painel; ficam
// fora das outras larguras, da rolagem para o lado, do botão a 320 px e do axe-core. As
// outras páginas passam por tudo, também os modelos, onde se testam os componentes que o
// estudante vê nos capítulos.
const authoringPart = pages.filter((path) => path.startsWith('autoria/'));
const accessiblePages = pages.filter((path) => !authoringPart.includes(path));
const widths = [320, 375, 600, 768, 1024, 1280, 1440, 1920];

// Várias páginas ao mesmo tempo, cada uma num contexto próprio do Chrome: as verificações
// que passam por todas as páginas (larguras, painel, axe, capturas) são as que levam mais
// tempo. Cada item roda até o fim, e a verificação falha com os erros de todos, em vez de
// parar no primeiro. Quatro de cada vez, no máximo: é o número de processadores da máquina
// do GitHub, e mais do que isso deixa as esperas dos applets no limite.
const parallel = Math.max(1, Number(process.env.PARALLEL) || Math.min(4, availableParallelism()));
async function inParallel(items, run) {
  const queue = [...items];
  const failures = [];
  const worker = async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) {
      try {
        await run(item);
      } catch (error) {
        failures.push(String(error.message ?? error));
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(parallel, queue.length) }, worker));
  assert(failures.length === 0, failures.join('\n'));
}

const server = await serve(site, port);
const browser = await launch();
const results = [];

async function check(name, run) {
  if (only && !name.includes(only)) return;
  const started = Date.now();
  try {
    await run();
    results.push({ name, ok: true });
    console.log(`  ok    ${name} (${Date.now() - started} ms)`);
  } catch (error) {
    results.push({ name, ok: false, error });
    console.log(`  FALHA ${name}\n        ${String(error.message ?? error).split('\n').slice(0, 6).join('\n        ')}`);
  }
}

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const near = (a, b, tolerance = 0.01) => Math.abs(a - b) <= tolerance;

// Um visitante novo: armazenamento limpo, de olho nos erros e nos pedidos a outros servidores.
async function open(path, { width = 1280, height = 900, touch = false, reducedMotion, prefs } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  });
  if (prefs) {
    await context.addInitScript((saved) => localStorage.setItem('book-prefs', JSON.stringify(saved)), prefs);
  }
  const page = await context.newPage();
  page.problems = [];
  page.foreign = new Set();
  page.on('pageerror', (error) => page.problems.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') page.problems.push(message.text());
  });
  page.on('request', (request) => {
    const { host } = new URL(request.url());
    if (!host.startsWith('localhost') && !request.url().startsWith('data:')) page.foreign.add(host);
  });
  await page.goto(`${base}/${path}`, { waitUntil: 'load' });
  return page;
}

// As explicações do Índice dos applets (src/site/terms.js) começam fechadas: as verificações
// as abrem todas.
const openTerms = (page) =>
  page.evaluate(() => document.querySelectorAll('.term-toggle[aria-expanded="false"]').forEach((button) => button.click()));

// Os applets são montados ao se aproximarem da tela: levar cada um ao meio da tela monta
// todos, sem percorrer a página inteira, que na parte Autoria, a 320 px, chega a 60 000 px.
// Só os applets são carregados assim (src/applet/runtime.js, o único IntersectionObserver
// de src/); se outra parte do site passar a ser, esta função tem de levá-la à tela também.
// A rolagem é instantânea: com a rolagem suave do site (smooth-scroll: true), cada salto
// recomeçaria uma animação, e a página ficaria para trás dos applets, sem montá-los.
async function mountAll(page) {
  await openTerms(page);
  await page.evaluate(async () => {
    const blocks = [...document.querySelectorAll('.applet[data-applet]')];
    if (blocks.length === 0) return;
    for (const block of blocks) {
      if (window.bookApplets?.has(block)) continue;
      block.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    for (let i = 0; i < 100 && blocks.some((block) => !window.bookApplets?.has(block)); i++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    scrollTo({ top: 0, behavior: 'instant' });
  });
}

async function appletReady(page, selector = '.applet[data-applet]') {
  await openTerms(page);
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  await page.waitForFunction((s) => window.bookApplets?.has(document.querySelector(s)), selector, { timeout: 20000 });
  await page.waitForTimeout(150);
}

// A posição de um handle na tela, com o board dele no meio da tela (o cabeçalho
// fixo cobriria o que ficasse embaixo dele).
const handleInfo = (page, index = 0, boardIndex = 0) =>
  page.evaluate(async ([i, b]) => {
    const applet = [...window.bookApplets.values()][0];
    const board = applet.boards[b];
    board.containerObj.scrollIntoView({ block: 'center', behavior: 'instant' });
    await new Promise((resolve) => setTimeout(resolve, 150));
    const handle = board.handles[i];
    const box = board.containerObj.getBoundingClientRect();
    const [, sx, sy] = handle.coords.scrCoords;
    return { x: handle.X(), y: handle.Y(), left: box.left + sx, top: box.top + sy, size: handle.evalVisProp('size') };
  }, [index, boardIndex]);

const boardPoint = (page, ux, uy, boardIndex = 0) =>
  page.evaluate(([x, y, b]) => {
    const board = [...window.bookApplets.values()][0].boards[b];
    const box = board.containerObj.getBoundingClientRect();
    const [xMin, yMax, xMax, yMin] = board.getBoundingBox();
    return { left: box.left + 1 + ((x - xMin) / (xMax - xMin)) * (box.width - 2), top: box.top + 1 + ((yMax - y) / (yMax - yMin)) * (box.height - 2) };
  }, [ux, uy, boardIndex]);

// O TeX de uma expressão do applet, sem o \rule invisível que segura a altura dela
// (src/applet/tex.js: drawSteady).
const withoutRule = (code) => code.replace(/\\rule\[[^\]]*\]\{0em\}\{[^}]*\}$/, '');
const liveText = async (page, name) => withoutRule(await page.locator(`.live[data-part="${name}"] .katex-mathml annotation`).first().textContent());

// ---------- Larguras ----------

console.log('\nLarguras e páginas');

// O que vale em toda página, também na parte Autoria: os quadros desenhados, nenhum erro e
// nenhum pedido a outros servidores.
async function assertWorking(page, path) {
  const unmounted = await page.evaluate(() => [...document.querySelectorAll('.board')].filter((b) => !b.querySelector('svg')).length);
  assert(unmounted === 0, `${path}: ${unmounted} quadros não foram desenhados`);
  assert(page.problems.length === 0, `${path}: ${page.problems[0]}`);
  assert(page.foreign.size === 0, `${path}: pediu algo a ${[...page.foreign].join(', ')}`);
}

for (const width of widths) {
  await check(`largura ${width}: nenhuma página rola para o lado, sem erros e sem outros servidores`, async () => {
    await inParallel(accessiblePages, async (path) => {
      const page = await open(path, { width, height: width < 500 ? 740 : 900, touch: width < 500 });
      await mountAll(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(overflow <= 0, `${path}: a página rola ${overflow} px para o lado`);
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll('.board')].filter((b) => b.getBoundingClientRect().right > document.documentElement.clientWidth + 1).length,
      );
      assert(wide === 0, `${path}: ${wide} quadros passam da borda`);
      await assertWorking(page, path);
      await page.context().close();
    });
  });
}

await check('parte Autoria, a 1280 px: sem erros, sem outros servidores e com os quadros desenhados', async () => {
  await inParallel(authoringPart, async (path) => {
    const page = await open(path);
    await mountAll(page);
    await assertWorking(page, path);
    await page.context().close();
  });
});

await check('largura 320, com todas as opções ligadas e o texto maior: nada rola para o lado', async () => {
  const prefs = { fields: 'on', tapMove: 'on', bigTargets: 'on', describe: 'on', contrast: 'on', wideSpacing: 'on', textSize: '150' };
  await inParallel(accessiblePages, async (path) => {
    const page = await open(path, { width: 320, height: 640, touch: true, prefs });
    await mountAll(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(overflow <= 0, `${path}: a página rola ${overflow} px para o lado`);
    assert(page.problems.length === 0, `${path}: ${page.problems[0]}`);
    await page.context().close();
  });
});

await check('largura 320: o botão de acessibilidade está visível em todas as páginas', async () => {
  await inParallel(accessiblePages, async (path) => {
    const page = await open(path, { width: 320, height: 640, touch: true });
    const button = page.locator('#quarto-header a[href$="acessibilidade.html"]').first();
    assert(await button.isVisible(), `${path}: o botão não aparece`);
    const box = await button.boundingBox();
    assert(box.width >= 24 && box.height >= 24, `${path}: botão com ${box.width}x${box.height} px`);
    await page.context().close();
  });
});

await check('um quadro de escalas livres continua legível no celular', async () => {
  const page = await open('modelos/seno-cosseno.html', { width: 320, height: 640, touch: true });
  await appletReady(page);
  const height = await page.locator('.board[data-part="graph"]').evaluate((b) => b.getBoundingClientRect().height);
  assert(height >= 120, `o quadro do gráfico ficou com ${height} px de altura`);
  await page.context().close();
});

await check('em tela larga, o applet largo usa a margem e o texto mantém a largura de leitura', async () => {
  // Seno e cosseno: em Combinação linear, o arranjo largo ficou comentado no capítulo.
  const page = await open('modelos/seno-cosseno.html', { width: 1440 });
  await appletReady(page);
  const applet = await page.locator('.applet').evaluate((el) => el.getBoundingClientRect().width);
  const text = await page.locator('main p').last().evaluate((el) => el.getBoundingClientRect().width);
  assert(applet > text + 150, `applet ${applet} px e texto ${text} px`);
  assert(text <= 760, `o texto ficou com ${text} px, longo demais para ler`);
  await page.context().close();
});

await check('as colunas se desfazem pela largura do applet, não pela da janela', async () => {
  const page = await open('modelos/arranjos.html', { width: 1024 });
  const grid = page.locator('.applet .cols').first();
  await grid.scrollIntoViewIfNeeded();
  const columns = async () => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  assert((await columns()) === 2, `a 1024 px, ${await columns()} colunas`);
  await page.setViewportSize({ width: 480, height: 800 });
  await page.waitForTimeout(100);
  assert((await columns()) === 1, 'a 480 px, uma coluna');
  await page.context().close();
});

await check('larguras em % da coluna do computador: figuras, legendas e quadros, no centro; crescem com o texto do painel e só encolhem onde não cabem', async () => {
  // width="30%" mede 30% da coluna do computador (669 px), em rem (--text-width, em
  // styles/tokens.scss): a medida acompanha a letra da raiz, que o painel aumenta.
  const read = (page) =>
    page.evaluate(() => {
      const box = (selector) => document.querySelector(selector).getBoundingClientRect();
      const unit = ((669 / 17) * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 100;
      return {
        unit,
        column: box('main').width,
        widths: Object.fromEntries(
          [
            ['#fig-modelo img', 70],
            ['#fig-modelo figcaption', 70],
            ['#fig-modelo-estreita img', 30],
            ['#fig-modelo-estreita figcaption', 30],
            ['#fig-modelo-legenda img', 50],
            ['#fig-modelo-legenda figcaption', 80],
          ].map(([selector, percent]) => [selector, { percent, width: box(selector).width }]),
        ),
      };
    });
  for (const [width, prefs] of [[1280], [1280, { textSize: '130' }], [390]]) {
    const page = await open('modelos/capitulo.html', { width, prefs });
    const { unit, column, widths } = await read(page);
    for (const [selector, { percent, width: measured }] of Object.entries(widths)) {
      const expected = Math.min(percent * unit, column);
      assert(near(measured, expected, 1.5), `${width} px ${prefs ? '(texto a 130%)' : ''}: ${selector} com ${measured.toFixed(1)} px, e não ${expected.toFixed(1)} (${percent}%)`);
    }
    await page.context().close();

    // Os quadros: 85% sem width, e o width="45%" do modelo, os dois no centro da coluna.
    // A medida é a do desenho; o frame tem também a moldura, de 1 px de cada lado.
    const lab = await open('modelos/arranjos.html', { width, prefs });
    for (const [label, percent] of [['Exemplo: o caso mais simples', 85], ['Exemplo: quadro estreito', 45]]) {
      const selector = `.applet[aria-label="${label}"]`;
      await appletReady(lab, selector);
      const place = await lab.evaluate((s) => {
        const frame = document.querySelector(`${s} .board-frame`).getBoundingClientRect();
        const block = document.querySelector(s).getBoundingClientRect();
        const unit = ((669 / 17) * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 100;
        return { frame: frame.width, column: block.width, unit, left: frame.left - block.left, right: block.right - frame.right };
      }, selector);
      const expected = Math.min(percent * place.unit + 2, place.column);
      assert(near(place.frame, expected, 1.5) && near(place.left, place.right, 1), `${width} px: "${label}" com ${place.frame.toFixed(1)} px (esperado ${expected.toFixed(1)}), ${place.left.toFixed(1)} px à esquerda e ${place.right.toFixed(1)} à direita`);
    }
    await lab.context().close();
  }
});

// ---------- O padrão enxuto ----------

console.log('\nPadrão enxuto');

await check('por padrão, nenhuma alternativa aparece', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  assert((await page.locator('.applet-fields').count()) === 0, 'campos à vista');
  assert((await page.locator('.applet-hint').count()) === 0, 'dica de toque à vista');
  const status = await page.locator('.applet-status').evaluate((el) => el.getBoundingClientRect().width);
  assert(status <= 1, 'descrição à vista');
  assert((await page.evaluate(() => Object.keys(document.documentElement.dataset).length)) === 0, 'preferências ligadas sem pedir');
  await page.context().close();
});

await check('o leitor de tela recebe a descrição mesmo com ela escondida', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  const status = page.locator('.applet-status');
  assert((await status.getAttribute('role')) === 'status', 'sem role=status');
  assert((await status.textContent()).includes('a = 1.5'), 'descrição vazia');
  await page.context().close();
});

await check('o que o leitor vê está em português: nomes, títulos, botões e rótulos dos blocos', async () => {
  const english = /\b(toggle|search|copy|previous|next|reader|menu|close|open|the|sidebar|navigation|chapter|reset|play|pause|breadcrumb|checkpoint|board|slider|handle|glider|state)\b/i;
  for (const path of ['index.html', 'modelos/multiplo-escalar.html', 'modelos/capitulo.html']) {
    for (const prefs of [undefined, { fields: 'on', tapMove: 'on' }]) {
      const page = await open(path, { prefs });
      await mountAll(page);
      await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
      const found = await page.evaluate((pattern) => {
        const texts = [];
        for (const el of document.querySelectorAll('body *')) {
          for (const attribute of ['aria-label', 'aria-roledescription', 'title', 'placeholder', 'alt']) if (el.getAttribute(attribute)) texts.push(el.getAttribute(attribute));
        }
        for (const el of document.querySelectorAll('button, a.nav-link, summary, legend, label, .applet-status, .applet-hint, .block-label')) texts.push(el.textContent.trim());
        return texts.filter((text) => new RegExp(pattern, 'i').test(text));
      }, english.source);
      assert(found.length === 0, `${path}: ${found.slice(0, 5).join(' | ')}`);
      await page.context().close();
    }
  }
});

await check('uma página sem applet não baixa JSXGraph', async () => {
  const page = await open('modelos/capitulo.html', { height: 300 });
  const requests = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name));
  assert(!requests.some((name) => name.includes('jsxgraph')), 'JSXGraph baixado no carregamento');
  await page.context().close();
});

// ---------- O painel de acessibilidade ----------

console.log('\nPainel de acessibilidade');

await check('o painel abre de qualquer página, em qualquer largura', async () => {
  const cases = [...[320, 1280].flatMap((width) => accessiblePages.map((path) => ({ width, path }))), ...authoringPart.map((path) => ({ width: 1280, path }))];
  await inParallel(cases, async ({ width, path }) => {
    const page = await open(path, { width, height: 700, touch: width < 500 });
    await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
    assert(await page.locator('dialog.settings[open]').isVisible(), `${path} a ${width} px`);
    const box = await page.locator('dialog.settings').boundingBox();
    assert(box.x >= 0 && box.x + box.width <= width, `${path}: o painel passa da tela a ${width} px`);
    await page.context().close();
  });
});

await check('a 320 px, com o texto a 150% e mais espaço, o título do painel cabe nele', async () => {
  // "Acessibilidade" é uma palavra só: sem lugar para quebrar, ela passava da borda e perdia
  // a última letra.
  const page = await open('index.html', { width: 320, height: 640, touch: true, prefs: { textSize: '150', wideSpacing: 'on' } });
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  const title = await page.locator('#settings-title').evaluate((h) => {
    const range = document.createRange();
    range.selectNodeContents(h);
    const right = Math.max(...[...range.getClientRects()].map((r) => r.right));
    return { overflow: h.scrollWidth - h.clientWidth, beyond: Math.round(right - h.getBoundingClientRect().right) };
  });
  assert(title.overflow <= 0 && title.beyond <= 1, `o título passa da borda: ${JSON.stringify(title)}`);
  await page.context().close();
});

await check('pelo teclado: a primeira parada do Tab leva ao painel, e Esc fecha', async () => {
  const page = await open('modelos/capitulo.html');
  await page.keyboard.press('Tab');
  assert((await page.evaluate(() => document.activeElement.textContent)) === 'Ir para o conteúdo', 'primeira parada');
  const shortcuts = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => a.hash === '#quarto-document-content').length);
  assert(shortcuts === 1, `${shortcuts} atalhos para o conteúdo, e não 1`);
  await page.keyboard.press('Tab');
  assert((await page.evaluate(() => document.activeElement.textContent)).includes('acessibilidade'), 'segunda parada');
  await page.keyboard.press('Enter');
  assert(await page.locator('dialog.settings[open]').isVisible(), 'não abriu');
  const focused = await page.evaluate(() => document.activeElement.closest('dialog') !== null);
  assert(focused, 'o foco ficou fora do painel');
  await page.keyboard.press('Escape');
  assert(!(await page.locator('dialog.settings[open]').isVisible()), 'não fechou');
  await page.context().close();
});

await check('a escolha vale na hora, em outra página e depois de recarregar', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  await page.locator('input[data-pref="fields"]').check();
  await page.locator('.settings-close').click();
  await appletReady(page);
  await page.waitForSelector('.applet-fields');
  await page.goto(`${base}/modelos/seno-cosseno.html`);
  assert((await page.evaluate(() => document.documentElement.dataset.fields)) === 'on', 'não valeu em outra página');
  await page.goto(`${base}/modelos/multiplo-escalar.html`);
  await appletReady(page);
  await page.waitForSelector('.applet-fields');
  await page.context().close();
});

await check('Restaurar o padrão desfaz tudo', async () => {
  const page = await open('modelos/multiplo-escalar.html', { prefs: { fields: 'on', tapMove: 'on', contrast: 'on', textSize: '130', describe: 'on' } });
  await appletReady(page);
  await page.getByRole('button', { name: 'Opções de acessibilidade', exact: true }).click();
  await page.locator('.settings-reset').click();
  await page.locator('.settings-close').click();
  await page.waitForTimeout(400);
  assert((await page.evaluate(() => Object.keys(document.documentElement.dataset).length)) === 0, 'sobrou preferência');
  assert((await page.locator('.applet-fields').count()) === 0, 'sobraram campos');
  await page.context().close();
});

await check('mudar uma opção não apaga o que o estudante fez', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  await page.locator('.control.slider input').fill('-0.5');
  const before = await handleInfo(page);
  // Pelo próprio applet: o cabeçalho pode estar escondido pela rolagem.
  await page.getByRole('button', { name: 'Opções de acessibilidade', exact: true }).click();
  await page.locator('input[data-pref="bigTargets"]').check();
  await page.locator('.settings-close').click();
  await page.waitForTimeout(500);
  const value = await page.locator('.control.slider input').inputValue();
  assert(Number(value) === -0.5, `a faixa voltou para ${value}`);
  const after = await handleInfo(page);
  assert(near(before.x, after.x) && near(before.y, after.y), 'o ponto voltou');
  assert(after.size > before.size, 'o ponto não cresceu');
  await page.context().close();
});

await check('contraste alto, texto maior e descrição visível mudam o que devem', async () => {
  const plain = await open('modelos/multiplo-escalar.html');
  await appletReady(plain);
  const normal = await plain.evaluate(() => ({
    font: getComputedStyle(document.documentElement).fontSize,
    stroke: [...window.bookApplets.values()][0].boards[0].objectsList.find((o) => o.elType === 'arrow')?.evalVisProp('strokewidth'),
  }));
  await plain.context().close();

  const page = await open('modelos/multiplo-escalar.html', { prefs: { contrast: 'on', textSize: '130', describe: 'on', wideSpacing: 'on' } });
  await appletReady(page);
  const chosen = await page.evaluate(() => ({
    font: getComputedStyle(document.documentElement).fontSize,
    stroke: [...window.bookApplets.values()][0].boards[0].objectsList.find((o) => o.elType === 'arrow')?.evalVisProp('strokewidth'),
    status: document.querySelector('.applet-status').getBoundingClientRect().width,
  }));
  assert(parseFloat(chosen.font) > parseFloat(normal.font) * 1.2, `texto ${normal.font} -> ${chosen.font}`);
  assert(chosen.stroke > normal.stroke, `traço ${normal.stroke} -> ${chosen.stroke}`);
  assert(chosen.status > 100, 'descrição escondida');
  await page.context().close();
});

await check('com o cabeçalho escondido pela rolagem, o Tab o traz de volta', async () => {
  const page = await open('modelos/capitulo.html', { width: 375, height: 667, touch: true });
  await page.evaluate(() => scrollTo({ top: 1500, behavior: 'instant' }));
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(500);
  const button = page.locator('#quarto-header a[href$="acessibilidade.html"]').first();
  await button.focus();
  await page.waitForTimeout(300);
  const box = await button.boundingBox();
  assert(box && box.y >= 0 && box.y < 300, `botão em y = ${box?.y}`);
  await page.context().close();
});

await check('a preferência do sistema por menos movimento marca a opção', async () => {
  const page = await open('modelos/multiplo-escalar.html', { reducedMotion: true });
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  assert(await page.locator('input[data-pref="reduceMotion"]').isChecked(), 'a opção não veio marcada');
  await page.context().close();
});

await check('sem armazenamento (janela privada restrita), o site funciona', async () => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  const page = await context.newPage();
  const problems = [];
  // Os scripts do próprio Quarto tropeçam aqui; o que importa é que os nossos não.
  page.on('pageerror', (error) => {
    if (String(error.stack).includes('/src/')) problems.push(String(error.stack));
  });
  await page.goto(`${base}/modelos/multiplo-escalar.html`);
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  await page.locator('input[data-pref="fields"]').check();
  await page.locator('.settings-close').click();
  await page.waitForSelector('.applet-fields');
  assert(problems.length === 0, problems[0]);
  await context.close();
});

// ---------- Mover os pontos ----------

console.log('\nMover os pontos');

await check('arrastar com o mouse move o ponto, e ele não sai do quadro', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  const start = await handleInfo(page);
  await page.mouse.move(start.left, start.top);
  await page.mouse.down();
  const target = await boardPoint(page, -3, 2);
  await page.mouse.move(target.left, target.top, { steps: 5 });
  // A mão para antes de soltar; o JSXGraph pode pular o último movimento de uma rajada.
  await page.waitForTimeout(60);
  await page.mouse.move(target.left + 1, target.top);
  await page.waitForTimeout(60);
  await page.mouse.up();
  const moved = await handleInfo(page);
  assert(near(moved.x, -3, 0.51) && near(moved.y, 2, 0.51), `foi para (${moved.x}, ${moved.y})`);

  const outside = await page.locator('.board').first().boundingBox();
  await page.mouse.move(moved.left, moved.top);
  await page.mouse.down();
  await page.mouse.move(outside.x - 200, outside.y - 200, { steps: 5 });
  await page.mouse.up();
  const kept = await handleInfo(page);
  assert(kept.x >= -5 && kept.y <= 4, `saiu da região: (${kept.x}, ${kept.y})`);
  await page.context().close();
});

await check('o teclado sempre funciona: Tab até o ponto e setas', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  const label = await page.evaluate(() => {
    const node = [...window.bookApplets.values()][0].boards[0].handles[0].rendNode;
    node.focus();
    return node.getAttribute('aria-label');
  });
  assert(label.includes('ponta de u'), `nome lido: ${label}`);
  const before = await handleInfo(page);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  const after = await handleInfo(page);
  assert(after.x < before.x, `x ${before.x} -> ${after.x}`);
  await page.context().close();
});

await check('Índice dos applets: um termo abre e fecha, sozinho na linha; um link o abre e mostra o começo dele num balão; o código dos exemplos leva aos termos', async () => {
  const page = await open('autoria/indice-applets.html');
  const toggle = (id) => page.locator(`dt:has(#${id}) .term-toggle`);
  const panel = page.locator('dt:has(#elemento-midpoint) + dd');
  const top = (id) => page.locator(`#${id}`).evaluate((node) => Math.round(node.getBoundingClientRect().top));
  assert((await toggle('elemento-midpoint').getAttribute('aria-expanded')) === 'false' && !(await panel.isVisible()), 'o termo midpoint começou aberto');
  assert((await top('elemento-point')) === (await top('elemento-intersection')), 'fechados, point e intersection não estão na mesma linha');
  await toggle('elemento-midpoint').click();
  assert((await toggle('elemento-midpoint').getAttribute('aria-expanded')) === 'true' && (await panel.isVisible()), 'o botão não abriu o termo midpoint');
  const rows = [await top('elemento-point'), await top('elemento-midpoint'), await top('elemento-intersection')];
  assert(rows[0] < rows[1] && rows[1] < rows[2], `aberto, midpoint não está sozinho na linha: ${rows.join(', ')}`);
  // Um link para um termo fechado o abre.
  await panel.locator('a[href$="#elemento-point"]').click();
  await page.waitForTimeout(300);
  assert((await toggle('elemento-point').getAttribute('aria-expanded')) === 'true', 'o link não abriu o termo point');
  // Nenhum nome quebra de linha nem passa da coluna, também a 320 px; com tudo aberto, um
  // diagrama que rola para o lado fica ao alcance do Tab.
  await openTerms(page);
  for (const width of [1280, 800, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(150);
    const broken = await page.evaluate(() =>
      [...document.querySelectorAll('.term-toggle')].filter((button) => button.offsetHeight > 32 || button.scrollWidth > button.clientWidth + 1).map((button) => button.textContent));
    assert(broken.length === 0, `a ${width} px, nomes que não cabem: ${broken.join(', ')}`);
    const unreachable = await page.evaluate(() => [...document.querySelectorAll('main dd pre')].filter((pre) => pre.scrollWidth > pre.clientWidth && pre.tabIndex !== 0).length);
    assert(unreachable === 0, `a ${width} px, ${unreachable} diagramas rolam para o lado fora do alcance do Tab`);
  }
  assert(page.problems.length === 0, page.problems.join('\n'));
  await page.context().close();

  // Noutro capítulo de Autoria: o balão de um link, com o diagrama, e os comandos do código
  // do exemplo, cada um com um link só.
  const guide = await open('autoria/autoria-de-applets.html');
  const link = guide.locator('main table a[href$="#elemento-vector"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  await guide.waitForSelector('[data-tippy-root] .term-preview pre.diagram', { timeout: 3000 });
  await guide.waitForSelector('pre.example a.term-link', { timeout: 3000 });
  const commands = await guide.locator('pre.example a.term-link').allTextContents();
  assert(commands.includes('addBoard') && commands.includes("'handle'") && commands.includes('vectorMultiple'), `links no código: ${commands.join(', ')}`);
  assert(new Set(commands).size === commands.length, `um comando com dois links: ${commands.join(', ')}`);
  assert(guide.problems.length === 0, guide.problems.join('\n'));
  await guide.context().close();
});

await check('o leitor de tela diz "ponto livre" e, preso a uma curva, "ponto restrito"', async () => {
  const page = await open('modelos/elementos.html');
  const gallery = '.applet[aria-label="Galeria dos elementos novos"]';
  await appletReady(page, gallery);
  const kinds = await page.evaluate((selector) => {
    const board = window.bookApplets.get(document.querySelector(selector)).boards[0];
    return board.handles.map((handle) => handle.rendNode.getAttribute('aria-roledescription'));
  }, gallery);
  assert(kinds.join(', ') === 'ponto livre, ponto livre, ponto restrito', `o leitor de tela diz: ${kinds.join(', ')}`);
  await page.context().close();
});

await check('fields: digitar coordenadas (com vírgula) e usar ▲ e ▼ move o ponto; cada fileira é "u = (campo, campo)"', async () => {
  const page = await open('modelos/multiplo-escalar.html', { prefs: { fields: 'on' } });
  await appletReady(page);
  // O nome, sem "coordenadas de", e depois "= (", o campo de x, ",", o de y e ")", nessa
  // ordem, da esquerda para a direita.
  const row = await page.locator('.field-row').first().evaluate((element) => {
    const tex = (node) => node.querySelector('annotation')?.textContent;
    const parts = [element.querySelector('.field-name'), ...element.querySelectorAll('.field-sign, .stepper')];
    const lefts = parts.map((part) => part.getBoundingClientRect().left);
    return {
      name: tex(parts[0]),
      sequence: parts.slice(1).map((part) => (part.matches('.stepper') ? 'campo' : tex(part))).join(' '),
      inOrder: lefts.every((left, i) => i === 0 || left > lefts[i - 1]),
    };
  });
  assert(row.name === '\\vec{u}' && row.sequence === '= ( campo , campo )' && row.inOrder, `fileira: ${JSON.stringify(row)}`);
  const x = page.getByRole('spinbutton', { name: 'x da ponta de u', exact: true });
  await x.fill('-2,5');
  await x.press('Enter');
  await page.waitForTimeout(100);
  let info = await handleInfo(page);
  // Preso à malha de inteiros, como este applet pede.
  assert(near(info.x, -2.5, 0.51), `x = ${info.x}`);
  const before = info.y;
  await page.getByRole('button', { name: 'Aumentar y da ponta de u' }).click();
  await page.waitForTimeout(100);
  info = await handleInfo(page);
  assert(info.y > before, `y ${before} -> ${info.y}`);
  // No campo, a seta do teclado faz o mesmo que o triângulo.
  const y = page.getByRole('spinbutton', { name: 'y da ponta de u', exact: true });
  await y.focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(100);
  assert(near((await handleInfo(page)).y, before), 'a seta para baixo no campo não desceu o ponto');
  // ▲ sobre ▼, à direita do campo.
  const layout = await page.locator('.applet-fields .stepper').first().evaluate((stepper) => {
    const [input, up, down] = [stepper.querySelector('input'), ...stepper.querySelectorAll('button')].map((el) => el.getBoundingClientRect());
    return { right: up.left >= input.right - 1 && down.left >= input.right - 1, stacked: up.bottom <= down.top + 1 && Math.abs(up.left - down.left) < 1 };
  });
  assert(layout.right && layout.stacked, `os triângulos não estão empilhados à direita do campo: ${JSON.stringify(layout)}`);
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.waitForTimeout(100);
  info = await handleInfo(page);
  assert(near(info.x, 2) && near(info.y, 1), `Reiniciar: (${info.x}, ${info.y})`);
  assert((await x.inputValue()) === '2', `o campo mostra ${await x.inputValue()}`);
  await page.context().close();
});

await check('fields: valem também para um applet que nada sabe sobre eles', async () => {
  const page = await open('modelos/combinacao-linear.html', { prefs: { fields: 'on' } });
  await appletReady(page);
  const rows = await page.locator('.field-row').count();
  assert(rows === 6, `${rows} linhas, e o applet tem 6 pontos livres`);
  await page.context().close();
});

await check('tocar no ponto e depois no destino move o ponto, sem arrastar', async () => {
  const page = await open('modelos/combinacao-linear.html', { prefs: { tapMove: 'on' } });
  await appletReady(page);
  const start = await handleInfo(page, 1);
  await page.mouse.click(start.left, start.top);
  assert((await page.locator('.applet-hint').textContent()).includes('escolhido'), 'não escolheu o ponto');
  const target = await boardPoint(page, -1, 1);
  await page.mouse.click(target.left, target.top);
  await page.waitForTimeout(100);
  const moved = await handleInfo(page, 1);
  assert(near(moved.x, -1, 0.1) && near(moved.y, 1, 0.1), `foi para (${moved.x}, ${moved.y})`);
  assert((await page.locator('.applet-hint').textContent()).includes('movido'), 'não avisou');

  // Apertar e mover não é um toque: nada é arrastado.
  const now = await handleInfo(page, 1);
  await page.mouse.move(now.left, now.top);
  await page.mouse.down();
  await page.mouse.move(now.left - 60, now.top + 60, { steps: 4 });
  await page.mouse.up();
  const still = await handleInfo(page, 1);
  assert(near(still.x, now.x) && near(still.y, now.y), 'o gesto arrastou o ponto');
  await page.context().close();
});

await check('pontos maiores têm área de captura maior', async () => {
  const page = await open('modelos/multiplo-escalar.html', { prefs: { bigTargets: 'on' } });
  await appletReady(page);
  const info = await handleInfo(page);
  assert(info.size >= 6, `raio ${info.size}`);
  // A 18 px, o toque erraria um ponto comum, cujo raio de captura é de 10 px.
  await page.mouse.move(info.left + 18, info.top);
  await page.mouse.down();
  const target = await boardPoint(page, -2, -2);
  await page.mouse.move(target.left, target.top, { steps: 5 });
  await page.mouse.up();
  const moved = await handleInfo(page);
  assert(moved.x < 0, `o toque ao lado não pegou o ponto: x = ${moved.x}`);
  await page.context().close();
});

await check('toque: o dedo fora dos pontos rola a página; sobre um ponto, arrasta só o ponto', async () => {
  const page = await open('modelos/multiplo-escalar.html', { width: 375, height: 667, touch: true });
  await appletReady(page);
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (x, y, dx, dy) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250);
  };
  await page.locator('.board').first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  const empty = await boardPoint(page, -3.5, -3);
  const scrollBefore = await page.evaluate(() => scrollY);
  await swipe(empty.left, empty.top, 0, -120);
  const scrollAfter = await page.evaluate(() => scrollY);
  assert(scrollAfter > scrollBefore + 40, `a página não rolou: ${scrollBefore} -> ${scrollAfter}`);

  await page.locator('.board').first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  const info = await handleInfo(page);
  const scrollOnPoint = await page.evaluate(() => scrollY);
  await swipe(info.left, info.top, -60, 60);
  // A rolagem é lida logo depois do gesto: handleInfo põe o board no meio da tela de
  // novo, e isso mexe nela.
  const scrollAfterDrag = await page.evaluate(() => scrollY);
  const moved = await handleInfo(page);
  assert(moved.x < info.x, `o ponto não se moveu: ${info.x} -> ${moved.x}`);
  assert(near(scrollAfterDrag, scrollOnPoint, 2), `a página rolou enquanto o ponto era arrastado: ${scrollOnPoint} -> ${scrollAfterDrag}`);
  await page.context().close();
});

// ---------- Vários boards e expressões ----------

console.log('\nVários quadros e expressões');

await check('mexer num quadro atualiza os outros e as expressões no texto', async () => {
  const page = await open('modelos/combinacao-linear.html');
  await appletReady(page);
  assert((await page.locator('.board svg').count()) >= 3, 'faltam quadros');
  const before = await liveText(page, 'answer');
  assert(before.includes('2\\vec{u}'), `resposta inicial: ${before}`);
  const tip = await handleInfo(page, 1);
  const target = await boardPoint(page, 0, 1.5);
  await page.mouse.move(tip.left, tip.top);
  await page.mouse.down();
  await page.mouse.move(target.left, target.top, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(150);
  const after = await liveText(page, 'answer');
  assert(after !== before, 'a resposta não mudou');
  await page.waitForTimeout(500);
  assert((await page.locator('.applet-status').textContent()).startsWith('No primeiro quadro'), 'descrição vazia');
  await page.context().close();
});

// O applet de teste das cores (color-models): três quadros com os mesmos dois vetores.
await check('mexer num quadro atualiza os outros e a descrição', async () => {
  const page = await open('modelos/teste-cores.html');
  await appletReady(page);
  assert((await page.locator('.board svg').count()) >= 3, 'faltam quadros');
  await page.waitForTimeout(500);
  const before = await page.locator('.applet-status').textContent();
  const tip = await handleInfo(page, 0);
  const target = await boardPoint(page, 2, 3);
  await page.mouse.move(tip.left, tip.top);
  await page.mouse.down();
  await page.mouse.move(target.left, target.top, { steps: 5 });
  await page.waitForTimeout(60);
  await page.mouse.move(target.left + 1, target.top);
  await page.waitForTimeout(60);
  await page.mouse.up();
  await page.waitForTimeout(150);
  const tips = await page.evaluate(() => [...window.bookApplets.values()][0].boards.map((board) => [board.handles[0].X(), board.handles[0].Y()]));
  assert(tips.length === 3 && tips.every(([x, y]) => near(x, 2) && near(y, 3)), `as pontas de u: ${JSON.stringify(tips)}`);
  await page.waitForTimeout(500);
  assert((await page.locator('.applet-status').textContent()) !== before, 'a descrição não acompanhou');
  await page.context().close();
});

await check('casos especiais: vetores múltiplos e vetor nulo dão a resposta decidida', async () => {
  const page = await open('modelos/combinacao-linear.html', { prefs: { fields: 'on' } });
  await appletReady(page);
  const set = async (name, value) => {
    const field = page.getByLabel(name, { exact: true });
    await field.fill(String(value));
    await field.press('Enter');
    await page.waitForTimeout(60);
  };
  // v vira um múltiplo de u, que vai de (-1.6, -1.1) a (0.4, -0.1): direção (2, 1).
  await set('x da origem de v', -1);
  await set('y da origem de v', -0.5);
  await set('x da ponta de v', 1);
  await set('y da ponta de v', 0.5);
  await page.waitForTimeout(150);
  assert((await liveText(page, 'answer')).includes('impossível'), `múltiplos: ${await liveText(page, 'answer')}`);
  await page.waitForTimeout(450);
  assert((await page.locator('.applet-status').textContent()).includes('decomposição impossível'), 'a descrição não acompanhou');

  // w na direção comum: infinitas decomposições.
  await set('x da origem de w', 0);
  await set('y da origem de w', 0);
  await set('x da ponta de w', 4);
  await set('y da ponta de w', 2);
  await page.waitForTimeout(150);
  assert((await liveText(page, 'answer')).includes('infinitas'), `na direção: ${await liveText(page, 'answer')}`);

  // u nulo: a resposta muda de novo, e nenhum número mente.
  await set('x da ponta de u', -1.6);
  await set('y da ponta de u', -1.1);
  await page.waitForTimeout(150);
  const answer = await liveText(page, 'answer');
  assert(!/NaN|Infinity/.test(answer), `número enganoso: ${answer}`);

  await page.getByRole('button', { name: 'Reiniciar todos os quadros', exact: true }).first().click();
  await page.waitForTimeout(200);
  assert((await liveText(page, 'answer')).includes('2\\vec{u}'), 'Reiniciar não voltou');
  await page.context().close();
});

await check('uma expressão fora do bloco, no meio de uma frase, acompanha o applet', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  assert((await liveText(page, 'a')) === '\\tfrac{3}{2}', `valor inicial: ${await liveText(page, 'a')}`);
  await page.locator('.control.slider input').fill('-1');
  await page.waitForTimeout(100);
  assert((await liveText(page, 'a')) === '-1', 'não acompanhou');
  const inside = await page.locator('.live[data-part="a"]').evaluate((el) => el.closest('.applet'));
  assert(inside === null, 'a expressão deveria estar fora do bloco');
  await page.context().close();
});

await check('o capítulo escolhe as partes: só o quadro, sem controles', async () => {
  const page = await open('modelos/arranjos.html');
  await mountAll(page);
  const block = page.locator('.applet[aria-label="Exemplo: só o quadro"]');
  await block.scrollIntoViewIfNeeded();
  assert((await block.locator('.board').count()) === 1, 'quadros demais');
  assert((await block.locator('input').count()) === 0, 'os controles apareceram');
  await page.context().close();
});

await check('controles presos ao quadro, embaixo ou ao lado, e soltos; do mesmo jeito depois de remontar o applet', async () => {
  // src/applet/applet.js: attachControls. O lugar de cada .controls, e as caixas.
  const read = (page) =>
    page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('.applet[data-applet]')].map((block) => {
          const controls = [...block.querySelectorAll('.controls')];
          const first = controls[0];
          const box = (element) => element.getBoundingClientRect().toJSON();
          const place = (element) => (element.parentElement === block ? 'solto' : element.parentElement.classList.contains('board-frame') ? 'preso' : element.parentElement.className || 'div');
          return [
            block.getAttribute('aria-label'),
            first && { places: controls.map(place).join(','), controls: box(first), frame: box(block.querySelector('.board-frame')), board: box(block.querySelector('.board')) },
          ];
        }),
      ),
    );
  for (const width of [1280, 390]) {
    const page = await open('modelos/arranjos.html', { width });
    await mountAll(page);
    const parts = await read(page);
    const show = (label) => `${label}: ${JSON.stringify(parts[label])}`;
    const below = parts['Exemplo: controles presos embaixo do quadro'];
    assert(below.places === 'preso' && near(below.controls.left, below.board.left, 1) && near(below.controls.width, below.frame.width, 1) && below.controls.top >= below.board.bottom, `${width} px, ${show('Exemplo: controles presos embaixo do quadro')}`);
    assert(parts['Exemplo: o caso mais simples'].places === 'preso', `${width} px: sem []{.controls} e com um quadro só, os controles não ficaram presos a ele`);
    const beside = parts['Exemplo: controles ao lado do quadro'];
    const side = width === 1280 ? beside.controls.left >= beside.board.right && beside.controls.top < beside.board.bottom : beside.controls.top >= beside.board.bottom && near(beside.controls.left, beside.board.left, 1);
    assert(beside.places === 'cols' && side, `${width} px, ${width === 1280 ? 'ao lado' : 'embaixo, sem espaço ao lado'}: ${show('Exemplo: controles ao lado do quadro')}`);
    assert(parts['Exemplo: controles soltos, comuns a dois quadros'].places === 'solto', `${width} px, ${show('Exemplo: controles soltos, comuns a dois quadros')}`);
    assert(parts['Exemplo: texto contornando o quadro'].places === 'solto', `${width} px: os controles depois do texto ficaram presos ao quadro`);

    // Uma preferência que remonta os applets não repete nem muda de lugar os controles.
    if (width === 1280) {
      await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
      await page.locator('input[data-pref="fields"]').check();
      await page.locator('.settings-close').click();
      await page.waitForTimeout(800);
      const after = await read(page);
      const places = (all) => Object.entries(all).map(([label, part]) => `${label}: ${part?.places}`).join('; ');
      assert(places(after) === places(parts), `depois de remontar: ${places(after)}`);
    }
    await page.context().close();
  }
});

await check('quadros com a mesma escala: um vetor tem o mesmo tamanho nos três quadros, em qualquer largura, depois de imprimir e depois de mudar a janela', async () => {
  // Em px por unidade; e cada quadro mostra pelo menos a região que o applet pediu.
  const scales = (page) =>
    page.evaluate(() =>
      [...window.bookApplets.values()][0].boards.map((board) => {
        const [xMin, yMax, xMax, yMin] = board.getBoundingBox();
        const [a, b, c, d] = board.region;
        const eps = 1e-9;
        return { unitX: board.unitX, unitY: board.unitY, shows: xMin <= a + eps && yMax >= b - eps && xMax >= c - eps && yMin <= d + eps };
      }),
    );
  const same = (list) => list.every((s) => near(s.unitX, list[0].unitX, 1e-6) && near(s.unitY, list[0].unitX, 1e-6));
  const units = (list) => list.map((s) => s.unitX.toFixed(1)).join(', ');
  for (const width of [375, 600, 1024, 1440]) {
    const page = await open('modelos/combinacao-linear.html', { width });
    await appletReady(page);
    let list = await scales(page);
    assert(list.length === 3 && same(list), `largura ${width}: ${units(list)} px por unidade`);
    assert(list.every((s) => s.shows), `largura ${width}: um quadro não mostra a região inteira`);
    // Imprimir, ou só abrir a prévia da impressão, faz o JSXGraph refazer cada board ao
    // entrar e ao sair; o JSXGraph 1.14.3 refaz a escala pela região guardada no board.
    await page.emulateMedia({ media: 'print' });
    await page.waitForTimeout(300);
    await page.emulateMedia({ media: 'screen' });
    await page.waitForTimeout(300);
    list = await scales(page);
    assert(same(list) && list.every((s) => s.shows), `largura ${width}, depois de imprimir: ${units(list)} px por unidade`);
    await page.setViewportSize({ width: width < 800 ? 1280 : 375, height: 900 });
    await page.waitForTimeout(300);
    list = await scales(page);
    assert(same(list) && list.every((s) => s.shows), `largura ${width}, depois de mudar a janela: ${units(list)} px por unidade`);
    assert(page.problems.length === 0, page.problems[0]);
    await page.context().close();
  }
});

await check('quadros de formatos diferentes no mesmo applet', async () => {
  const page = await open('modelos/seno-cosseno.html', { width: 1440 });
  await appletReady(page);
  const shape = (part) => page.locator(`.board[data-part="${part}"]`).evaluate((b) => b.getBoundingClientRect().width / b.getBoundingClientRect().height);
  assert(near(await shape('circle'), 1, 0.03), `círculo ${await shape('circle')}`);
  assert((await shape('graph')) > 2.5, `gráfico ${await shape('graph')}`);
  await page.context().close();
});

await check('a faixa aparece sozinha: nenhum campo de digitar por padrão; Reiniciar volta a faixa e a caixa', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  assert((await page.locator('.applet input[type="text"]').count()) === 0, 'há um campo de digitar sem o leitor pedir');
  assert((await page.locator('.applet .stepper').count()) === 0, 'campo com ▲ e ▼ sem o leitor pedir');
  const slider = page.locator('.control.slider input[type="range"]');
  await slider.fill('1');
  await page.locator('.control.checkbox input').check();
  await page.getByRole('button', { name: 'Reiniciar', exact: true }).click();
  assert(Number(await slider.inputValue()) === 1.5, 'Reiniciar não voltou a faixa');
  assert(!(await page.locator('.control.checkbox input').isChecked()), 'Reiniciar não voltou a caixa');
  await page.context().close();
});

await check('fields: cada faixa vira "a =" e um campo com ▲ e ▼, de acordo com ela', async () => {
  const page = await open('modelos/multiplo-escalar.html', { prefs: { fields: 'on' } });
  await appletReady(page);
  const slider = page.locator('.control.slider input[type="range"]');
  const field = page.getByRole('spinbutton', { name: 'Valor de a', exact: true });
  // O valor não aparece duas vezes: ao lado do slider, só "a =" e o campo.
  const readout = await page.locator('.control.slider .control-value annotation').textContent();
  assert(readout === 'a =', `ao lado da faixa: ${readout}`);
  await slider.fill('1');
  assert((await field.inputValue()) === '1', 'o campo não acompanhou a faixa');
  await field.fill('0,5');
  await field.press('Enter');
  assert(Number(await slider.inputValue()) === 0.5, 'a faixa não acompanhou o campo');
  await page.getByRole('button', { name: 'Aumentar a', exact: true }).click();
  assert(Number(await slider.inputValue()) === 0.6, `o triângulo ▲ levou a ${await slider.inputValue()}`);
  await page.getByRole('button', { name: 'Diminuir a', exact: true }).click();
  await page.getByRole('button', { name: 'Diminuir a', exact: true }).click();
  assert(Number(await slider.inputValue()) === 0.4, `o triângulo ▼ levou a ${await slider.inputValue()}`);
  await field.focus();
  await page.keyboard.press('ArrowUp');
  assert(Number(await slider.inputValue()) === 0.5, `a seta para cima levou a ${await slider.inputValue()}`);
  await field.fill('3/2');
  await field.press('Enter');
  assert(Number(await slider.inputValue()) === 1.5, `3/2 levou a ${await slider.inputValue()}`);
  await field.fill('9');
  await field.press('Enter');
  assert((await field.inputValue()) === '2', 'fora do intervalo');
  await field.fill('abc');
  await field.press('Enter');
  assert((await field.inputValue()) === '2', 'texto inválido não foi desfeito');
  await page.getByRole('button', { name: 'Reiniciar', exact: true }).click();
  assert((await field.inputValue()) === '1.5', 'Reiniciar não voltou o campo');
  await page.context().close();
});

await check('fields: o campo de uma faixa mostra o que o leitor vê (graus ou pi/6), e os coeficientes a e b também têm campo', async () => {
  const page = await open('modelos/seno-cosseno.html', { prefs: { fields: 'on' } });
  await appletReady(page);
  const angle = page.getByRole('spinbutton', { name: 'Valor de ângulo x', exact: true });
  assert((await angle.inputValue()) === '36°', `o campo mostra ${await angle.inputValue()}, e não 36°`);
  await angle.fill('90');
  await angle.press('Enter');
  await page.waitForTimeout(150);
  assert(/= 1$/.test(await liveText(page, 'sin')), `seno de 90°: ${await liveText(page, 'sin')}`);
  await page.getByRole('button', { name: 'Aumentar ângulo x', exact: true }).click();
  assert((await angle.inputValue()) === '105°', `o triângulo ▲ levou a ${await angle.inputValue()}`);
  // Em radianos, o campo escreve a fração de pi, e o leitor pode digitar uma.
  await page.getByRole('radio', { name: 'radianos' }).check();
  await page.waitForTimeout(100);
  assert((await angle.inputValue()) === '7π/12', `em radianos, o campo mostra ${await angle.inputValue()}`);
  await angle.fill('pi/6');
  await angle.press('Enter');
  await page.waitForTimeout(150);
  assert((await liveText(page, 'cos')) === '\\cos x = \\tfrac{\\sqrt{3}}{2}', `cosseno de pi/6: ${await liveText(page, 'cos')}`);
  await page.context().close();

  const other = await open('modelos/combinacao-linear.html', { prefs: { fields: 'on' } });
  await appletReady(other);
  const b = other.getByRole('spinbutton', { name: 'Valor de b', exact: true });
  await b.fill('2');
  await b.press('Enter');
  await other.waitForTimeout(150);
  assert((await liveText(other, 'sum')).includes('2\\vec{v}'), `a soma não acompanhou: ${await liveText(other, 'sum')}`);
  await other.context().close();
});

await check('a animação só começa a pedido, e para quando o estudante mexe', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  const slider = page.locator('.control.slider input');
  const initial = await slider.inputValue();
  await page.waitForTimeout(400);
  assert((await slider.inputValue()) === initial, 'mexeu sozinha');
  await page.getByRole('button', { name: 'Animar' }).click();
  await page.waitForTimeout(400);
  assert((await slider.inputValue()) !== initial, 'não animou');
  await page.getByRole('button', { name: 'Pausar' }).waitFor();
  await slider.fill('0');
  await page.waitForTimeout(300);
  assert(Number(await slider.inputValue()) === 0, 'continuou depois do estudante mexer');
  await page.getByRole('button', { name: 'Animar' }).waitFor();
  await page.context().close();
});

await check('com menos movimento, o botão avança em passos', async () => {
  const page = await open('modelos/multiplo-escalar.html', { prefs: { reduceMotion: 'on' } });
  await appletReady(page);
  const slider = page.locator('.control.slider input');
  const before = Number(await slider.inputValue());
  const button = page.getByRole('button', { name: 'Avançar' });
  await button.click();
  const first = Number(await slider.inputValue());
  assert(first !== before, 'não avançou');
  await page.waitForTimeout(300);
  assert(Number(await slider.inputValue()) === first, 'continuou se movendo');
  await page.context().close();
});

// ---------- Menu lateral e blocos ----------

console.log('\nMenu lateral e blocos');

await check('menu lateral: as seções de cada capítulo são subitens que se recolhem, e a coluna da direita saiu', async () => {
  const page = await open('modelos/capitulo.html', { width: 1440 });
  assert((await page.locator('#TOC').count()) === 0, 'a coluna "Neste capítulo" continua na página');

  const current = page.locator('#quarto-sidebar details[open]');
  assert((await current.count()) === 1, `${await current.count()} listas de seções abertas`);
  const links = current.locator('a');
  assert((await links.count()) === 6, `${await links.count()} seções do capítulo no menu, e ele tem 6`);

  // As seções de outro capítulo da mesma parte (Modelos) ficam fechadas até o leitor
  // pedir, também pelo teclado; as outras partes do menu ficam recolhidas. Pelo link do
  // capítulo, e não pelo texto: o item do Catálogo dos applets também tem uma seção com
  // "combinação linear" e outra com "múltiplo de um vetor".
  const chapter = (file) => page.locator(`a[href$="${file}"]`);
  const other = page.locator('#quarto-sidebar li.has-sections').filter({ has: chapter('modelos/formulas.html') });
  assert(!(await other.locator('details a').first().isVisible()), 'as seções de outro capítulo já estão abertas');
  await other.locator('summary').focus();
  await page.keyboard.press('Enter');
  assert(await other.locator('details a').first().isVisible(), 'o teclado não abre as seções de outro capítulo');
  assert((await other.locator('details a').first().getAttribute('href')).includes('formulas.html#'), 'a seção de outro capítulo não leva a ele');
  const plain = page.locator('#quarto-sidebar li.sidebar-item:not(.sidebar-item-section)').filter({ has: chapter('multiplo-escalar.html') });
  assert((await plain.locator('summary').count()) === 0, 'um capítulo sem seções tem a seta de abrir');

  // Escolher uma seção leva a ela, e o menu passa a marcá-la.
  await links.nth(2).click();
  await page.waitForTimeout(900);
  const state = await page.evaluate(() => ({ y: scrollY, active: document.querySelector('.sidebar-sections a.active')?.textContent, current: document.querySelectorAll('.sidebar-sections a[aria-current="location"]').length }));
  assert(state.y > 200, 'a página não foi até a seção');
  assert(/Exemplo e prática/.test(state.active ?? '') && state.current === 1, `seção marcada no menu: ${state.active}`);

  await page.context().close();
});

await check('página: o menu preso à esquerda, a coluna da direita com 240 px, e o menu recolhido leva o texto para o meio', async () => {
  // A margem do menu não cresce com a janela, e o texto fica no mesmo lugar.
  const places = [];
  for (const width of [1280, 1440, 1920]) {
    const page = await open('modelos/capitulo.html', { width });
    const sidebar = await page.locator('#quarto-sidebar').boundingBox();
    const text = await page.locator('main p').first().boundingBox();
    places.push({ width, menu: Math.round(sidebar.x), text: Math.round(text.x) });
    await page.context().close();
  }
  assert(places.every((p) => p.menu === places[0].menu && p.text === places[0].text && p.menu < 40), `menu e texto: ${JSON.stringify(places)}`);

  // A coluna da direita, com 240 px (margin-width em _quarto.yml), medida pelo applet
  // largo: ele passa do texto 1.5rem ($margin-gap em styles/page.scss) mais a coluna.
  const page = await open('modelos/arranjos.html', { width: 1440 });
  const applet = page.locator('.applet.column-page-right').first();
  const geometry = async () => ({
    applet: await applet.boundingBox(),
    text: await page.locator('#mais-largo-que-o-texto p').first().boundingBox(),
    sidebar: await page.locator('#quarto-sidebar').isVisible(),
  });
  const wide = await geometry();
  const beyond = wide.applet.x + wide.applet.width - (wide.text.x + wide.text.width);
  assert(near(beyond, 24 + 240, 2) && near(wide.applet.x, wide.text.x, 2), `applet largo: ${JSON.stringify(wide.applet)}, texto: ${JSON.stringify(wide.text)}`);

  // O ícone do menu o recolhe: o texto vai para o meio.
  const toggle = page.locator('#quarto-header .quarto-reader-toggle');
  assert((await toggle.getAttribute('aria-label')) === 'Recolher o sumário', `nome do ícone: ${await toggle.getAttribute('aria-label')}`);
  // Se a página tiver rolado, o cabeçalho do Quarto pode já ter se escondido (rola-se para
  // baixo e ele sobe, e a rolagem suave acaba depois do comando): um clique em um botão fora
  // da tela espera os 30 s e falha, ao acaso. Voltar ao topo o mostra, e a conta é só de x.
  const showHeader = () => page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await showHeader();
  await toggle.click();
  await page.waitForTimeout(400);
  const collapsed = await geometry();
  const [left, right] = [collapsed.text.x, 1440 - (collapsed.text.x + collapsed.text.width)];
  assert(!collapsed.sidebar && Math.abs(left - right) < 60, `recolhido: menu ${collapsed.sidebar}, ${Math.round(left)} px à esquerda e ${Math.round(right)} px à direita`);
  assert((await page.locator('#quarto-sidebarnav-toggle:visible').count()) === 0, 'sobrou o título do capítulo no lugar do menu');
  assert((await toggle.getAttribute('aria-label')) === 'Mostrar o sumário', 'o ícone não diz que o menu volta');
  // A escolha vale depois de recarregar, sem piscar: o <html> já chega marcado.
  await page.reload();
  assert((await page.evaluate(() => document.documentElement.dataset.reader)) === 'on', 'recarregada, a página esqueceu o menu recolhido');
  await showHeader();
  await page.locator('#quarto-header .quarto-reader-toggle').click();
  await page.waitForTimeout(400);
  assert(await page.locator('#quarto-sidebar').isVisible(), 'o menu não voltou');
  await page.context().close();
});

await check('cabeçalho: o ícone do menu, o título, a lupa e o ícone de acessibilidade, a lupa e o ícone à mesma distância', async () => {
  const page = await open('modelos/capitulo.html', { width: 1440 });
  await page.waitForTimeout(300);
  const at = await page.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    return {
      toggle: box('#quarto-header .quarto-reader-toggle .bi'),
      title: box('#quarto-header .navbar-title'),
      search: box('#quarto-header .aa-DetachedSearchButtonIcon svg'),
      access: box('#quarto-header .nav-link .bi-universal-access'),
      text: getComputedStyle(document.querySelector('#quarto-header .nav-link .menu-text')).clipPath,
    };
  });
  assert(at.toggle.right < at.title.left && at.title.right < at.search.left && at.search.right < at.access.left, `ordem: ${JSON.stringify(at)}`);
  const [first, second] = [at.search.left - at.title.right, at.access.left - at.search.right];
  assert(Math.abs(first - second) <= 6 && second < 40, `distâncias: título-lupa ${Math.round(first)} px, lupa-ícone ${Math.round(second)} px`);
  assert(at.text.includes('inset'), 'o texto "Acessibilidade" continua à vista');
  await page.context().close();
});

await check('cabeçalho: o leitor de tela ouve "Acessibilidade" uma vez só, no ícone de acessibilidade', async () => {
  const page = await open('index.html');
  // O nome que o leitor de tela recebe, pela árvore de acessibilidade do navegador.
  const tree = await page.locator('#quarto-header .navbar-nav').ariaSnapshot();
  assert(/button "Acessibilidade"/.test(tree) && !/Acessibilidade Acessibilidade/.test(tree), tree);
  await page.context().close();
});

await check('a busca, com resultados, não baixa a fonte inteira de ícones', async () => {
  // Cada resultado tem um ícone (bi-file-richtext, U+f3b1); um ícone fora do recorte de
  // vendor/icons/ faz o navegador baixar a fonte inteira (176 KB), sem erro nem aviso. O
  // endereço dela termina num ?hash.
  const page = await open('modelos/capitulo.html');
  await page.locator('#quarto-header .aa-DetachedSearchButton').first().click();
  await page.locator('.aa-Input').fill('vetor');
  await page.locator('.aa-Item').first().waitFor();
  await page.waitForTimeout(300);
  assert((await page.locator('.aa-Item').count()) > 0, 'a busca não achou nada');
  const fonts = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((name) => /bootstrap-icons\.woff2?(?:\?|$)/.test(name)));
  assert(fonts.length === 0, `baixou a fonte inteira: ${fonts.join(', ')}`);
  await page.context().close();
});

await check('menu lateral, no celular: escolhida uma seção, o menu se fecha', async () => {
  const page = await open('modelos/capitulo.html', { width: 375, height: 667, touch: true });
  await page.locator('.quarto-btn-toggle').click();
  await page.waitForTimeout(500);
  const link = page.locator('#quarto-sidebar details[open] a').nth(3);
  assert(await link.isVisible(), 'o menu aberto não mostra as seções');
  await link.click();
  await page.waitForTimeout(900);
  assert(!(await page.locator('#quarto-sidebar').evaluate((el) => el.classList.contains('show'))), 'o menu continuou cobrindo a página');
  assert((await page.evaluate(() => scrollY)) > 200, 'a página não foi até a seção');
  await page.context().close();
});

await check('dicas e soluções em abas: tudo fechado; abrir uma fecha as outras; um segundo toque recolhe', async () => {
  const page = await open('modelos/capitulo.html');
  const group = page.locator('.reveals').nth(2);
  await group.scrollIntoViewIfNeeded();
  const tabs = group.locator('.reveal-tab');
  const names = await tabs.allTextContents();
  assert(names.join('|') === 'Dica 1|Solução 1|Dica 2|Solução 2', `abas: ${names.join('|')}`);
  assert((await page.locator('.reveal-panel:visible').count()) === 0, 'alguma dica ou solução já está à vista');
  const closed = await group.boundingBox();
  assert(closed.height < 50, `quatro partes fechadas ocupam ${Math.round(closed.height)} px, mais de uma linha`);

  // Pelo teclado. Duas dicas para a mesma solução: uma sanfona dentro da aba.
  await tabs.nth(0).focus();
  await page.keyboard.press('Enter');
  const shown = group.locator('.reveal-panel:visible');
  assert((await shown.count()) === 1 && (await tabs.nth(0).getAttribute('aria-expanded')) === 'true', 'a aba não abriu pelo teclado');
  const inner = await shown.locator('details > summary').allTextContents();
  assert(inner.join('|') === 'Dica 1a|Dica 1b', `dicas dentro da aba: ${inner.join('|')}`);
  assert(!(await shown.locator('details').first().evaluate((el) => el.open)), 'a primeira dica já veio aberta');

  await tabs.nth(1).click();
  assert((await shown.count()) === 1 && (await shown.textContent()).includes('A primeira solução'), 'abrir a solução não fechou a dica');
  assert((await tabs.nth(0).getAttribute('aria-expanded')) === 'false', 'a aba fechada continua marcada como aberta');
  await tabs.nth(1).click();
  assert((await shown.count()) === 0, 'o segundo toque não recolheu a aba');

  // Uma dica só: o texto dela aparece direto na aba.
  const single = page.locator('.reveals').nth(0);
  await single.locator('.reveal-tab').click();
  assert((await single.locator('.reveal-panel:visible details').count()) === 0, 'uma dica só virou sanfona');
  assert((await single.locator('.reveal-panel:visible').textContent()).includes('Uma pista'), 'a dica não aparece');
  assert(page.problems.length === 0, page.problems[0]);
  await page.context().close();
});

await check('dicas e soluções: as outras formas (em linha, uma a uma, sanfona) saem do mesmo texto', async () => {
  const page = await open('modelos/blocos.html');
  assert(await page.locator('.reveals').nth(1).evaluate((el) => el.classList.contains('inline')), 'a forma em linha não foi aplicada');

  // Uma a uma: a segunda dica só depois que o leitor pede, e ela recebe o foco.
  const steps = page.locator('.reveals').nth(2);
  await steps.scrollIntoViewIfNeeded();
  await steps.locator('.reveal-tab').first().click();
  const hints = steps.locator('.reveal-panel:visible .reveal-step');
  assert((await hints.count()) === 2 && (await hints.nth(0).isVisible()) && !(await hints.nth(1).isVisible()), 'a segunda dica já está à vista');
  const more = steps.locator('.reveal-next');
  assert((await more.textContent()).includes('2 de 2'), `botão: ${await more.textContent()}`);
  await more.click();
  assert(await hints.nth(1).isVisible(), 'a segunda dica não apareceu');
  assert((await more.count()) === 0, 'o botão continua, sem mais dicas');
  assert(await hints.nth(1).evaluate((el) => el === document.activeElement), 'a dica nova não recebeu o foco');

  // Sanfona: o <details> do navegador; abrir um fecha os outros do grupo.
  // Os quatro itens do grupo têm o mesmo `name`; as duas dicas ficam dentro do primeiro.
  const accordion = page.locator('#exr-modelo-blocos-sanfona details.reveal[name]');
  assert((await accordion.count()) === 4, `${await accordion.count()} itens na sanfona`);
  assert((await accordion.nth(0).locator('details.reveal').count()) === 2, 'as duas dicas não estão dentro do primeiro item');
  await accordion.nth(0).locator(':scope > summary').click();
  await accordion.nth(1).locator(':scope > summary').click();
  assert(!(await accordion.nth(0).evaluate((el) => el.open)) && (await accordion.nth(1).evaluate((el) => el.open)), 'abrir um item não fechou o outro');
  await page.context().close();
});

await check('menos blocos: o bloco .note, com o título que o trecho pede; o rótulo acima do texto ou na linha dele; o objetivo em duas partes', async () => {
  const page = await open('modelos/blocos.html', { width: 1440 });
  // A forma do livro (block-labels: above): o rótulo numa linha só dele, com a primeira
  // letra maior; também o título de um enunciado do Quarto.
  const labels = await page.locator('.note .block-label').evaluateAll((list) => list.slice(0, 2).map((el) => [el.textContent, getComputedStyle(el).display, el.parentElement.textContent.trim() === el.textContent]));
  assert(JSON.stringify(labels) === JSON.stringify([['Cuidado', 'block', true], ['Observação', 'block', true]]), `rótulos acima: ${JSON.stringify(labels)}`);
  const letter = await page.locator('.note .block-label').first().evaluate((el) => parseFloat(getComputedStyle(el, '::first-letter').fontSize) / parseFloat(getComputedStyle(el).fontSize));
  assert(Math.abs(letter - 1.2) < 0.01, `a primeira letra do rótulo tem ${letter} vezes o tamanho das outras`);
  const title = await page.locator('.theorem:not(.run-in) .theorem-title').first().evaluate((el) => getComputedStyle(el).display);
  assert(title === 'block', `o título do enunciado tem display ${title}`);
  // O objetivo em duas partes lado a lado, cada uma com o seu título: o que vem depois
  // de "Antes de começar:" fica na segunda, sem a frase.
  const parts = await page.locator('.objective').first().locator(':scope > .objective-part').evaluateAll((list) => list.map((el) => {
    const box = el.getBoundingClientRect();
    return [el.querySelector('.block-label').textContent, el.textContent.includes('Antes de começar'), Math.round(box.top), getComputedStyle(el.querySelector('.block-label'), '::first-letter').fontSize === getComputedStyle(el.querySelector('.block-label')).fontSize];
  }));
  assert(parts.length === 2 && parts[0][0] === 'Objetivo' && parts[1][0] === 'Pré-Requisitos' && !parts[0][1] && !parts[1][1], `partes do objetivo: ${JSON.stringify(parts)}`);
  assert(Math.abs(parts[0][2] - parts[1][2]) <= 1, `as duas partes não estão lado a lado: ${JSON.stringify(parts)}`);
  assert(parts[0][3] && parts[1][3], 'no título das partes do objetivo, a primeira letra não é do tamanho das outras');
  // Com block-labels="run-in" num bloco em volta, a forma de antes: o rótulo na linha
  // do texto e o objetivo num bloco só, com a frase à vista.
  const inline = await page.locator('#rotulo-na-linha').evaluate((section) => [...section.querySelectorAll('.block-label, .theorem-title')].map((el) => [el.textContent.replace(/\d+\.\d+/, 'n'), getComputedStyle(el).display, el.parentElement.textContent.length > 40]));
  assert(JSON.stringify(inline) === JSON.stringify([['Objetivo.', 'inline', true], ['Definição n', 'inline', true], ['Cuidado.', 'inline', true]]), `rótulos na linha do texto: ${JSON.stringify(inline)}`);
  assert(await page.locator('#rotulo-na-linha .objective').evaluate((el) => !el.querySelector('.objective-part') && el.textContent.includes('Antes de começar:')), 'com run-in, o objetivo não ficou num bloco só');
  await page.context().close();
});

// ---------- Interação ----------

console.log('\nInteração');

const applet = (name) => `.applet[data-applet="${name}"]`;

await check('botões com ícones: sem texto, com nome; Reiniciar e Acessibilidade logo acima do quadro, nessa ordem', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  for (const name of ['Animar', 'Reiniciar', 'Opções de acessibilidade']) {
    const button = page.locator('.applet').getByRole('button', { name, exact: true });
    assert((await button.count()) === 1, `${await button.count()} botões "${name}"`);
    assert((await button.textContent()).trim() === '', `o botão "${name}" tem texto à vista`);
    assert((await button.getAttribute('title')) === name, `o botão "${name}" não diz o nome ao cursor`);
    const box = await button.boundingBox();
    assert(box.width >= 24 && box.height >= 24, `o botão "${name}" tem ${box.width}x${box.height} px`);
  }
  const place = await page.evaluate(() => {
    const board = document.querySelector('.board').getBoundingClientRect();
    const tools = document.querySelector('.board-tools');
    const names = [...tools.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'));
    const box = tools.getBoundingClientRect();
    return { names, gap: board.top - box.bottom, right: Math.abs(box.right - board.right), sibling: tools.nextElementSibling?.classList.contains('board') };
  });
  assert(place.names.join('|') === 'Reiniciar|Opções de acessibilidade', `ordem: ${place.names.join(', ')}`);
  assert(place.sibling && place.gap >= 0 && place.gap < 8 && place.right < 2, `os botões não estão logo acima do quadro: ${JSON.stringify(place)}`);
  // Também num applet sem controles.
  const lab = await open('modelos/arranjos.html');
  const bare = lab.locator('.applet[aria-label="Exemplo: só o quadro"]');
  await appletReady(lab, '.applet[aria-label="Exemplo: só o quadro"]');
  assert((await bare.locator('.board-tools button').count()) === 2, 'um applet sem controles ficou sem os dois botões');
  await lab.context().close();
  await page.context().close();
});

await check('reiniciar em cada quadro: num applet de vários quadros, o botão de qualquer quadro reinicia todos', async () => {
  const page = await open('modelos/combinacao-linear.html');
  await appletReady(page);
  const buttons = page.getByRole('button', { name: 'Reiniciar todos os quadros', exact: true });
  assert((await buttons.count()) === 3, `${await buttons.count()} botões para 3 quadros`);
  await page.locator('.control.slider input').first().fill('0.5');
  await page.evaluate(() => {
    const { boards } = [...window.bookApplets.values()][0];
    boards[0].handles[1].setPositionDirectly(1, [1, 1]);
    boards[2].handles[1].setPositionDirectly(1, [3, -2]);
    boards[0].update();
  });
  await page.waitForTimeout(150);
  assert(!(await liveText(page, 'answer')).includes('2\\vec{u} + \\vec{v}'), 'os quadros não mudaram antes do reinício');
  await buttons.nth(2).click();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => {
    const { boards } = [...window.bookApplets.values()][0];
    return boards.flatMap((board) => board.handles.map((handle) => Math.abs(handle.X() - handle.start[0]) + Math.abs(handle.Y() - handle.start[1])));
  });
  assert(after.every((distance) => distance < 1e-9), 'um ponto não voltou ao início');
  assert(Number(await page.locator('.control.slider input').first().inputValue()) === 1.5, 'a faixa não voltou');
  assert((await liveText(page, 'answer')).includes('2\\vec{u}'), 'a resposta não voltou');
  assert((await page.getByRole('button', { name: 'Opções de acessibilidade', exact: true }).count()) === 3, 'falta o ícone de acessibilidade em algum quadro');
  // O botão fica fora do desenho: nada se esconde atrás dele.
  const outside = await page.evaluate(() => [...document.querySelectorAll('.board-tools')].every((tools) => !tools.closest('.board')));
  assert(outside, 'um botão ficou dentro do quadro');
  await page.context().close();
});

await check('reiniciar em cada quadro: com "tocar e destino", o botão não é tomado por um toque no plano', async () => {
  const page = await open('modelos/combinacao-linear.html', { prefs: { tapMove: 'on' } });
  await appletReady(page);
  const start = await handleInfo(page, 1);
  await page.mouse.click(start.left, start.top);
  assert((await page.locator('.applet-hint').textContent()).includes('escolhido'), 'não escolheu o ponto');
  await page.locator('.board-tools .applet-reset').first().click();
  await page.waitForTimeout(150);
  const after = await handleInfo(page, 1);
  assert(near(after.x, start.x) && near(after.y, start.y), `o ponto escolhido foi para (${after.x}, ${after.y}), sob o botão`);
  await page.context().close();
});

// O vetor u de Interação (o drag-figures): as pontas, e o meio da seta na tela.
const handleVector = (page) =>
  page.evaluate((selector) => {
    const board = window.bookApplets.get(document.querySelector(selector)).boards[0];
    const [origin, tip] = board.handles;
    const box = board.containerObj.getBoundingClientRect();
    const middle = (i) => (origin.coords.scrCoords[i] + tip.coords.scrCoords[i]) / 2;
    return { origin: [origin.X(), origin.Y()], tip: [tip.X(), tip.Y()], direction: [tip.X() - origin.X(), tip.Y() - origin.Y()], left: box.left + middle(1), top: box.top + middle(2), xMin: board.getBoundingBox()[0] };
  }, applet('autoria/drag-figures'));

const dragBy = async (page, from, dx, dy, steps = 8) => {
  await page.mouse.move(from.left, from.top);
  await page.mouse.down();
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(from.left + (dx * i) / steps, from.top + (dy * i) / steps);
    await page.waitForTimeout(20);
  }
  await page.waitForTimeout(40);
  await page.mouse.move(from.left + dx + 1, from.top + dy);
  await page.waitForTimeout(40);
  await page.mouse.up();
};

await check('figura inteira: arrastar pela seta muda o vetor de lugar sem mudá-lo; contra a borda, ele para inteiro', async () => {
  const page = await open('modelos/interacao.html');
  await appletReady(page, applet('autoria/drag-figures'));
  await page.locator(`${applet('autoria/drag-figures')} .board`).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  const before = await handleVector(page);
  await dragBy(page, before, 70, -30);
  const moved = await handleVector(page);
  assert(moved.origin[0] > before.origin[0] + 1 && moved.origin[1] > before.origin[1] + 0.3, `a origem foi de (${before.origin}) para (${moved.origin})`);
  assert(near(moved.direction[0], before.direction[0], 1e-6) && near(moved.direction[1], before.direction[1], 1e-6), `o vetor mudou: (${before.direction}) -> (${moved.direction})`);

  // Para a esquerda, em passos pequenos: a origem chega à borda antes do cursor.
  await dragBy(page, moved, -140, 0, 20);
  const pushed = await handleVector(page);
  assert(near(pushed.origin[0], pushed.xMin, 0.02), `a origem ficou em x = ${pushed.origin[0]}, e a borda é ${pushed.xMin}`);
  assert(near(pushed.direction[0], before.direction[0], 1e-6) && near(pushed.direction[1], before.direction[1], 1e-6), `na borda o vetor se deformou: (${pushed.direction})`);

  // Pela ponta, o vetor muda.
  const byTip = await page.evaluate((selector) => {
    const board = window.bookApplets.get(document.querySelector(selector)).boards[0];
    const box = board.containerObj.getBoundingClientRect();
    return { left: box.left + board.handles[1].coords.scrCoords[1], top: box.top + board.handles[1].coords.scrCoords[2] };
  }, applet('autoria/drag-figures'));
  await dragBy(page, byTip, 30, 30);
  const reshaped = await handleVector(page);
  assert(!near(reshaped.direction[0], before.direction[0], 0.2) || !near(reshaped.direction[1], before.direction[1], 0.2), 'arrastar pela ponta não mudou o vetor');
  assert(near(reshaped.origin[0], pushed.origin[0], 1e-6), 'arrastar pela ponta moveu a origem');
  assert(page.problems.length === 0, page.problems[0]);
  await page.context().close();
});

await check('figura inteira: o teclado chega à figura e a move; o triângulo se arrasta pelo meio; Reiniciar volta tudo', async () => {
  const page = await open('modelos/interacao.html');
  await appletReady(page, applet('autoria/drag-figures'));
  await page.locator(`${applet('autoria/drag-figures')} .board`).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  const focused = await page.evaluate((selector) => {
    const board = window.bookApplets.get(document.querySelector(selector)).boards[0];
    const arrow = board.objectsList.find((object) => object.elType === 'arrow' && object.evalVisProp('fixed') === false);
    arrow.rendNode.focus();
    return { label: arrow.rendNode.getAttribute('aria-label'), hasFocus: document.activeElement === arrow.rendNode };
  }, applet('autoria/drag-figures'));
  assert(focused.hasFocus, 'a seta não recebe o foco do teclado');
  assert(focused.label.startsWith('vetor u.'), `nome lido: ${focused.label}`);
  const before = await handleVector(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowUp');
  await page.waitForTimeout(100);
  const after = await handleVector(page);
  assert(after.origin[0] > before.origin[0] && after.origin[1] > before.origin[1], `as setas não moveram a figura: (${before.origin}) -> (${after.origin})`);
  assert(near(after.direction[0], before.direction[0], 1e-6) && near(after.direction[1], before.direction[1], 1e-6), 'as setas mudaram o vetor');

  const triangle = () =>
    page.evaluate((selector) => {
      const board = window.bookApplets.get(document.querySelector(selector)).boards[1];
      const box = board.containerObj.getBoundingClientRect();
      const screen = board.handles.map((handle) => handle.coords.scrCoords);
      return {
        points: board.handles.map((handle) => [handle.X(), handle.Y()]),
        left: box.left + screen.reduce((sum, p) => sum + p[1], 0) / 3,
        top: box.top + screen.reduce((sum, p) => sum + p[2], 0) / 3,
      };
    }, applet('autoria/drag-figures'));
  const t0 = await triangle();
  await dragBy(page, t0, 50, 15);
  const t1 = await triangle();
  const shifts = t1.points.map((point, i) => [point[0] - t0.points[i][0], point[1] - t0.points[i][1]]);
  assert(shifts[0][0] > 0.5, `o triângulo não se moveu: ${JSON.stringify(shifts[0])}`);
  assert(shifts.every((shift) => near(shift[0], shifts[0][0], 1e-6) && near(shift[1], shifts[0][1], 1e-6)), 'os vértices não se moveram juntos');

  await page.locator(`${applet('autoria/drag-figures')} .board-tools .applet-reset`).first().click();
  await page.waitForTimeout(150);
  const reset = await handleVector(page);
  assert(near(reset.origin[0], 0) && near(reset.origin[1], 0.5) && near((await triangle()).points[0][0], 0.5), 'Reiniciar não devolveu as figuras ao início');
  await page.context().close();
});

await check('animação: enquanto ela roda, os números têm largura fixa e mudam poucas vezes; parada, voltam ao normal', async () => {
  const page = await open('modelos/interacao.html');
  const selector = applet('autoria/steady-numbers');
  await appletReady(page, selector);
  const read = () =>
    page.evaluate((s) => {
      const block = document.querySelector(s);
      const inline = block.querySelector('span.live');
      const tex = (el) => el.textContent.replace(/\\rule\[[^\]]*\]\{0em\}\{[^}]*\}$/, '');
      return { point: tex(block.querySelector('div.live annotation')), steady: inline.classList.contains('is-steady'), held: inline.style.minWidth, readout: tex(block.querySelector('.control-value annotation')) };
    }, selector);
  const still = await read();
  assert(!still.point.includes('phantom') && !still.steady && still.held === '', `parado: ${JSON.stringify(still)}`);

  await page.locator(selector).getByRole('button', { name: 'Animar', exact: true }).click();
  await page.waitForTimeout(700);
  const moving = await read();
  assert(/\(\\phantom\{-\}\d\.\d\d|\(-\d\.\d\d/.test(moving.point), `animando, o número não tem casas fixas e lugar do sinal: ${moving.point}`);
  assert(moving.steady && parseFloat(moving.held) > 50, `animando, a caixa da expressão não foi segurada: ${JSON.stringify(moving)}`);
  assert(/\d\.\d\d$/.test(moving.readout), `animando, o valor da faixa: ${moving.readout}`);
  const changes = await page.evaluate(async (s) => {
    let count = 0;
    const observer = new MutationObserver(() => count++);
    observer.observe(document.querySelector(`${s} div.live`), { childList: true, subtree: true });
    await new Promise((resolve) => setTimeout(resolve, 1000));
    observer.disconnect();
    return count;
  }, selector);
  assert(changes >= 4 && changes <= 10, `a expressão foi escrita ${changes} vezes num segundo`);

  await page.locator(selector).getByRole('button', { name: 'Pausar', exact: true }).click();
  await page.waitForTimeout(300);
  const paused = await read();
  assert(!paused.point.includes('phantom') && !paused.steady && paused.held === '', `pausado: ${JSON.stringify(paused)}`);

  // Sem a estabilização, para comparar: a escrita comum, a cada frame.
  await page.locator(`${selector} .control.checkbox input`).uncheck();
  await page.locator(selector).getByRole('button', { name: 'Animar', exact: true }).click();
  await page.waitForTimeout(400);
  const raw = await read();
  assert(!raw.point.includes('phantom') && !raw.steady, `sem estabilizar: ${JSON.stringify(raw)}`);
  assert(page.problems.length === 0, page.problems[0]);
  await page.context().close();
});

await check('arraste: enquanto o leitor mexe, a expressão acompanha sem empurrar a frase; parado, volta ao tamanho', async () => {
  const page = await open('modelos/interacao.html');
  const selector = applet('autoria/steady-numbers');
  await appletReady(page, selector);
  const read = () =>
    page.evaluate((s) => {
      const block = document.querySelector(s);
      const inline = block.querySelector('span.live');
      const readout = block.querySelector('.control-value');
      return {
        point: inline.querySelector('annotation').textContent.replace(/\\rule\[[^\]]*\]\{0em\}\{[^}]*\}$/, ''),
        steady: inline.classList.contains('is-steady'),
        held: inline.style.minWidth,
        width: inline.getBoundingClientRect().width,
        readoutHeld: readout.style.minWidth,
      };
    }, selector);
  await page.waitForTimeout(700);
  const box = await page.locator(`${selector} input[type="range"]`).boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 0.1 * box.width, y);
  await page.mouse.down();
  const seen = [];
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(box.x + (0.1 + 0.1 * i) * box.width, y, { steps: 3 });
    await page.waitForTimeout(60);
    seen.push(await read());
  }
  assert(seen.every((s) => s.steady && s.held !== ''), `arrastando, a caixa não foi segurada: ${JSON.stringify(seen.at(-1))}`);
  assert(seen.every((s, i) => i === 0 || s.width >= seen[i - 1].width - 0.5), `arrastando, a expressão encolheu: ${seen.map((s) => s.width.toFixed(1)).join(', ')}`);
  assert(new Set(seen.map((s) => s.point)).size >= 4, `arrastando, a expressão não acompanhou a figura: ${seen.map((s) => s.point).join(' | ')}`);
  assert(!seen.some((s) => s.point.includes('phantom')), `arrastando, a escrita mudou: ${seen.at(-1).point}`);
  assert(seen.at(-1).readoutHeld !== '', 'arrastando, o valor ao lado da faixa não foi segurado');

  await page.mouse.up();
  await page.waitForTimeout(250);
  assert((await read()).steady, 'logo depois de soltar, a caixa já voltou ao tamanho');
  await page.waitForTimeout(700);
  const settled = await read();
  assert(!settled.steady && settled.held === '' && settled.readoutHeld === '', `parado, a caixa continuou segura: ${JSON.stringify(settled)}`);
  assert(page.problems.length === 0, page.problems[0]);
  await page.context().close();
});

await check('valores exatos: raiz, fração ou inteiro quando as coordenadas permitem; decimal com ≈ quando não', async () => {
  const page = await open('modelos/interacao.html');
  const selector = applet('autoria/exact-values');
  await appletReady(page, selector);
  const at = (x, y) =>
    page.evaluate(async ([s, px, py]) => {
      const board = window.bookApplets.get(document.querySelector(s)).boards[0];
      if (px !== undefined) {
        board.handles[0].setPositionDirectly(1, [px, py]);
        board.update();
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      const block = document.querySelector(s);
      const tex = (name) => block.querySelector(`.live[data-part="${name}"] annotation`).textContent.replace(/\\rule\[[^\]]*\]\{0em\}\{[^}]*\}$/, '');
      return { norm: tex('norm'), unit: tex('unit'), vector: tex('vector') };
    }, [selector, x, y]);

  const cases = [
    [undefined, undefined, '= \\sqrt{2}', '\\tfrac{\\sqrt{2}}{2}'],
    [1.5, 2, '= \\tfrac{5}{2}', '\\tfrac{3}{5}'],
    [0.5, 0.5, '= \\tfrac{\\sqrt{2}}{2}', '\\tfrac{\\sqrt{2}}{2}'],
    [1.5, -1, '= \\tfrac{\\sqrt{13}}{2}', '\\tfrac{3\\sqrt{13}}{13}'],
    [2, 0, '= 2', '1'],
    [0, 0, '= 0', 'não existe'],
  ];
  for (const [x, y, norm, unit] of cases) {
    const shown = await at(x, y);
    assert(shown.norm.endsWith(norm), `u = (${x}, ${y}): norma ${shown.norm}`);
    assert(shown.unit.includes(unit), `u = (${x}, ${y}): unitário ${shown.unit}`);
    assert(!/NaN|Infinity/.test(shown.norm + shown.unit), `u = (${x}, ${y}): número enganoso`);
    assert(!/\\frac\{/.test(shown.norm + shown.unit), `u = (${x}, ${y}): fração grande (\\frac), e não \\tfrac`);
  }
  // A malha dos décimos: os números dela saem como fração, também dentro da raiz.
  const tenths = await at(0.5, 1.5);
  assert(tenths.vector === '\\vec{u} = \\left(\\tfrac{1}{2},\\,\\tfrac{3}{2}\\right)', `u na malha: ${tenths.vector}`);
  assert(tenths.norm.includes('\\left(\\tfrac{1}{2}\\right)^{2}'), `dentro da raiz: ${tenths.norm}`);
  // Com a ponta solta, as coordenadas são decimais quaisquer: valor aproximado.
  await page.locator(`${selector} .control.checkbox input`).uncheck();
  const loose = await at(1.234, -0.777);
  assert(loose.norm.endsWith('\\approx 1.46'), `ponta solta: ${loose.norm}`);
  await page.context().close();
});

await check('expressões sem pular: a linha não muda de altura quando um número vira fração ou raiz', async () => {
  const page = await open('modelos/interacao.html');
  const selector = applet('autoria/exact-values');
  await appletReady(page, selector);
  // O parágrafo depois de [norm] e o depois do applet não podem subir e descer.
  const tops = (x, y) =>
    page.evaluate(async ([s, px, py]) => {
      const block = document.querySelector(s);
      const board = window.bookApplets.get(block).boards[0];
      board.handles[0].setPositionDirectly(1, [px, py]);
      board.update();
      await new Promise((resolve) => setTimeout(resolve, 150));
      const text = [...block.querySelectorAll('p')].find((el) => el.textContent.includes('vetor unitário'));
      return [text.getBoundingClientRect().top - block.getBoundingClientRect().top, block.getBoundingClientRect().height];
    }, [selector, x, y]);
  const positions = [[2, 0], [0.5, 1.5], [1, -1], [0.3, 0.7], [2, 0], [3, 1]];
  const first = [];
  for (const [x, y] of positions) first.push(await tops(x, y));
  const again = [];
  for (const [x, y] of positions) again.push(await tops(x, y));
  // Na primeira volta, no máximo um pulo pequeno; depois, nenhum.
  const spread = (list, i) => Math.max(...list.map((v) => v[i])) - Math.min(...list.map((v) => v[i]));
  assert(spread(first, 0) <= 4, `na primeira volta, o texto andou ${spread(first, 0).toFixed(1)} px`);
  assert(spread(again, 0) <= 0.5 && spread(again, 1) <= 0.5, `depois, o texto andou ${spread(again, 0).toFixed(1)} px e o applet mudou ${spread(again, 1).toFixed(1)} px de altura`);
  await page.context().close();
});

await check('números: a malha dos décimos em fração, \\tfrac, e a·u com o vetor pelo nome', async () => {
  const page = await open('modelos/multiplo-escalar.html');
  await appletReady(page);
  const slider = page.locator('.control.slider input[type="range"]');
  assert((await liveText(page, 'product')) === 'a\\vec{u} = \\tfrac{3}{2}\\vec{u} = \\left(3,\\,\\tfrac{3}{2}\\right)', `a·u: ${await liveText(page, 'product')}`);
  await slider.fill('1');
  await page.waitForTimeout(100);
  assert((await liveText(page, 'product')) === 'a\\vec{u} = \\vec{u} = (2,\\,1)', `com a = 1: ${await liveText(page, 'product')}`);
  await slider.fill('0');
  await page.waitForTimeout(100);
  assert((await liveText(page, 'product')).startsWith('a\\vec{u} = 0\\vec{u} = '), `com a = 0: ${await liveText(page, 'product')}`);
  await slider.fill('-0.3');
  await page.waitForTimeout(100);
  assert((await liveText(page, 'product')).startsWith('a\\vec{u} = -\\tfrac{3}{10}\\vec{u}'), `com a = -0.3: ${await liveText(page, 'product')}`);
  // O leitor de tela continua ouvindo o decimal.
  await page.waitForTimeout(450);
  assert((await page.locator('.applet-status').textContent()).includes('a = -0.3'), 'a descrição deixou de ser decimal');
  await page.context().close();

  // A malha padrão: um ponto livre se prende aos décimos.
  const lab = await open('modelos/interacao.html');
  await appletReady(lab, applet('autoria/drag-figures'));
  const c = await lab.evaluate(async (s) => {
    const board = window.bookApplets.get(document.querySelector(s)).boards[0];
    const handle = board.handles.find((h) => h.spokenName === 'C');
    handle.setPositionDirectly(1, [2.4321, 1.1789]);
    board.update();
    return [handle.X(), handle.Y()];
  }, applet('autoria/drag-figures'));
  assert(c.every((v) => near(v * 10, Math.round(v * 10), 1e-9)) && near(c[0], 2.4, 1e-9), `o ponto C ficou em (${c})`);
  await lab.context().close();
});

await check('seno e cosseno: passos de 3°, valores exatos nos ângulos notáveis e a malha de pi/2 no gráfico', async () => {
  const page = await open('modelos/seno-cosseno.html');
  await appletReady(page);
  const slider = page.locator('.control.slider input[type="range"]');
  assert(near(Number(await slider.getAttribute('step')), 1 / 120, 1e-9), `passo: ${await slider.getAttribute('step')}`);
  // Como o leitor faria, arrastando: o navegador leva o valor ao passo mais próximo.
  const setTurns = (value) =>
    slider.evaluate((input, v) => {
      input.value = String(v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  await setTurns(1 / 12);
  await page.waitForTimeout(150);
  assert((await liveText(page, 'cos')) === '\\cos x = \\tfrac{\\sqrt{3}}{2}', `cosseno de 30°: ${await liveText(page, 'cos')}`);
  assert((await liveText(page, 'sin')) === '\\sen x = \\tfrac{1}{2}', `seno de 30°: ${await liveText(page, 'sin')}`);
  await setTurns(0.1);
  await page.waitForTimeout(150);
  assert((await liveText(page, 'cos')) === '\\cos x \\approx 0.81', `cosseno de 36°: ${await liveText(page, 'cos')}`);
  const grid = await page.evaluate(() => {
    const graph = [...window.bookApplets.values()][0].boards.find((b) => b.containerObj.dataset.part === 'graph');
    const found = graph.objectsList.find((o) => o.elType === 'grid');
    return found && found.evalVisProp('majorstep');
  });
  assert(Array.isArray(grid) && near(grid[0], Math.PI / 2) && near(grid[1], 0.5), `malha do gráfico: ${JSON.stringify(grid)}`);
  await page.context().close();
});

// ---------- Acessibilidade, pela máquina ----------

console.log('\nAcessibilidade automática (axe-core: WCAG 2.2 A e AA)');

const axeRun = async (page) => {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const report = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
    // Com o estado do elemento: o começo do HTML, a largura do conteúdo e a da caixa, e se
    // ele está numa parte fechada (hidden).
    const state = (target) => {
      const element = target && document.querySelector(target.join(' '));
      if (!element) return '';
      return ` [${element.outerHTML.slice(0, 50)}…, largura ${element.scrollWidth}/${element.clientWidth}, tabIndex ${element.tabIndex}${element.closest('[hidden]') ? ', dentro de [hidden]' : ''}]`;
    };
    return report.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target?.join(' ')} ${v.nodes[0]?.any?.[0]?.message ?? ''}${state(v.nodes[0]?.target)}`);
  });
};

for (const [title, options] of [
  ['padrão, 1280 px', { width: 1280 }],
  ['padrão, 320 px', { width: 320, height: 640, touch: true }],
  ['todas as opções ligadas', { width: 1280, prefs: { fields: 'on', tapMove: 'on', bigTargets: 'on', describe: 'on', contrast: 'on', reduceMotion: 'on', wideSpacing: 'on', textSize: '130' } }],
]) {
  await check(`axe, ${title}: nenhuma violação`, async () => {
    await inParallel(accessiblePages, async (path) => {
      const page = await open(path, options);
      await mountAll(page);
      const violations = await axeRun(page);
      assert(violations.length === 0, `${path}: ${violations.join(' | ')}`);
      await page.context().close();
    });
  });
}

await check('axe, painel aberto: nenhuma violação', async () => {
  const page = await open('modelos/capitulo.html');
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  const violations = await axeRun(page);
  assert(violations.length === 0, violations.join('\n'));
  await page.context().close();
});

// ---------- Fórmulas ----------

console.log('\nFórmulas');

await check('as fórmulas chegam prontas: nenhum TeX cru na página, nem KaTeX baixado sem applet', async () => {
  const page = await open('modelos/capitulo.html', { height: 300 });
  assert((await page.locator('span.math').count()) === 0, 'sobrou fórmula em TeX');
  assert((await page.locator('.katex').count()) > 5, 'sem fórmulas desenhadas');
  const scripts = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name));
  assert(!scripts.some((name) => name.includes('katex.min.js')), 'KaTeX baixado sem precisar');
  await page.context().close();
});

await check('as macros do livro valem no texto, nas prévias e nos quadros', async () => {
  const page = await open('modelos/capitulo.html');
  const annotations = await page.locator('.katex-mathml annotation').allTextContents();
  assert(annotations.some((a) => a.includes('\\overrightarrow{AB}')), 'macro no texto');
  assert(!annotations.some((a) => a.includes('\\vet')), 'macro sem expandir');

  await page.locator('a.quarto-xref').first().scrollIntoViewIfNeeded();
  await page.locator('a.quarto-xref').first().hover();
  await page.waitForSelector('.tippy-content', { timeout: 5000 });
  await page.context().close();

  const gallery = await open('modelos/elementos.html');
  await appletReady(gallery);
  const inBoard = await gallery.locator('.board[data-part="vector"] .katex-mathml annotation').allTextContents();
  assert(inBoard.some((a) => a.includes('\\vet')) || (await gallery.locator('.board[data-part="vector"] .katex').count()) > 0, 'macro no quadro');
  const error = await gallery.locator('.board[data-part="vector"] .katex-error').count();
  assert(error === 0, 'macro não reconhecida no quadro');
  await gallery.context().close();
});

await check('a seta de \\vet acompanha a expressão, com a ponta menor que a do KaTeX, e vale também nos quadros', async () => {
  const page = await open('modelos/formulas.html');
  const measure = (selector) =>
    page.locator(selector).first().evaluate((arrow) => {
      const size = parseFloat(getComputedStyle(arrow).fontSize);
      const body = arrow.closest('.vlist').querySelector(':scope > span:first-child > .mord').getBoundingClientRect();
      const box = arrow.getBoundingClientRect();
      return { height: box.height / size, width: box.width / body.width, offset: (box.left + box.width / 2 - (body.left + body.width / 2)) / size };
    });
  const tuned = await measure('#vet tbody tr:nth-child(3) .katex-accent .hide-tail');
  const plain = await measure('#vet .arrow-default .katex-accent .hide-tail');
  assert(near(plain.height, 0.522, 0.01), `a seta do KaTeX mede ${plain.height} em`);
  assert(tuned.height < 0.9 * plain.height, `a ponta não diminuiu: ${tuned.height} em`);
  assert(tuned.width > 0.8 && tuned.width < 1, `a seta tem ${Math.round(tuned.width * 100)}% da largura da expressão`);
  assert(Math.abs(tuned.offset) < 0.03, `a seta está ${tuned.offset} em fora do centro`);
  await page.context().close();

  const gallery = await open('modelos/elementos.html');
  await appletReady(gallery);
  const inBoard = await gallery.locator('.board[data-part="vector"] .katex-accent .hide-tail').first().evaluate((arrow) => arrow.getBoundingClientRect().height / parseFloat(getComputedStyle(arrow).fontSize));
  assert(inBoard < 0.9 * 0.522, `no quadro, a seta mede ${inBoard} em`);
  await gallery.context().close();
});

await check('o símbolo de paralelo tem o desenho do livro, e as barras da norma, o do KaTeX', async () => {
  const page = await open('modelos/formulas.html');
  await page.locator('#paralelo').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.locator('#paralelo .katex-html').first().evaluate((formula) => {
    const first = (selector, char) => {
      const sign = [...formula.querySelectorAll(selector)].find((el) => el.textContent === char);
      return getComputedStyle(sign).fontFamily.split(',')[0].replace(/["']/g, '');
    };
    const loaded = [...document.fonts].some((face) => face.family.replace(/["']/g, '') === 'parallel' && face.status === 'loaded');
    return { parallel: first('.mrel', '∥'), notParallel: first('.mrel', '∦'), norm: first('.mopen', '∥'), loaded };
  });
  assert(fonts.parallel === 'parallel' && fonts.notParallel === 'parallel' && fonts.loaded, `o paralelo está sem o desenho do livro: ${JSON.stringify(fonts)}`);
  assert(fonts.norm === 'KaTeX_Main', `as barras da norma mudaram: ${fonts.norm}`);
  await page.context().close();
});

// ---------- Fórmulas comentadas ----------

console.log('\nFórmulas comentadas');

// Os blocos com os comentários em volta da fórmula (os de .beside têm a lista ao lado, e
// os de .legend, só os números em volta).
const annotatedReport = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.annotated:not(.beside):not(.legend)')].map((block) => {
      const formula = block.querySelector('.katex-html').getBoundingClientRect();
      const outer = block.getBoundingClientRect();
      const notes = [...block.querySelectorAll(':scope > ol > li')].map((li) => li.getBoundingClientRect());
      const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const problems = [];
      let centered = null;
      if (block.classList.contains('is-drawn')) {
        const display = block.querySelector('.katex-display');
        if (display.scrollWidth > display.clientWidth + 1) problems.push('a fórmula rola para o lado');
        notes.forEach((note, i) => {
          if (overlap(note, formula)) problems.push(`comentário ${i + 1} sobre a fórmula`);
          if (note.left < outer.left - 1 || note.right > outer.right + 1 || note.top < outer.top - 1 || note.bottom > outer.bottom + 1) problems.push(`comentário ${i + 1} fora do bloco`);
          notes.slice(i + 1).forEach((other, j) => overlap(note, other) && problems.push(`comentários ${i + 1} e ${i + j + 2} sobrepostos`));
        });
        // Uma linha por parte marcada, na cor do comentário dela.
        const parts = [...block.querySelectorAll('.katex-html [data-note]')];
        const lines = [...block.querySelectorAll('.annotated-lines path')];
        if (lines.length !== parts.length) problems.push(`${lines.length} linhas para ${parts.length} partes`);
        const arrivals = {};
        const em = parseFloat(getComputedStyle(block).fontSize);
        for (const line of lines) {
          const label = block.querySelector(`:scope > ol > li:nth-child(${line.dataset.note}) .note-label`);
          if (getComputedStyle(line).stroke !== getComputedStyle(label).backgroundColor) problems.push(`a linha ${line.dataset.note} não tem a cor do comentário`);
          // Nenhuma linha é reta: o fim fica de lado em relação ao começo, e a curva faz um S.
          const from = line.getPointAtLength(0);
          const to = line.getPointAtLength(line.getTotalLength());
          if (Math.abs(to.x - from.x) < 0.4 * em) problems.push(`a linha ${line.dataset.note} é reta`);
          (arrivals[line.dataset.note] ??= []).push(to.x);
        }
        // As linhas de um mesmo comentário chegam perto uma da outra.
        for (const [n, xs] of Object.entries(arrivals)) {
          if (Math.max(...xs) - Math.min(...xs) > 1.5 * em) problems.push(`as linhas do comentário ${n} chegam longe uma da outra`);
        }
        // Fórmula e comentários juntos, no centro (pelas letras da fórmula, não pela caixa dela).
        const range = document.createRange();
        range.selectNodeContents(block.querySelector('.katex-html'));
        const drawn = [...range.getClientRects()].filter((r) => r.width > 0);
        const left = Math.min(...drawn.map((r) => r.left), ...notes.map((n) => n.left));
        const right = Math.max(...drawn.map((r) => r.right), ...notes.map((n) => n.right));
        centered = Math.abs(left - outer.left - (outer.right - right));
      }
      return { id: block.id, drawn: block.classList.contains('is-drawn'), problems, centered, notes: notes.map((n) => ({ top: n.top, bottom: n.bottom })), formula: { top: formula.top, bottom: formula.bottom } };
    }),
  );

await check('fórmula comentada, linhas: cada comentário perto da sua parte, ligado à caixa por uma linha da mesma cor, e o conjunto no centro', async () => {
  for (const [width, prefs] of [[1440], [1024], [768], [1280, { textSize: '150' }], [1280, { wideSpacing: 'on', contrast: 'on' }]]) {
    const page = await open('modelos/formulas-comentadas.html', { width, prefs });
    await page.waitForSelector('.annotated.is-drawn');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    const blocks = await annotatedReport(page);
    const where = `${width} px${prefs ? ' ' + JSON.stringify(prefs) : ''}`;
    assert(blocks.length === 4, `${where}: ${blocks.length} blocos com linhas`);
    for (const [i, block] of blocks.entries()) {
      assert(block.problems.length === 0, `${where}, fórmula ${i + 1}: ${block.problems.join('; ')}`);
      if (block.drawn) assert(block.centered < 4, `${where}, fórmula ${i + 1}: fora do centro por ${block.centered.toFixed(1)} px`);
    }
    if (width >= 1024 && !prefs) assert(blocks.every((b) => b.drawn), `${where}: alguma fórmula ficou em lista`);
    // d(P,r): o comentário do numerador em cima, o do denominador embaixo.
    const distance = blocks.find((b) => b.id === 'comparacao-linhas');
    if (distance.drawn) {
      assert(distance.notes[0].bottom <= distance.formula.top, `${where}: o comentário do numerador não ficou em cima`);
      assert(distance.notes[1].top >= distance.formula.bottom, `${where}: o comentário do denominador não ficou embaixo`);
    }
    assert(page.problems.length === 0, page.problems[0]);
    await page.context().close();
  }
});

await check('fórmula comentada, no celular: vira a lista, com a caixa colorida e os comentários que começam pela parte; ao alargar, volta às linhas', async () => {
  const page = await open('modelos/formulas-comentadas.html', { width: 320, height: 640, touch: true });
  await page.waitForTimeout(300);
  const narrow = await page.evaluate(() => {
    const block = document.querySelector('#tres-linhas');
    const beside = document.querySelector('#comparacao-ao-lado');
    const legend = document.querySelector('#comparacao-legenda');
    const part = block.querySelector('.katex [data-note]');
    const copy = block.querySelector('ol > li .note-part');
    const label = block.querySelector('ol > li .note-label');
    return {
      drawn: block.classList.contains('is-drawn'),
      beside: beside.classList.contains('is-beside') || beside.querySelector('.annotated-lines') !== null,
      listed: legend.querySelectorAll(':scope > ol > li .note-label').length,
      background: getComputedStyle(part).backgroundColor,
      copy: copy.getBoundingClientRect().width,
      label: label.getBoundingClientRect().width,
    };
  });
  assert(!narrow.drawn, 'a 320 px, a fórmula de três comentários não virou lista');
  assert(!narrow.beside, 'a 320 px, a forma ao lado continuou ao lado da fórmula');
  assert(narrow.listed === 2, `a 320 px, a lista da legenda tem ${narrow.listed} números, e deveria ter 2`);
  assert(!/rgba\(0, 0, 0, 0\)|transparent/.test(narrow.background), `a parte não está realçada (${narrow.background})`);
  assert(narrow.copy > 20 && narrow.label > 10, 'o item da lista não mostra o número e a parte');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  const wide = await annotatedReport(page);
  assert(wide.every((b) => b.drawn && b.problems.length === 0), 'a 1440 px, não voltou às linhas');
  assert(await page.evaluate(() => document.querySelector('#comparacao-legenda').classList.contains('is-labeled')), 'a 1440 px, a legenda não voltou aos números em volta da fórmula');
  await page.context().close();
});

await check('fórmula comentada, ao lado: a lista ao lado, uma linha de cada caixa até o número, e o cursor não realça nada', async () => {
  const page = await open('modelos/formulas-comentadas.html', { width: 1440 });
  await page.waitForSelector('.annotated.beside.is-beside');
  const block = page.locator('#comparacao-ao-lado');
  await block.scrollIntoViewIfNeeded();
  const look = await block.evaluate((el) => {
    const bend = (line) => {
      const total = line.getTotalLength();
      const a = line.getPointAtLength(0);
      const b = line.getPointAtLength(total);
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      let most = 0;
      for (let i = 1; i < 40; i++) {
        const q = line.getPointAtLength((total * i) / 40);
        most = Math.max(most, Math.abs((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / length);
      }
      return most;
    };
    const parts = [...el.querySelectorAll('.katex-html [data-note]')];
    const labels = [...el.querySelectorAll(':scope > ol > li .note-label')];
    const list = el.querySelector(':scope > ol').getBoundingClientRect();
    const formula = Math.max(...parts.map((p) => p.getBoundingClientRect().right));
    const display = el.querySelector('.katex-display').getBoundingClientRect();
    const lines = [...el.querySelectorAll('.annotated-lines path')];
    // O fim de cada linha, perto do número do comentário dela.
    const origin = el.getBoundingClientRect();
    const ends = lines.map((line) => {
      const end = line.getPointAtLength(line.getTotalLength());
      const label = labels[Number(line.dataset.note) - 1].getBoundingClientRect();
      return Math.hypot(end.x + origin.left - label.left, end.y + origin.top - (label.top + label.height / 2));
    });
    return {
      beside: el.classList.contains('is-beside') && list.left > formula,
      // Nenhuma linha é reta: ela se afasta da corda entre o começo e o fim.
      straight: lines.filter((line) => bend(line) < 0.15 * parseFloat(getComputedStyle(el).fontSize)).map((line) => line.dataset.note),
      lines: lines.length,
      parts: parts.length,
      ends,
      colors: labels.map((label) => getComputedStyle(label).backgroundColor),
      strokes: lines.map((line) => getComputedStyle(line).stroke),
      // A caixa do denominador cabe na altura da fórmula, que corta o que sai dela.
      clipped: parts.some((p) => p.getBoundingClientRect().bottom > display.bottom + 0.5 || p.getBoundingClientRect().top < display.top - 0.5),
    };
  });
  assert(look.beside, 'a lista não ficou ao lado da fórmula');
  assert(look.straight.length === 0, `linhas retas: ${look.straight.join(', ')}`);
  assert(look.lines === look.parts && look.ends.every((d) => d < 8), `linhas: ${look.lines} para ${look.parts} partes; distância ao número: ${look.ends.map((d) => d.toFixed(1)).join(', ')}`);
  assert(look.colors[0] !== look.colors[1], 'os dois números têm a mesma cor');
  assert(look.strokes.every((stroke, i) => stroke === look.colors[i]), `as linhas não têm a cor do número: ${look.strokes.join(', ')}`);
  assert(!look.clipped, 'a caixa de uma parte sai da área da fórmula e é cortada');

  // O cursor não realça nada: nem o rótulo, ao passar pela caixa, nem a caixa, ao passar pelo comentário.
  const shades = () => block.evaluate((el) => [...el.querySelectorAll('.katex-html [data-note], .note-label')].map((e) => `${getComputedStyle(e).backgroundColor}|${getComputedStyle(e).boxShadow}`).join(';'));
  const resting = await shades();
  const over = async (selector) => {
    const box = await block.locator(selector).first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  };
  await over('.katex-html [data-note="2"]');
  assert((await shades()) === resting, 'o cursor sobre uma caixa mudou a aparência de algum rótulo ou caixa');
  await over('ol > li:nth-child(1)');
  assert((await shades()) === resting, 'o cursor sobre um comentário mudou a aparência de alguma caixa ou rótulo');
  // Os três outros blocos .beside da página também ficam ao lado, sem linhas que se cruzem.
  const crossings = await page.evaluate(() => {
    const bend = (line) => {
      const total = line.getTotalLength();
      const a = line.getPointAtLength(0);
      const b = line.getPointAtLength(total);
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      let most = 0;
      for (let i = 1; i < 40; i++) {
        const q = line.getPointAtLength((total * i) / 40);
        most = Math.max(most, Math.abs((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x)) / length);
      }
      return most;
    };
    return [...document.querySelectorAll('.annotated.beside')].map((el) => {
      const paths = [...el.querySelectorAll('.annotated-lines path')].map((line) => {
        const total = line.getTotalLength();
        return Array.from({ length: 60 }, (_, i) => line.getPointAtLength((total * i) / 59)).map(({ x, y }) => [x, y]);
      });
      const segments = paths.map((points) => points.slice(1).map((p, i) => [points[i], p]));
      const cross = ([[a, b], [c, d]], [[e, f], [g, h]]) => {
        const d1 = (g - e) * (b - f) - (h - f) * (a - e);
        const d2 = (g - e) * (d - f) - (h - f) * (c - e);
        const d3 = (c - a) * (f - b) - (d - b) * (e - a);
        const d4 = (c - a) * (h - b) - (d - b) * (g - a);
        return d1 * d2 < -1e-6 && d3 * d4 < -1e-6;
      };
      let count = 0;
      for (let i = 0; i < segments.length; i++) {
        for (let j = i + 1; j < segments.length; j++) {
          const lineI = el.querySelectorAll('.annotated-lines path')[i].dataset.note;
          const lineJ = el.querySelectorAll('.annotated-lines path')[j].dataset.note;
          if (lineI === lineJ) continue;
          for (const s of segments[i]) for (const r of segments[j]) if (cross(s, r)) count++;
        }
      }
      const straight = [...el.querySelectorAll('.annotated-lines path')].filter((line) => bend(line) < 0.15 * parseFloat(getComputedStyle(el).fontSize)).length;
      return { beside: el.classList.contains('is-beside'), count, straight };
    });
  });
  assert(crossings.every((c) => c.beside && c.count === 0 && c.straight === 0), `blocos ao lado (ao lado, cruzamentos, linhas retas): ${JSON.stringify(crossings)}`);
  await page.context().close();
});

await check('fórmula comentada, legenda: só os números em volta da fórmula, ligados às caixas por linhas, e os comentários na lista embaixo', async () => {
  for (const [width, prefs] of [[1440], [768], [1280, { textSize: '150' }]]) {
    const page = await open('modelos/formulas-comentadas.html', { width, prefs });
    const where = `${width} px${prefs ? ' ' + JSON.stringify(prefs) : ''}`;
    await page.waitForSelector('.annotated.legend.is-labeled');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(100);
    const blocks = await page.evaluate(() =>
      [...document.querySelectorAll('.annotated.legend')].map((block) => {
        const problems = [];
        const rect = (el) => el.getBoundingClientRect();
        const formula = rect(block.querySelector('.katex-html'));
        const outer = rect(block);
        const list = rect(block.querySelector(':scope > ol'));
        const em = parseFloat(getComputedStyle(block).fontSize);
        const labels = [...block.querySelectorAll(':scope > .note-label')];
        const inList = [...block.querySelectorAll(':scope > ol > li .note-label')];
        const items = block.querySelectorAll(':scope > ol > li').length;
        const parts = [...block.querySelectorAll('.katex-html [data-note]')];
        const lines = [...block.querySelectorAll('.annotated-lines path')];
        const display = block.querySelector('.katex-display');
        if (display.scrollWidth > display.clientWidth + 1) problems.push('a fórmula rola para o lado');
        if (!block.classList.contains('is-labeled')) problems.push('não ficou com os números em volta');
        if (block.classList.contains('is-drawn')) problems.push('os comentários foram para perto das partes');
        if (labels.length !== items || inList.length !== items) problems.push(`${labels.length} números em volta e ${inList.length} na lista, para ${items} comentários`);
        if (lines.length !== parts.length) problems.push(`${lines.length} linhas para ${parts.length} partes`);
        const overlap = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        labels.forEach((label, i) => {
          const r = rect(label);
          if (label.getAttribute('aria-hidden') !== 'true') problems.push(`o número ${i + 1} em volta da fórmula não está escondido do leitor de tela`);
          if (overlap(r, formula)) problems.push(`o número ${i + 1} está sobre a fórmula`);
          if (r.left < outer.left - 1 || r.right > outer.right + 1 || r.top < outer.top - 1) problems.push(`o número ${i + 1} fora do bloco`);
          if (r.bottom > list.top) problems.push(`o número ${i + 1} desce até a lista`);
          labels.slice(i + 1).forEach((other, j) => overlap(r, rect(other)) && problems.push(`os números ${i + 1} e ${i + j + 2} sobrepostos`));
          if (getComputedStyle(label).backgroundColor !== getComputedStyle(inList[i]).backgroundColor) problems.push(`o número ${i + 1} da fórmula e o da lista têm cores diferentes`);
        });
        const arrivals = {};
        const origin = outer;
        for (const line of lines) {
          const n = Number(line.dataset.note);
          const label = rect(labels[n - 1]);
          if (getComputedStyle(line).stroke !== getComputedStyle(labels[n - 1]).backgroundColor) problems.push(`a linha ${n} não tem a cor do número`);
          const from = line.getPointAtLength(0);
          const to = line.getPointAtLength(line.getTotalLength());
          if (Math.abs(to.x - from.x) < 0.4 * em) problems.push(`a linha ${n} é reta`);
          // O fim da linha encosta no número dela, e não num vizinho.
          const x = to.x + origin.left;
          const y = to.y + origin.top;
          const miss = Math.hypot(Math.max(label.left - x, 0, x - label.right), Math.max(label.top - y, 0, y - label.bottom));
          if (miss > 6) problems.push(`a linha ${n} termina a ${miss.toFixed(1)} px do número`);
          (arrivals[n] ??= []).push(to.x);
        }
        for (const [n, xs] of Object.entries(arrivals)) {
          if (Math.max(...xs) - Math.min(...xs) > 1.5 * em) problems.push(`as linhas do número ${n} chegam longe uma da outra`);
        }
        // O comentário começa pela parte a que se refere, também na lista da legenda.
        if ([...block.querySelectorAll(':scope > ol > li .note-part')].length !== items) problems.push('um comentário da lista sem a cópia da parte');
        return { id: block.id, problems, labels: labels.map((l) => ({ top: rect(l).top, bottom: rect(l).bottom })), formula: { top: formula.top, bottom: formula.bottom } };
      }),
    );
    assert(blocks.length === 4, `${where}: ${blocks.length} blocos com legenda`);
    for (const [i, block] of blocks.entries()) assert(block.problems.length === 0, `${where}, legenda ${i + 1}: ${block.problems.join('; ')}`);
    // d(P,r): o número do numerador em cima, o do denominador embaixo.
    const distance = blocks.find((b) => b.id === 'comparacao-legenda');
    assert(distance.labels[0].bottom <= distance.formula.top, `${where}: o número do numerador não ficou em cima`);
    assert(distance.labels[1].top >= distance.formula.bottom, `${where}: o número do denominador não ficou embaixo`);
    assert(page.problems.length === 0, page.problems[0]);
    await page.context().close();
  }
});

await check('fórmula comentada: com as linhas, ao lado ou a legenda, a fórmula nunca rola para o lado (o axe acusa uma região que rola sem nada a focar)', async () => {
  for (const width of [320, 340, 360, 375, 414, 480, 600]) {
    const page = await open('modelos/formulas-comentadas.html', { width, height: 800 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const rolling = await page.evaluate(() =>
      [...document.querySelectorAll('.annotated.is-drawn, .annotated.is-beside, .annotated.is-labeled')]
        .filter((block) => {
          const display = block.querySelector('.katex-display');
          return display.scrollWidth > display.clientWidth + 1;
        })
        .map((block) => `${block.id || block.className}`),
    );
    assert(rolling.length === 0, `${width} px: a fórmula rola em ${rolling.join('; ')}`);
    await page.context().close();
  }
});

await check('fórmula comentada: o leitor de tela lê cada comentário com a sua parte, também com as linhas', async () => {
  const page = await open('modelos/formulas-comentadas.html', { width: 1440 });
  await page.waitForSelector('.annotated.is-drawn');
  const items = await page.evaluate(() =>
    [...document.querySelectorAll('.annotated > ol > li')].map((li) => {
      const copy = li.querySelector('.note-part');
      return { math: copy?.querySelector('.katex-mathml math') !== null, display: copy && getComputedStyle(copy).display, hidden: li.closest('[aria-hidden="true"]') !== null };
    }),
  );
  assert(items.length === 27, `${items.length} comentários na página`);
  assert(items.every((i) => i.math && i.display !== 'none' && !i.hidden), 'um comentário sem a sua parte para o leitor de tela');
  await page.context().close();
});

await check('só a página com fórmula comentada baixa o script das linhas', async () => {
  const loaded = async (path) => {
    const page = await open(path, { height: 300 });
    await page.waitForTimeout(200);
    const names = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name));
    await page.context().close();
    return names.some((name) => name.endsWith('/annotations.js'));
  };
  assert(!(await loaded('modelos/capitulo.html')), 'baixado numa página sem fórmula comentada');
  assert(await loaded('modelos/formulas-comentadas.html'), 'não baixado onde é preciso');
});

// ---------- Cores ----------

console.log('\nCores');

await check('capítulo Cores: uma linha por cor, só o sólido abaixo de 3:1, o apoio tracejado, e o alto contraste troca os papéis do livro sem repetir as linhas', async () => {
  const page = await open('autoria/cores.html');
  await mountAll(page);
  const read = () =>
    page.evaluate(() => {
      const rows = [...document.querySelectorAll('.samples tbody tr')];
      const shown = rows.filter((row) => !row.hidden);
      return {
        rows: rows.length,
        shown: shown.map((row) => row.dataset.name),
        count: Number(document.querySelector('#color-count').textContent),
        book: rows.filter((row) => row.cells[0].textContent.includes('(livro)')).map((row) => row.dataset.name).sort().join(' '),
        dashed: document.querySelectorAll('.samples path[stroke-dasharray]').length,
        // Figuras por célula de visão: 3 numa cor viável, 1 (o sólido) abaixo de 3:1.
        figures: Object.fromEntries(rows.map((row) => [row.dataset.name, [...row.cells].slice(1).map((cell) => cell.querySelectorAll('svg').length).join('')])),
        reset: getComputedStyle(document.querySelector('.samples-reset')).visibility,
      };
    });
  const before = await read();
  assert(before.rows === 82 && before.count === 82, `${before.rows} linhas e ${before.count} no texto, e não 82`);
  assert(before.shown.length === 82 && before.shown[0] === 'sand-0', `${before.shown.length} linhas à vista, a primeira ${before.shown[0]}`);
  assert(before.book === 'blue-8 gray-5 orange-2', `os papéis do livro estão em ${before.book}`);
  assert(before.dashed === 4, `${before.dashed} curvas tracejadas, e não as 4 do apoio (gray-5, nas quatro visões)`);
  assert(before.figures['blue-8'] === '3333' && before.figures['sand-0'] === '1111' && before.figures['green-d2'] === '1111', `figuras: blue-8 ${before.figures['blue-8']}, sand-0 ${before.figures['sand-0']}, green-d2 (2.98:1) ${before.figures['green-d2']}`);
  assert(before.reset === 'hidden', 'o botão de mostrar todas aparece sem filtro nenhum');
  const facts = await page.locator('.samples tbody tr[data-name="green-d2"] th').innerText();
  assert(facts.includes('ColorBrewer Dark2') && facts.includes('#66A61E') && facts.includes('2.9:1'), `a coluna Cor de green-d2 diz: ${facts}`);

  // Pelo teclado: Enter abre o menu da coluna, e Esc fecha e devolve o foco ao botão.
  const corButton = page.locator('.samples thead th').nth(0).locator('button');
  await corButton.focus();
  await page.keyboard.press('Enter');
  assert(await page.locator('#samples-menu-0').isVisible(), 'Enter no nome da coluna Cor não abriu o menu');
  await page.keyboard.press('Escape');
  assert(!(await page.locator('#samples-menu-0').isVisible()), 'Esc não fechou o menu');
  assert(await corButton.evaluate((button) => button === document.activeElement), 'o foco não voltou ao botão');

  // Filtrar pela paleta e ordenar pelo contraste.
  await corButton.click();
  await page.locator('#samples-menu-0 select[data-choice="palette"]').selectOption('Desmos');
  await page.locator('#samples-menu-0 input[value="ratio"]').check();
  let now = await read();
  assert(now.shown.join(' ') === 'black-ds purple-ds blue-ds red-ds green-ds orange-ds', `Desmos pelo contraste: ${now.shown.join(' ')}`);
  assert((await page.locator('.samples-status [role="status"]').textContent()) === '6 de 82 cores.', 'a descrição não diz 6 de 82');
  assert((await corButton.getAttribute('class')).includes('is-active') && (await page.locator('.samples thead th').nth(0).getAttribute('aria-sort')) === 'descending', 'o cabeçalho da coluna Cor não mostra que ela filtra e ordena');
  await page.keyboard.press('Escape');

  // Na deuteranopia, vermelho e verde do Desmos ficam a menos de Δ 5; na visão comum, não.
  await page.locator('.samples thead th').nth(3).locator('button').click();
  await page.locator('#samples-menu-3 select[data-choice="reference"]').selectOption('red-ds');
  await page.locator('#samples-menu-3 select[data-choice="near"]').selectOption('5');
  now = await read();
  assert(now.shown.join(' ') === 'red-ds green-ds', `Desmos a menos de Δ 5 de red-ds, na deuteranopia: ${now.shown.join(' ')}`);
  const delta = await page.locator('.samples tbody tr[data-name="green-ds"] td').nth(2).locator('.delta').textContent();
  assert(/^Δ [0-4]\.\d$/.test(delta), `o Δ de green-ds na deuteranopia é "${delta}"`);
  assert((await page.locator('.samples tbody tr[data-name="green-ds"] td').nth(0).locator('.delta').textContent()) === '', 'o Δ aparece também na coluna Normal, que não usa a referência');
  await page.locator('#samples-menu-3 input[value="distance"]').check();
  now = await read();
  assert(now.shown[0] === 'red-ds', `pela distância de red-ds, a primeira é ${now.shown[0]}`);
  await page.keyboard.press('Escape');

  // O alto contraste remonta a tabela: os papéis do livro mudam, e as escolhas ficam.
  await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
  await page.locator('input[data-pref="contrast"]').check();
  await page.locator('.settings-close').click();
  await page.waitForTimeout(500);
  const after = await read();
  assert(after.book === 'blue-cb graphite-1 orange-cb', `com alto contraste, os papéis do livro estão em ${after.book}`);
  assert(after.rows === 82 && after.shown.join(' ') === 'red-ds green-ds', `depois de remontar, ${after.rows} linhas, à vista ${after.shown.join(' ')}`);
  assert(after.dashed === 8, `com alto contraste, ${after.dashed} curvas tracejadas, e não as 8 do apoio (graphite-1 no livro e gray-5, nas quatro visões)`);

  // Mostrar todas volta ao começo.
  await page.locator('.samples-reset').click();
  now = await read();
  assert(now.shown.length === 82 && now.shown[0] === 'sand-0' && now.reset === 'hidden', `depois de mostrar todas: ${now.shown.length} linhas, a primeira ${now.shown[0]}, o botão ${now.reset}`);
  assert(page.problems.length === 0, page.problems[0]);
  await page.context().close();
});

// ---------- Sem JavaScript ----------

console.log('\nSem JavaScript');

await check('sem JavaScript, o texto se lê e o applet avisa', async () => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${base}/modelos/multiplo-escalar.html`);
  assert((await page.locator('h1').first().textContent()).includes('Múltiplo'), 'sem título');
  assert((await page.locator('.applet noscript').count()) === 1, 'o applet não avisa');
  assert((await page.locator('.katex').count()) > 0, 'as fórmulas dependem de JavaScript');
  // Uma expressão que o applet escreveria mostra reticências, e não o nome dela no código.
  const unwritten = await page.locator('.live').allTextContents();
  assert(unwritten.length > 0 && unwritten.every((text) => text.trim() === '…'), `expressões sem JavaScript: ${unwritten.join(' | ')}`);
  await page.goto(`${base}/modelos/formulas-comentadas.html`);
  assert((await page.locator('.annotated.is-drawn, .annotated.is-labeled, .annotated.is-beside').count()) === 0, 'fórmula comentada desenhada sem JavaScript');
  assert((await page.locator('.annotated > .note-label').count()) === 0, 'rótulos em volta da fórmula sem JavaScript');
  assert((await page.locator('.annotated > ol > li .note-part:has(.katex)').count()) === 27, 'a lista de comentários não mostra as partes');
  // Sem JavaScript nada se abre: dicas e soluções ficam à vista, cada uma com o nome.
  await page.goto(`${base}/modelos/capitulo.html`);
  const panel = page.locator('.reveal-panel').first();
  assert(await panel.isVisible(), 'sem JavaScript, a dica não aparece');
  assert((await panel.evaluate((el) => getComputedStyle(el, '::before').content)) === '"Dica"', 'a dica à vista não diz o que é');
  assert(!(await page.locator('.reveal-tab').first().isVisible()), 'botões que não funcionam continuam à vista');
  // O menu lateral mostra as seções do capítulo aberto.
  assert(await page.locator('#quarto-sidebar details[open] a').first().isVisible(), 'sem JavaScript, o menu não mostra as seções');
  await context.close();
});

// ---------- Capturas de tela, para olhar ----------

await check('capturas de tela', async () => {
  const shots = [
    ['modelos/combinacao-linear.html', 'combinacao-linear', {}],
    ['modelos/multiplo-escalar.html', 'multiplo-escalar', {}],
    ['modelos/seno-cosseno.html', 'seno-cosseno', {}],
    ['modelos/arranjos.html', 'arranjos', {}],
    ['modelos/elementos.html', 'elementos', {}],
    ['autoria/cores.html', 'cores', {}],
    ['modelos/capitulo.html', 'capitulo', {}],
    ['modelos/formulas-comentadas.html', 'formulas-comentadas', {}],
    ['modelos/interacao.html', 'interacao', {}],
    ['modelos/blocos.html', 'blocos', {}],
    ['modelos/teste-cores.html', 'teste-cores', {}],
    ['modelos/multiplo-escalar.html', 'multiplo-escalar-alternativas', { prefs: { fields: 'on', tapMove: 'on', describe: 'on', bigTargets: 'on' } }],
  ];
  const cases = shots.flatMap(([path, name, options]) => [320, 768, 1440].map((width) => ({ path, name, options, width })));
  await inParallel(cases, async ({ path, name, options, width }) => {
    const page = await open(path, { ...options, width, height: width < 500 ? 640 : 900, touch: width < 500 });
    await mountAll(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(output, `${name}-${width}.png`), fullPage: true });
    await page.context().close();
  });
  for (const width of [320, 1280]) {
    const page = await open('modelos/multiplo-escalar.html', { width, height: width < 500 ? 640 : 800, touch: width < 500 });
    await page.locator('#quarto-header a[href$="acessibilidade.html"]').first().click();
    await page.waitForTimeout(100);
    await page.screenshot({ path: join(output, `painel-${width}.png`) });
    await page.context().close();
  }
});

await browser.close();
server.close();

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length} de ${results.length} verificações passaram.`);
process.exit(failed.length ? 1 : 0);
