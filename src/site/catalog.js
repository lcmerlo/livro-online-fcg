// As fichas dos apêndices (as seções .catalog: as funções do applet, os elementos, os
// métodos, as contas e os applets do catálogo) e os links até elas. Só as páginas de
// apendice/ carregam este arquivo (apendice/_metadata.yml). Sem JavaScript, as fichas
// ficam abertas e os links continuam links.
//
//   - Cada ficha se fecha: o título vira um botão que abre e fecha o resto (o acordeão
//     do WAI-ARIA: o botão fica dentro do título, que continua sendo um título). Um
//     link que leva a uma ficha, ou a algo dentro dela, a abre.
//   - Um link para uma ficha, em qualquer página daqui, mostra num balão o começo dela,
//     até o diagrama (o bloco .diagram), quando o cursor passa sobre ele ou o foco chega.
//     O balão é o tippy que o Quarto já põe em toda página.
//   - No código de um exemplo (um bloco ```{.js .example}), a primeira vez que aparece
//     um comando que tem ficha vira um link para ela.

const guidePage = 'autoria-de-applets.html';

// ---- Abrir e fechar ----

// O "hidden=until-found" deixa a busca do navegador (Ctrl+F) achar o texto de uma
// ficha fechada e abri-la; onde ele não existe, a ficha fica só escondida.
const findsHidden = 'onbeforematch' in document.body;

function setOpen(section, open) {
  const button = section.querySelector(':scope > :is(h2, h3, h4, h5) > .catalog-toggle');
  const body = section.querySelector(':scope > .catalog-body');
  if (!button || !body) return;
  button.setAttribute('aria-expanded', String(open));
  if (open) body.removeAttribute('hidden');
  else body.setAttribute('hidden', findsHidden ? 'until-found' : '');
}

function addToggles(sections) {
  for (const section of sections) {
    const heading = section.firstElementChild;
    if (!heading?.matches('h2, h3, h4, h5') || !section.id) continue;
    const body = document.createElement('div');
    body.className = 'catalog-body';
    body.id = `${section.id}-body`;
    body.append(...[...section.children].slice(1));
    section.append(body);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'catalog-toggle';
    button.setAttribute('aria-controls', body.id);
    button.append(...heading.childNodes);
    heading.append(button);
    button.addEventListener('click', () => setOpen(section, button.getAttribute('aria-expanded') !== 'true'));
    body.addEventListener('beforematch', () => setOpen(section, true));
    setOpen(section, false);
  }
}

// Abre as fichas em volta de um elemento, e a própria ficha, se ele for uma.
function reveal(element) {
  let opened = false;
  for (let node = element; node; node = node.parentElement) {
    if (node.matches('section.catalog')) {
      const body = node.querySelector(':scope > .catalog-body');
      if (body?.hasAttribute('hidden')) {
        setOpen(node, true);
        opened = true;
      }
    }
  }
  return opened;
}

function revealHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (target && reveal(target)) target.scrollIntoView();
}

// O botão que abre e fecha todas, no alto da página: para ler tudo de uma vez, ou para
// a busca do navegador onde ela não abre as fichas sozinha.
function addOpenAll(sections) {
  const header = document.querySelector('#title-block-header');
  if (!header || sections.length < 2) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'catalog-all';
  const label = () => (sections.every((s) => s.querySelector(':scope > .catalog-body:not([hidden])')) ? 'Fechar todas as fichas' : 'Abrir todas as fichas');
  button.textContent = label();
  button.addEventListener('click', () => {
    const open = label().startsWith('Abrir');
    sections.forEach((section) => setOpen(section, open));
    button.textContent = label();
  });
  document.addEventListener('click', (event) => {
    if (event.target.closest('.catalog-toggle')) button.textContent = label();
  });
  header.after(button);
}

// ---- As fichas desta página e das outras ----

const pages = new Map();

// A página de um link, já lida: esta, ou outra de apendice/, pedida uma vez só.
function pageOf(url) {
  if (url.pathname === location.pathname) return Promise.resolve(document);
  const path = url.pathname;
  if (!pages.has(path)) {
    pages.set(
      path,
      fetch(path)
        .then((response) => (response.ok ? response.text() : ''))
        .then((html) => new DOMParser().parseFromString(html, 'text/html'))
        .catch(() => null),
    );
  }
  return pages.get(path);
}

// Os blocos de uma ficha depois do título, esteja ela aberta pelo addToggles ou não.
const blocksOf = (section) =>
  [...section.children].slice(1).flatMap((child) => (child.classList.contains('catalog-body') ? [...child.children] : [child]));

// O título de uma ficha, sem o número da seção e sem o ícone de link.
function titleOf(section) {
  const title = document.createElement('p');
  title.className = 'catalog-preview-title';
  title.innerHTML = section.firstElementChild.innerHTML;
  title.querySelectorAll('.header-section-number, .anchorjs-link').forEach((node) => node.remove());
  const button = title.querySelector('.catalog-toggle');
  if (button) button.replaceWith(...button.childNodes);
  return title;
}

// O que o balão mostra: numa ficha, o título e o começo, até o diagrama (sem ele, só a
// primeira frase); num termo de uma lista de definições, o termo e a definição.
function previewOf(target) {
  const box = document.createElement('div');
  const section = target.matches('section.catalog') ? target : null;
  if (section) {
    box.append(titleOf(section));
    const blocks = blocksOf(section).filter((block) => !block.matches('.applet, dl'));
    const diagram = blocks.findIndex((block) => block.matches('.diagram') || block.querySelector('.diagram'));
    const chosen = diagram === -1 ? blocks.filter((block) => block.matches('p')).slice(0, 1) : blocks.slice(0, diagram + 1);
    box.append(...chosen.map((block) => block.cloneNode(true)));
  } else {
    const term = target.closest('dt');
    if (!term || !term.nextElementSibling?.matches('dd')) return null;
    const list = document.createElement('dl');
    list.append(term.cloneNode(true), term.nextElementSibling.cloneNode(true));
    box.append(list);
  }
  box.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  box.querySelectorAll('.code-copy-button').forEach((node) => node.remove());
  return box.innerHTML;
}

// ---- O balão ----

const previewed = new WeakSet();

async function addPreview(link) {
  previewed.add(link);
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || !url.hash) return;
  const doc = await pageOf(url);
  const target = doc?.getElementById(decodeURIComponent(url.hash.slice(1)));
  const content = target && previewOf(target);
  if (!content || !window.tippy) return;
  const instance = window.tippy(link, {
    content: `<div class="catalog-preview">${content}</div>`,
    allowHTML: true,
    theme: 'quarto',
    placement: 'bottom-start',
    maxWidth: 560,
    delay: [150, 0],
    arrow: false,
    interactive: true,
    interactiveBorder: 10,
    appendTo: () => document.body,
  });
  if (link.matches(':hover, :focus-visible')) instance.show();
}

function watchLinks() {
  const start = (event) => {
    const link = event.target.closest?.('main a[href*="#"]');
    if (!link || previewed.has(link) || link.matches('.quarto-xref, .anchorjs-link, .footnote-ref') || link.closest('.catalog-toggle, .sourceCode a[aria-hidden]')) return;
    addPreview(link);
  };
  document.addEventListener('mouseover', start);
  document.addEventListener('focusin', start);
}

// ---- Os comandos no código dos exemplos ----

// O que procurar no código, conforme a parte do Apêndice C em que a ficha está. O nome é
// o primeiro código do título da ficha; um nome com ponto (tex.number) vale pelo fim.
const patterns = {
  'o-que-o-applet-recebe': (name) => `\\b${name}(?=\\s*\\()`,
  'elementos-novos': (name) => `'${name}'`,
  'elementos-nativos': (name) => `'${name}'`,
  atributos: (name) => `\\b${name}(?=\\s*:)`,
  metodos: (name) => `(?<=\\.)${name}(?=\\()`,
  'contas-e-escrita': (name) => {
    const [owner, last] = name.includes('.') ? [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.') + 1)] : [null, name];
    // tex.number e text.number têm a mesma ficha.
    const before = owner === 'tex' ? '(?<=\\b(?:tex|text)\\.)' : owner ? `(?<=\\b${owner.replaceAll('.', '\\.')}\\.)` : '(?<![.\\w])';
    return `${before}${last}(?=\\()`;
  },
};

// As fichas do Apêndice C que um comando pode citar: [padrão, endereço].
async function commandsOf(guide, href) {
  const list = [];
  for (const section of guide.querySelectorAll('section.catalog')) {
    const part = section.closest('section.level2')?.id;
    const name = section.firstElementChild?.querySelector('code')?.textContent;
    if (!patterns[part] || !name || !/^[\w.]+$/.test(name)) continue;
    list.push([new RegExp(patterns[part](name), 'g'), `${href}#${section.id}`]);
  }
  // Os atributos, termos com âncora na parte "Atributos": `role:` num objeto.
  for (const term of guide.querySelectorAll('#atributos dt [id], #atributos dt[id]')) {
    const name = term.querySelector('code')?.textContent ?? term.textContent;
    if (/^\w+$/.test(name)) list.push([new RegExp(`\\b${name}(?=\\s*:)`, 'g'), `${href}#${term.id}`]);
  }
  return list;
}

// No código de um exemplo, cada comando com ficha vira link na primeira vez que
// aparece. Os nomes ficam dentro de um só pedaço do realce de sintaxe ('segment',
// addBoard, X); o resto do texto em volta só serve para reconhecê-los. Comentários
// ficam de fora.
function addCodeLinks(code, commands) {
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let text = '';
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    nodes.push({ node, start: text.length });
    text += node.data;
  }
  const claimed = [];
  for (const [pattern, href] of commands) {
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      const owner = nodes.findLast((n) => n.start <= start);
      if (!owner || end > owner.start + owner.node.data.length) continue;
      if (owner.node.parentElement.closest('.co')) continue;
      if (claimed.some((c) => start < c.end && c.start < end)) continue;
      claimed.push({ owner, start, end, href });
      break;
    }
  }
  // De trás para a frente, para as posições guardadas continuarem certas.
  claimed.sort((a, b) => b.start - a.start);
  for (const { owner, start, end, href } of claimed) {
    const node = owner.node;
    const tail = node.splitText(end - owner.start);
    const piece = node.splitText(start - owner.start);
    const link = document.createElement('a');
    link.href = href;
    link.className = 'catalog-link';
    link.textContent = piece.data;
    piece.replaceWith(link);
    void tail;
  }
}

async function linkExamples() {
  const blocks = document.querySelectorAll('main pre.example > code');
  if (blocks.length === 0) return;
  const here = location.pathname.endsWith(`/${guidePage}`);
  const guide = here ? document : await pageOf(new URL(guidePage, location.href));
  if (!guide) return;
  const commands = await commandsOf(guide, here ? '' : guidePage);
  blocks.forEach((code) => addCodeLinks(code, commands));
}

// ---- Início ----

const sections = [...document.querySelectorAll('main section.catalog')];
addToggles(sections);
addOpenAll(sections);
revealHash();
addEventListener('hashchange', revealHash);
// Um link para o endereço em que a página já está não muda o hash.
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href*="#"]');
  if (!link) return;
  const url = new URL(link.href, location.href);
  if (url.pathname === location.pathname && url.hash === location.hash) revealHash();
});
watchLinks();
linkExamples();
