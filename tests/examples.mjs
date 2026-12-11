// Os exemplos de código com figura da parte Autoria: um bloco ```{.js .example name="..."}
// com um applet inteiro, cuja figura estática (autoria/figuras/<name>.png) o script
// tests/figures.mjs tira num navegador. O teste tests/unit/figures.test.mjs confere que
// cada exemplo tem a figura e que ela foi tirada do código que está no texto.
//
// Atributos do bloco, além de name:
//   spoken="..."     o nome do applet (padrão: o name)
//   boards="a b"     os quadros, na ordem; sem ele, os que o applet pede, como num
//                    bloco do capítulo sem partes escritas
//   live="a b"       as expressões que aparecem embaixo dos quadros
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
export const folder = 'autoria/';
export const figures = `${folder}figuras/`;
export const manifest = `${figures}exemplos.json`;

const attribute = (text, name) => text.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];

// Cada exemplo: { file, name, spoken, boards, live, code, hash }. Um bloco recuado (o
// campo de uma ficha) perde o recuo.
export function readExamples() {
  const examples = [];
  for (const file of readdirSync(new URL(folder, root)).filter((name) => name.endsWith('.qmd'))) {
    const text = readFileSync(new URL(`${folder}${file}`, root), 'utf8');
    for (const [, indent, fence, attributes, body] of text.matchAll(/^((?::   )?[ ]*)(`{3,})\{([^}\n]*\.example\b[^}\n]*)\}\n([\s\S]*?)\n[ ]*\2[ ]*$/gm)) {
      const name = attribute(attributes, 'name');
      const pad = indent.replace(/:/, ' ').length;
      const code = body
        .split('\n')
        .map((line) => line.slice(Math.min(pad, line.length - line.trimStart().length)))
        .join('\n');
      const boards = attribute(attributes, 'boards')?.split(/\s+/).filter(Boolean) ?? [];
      const live = attribute(attributes, 'live')?.split(/\s+/).filter(Boolean) ?? [];
      const spoken = attribute(attributes, 'spoken') ?? name;
      const hash = createHash('sha256').update(JSON.stringify({ code, boards, live })).digest('hex').slice(0, 16);
      examples.push({ file: `${folder}${file}`, name, spoken, boards, live, code, hash });
    }
  }
  return examples;
}

export function readManifest() {
  try {
    return JSON.parse(readFileSync(new URL(manifest, root), 'utf8'));
  } catch {
    return {};
  }
}
