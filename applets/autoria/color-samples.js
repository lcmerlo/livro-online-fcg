// Todas as cores de _brand.yml numa tabela, uma linha por cor. Na coluna Cor, o nome, o
// código, a paleta, o contraste com o board e o papel; nas outras, a cor como a veem
// pessoas de visão comum, com protanopia, deuteranopia e tritanopia. Uma cor com 3:1 ou
// mais sobre o board aparece como num board: preenchimento sólido, região com borda e
// curva com um handle e um ponto fixo; abaixo de 3:1, ela só serve para preenchimento,
// e aparece só o sólido. Cores e medidas vêm do tema (src/applet/theme.js), lido na
// própria tabela, como num board: com o alto contraste ligado, os traços e os papéis do
// livro são os dessa opção. O cabeçalho de cada coluna abre um menu para ordenar e
// filtrar as linhas.

import { createTheme } from '../../src/applet/theme.js';
import { keepReachable } from '../../src/site/scrollers.js';

// Os nomes e os valores das variáveis --brand-* que o Quarto escreve no :root a partir
// de _brand.yml, na ordem do arquivo.
function readBrandColors() {
  const found = new Map();
  for (const sheet of document.styleSheets) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of rules ?? []) {
      if (rule.selectorText !== ':root') continue;
      for (const name of rule.style) {
        if (name.startsWith('--brand-') && !name.includes('font')) found.set(name.slice(8), rule.style.getPropertyValue(name).trim());
      }
    }
  }
  return found;
}

// ---- As contas: contraste, simulação de daltonismo e distância entre cores ----

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const toLinearRgb = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));

function computeLuminance(hex) {
  const [r, g, b] = toLinearRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// O contraste da WCAG.
function computeContrast(a, b) {
  const [x, y] = [computeLuminance(a), computeLuminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// À vista, o contraste vai arredondado para baixo: o de green-d2 é 2.98:1, e "3.0:1"
// diria que ele serve para traço.
const writeRatio = (ratio) => `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;

// Matrizes de Machado, Oliveira e Fernandes (2009), severidade 1. São aplicadas no RGB
// linear, como o feColorMatrix do navegador faria por padrão. A visão comum não tem
// matriz: a cor fica como está.
const visions = [
  ['Normal', null],
  ['Protanopia', [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]]],
  ['Deuteranopia', [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]]],
  ['Tritanopia', [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]]],
];

// A cor (#RRGGBB) como a vê quem tem a visão da matriz.
function simulate(hex, matrix) {
  if (!matrix) return hex;
  const linear = toLinearRgb(hex);
  const channels = matrix.map((row) => row.reduce((sum, weight, i) => sum + weight * linear[i], 0));
  return `#${channels.map((c) => Math.round(255 * toGamma(Math.min(1, Math.max(0, c)))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

// A cor no OKLab (Björn Ottosson, 2020): a claridade L e os eixos a e b.
function toOklab(hex) {
  const [r, g, b] = toLinearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

// A distância entre duas cores, o Δ da tabela: 100 vezes a do OKLab (a deltaEOK do
// CSS Color 4, que toma 0.02, aqui 2, como a menor diferença que se nota).
const computeDistance = ([l1, a1, b1], [l2, a2, b2]) => 100 * Math.hypot(l1 - l2, a1 - a2, b1 - b2);

// Abaixo deste croma, a cor conta como cinza: os cinzas-azulados do livro ficam
// perto de 0.04, e o azul mais apagado (blue-5), perto de 0.06.
const grayChroma = 0.045;

// ---- Paletas e papéis ----

// A paleta de uma cor vem do fim do nome (<cor>-<origem>, em _brand.yml); uma cor sem
// origem é do livro, e a paleta dela é a genérica. Uma cor com origem é de teste, menos
// blue-cb e orange-cb, as do contraste alto, que são do livro.
const palettes = { ds: 'Desmos', oi: 'Okabe–Ito', tb: 'Tol Bright', tm: 'Tol Muted', td: 'Tol Dark', cb: 'IBM Carbon', d2: 'ColorBrewer Dark2' };
const findPalette = (name) => palettes[name.split('-').at(-1)] ?? 'Genérica';

// Os papéis em que as cores foram comparadas no JSX-quarto: em cada paleta, dois
// vetores dados e a soma deles como resultado, com o cinza de apoio; e, entre as cores
// do livro, um modelo neutro, de grafite com um destaque laranja. Os papéis que o livro
// usa vêm do tema.
const compared = {
  given: ['graphite-2', 'blue-oi', 'red-oi', 'blue-tb', 'purple-tb', 'purple-cb', 'cyan-cb', 'blue-ds', 'red-ds', 'teal-d2', 'orange-d2', 'blue-tm', 'pink-tm'],
  result: ['orange-2', 'teal-oi', 'green-tb', 'teal-cb', 'green-ds', 'purple-d2', 'green-tm'],
  support: ['gray-5'],
};
const roleNames = { given: 'dado', result: 'resultado', support: 'apoio' };
const roleOrder = Object.keys(roleNames);
const writeRoles = (roles) => roles.map(({ role, book }) => `${roleNames[role]}${book ? ' (livro)' : ''}`).join(', ');

// ---- As figuras ----

// Os tracejados do JSXGraph (o dashArray do renderer, com dashScale desligado): o
// dash: 2 do apoio é um traço de 5 px e um vão de 5 px.
const jsxgraphDashes = [[2, 2], [5, 5], [10, 10], [20, 20], [20, 10, 10, 10], [20, 5, 10, 5], [0, 5]];

// O lado de um bloco e a largura da curva, em px, como num board.
const block = 26;
const curveWidth = 56;

// A curva: começa embaixo, sobe até o handle, desce até o ponto fixo e volta a subir. Os
// pontos de controle estão na grade de 150 por 60 da amostra grande de antes, com o
// handle no alto (60, 16) e o ponto fixo embaixo (108, 40); drawCurve os leva à figura.
const wave = [[8, 44], [30, 44], [40, 16], [60, 16], [80, 16], [88, 40], [108, 40], [124, 40], [132, 26], [142, 22]];

// O JSXGraph desenha o ponto de face 'o' com raio size + 1.
const drawCircle = (x, y, { size, fillColor, strokeColor, strokeWidth, strokeOpacity }) =>
  `<circle cx="${x}" cy="${y}" r="${size + 1}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}"/>`;

// Cada figura tem o fundo e a moldura de um board, desenhados no próprio SVG.
const drawSvg = (width, height, body, frame = true) =>
  `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${
    frame ? `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="3.5" style="fill: var(--color-board); stroke: var(--color-border)"/>` : ''
  }${body}</svg>`;

function makeDrawing(theme) {
  // Até onde vão o anel do handle e o ponto fixo, a partir do centro.
  const computeRingReach = (value) => {
    const { size, strokeWidth } = theme.handle(value);
    return size + 1 + strokeWidth / 2;
  };
  const computePointReach = (value) => {
    const { size, strokeWidth } = theme.point({ color: value });
    return size + 1 + strokeWidth / 2;
  };

  // O preenchimento sólido, com a moldura por cima, como as amostras pequenas.
  const drawSolid = (value) =>
    drawSvg(block, block, `<title>${value}</title><rect x="0.5" y="0.5" width="${block - 1}" height="${block - 1}" rx="3.5" fill="${value}" style="stroke: var(--color-border)"/>`, false);

  // Como um polígono: o interior translúcido sobre o board, e a borda com o traço do role.
  const drawRegion = (role, value) => {
    const { fillColor, fillOpacity } = theme.fill({ role, color: value });
    const { strokeWidth } = theme.stroke({ role, color: value });
    const inset = strokeWidth / 2;
    return drawSvg(block, block, `<rect x="${inset}" y="${inset}" width="${block - strokeWidth}" height="${block - strokeWidth}" rx="3" fill="${fillColor}" fill-opacity="${fillOpacity}" stroke="${fillColor}" stroke-width="${strokeWidth}"/>`);
  };

  // A curva com o traço do role. A altura acompanha o anel do handle, que cresce com
  // o toque e com os pontos maiores do painel.
  const drawCurve = (role, value) => {
    const { strokeColor, strokeWidth, dash } = theme.stroke({ role, color: value });
    const top = computeRingReach(value) + 1;
    const height = Math.max(block, Math.ceil(top + 8 + computePointReach(value) + 1.5));
    const bottom = height - computePointReach(value) - 1.5;
    const x = (u) => 2 + ((u - 8) * (curveWidth - 4)) / 134;
    const y = (v) => top + ((v - 16) * (bottom - top)) / 24;
    const p = wave.map(([u, v]) => `${x(u).toFixed(1)} ${y(v).toFixed(1)}`);
    const dashed = dash ? ` stroke-dasharray="${jsxgraphDashes[dash - 1].join(' ')}"` : '';
    return drawSvg(
      curveWidth,
      height,
      `<path d="M ${p[0]} C ${p[1]}, ${p[2]}, ${p[3]} C ${p[4]}, ${p[5]}, ${p[6]} C ${p[7]}, ${p[8]}, ${p[9]}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}"${dashed}/>` +
        drawCircle(x(60).toFixed(1), y(16).toFixed(1), theme.handle(value)) +
        drawCircle(x(108).toFixed(1), y(40).toFixed(1), theme.point({ color: value })),
    );
  };

  return { drawSolid, drawRegion, drawCurve };
}

// ---- Os menus do cabeçalho ----

// Como cada coluna ordena. A coluna Cor lê a cor; cada visão, a cor simulada naquela
// coluna. O valor do aria-sort de cada ordem: 'other' quando ela não é crescente nem
// decrescente.
const colorSorts = [
  ['file', 'ordem de _brand.yml'],
  ['name', 'nome'],
  ['palette', 'paleta'],
  ['ratio', 'contraste, do maior para o menor'],
  ['role', 'papel'],
];
const visionSorts = [
  ['none', 'nenhuma'],
  ['lightness', 'claridade, da mais escura para a mais clara'],
  ['hue', 'matiz, com os cinzas no fim'],
  ['chain', 'semelhança: as parecidas lado a lado'],
  ['distance', 'distância da cor de referência'],
];
const ariaSorts = { name: 'ascending', palette: 'ascending', ratio: 'descending', role: 'ascending', lightness: 'ascending', hue: 'other', chain: 'other', distance: 'ascending' };
const nearLimits = [5, 10, 20];

// O que o leitor escolheu. Fica entre uma montagem e outra: uma preferência que muda o
// desenho remonta o applet, e a tabela volta como estava. A coluna 0 é a Cor; as
// visões são as colunas 1 a 4, e near guarda o limite de cada uma (0, sem filtro).
const choices = {
  sort: { column: 0, key: 'file' },
  palette: '',
  role: '',
  use: '',
  search: '',
  reference: '',
  near: visions.map(() => 0),
};
const clearChoices = () => Object.assign(choices, { sort: { column: 0, key: 'file' }, palette: '', role: '', use: '', search: '', near: visions.map(() => 0) });

const writeOptions = (pairs) => pairs.map(([value, text]) => `<option value="${value}">${text}</option>`).join('');
const writeRadios = (column, sorts) =>
  sorts.map(([value, text]) => `<label class="samples-radio"><input type="radio" name="samples-sort-${column}" value="${value}" data-column="${column}"> ${text}</label>`).join('');
const writeMenu = (column, title, content) =>
  `<div popover id="samples-menu-${column}" class="samples-menu" role="dialog" aria-labelledby="samples-menu-title-${column}">
    <p class="samples-menu-title" id="samples-menu-title-${column}">${title}: ordenar e filtrar</p>
    ${content}
    <button type="button" class="samples-menu-close" popovertarget="samples-menu-${column}" popovertargetaction="hide">Fechar</button>
  </div>`;
const writeMenuButton = (column, title) =>
  `<button type="button" class="samples-menu-button" popovertarget="samples-menu-${column}" aria-haspopup="dialog">${title}<i class="bi bi-funnel" aria-hidden="true"></i><span class="visually-hidden samples-menu-state"></span></button>`;

export default function () {
  const place = document.querySelector('#color-samples');
  if (!place) return;
  const status = Object.assign(document.createElement('div'), { className: 'samples-status' });
  status.innerHTML = '<p role="status"></p><button type="button" class="samples-reset">Mostrar todas, na ordem de <code>_brand.yml</code></button>';
  const table = Object.assign(document.createElement('table'), { className: 'samples' });
  const menus = document.createElement('div');
  place.replaceChildren(status, table, menus);

  const theme = createTheme(table);
  const board = theme.color('board');
  const brand = readBrandColors();
  const nameOf = new Map();
  for (const [name, value] of brand) if (!nameOf.has(value.toUpperCase())) nameOf.set(value.toUpperCase(), name);

  // Os papéis do livro, lidos do tema: o nome da cor de cada role.
  const bookRoles = new Map(roleOrder.map((role) => [nameOf.get(theme.color(role).toUpperCase()), role]));
  const findRoles = (name) => {
    const found = bookRoles.has(name) ? [{ role: bookRoles.get(name), book: true }] : [];
    for (const role of roleOrder) if (compared[role].includes(name) && !found.some((r) => r.role === role)) found.push({ role, book: false });
    return found;
  };

  const colors = [...brand]
    .filter(([, value]) => /^#[0-9a-f]{6}$/i.test(value))
    .map(([name, value], index) => {
      const hex = value.toUpperCase();
      const ratio = computeContrast(hex, board);
      const seen = visions.map(([, matrix]) => simulate(hex, matrix));
      return { name, hex, index, palette: findPalette(name), ratio, viable: ratio >= 3, roles: findRoles(name), seen, labs: seen.map(toOklab) };
    });
  document.querySelector('#color-count').textContent = String(colors.length);
  choices.reference ||= nameOf.get(theme.color('given').toUpperCase()) ?? colors[0].name;

  // ---- A tabela ----

  const { drawSolid, drawRegion, drawCurve } = makeDrawing(theme);
  table.innerHTML = `<thead><tr>
      <th scope="col">${writeMenuButton(0, 'Cor')}
        <span class="color-facts legend" aria-hidden="true"><span>nome</span><span>paleta</span><span class="code-ratio"><span>código</span><span>contraste</span></span><span>papel</span></span></th>
      ${visions.map(([title], vision) => `<th scope="col">${writeMenuButton(vision + 1, title)}</th>`).join('')}
    </tr></thead><tbody></tbody>`;
  const body = table.tBodies[0];
  for (const color of colors) {
    // A cor sem papel tem o traço de um dado: o normal.
    const role = color.roles[0]?.role ?? 'given';
    const row = document.createElement('tr');
    row.dataset.name = color.name;
    row.innerHTML = `<th scope="row"><span class="color-facts">
        <span><code>${color.name}</code></span>
        <span>${color.palette}</span>
        <span class="code-ratio"><span class="hex">${color.hex}</span><span><span class="visually-hidden">contraste </span>${writeRatio(color.ratio)}</span></span>
        <span>${color.roles.length ? writeRoles(color.roles) : '<span aria-hidden="true">—</span><span class="visually-hidden">sem papel</span>'}</span>
      </span></th>${color.seen
        .map((value) => `<td><span class="figures">${color.viable ? drawSolid(value) + drawRegion(role, value) + drawCurve(role, value) : drawSolid(value)}<span class="visually-hidden">${value}</span><span class="delta"></span></span></td>`)
        .join('')}`;
    color.row = row;
    body.append(row);
  }

  // ---- Os menus ----

  const colorOptions = colors.map((c) => [c.name, `${c.name} (${c.hex})`]);
  menus.innerHTML =
    writeMenu(
      0,
      'Cor',
      `<fieldset><legend>Ordenar por</legend>${writeRadios(0, colorSorts)}</fieldset>
      <label class="samples-field">Paleta <select data-choice="palette">${writeOptions([['', 'todas'], ...[...new Set(colors.map((c) => c.palette))].map((p) => [p, p])])}</select></label>
      <label class="samples-field">Papel <select data-choice="role">${writeOptions([['', 'todos'], ...roleOrder.map((r) => [r, roleNames[r]]), ['book', 'algum papel no livro'], ['none', 'sem papel']])}</select></label>
      <label class="samples-field">Uso <select data-choice="use">${writeOptions([['', 'todas'], ['viable', 'viáveis no applet: 3:1 ou mais'], ['fill', 'só preenchimento: menos de 3:1']])}</select></label>
      <label class="samples-field">Nome ou código <input type="search" data-choice="search" autocomplete="off" spellcheck="false"></label>`,
    ) +
    visions
      .map(([title], vision) =>
        writeMenu(
          vision + 1,
          title,
          `<fieldset><legend>Ordenar por</legend>${writeRadios(vision + 1, visionSorts)}</fieldset>
          <label class="samples-field">Cor de referência <select data-choice="reference">${writeOptions(colorOptions)}</select></label>
          <label class="samples-field">Mostrar <select data-choice="near" data-vision="${vision}">${writeOptions([['0', 'todas as cores'], ...nearLimits.map((d) => [String(d), `a menos de Δ ${d} da referência`])])}</select></label>`,
        ),
      )
      .join('');

  // O menu abre logo abaixo do botão, dentro da tela. Ele fica na camada de cima da
  // página (popover), fora da tabela que rola, e a posição dele é a da página.
  for (const menu of menus.querySelectorAll('.samples-menu')) {
    menu.addEventListener('beforetoggle', (event) => {
      if (event.newState !== 'open') return;
      const box = table.querySelector(`[popovertarget="${menu.id}"]`).getBoundingClientRect();
      const width = Math.min(18 * parseFloat(getComputedStyle(document.documentElement).fontSize), innerWidth - 32);
      menu.style.width = `${width}px`;
      menu.style.left = `${scrollX + Math.min(Math.max(box.left, 16), innerWidth - width - 16)}px`;
      menu.style.top = `${scrollY + box.bottom + 4}px`;
    });
  }

  menus.addEventListener('input', ({ target: control }) => {
    if (control.type === 'radio') {
      const column = Number(control.dataset.column);
      if (control.value !== 'none') choices.sort = { column, key: control.value };
      else if (choices.sort.column === column) choices.sort = { column: 0, key: 'file' };
    } else if (control.dataset.choice === 'near') choices.near[Number(control.dataset.vision)] = Number(control.value);
    else choices[control.dataset.choice] = control.value;
    showRows();
  });
  status.querySelector('.samples-reset').addEventListener('click', () => {
    clearChoices();
    showRows();
  });

  // ---- Filtrar e ordenar ----

  const computeDistanceToReference = (color, vision) => computeDistance(color.labs[vision], colors.find((c) => c.name === choices.reference).labs[vision]);

  function passes(color) {
    if (choices.palette && color.palette !== choices.palette) return false;
    const { role } = choices;
    if (role === 'none' ? color.roles.length : role === 'book' ? !color.roles.some((r) => r.book) : role && !color.roles.some((r) => r.role === role)) return false;
    if ((choices.use === 'viable' && !color.viable) || (choices.use === 'fill' && color.viable)) return false;
    const search = choices.search.trim().toLowerCase().replace(/^#/, '');
    if (search && !color.name.includes(search) && !color.hex.toLowerCase().includes(search)) return false;
    return choices.near.every((limit, vision) => !limit || computeDistanceToReference(color, vision) < limit);
  }

  function sortColors(shown) {
    const { column, key } = choices.sort;
    const vision = column - 1;
    const sortBy = (rank) => [...shown].sort((a, b) => rank(a) - rank(b) || a.index - b.index);
    if (key === 'name') return [...shown].sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    if (key === 'palette') return [...shown].sort((a, b) => a.palette.localeCompare(b.palette, 'pt') || a.index - b.index);
    if (key === 'ratio') return sortBy((c) => -c.ratio);
    // Dado, resultado, apoio; em cada um, o do livro antes; as cores sem papel no fim.
    if (key === 'role') return sortBy(({ roles: [first] }) => (first ? 2 * roleOrder.indexOf(first.role) + (first.book ? 0 : 1) : roleOrder.length * 2));
    if (key === 'lightness') return sortBy((c) => c.labs[vision][0]);
    if (key === 'distance') return sortBy((c) => computeDistanceToReference(c, vision));
    if (key === 'hue') {
      // Pelo ângulo do matiz no OKLab; os cinzas depois, da mais escura para a mais clara.
      return sortBy((c) => {
        const [lightness, a, b] = c.labs[vision];
        return Math.hypot(a, b) < grayChroma ? 1000 + lightness : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
      });
    }
    if (key === 'chain') {
      // Começa pela mais escura, e cada passo vai para a mais próxima das que faltam.
      const left = sortBy((c) => c.labs[vision][0]);
      const chain = left.splice(0, 1);
      while (left.length) {
        const last = chain.at(-1).labs[vision];
        let nearest = 0;
        left.forEach((c, i) => {
          if (computeDistance(c.labs[vision], last) < computeDistance(left[nearest].labs[vision], last)) nearest = i;
        });
        chain.push(...left.splice(nearest, 1));
      }
      return chain;
    }
    return sortBy((c) => c.index);
  }

  function showRows() {
    const shown = colors.filter(passes);
    for (const color of colors) color.row.hidden = !shown.includes(color);
    body.append(...sortColors(shown).map((c) => c.row));

    // O Δ fica à vista na coluna que usa a cor de referência.
    visions.forEach((_, vision) => {
      const usesReference = choices.near[vision] > 0 || (choices.sort.column === vision + 1 && choices.sort.key === 'distance');
      for (const color of colors) color.row.cells[vision + 1].querySelector('.delta').textContent = usesReference ? `Δ ${computeDistanceToReference(color, vision).toFixed(1)}` : '';
    });

    // Os botões do cabeçalho dizem, à vista e ao leitor de tela, que coluna ordena ou filtra.
    const filtered = [Boolean(choices.palette || choices.role || choices.use || choices.search.trim()), ...choices.near.map(Boolean)];
    const sorted = (column) => choices.sort.column === column && choices.sort.key !== 'file';
    [...table.tHead.rows[0].cells].forEach((cell, column) => {
      const button = cell.querySelector('button');
      const active = filtered[column] || sorted(column);
      button.classList.toggle('is-active', active);
      button.querySelector('i').className = `bi bi-funnel${active ? '-fill' : ''}`;
      button.querySelector('.samples-menu-state').textContent = [sorted(column) && ', ordenada', filtered[column] && ', filtrada'].filter(Boolean).join('');
      if (sorted(column)) cell.setAttribute('aria-sort', ariaSorts[choices.sort.key]);
      else cell.removeAttribute('aria-sort');
    });
    // Os controles mostram o que está valendo: a escolha num menu pode desfazer a de outro.
    for (const radio of menus.querySelectorAll('input[type="radio"]')) {
      const column = Number(radio.dataset.column);
      radio.checked = choices.sort.column === column ? radio.value === choices.sort.key : radio.value === 'none';
    }
    for (const control of menus.querySelectorAll('[data-choice]')) {
      const value = control.dataset.choice === 'near' ? String(choices.near[Number(control.dataset.vision)]) : choices[control.dataset.choice];
      if (control.value !== value) control.value = value;
    }

    status.querySelector('[role="status"]').textContent = shown.length === colors.length ? `${colors.length} cores.` : `${shown.length} de ${colors.length} cores.`;
    // O botão some sem sair do lugar: a tabela não pula para baixo quando ele aparece.
    status.querySelector('.samples-reset').style.visibility = filtered.some(Boolean) || choices.sort.key !== 'file' ? '' : 'hidden';
    keepReachable(table);
  }

  showRows();
}
