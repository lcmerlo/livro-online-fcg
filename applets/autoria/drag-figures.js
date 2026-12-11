// Figuras que se arrastam inteiras (Autoria de applets, "Arrastar a figura inteira", e
// componentes/interacao.qmd, para os testes). Arrastar pela figura a
// leva para outro lugar, sem mudá-la; arrastar por um ponto muda a figura.
// Partes: vector (um vetor livre e um múltiplo dele), triangle, e as expressões
// components e area.

import { tex, text } from '../../src/math/format.js';

export default function ({ addBoard, addLive, addStatus }) {
  const descriptions = [];

  const vectors = addBoard('vector', {
    spoken: 'O vetor u, que se arrasta inteiro ou pelas pontas, e o vetor 2u a partir do ponto C',
    region: [-1, 4, 7, -1],
    grid: true,
  });
  if (vectors) {
    const u = vectors.create('handlevector', [[0, 0.5], [1.5, 1.5]], { name: '\\vec{u}', translatable: true });
    const C = vectors.create('handle', [3, 0.5], { name: 'C', color: 'result' });
    vectors.create('parallelvector', [u, C, 2], { name: '2\\vec{u}', role: 'result', side: 'right' });
    addLive('components', () => `\\vec{u} = ${tex.point(u.Direction())}`);
    descriptions.push(() => `u = ${text.point(u.Direction())}, da origem ${text.point(u.origin)} à ponta ${text.point(u.tip)}.`);
  }

  const triangle = addBoard('triangle', {
    spoken: 'O triângulo ABC, que se arrasta inteiro ou pelos vértices',
    region: [-1, 4, 7, -1],
    grid: true,
  });
  if (triangle) {
    const vertices = [[0.5, 0.5], [4, 1], [2, 3]].map((position, i) => triangle.create('handle', position, { name: 'ABC'[i] }));
    const figure = triangle.create('polygon', vertices, { role: 'given', translatable: true, spoken: 'triângulo ABC' });
    addLive('area', () => `\\text{área} = ${tex.number(Math.abs(figure.Area()))}`);
    descriptions.push(() => `O triângulo ABC tem área ${text.number(Math.abs(figure.Area()))}.`);
  }

  addStatus(() => descriptions.map((describe) => describe()).join(' '));
}
