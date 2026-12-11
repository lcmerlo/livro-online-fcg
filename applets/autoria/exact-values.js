// Valores exatos numa fórmula que muda (Autoria de applets, "Valores exatos", e
// componentes/interacao.qmd, para os testes): a norma de
// u = (a, b) é \sqrt{a^2 + b^2}. Com a ponta de u presa à malha dos décimos (a malha
// padrão do livro), a e b são frações simples, e a norma aparece exata: \sqrt{2}, e
// não 1.41. Solta, a e b são decimais quaisquer, e a norma volta a ser um valor
// aproximado, com o sinal de aproximação.
// Partes: board, os controles e as expressões vector, norm e unit.
//
// Caso especial: u nulo. A norma é 0, e o vetor unitário não existe.

import { expr, tex, text } from '../../src/math/format.js';
import { norm } from '../../src/math/vec.js';

export default function ({ addBoard, makeState, addCheckbox, addLive, addStatus }) {
  const s = makeState({ snap: true });

  const board = addBoard('board', {
    spoken: 'O vetor u, com a ponta arrastável',
    region: [-4, 3, 4, -3],
    axis: true,
    grid: true,
  });
  const U = board.create('handle', [1, -1], {
    arrowTip: true,
    spoken: 'ponta de u',
    caption: '$\\vec{u}$',
    snapToGrid: () => s.snap,
    snapSizeX: 0.1,
    snapSizeY: 0.1,
  });
  const u = () => [U.X(), U.Y()];
  const isNull = () => norm(u()) < 1e-9;

  board.create('point', [0, 0]);
  board.create('vector', [[0, 0], U], { name: '\\vec{u}', side: 'right' });

  addCheckbox('snap', { caption: 'prender a ponta de $\\vec{u}$ à malha dos décimos' });

  addLive('vector', () => `\\vec{u} = ${tex.point(u())}`);

  // Primeiro método: o applet sabe que a norma é a raiz de a² + b², e passa a conta
  // de dentro da raiz. Nada é adivinhado.
  addLive('norm', () => {
    const [a, b] = u();
    const inside = expr.write(expr.sum(expr.power(a, 2), expr.power(b, 2)));
    return `\\norm{\\vec{u}} = \\sqrt{${inside}} ${tex.equalsSqrt(a * a + b * b)}`;
  });

  // Segundo método: só o valor é conhecido, e ele é reconhecido como fração ou raiz.
  addLive('unit', () => {
    if (isNull()) return '\\text{não existe: } \\vec{u} \\text{ é nulo}';
    const [x, y] = u().map((c) => c / norm(u()));
    return `\\left(${tex.exact(x)},\\, ${tex.exact(y)}\\right)`;
  });

  addStatus(() => {
    const [a, b] = u();
    if (isNull()) return 'u é o vetor nulo: a norma é 0, e o vetor unitário não existe.';
    return `u = ${text.point(u())}; a norma de u ${text.equalsSqrt(a * a + b * b)}.`;
  });
}
