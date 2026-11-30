// As citações dos apêndices pelo nome da seção, como `Apêndice B, "Um applet no capítulo"`,
// nos documentos, nas páginas e nos comentários do código. Os apêndices citam-se pelo
// nome, e não pelo número (B.1, B.2…), que o Quarto dá sozinho e que muda quando entra
// uma seção (decisão de 2026-11-30, PR 3 da fusão). O teste confere que cada nome citado
// é o título de uma seção do apêndice, ou o do próprio apêndice: uma seção renomeada faz
// o teste falhar até as citações acompanharem.
//
// O mesmo vale para as seções numeradas das diretrizes técnicas, dos Princípios e das
// pendências, citadas como "§N" com o nome do documento: "diretrizes, §4.5", "§22 dos
// Princípios", "`pendencias.md`, §6". O teste confere que cada número citado é o de um título
// numerado do documento ("## 4. Applets", "### 4.5 Como se escreve…").
//
// Ficam de fora os registros, que não se reescrevem (`_interno/diretrizes/decisoes.md` e
// os do livro-base, congelados), os capítulos antigos (`_interno/oficina/`), os rascunhos,
// fora do git, e o que é gerado ou vem de fora. Ficam sem conferência os "§N" que não dizem
// o documento: os do Apêndice B e de `modelos/esqueleto.qmd`, como "(§23, §35)", que pela
// convenção do Apêndice B são dos Princípios; os da tabela do Apêndice A que compara o
// sistema do livro-base com as diretrizes; e as citações internas de cada texto.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// A letra de cada apêndice é a posição dele na lista de _quarto-autoria.yml.
const appendixFiles = [...read('_quarto-autoria.yml').split(/^\s*appendices:\s*$/m)[1].matchAll(/^\s*-\s*(apendice\/\S+\.qmd)\s*$/gm)].map((m) => m[1]);
const letters = new Map(appendixFiles.map((file, i) => [String.fromCharCode(65 + i), file]));

// Os títulos de um apêndice, sem os atributos do fim ({#nome .classe}). Os blocos de código
// ficam de fora: um "# comentário" num exemplo não é título.
function titlesOf(file) {
  const text = read(file).replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
  return new Set([...text.matchAll(/^#{1,6}\s+(.+?)\s*(?:\{[^}]*\})?\s*$/gm)].map((m) => m[1]));
}

const skipFolders = new Set(['.git', '.quarto', 'node_modules', 'docs', 'docs-autoria', 'vendor', 'rascunhos', '_scratch', '_freeze', 'output', 'site_libs']);
// Este arquivo também fica de fora: os exemplos do padrão, abaixo, não são citações.
const skipPaths = new Set(['_interno/livro-base', '_interno/oficina', '_interno/diretrizes/decisoes.md', 'tests/unit/citations.test.mjs']);
const readable = /\.(?:md|qmd|yml|js|mjs|ts|lua|scss|html)$/;

function walk(folder) {
  return readdirSync(new URL(folder || '.', root), { withFileTypes: true }).flatMap((entry) => {
    const path = folder ? `${folder}/${entry.name}` : entry.name;
    if (skipPaths.has(path)) return [];
    if (entry.isDirectory()) return skipFolders.has(entry.name) ? [] : walk(path);
    return readable.test(entry.name) ? [path] : [];
  });
}

// "Apêndice B, "Título"", "Apêndice B, seção "Título"" e "Apêndice C ("Título")", com aspas
// retas ou curvas.
const citation = /Apêndice ([A-Z])(?:, (?:seção )?| \()["“]([^"”\n]+)["”]/g;

const files = walk('');

const citations = files.flatMap((file) =>
  [...read(file).matchAll(citation)].map((m) => ({ file, letter: m[1], title: m[2] })),
);

test('a lista dos apêndices foi lida de _quarto-autoria.yml', () => {
  assert.ok(appendixFiles.length >= 2, `apêndices lidos: ${appendixFiles.join(', ')}`);
});

test('cada "Apêndice X, "Título"" citado é o título de uma seção do apêndice', () => {
  assert.ok(citations.length > 0, 'nenhuma citação encontrada: o padrão de busca mudou?');
  const titles = new Map([...letters].map(([letter, file]) => [letter, titlesOf(file)]));
  const wrong = citations
    .filter(({ letter, title }) => !titles.get(letter)?.has(title))
    .map(({ file, letter, title }) => `${file}: Apêndice ${letter}, "${title}"${letters.has(letter) ? ` não é um título de ${letters.get(letter)}` : ': não há esse apêndice'}`);
  assert.deepEqual(wrong, []);
});

// As seções numeradas: "§N" ou "§N.M", sozinhas ou em sequência ("§5, §22", "§1.2 e §1.3").
const sections = String.raw`§\d+(?:\.\d+)?(?:(?:, | e )§\d+(?:\.\d+)?)*`;

// Cada documento, com o que vem antes do "§" ("diretrizes, ", "Princípios ") ou depois
// (" das diretrizes"). O caminho, quando vem, fica antes do nome do arquivo e não muda nada.
const documents = [
  {
    name: 'diretrizes técnicas',
    file: '_interno/diretrizes/diretrizes-tecnicas.md',
    before: 'diretrizes(?: técnicas|-tecnicas\\.md`?)?, ',
    after: ' das diretrizes',
  },
  {
    name: 'Princípios',
    file: '_interno/diretrizes/Princípios e Especificações Operacionais-26-10-03.md',
    before: 'Princípios,? ',
    after: ' dos Princípios',
  },
  {
    name: 'pendências',
    file: '_interno/diretrizes/pendencias.md',
    before: 'pendencias\\.md`?, ',
  },
];

// Os números dos títulos numerados de um documento: "4" de "## 4. Applets", "4.5" de
// "### 4.5 Como se escreve um applet hoje".
function sectionsOf(file) {
  return new Set([...titlesOf(file)].map((title) => title.match(/^\d+(?=\.\s)|^\d+\.\d+(?=\s)/)?.[0]).filter(Boolean));
}

const sectionCitations = documents.flatMap((doc) => {
  const pattern = new RegExp(`(?:${doc.before})(${sections})${doc.after ? `|(${sections})${doc.after}` : ''}`, 'g');
  return files.flatMap((file) =>
    [...read(file).matchAll(pattern)].flatMap((m) =>
      [...(m[1] ?? m[2]).matchAll(/§(\d+(?:\.\d+)?)/g)].map((n) => ({ file, doc, number: n[1] })),
    ),
  );
});

test('cada "§N" citado com o nome das diretrizes, dos Princípios ou das pendências é um título numerado do documento', () => {
  for (const doc of documents) {
    assert.ok(sectionCitations.some((c) => c.doc === doc), `nenhuma citação de ${doc.name} encontrada: o padrão de busca mudou?`);
  }
  const numbers = new Map(documents.map((doc) => [doc, sectionsOf(doc.file)]));
  const wrong = sectionCitations
    .filter(({ doc, number }) => !numbers.get(doc).has(number))
    .map(({ file, doc, number }) => `${file}: ${doc.name}, §${number} não é um título numerado de ${doc.file}`);
  assert.deepEqual(wrong, []);
});
