// As citações dos capítulos de Autoria pelo título da seção, como `Autoria de capítulos,
// "Um applet no capítulo"`, nos documentos, nas páginas e nos comentários do código. Um
// capítulo de Autoria se cita pelo título, e uma seção, pelo título dela, e não pelo
// número (3.2, 3.3…), que o Quarto dá sozinho e que muda quando entra um capítulo ou uma
// seção (decisões de 2026-11-30, PR 3 da fusão, e de 2026-12-11, quando os apêndices
// passaram a capítulos da parte Autoria). O teste confere que cada título citado é o de
// uma seção do capítulo, ou o do próprio capítulo: uma seção renomeada faz o teste falhar
// até as citações acompanharem. A forma de antes, pela letra do apêndice ("Apêndice B"),
// também faz o teste falhar.
//
// O mesmo vale para as seções numeradas das diretrizes técnicas, dos Princípios e das
// pendências, citadas como "§N" com o nome do documento: "diretrizes, §4.5", "§22 dos
// Princípios", "`pendencias.md`, §5". O teste confere que cada número citado é o de um título
// numerado do documento ("## 4. Applets", "### 4.5 Como se escreve…").
//
// Só os arquivos do git, os que o GitHub vê: os de fora (os rascunhos, os PROGRESSO.md, o
// que é gerado) não fazem o teste falhar só no computador. Ficam de fora também os
// registros, que não se reescrevem (`_interno/diretrizes/decisoes.md` e os do livro-base,
// congelados), e o que vem de fora (`vendor/`). Ficam sem conferência os "§N" que não dizem
// o documento: os de Autoria de capítulos e de `componentes/esqueleto.qmd`, como "(§23, §35)",
// que pela convenção de Autoria de capítulos são dos Princípios; os da tabela de
// Organização do material que compara o sistema do livro-base com as diretrizes; e as
// citações internas de cada texto.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// Os títulos de um arquivo, sem os atributos do fim ({#nome .classe}). O cabeçalho YAML e
// os blocos de código ficam de fora: um "# comentário" neles não é título.
function titlesOf(file) {
  const text = read(file)
    .replace(/^---\n[\s\S]*?\n---[ \t]*(?:\n|$)/, '')
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
  return new Set([...text.matchAll(/^#{1,6}\s+(.+?)\s*(?:\{[^}]*\})?\s*$/gm)].map((m) => m[1]));
}

// Os capítulos da parte "Autoria" de _quarto-autoria.yml, cada um com o título (o do
// "# Título" do arquivo) e os das seções.
const authoringPart = read('_quarto-autoria.yml').split(/^\s*-\s*part:\s*["']?Autoria["']?\s*$/m)[1]?.split(/^\s*-\s*part:/m)[0] ?? '';
const chapterFiles = [...authoringPart.matchAll(/^\s*-\s*(autoria\/\S+\.qmd)\s*$/gm)].map((m) => m[1]);
const chapters = new Map(
  chapterFiles.map((file) => {
    const text = read(file).replace(/^---\n[\s\S]*?\n---[ \t]*(?:\n|$)/, '');
    return [text.match(/^#\s+(.+?)\s*(?:\{[^}]*\})?\s*$/m)?.[1], file];
  }),
);

// Só os arquivos do git (os que estão no disco: uma exclusão ainda sem commit fica de fora).
const skipFolders = ['vendor/', '_interno/livro-base/', 'node_modules/'];
// Este arquivo também fica de fora: os exemplos do padrão, acima, não são citações.
const skipPaths = new Set(['_interno/diretrizes/decisoes.md', 'tests/unit/citations.test.mjs']);
const readable = /\.(?:md|qmd|yml|js|mjs|ts|lua|scss|html)$/;
const files = execFileSync('git', ['ls-files', '-z'], { cwd: fileURLToPath(root), encoding: 'utf8' })
  .split('\0')
  .filter((path) => readable.test(path) && !skipPaths.has(path) && !skipFolders.some((folder) => path.startsWith(folder)))
  .filter((path) => existsSync(new URL(path, root)));

// "Título do capítulo, "Seção"", "Título do capítulo, seção "Seção"" e "Título do capítulo
// ("Seção")", com aspas retas ou curvas; a seção pode ser um link, como "[Seção](arquivo.qmd#id)".
// O título não pode vir colado a outra letra.
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const citation = new RegExp(`(?<![\\p{L}])(${[...chapters.keys()].map(escape).join('|')})(?:, (?:seção )?| \\()["“]([^"”\\n]+)["”]`, 'gu');
// A forma de antes, pela letra: "Apêndice B", "Apêndices A a G".
const oldCitation = /Apêndices? [A-Z](?![\p{L}])/gu;

const citations = files.flatMap((file) =>
  [...read(file).matchAll(citation)].map((m) => ({ file, chapter: m[1], title: m[2].replace(/^\[([^\]]+)\]\([^)]*\)$/, '$1') })),
);

test('os capítulos da parte Autoria foram lidos de _quarto-autoria.yml', () => {
  assert.ok(chapterFiles.length >= 2, `capítulos lidos: ${chapterFiles.join(', ')}`);
  assert.equal(chapters.size, chapterFiles.length, `um capítulo sem título "# …", ou dois com o mesmo: ${[...chapters.keys()].join(', ')}`);
});

test('cada "Capítulo, "Seção"" citado é o título de uma seção do capítulo', () => {
  assert.ok(citations.length > 0, 'nenhuma citação encontrada: o padrão de busca mudou?');
  const titles = new Map([...chapters].map(([chapter, file]) => [chapter, titlesOf(file)]));
  const wrong = citations
    .filter(({ chapter, title }) => !titles.get(chapter).has(title))
    .map(({ file, chapter, title }) => `${file}: ${chapter}, "${title}" não é um título de ${chapters.get(chapter)}`);
  assert.deepEqual(wrong, []);
});

test('nenhuma citação pela letra de um apêndice, a forma de antes da parte Autoria', () => {
  const old = files.flatMap((file) => {
    const text = read(file);
    return [...text.matchAll(oldCitation)].map((m) => `${file}:${text.slice(0, m.index).split('\n').length}: "${m[0]}", a forma de antes: cite o capítulo pelo título`);
  });
  assert.deepEqual(old, []);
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
