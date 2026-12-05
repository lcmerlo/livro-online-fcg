// As três medianas de um triângulo e o baricentro G, o ponto em que elas se encontram: o
// applet do passo a passo do Apêndice F, "Um applet passo a passo".
// Partes: `plane` e a expressão `ratio`.
//
// Caso especial: os três vértices na mesma reta. As medianas ficam uma sobre a outra, e não
// há um ponto de encontro: G some, e o texto diz que não há triângulo.

import { tex, text } from '../../src/math/format.js';
import { between, det } from '../../src/math/vec.js';

export default function ({ addBoard, addLive, addStatus }) {
  const plane = addBoard('plane', {
    spoken: 'O triângulo ABC, com as três medianas e o baricentro G',
    region: [-5, 4, 5, -4],
  });

  const A = plane.create('handle', [-4, -2], { name: 'A' });
  const B = plane.create('handle', [3, -3], { name: 'B' });
  const C = plane.create('handle', [1, 3], { name: 'C' });
  plane.create('polygon', [A, B, C], { role: 'given' });

  const D = plane.create('midpoint', [B, C], { name: 'D', withLabel: true });
  const E = plane.create('midpoint', [C, A], { name: 'E', withLabel: true });
  const F = plane.create('midpoint', [A, B], { name: 'F', withLabel: true });

  const AD = plane.create('segment', [A, D], { role: 'support' });
  const BE = plane.create('segment', [B, E], { role: 'support' });
  plane.create('segment', [C, F], { role: 'support' });

  const isFlat = () => Math.abs(det(between(A, B), between(A, C))) < 1e-9;
  const G = plane.create('intersection', [AD, BE, 0], {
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
