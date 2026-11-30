// As citações dos apêndices pelo nome da seção, como `Apêndice B, "Um applet no capítulo"`,
// nos documentos, nas páginas e nos comentários do código. Os apêndices citam-se pelo
// nome, e não pelo número (B.1, B.2…), que o Quarto dá sozinho e que muda quando entra
// uma seção (decisão de 2026-11-30, PR 3 da fusão). O teste confere que cada nome citado
// é o título de uma seção do apêndice, ou o do próprio apêndice: uma seção renomeada faz
// o teste falhar até as citações acompanharem.
//
// Ficam de fora os registros, que não se reescrevem (`_interno/diretrizes/decisoes.md` e
// os do livro-base, congelados), os capítulos antigos (`_interno/oficina/`), os rascunhos,
// fora do git, e o que é gerado ou vem de fora.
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

const citations = walk('').flatMap((file) =>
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
