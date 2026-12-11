// As figuras estáticas dos exemplos de código da parte Autoria (tests/examples.mjs): cada
// exemplo tem a sua figura, mostrada no texto, e ela foi tirada do código que está lá.
// Mudou o código de um exemplo, o teste falha até a figura ser tirada de novo:
//   (cd tests && node figures.mjs)
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { figures, readExamples, readManifest } from '../examples.mjs';

const root = new URL('../../', import.meta.url);
const examples = readExamples();
const saved = readManifest();
const again = 'tire a figura de novo: (cd tests && node figures.mjs)';

test('os exemplos com figura têm nome, e nomes diferentes', () => {
  const names = examples.map(({ name }) => name);
  for (const { file, name } of examples) assert.ok(name && /^[a-z0-9-]+$/.test(name), `${file}: um .example sem name="..." (letras minúsculas, números e hífen)`);
  assert.deepEqual(names, [...new Set(names)], 'dois exemplos com o mesmo name');
});

for (const { file, name, hash } of examples) {
  test(`exemplo ${name}: a figura existe, foi tirada deste código e aparece no texto`, () => {
    assert.ok(existsSync(new URL(`${figures}${name}.png`, root)), `${file}: falta ${figures}${name}.png; ${again}`);
    assert.equal(saved[name], hash, `${file}: o código mudou depois da figura; ${again}`);
    assert.ok(readFileSync(new URL(file, root), 'utf8').includes(`(figuras/${name}.png)`), `${file}: a figura figuras/${name}.png não aparece no texto`);
  });
}

test('nenhuma figura sem exemplo', () => {
  const pictures = existsSync(new URL(figures, root)) ? readdirSync(new URL(figures, root)).filter((name) => name.endsWith('.png')) : [];
  for (const picture of pictures) {
    assert.ok(examples.some(({ name }) => `${name}.png` === picture), `${figures}${picture} não é de nenhum exemplo: rode (cd tests && node figures.mjs), que a apaga`);
  }
});
