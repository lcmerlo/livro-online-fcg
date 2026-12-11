// As três medianas de um triângulo e o baricentro G, o ponto em que elas se encontram: o
// applet do passo a passo de JavaScript e JSXGraph, "Um applet passo a passo".
// Partes: `board` e a expressão `ratio`.
//
// Caso especial: os três vértices na mesma reta. As medianas ficam uma sobre a outra, e não
// há um ponto de encontro: G some, e o texto diz que não há triângulo.

import { tex, text } from '../../src/math/format.js';
import { det, vectorCoords } from '../../src/math/vec.js';

export default function ({ addBoard, addLive, addStatus }) {
  const board = addBoard('board', {
    spoken: 'O triângulo ABC, com as três medianas e o baricentro G',
    region: [-5, 4, 5, -4],
  });

  const A = board.create('handle', [-4, -2], { name: 'A' });
  const B = board.create('handle', [3, -3], { name: 'B' });
  const C = board.create('handle', [1, 3], { name: 'C' });
  board.create('polygon', [A, B, C], { role: 'given' });

  const D = board.create('midpoint', [B, C], { name: 'D', withLabel: true });
  const E = board.create('midpoint', [C, A], { name: 'E', withLabel: true });
  const F = board.create('midpoint', [A, B], { name: 'F', withLabel: true });

  const AD = board.create('segment', [A, D], { role: 'support' });
  const BE = board.create('segment', [B, E], { role: 'support' });
  board.create('segment', [C, F], { role: 'support' });

  const isFlat = () => Math.abs(det(vectorCoords(A, B), vectorCoords(A, C))) < 1e-9;
  const G = board.create('intersection', [AD, BE, 0], {
    name: 'G',
    withLabel: true,
    color: 'result',
    visible: () => !isFlat(),
  });

  const ratio = () => A.Dist(G) / G.Dist(D);
  addLive('ratio', () =>
    isFlat()
      ? '\\text{não há triângulo}'
      : `\\dist(A, G) = ${tex.number(ratio())}\\dist(G, D)`,
  );
  addStatus(() =>
    isFlat()
      ? 'Os três vértices estão na mesma reta: não há triângulo.'
      : `As medianas se encontram em G = ${text.point(G)}. A distância de A a G é ${text.number(ratio())} vezes a de G a D.`,
  );
}
