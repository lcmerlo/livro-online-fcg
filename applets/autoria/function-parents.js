// Um número ou uma função nos pais de um ponto: o exemplo de JavaScript e JSXGraph,
// "O básico do JSXGraph". P e Q nascem no mesmo lugar, o simétrico de A em relação à
// origem; arrastado A, só P, que tem funções nos pais, vai junto.
// Partes: `board`.

import { text } from '../../src/math/format.js';

export default function ({ addBoard, addStatus }) {
  const board = addBoard('board', {
    spoken: 'O ponto livre A, o ponto P, que o acompanha, e o ponto Q, parado',
    region: [-5, 4, 5, -4],
    axis: true,
    grid: true,
  });
  const A = board.create('handle', [-2, 1], { name: 'A' });

  // Números: a conta é feita uma vez, quando o ponto é criado.
  const Q = board.create('point', [-A.X(), -A.Y()], {
    name: 'Q',
    withLabel: true,
    label: { offset: [-22, -14] }, // Do outro lado, para não cobrir o nome de P.
  });

  // Funções: a conta é refeita a cada redesenho.
  const P = board.create('point', [() => -A.X(), () => -A.Y()], {
    name: 'P',
    withLabel: true,
    color: 'result',
  });

  addStatus(() => `A = ${text.point(A)}, P = ${text.point(P)} e Q = ${text.point(Q)}.`);
}
