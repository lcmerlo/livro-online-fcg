// Números numa animação (Autoria de applets, "Números que não tremem na animação", e
// componentes/interacao.qmd, para os testes): o ponto P percorre uma curva, e
// as coordenadas dele mudam de sinal e de tamanho o tempo todo. Com a checkbox marcada
// (o padrão do livro), os números são escritos de modo que as expressões não tremam;
// desmarcada, mostram o que aconteceria sem esse cuidado.
// Partes: board, os controles e as expressões point e distance.

import { tex, text } from '../../src/math/format.js';
import { norm } from '../../src/math/vec.js';

const tau = 2 * Math.PI;

export default function ({ addBoard, makeState, makeAnimation, addSlider, addCheckbox, addPlayButton, addLive, addStatus }) {
  const s = makeState({ t: 0.07, steady: true });
  const position = (t) => [2.6 * Math.cos(tau * t), 1.7 * Math.sin(2 * tau * t)];
  const P = () => position(s.t);

  const board = addBoard('board', {
    spoken: 'O ponto P percorre uma curva em forma de oito',
    region: [-3.5, 2.5, 3.5, -2.5],
    axis: true,
  });
  board.create('curve', [(t) => position(t)[0], (t) => position(t)[1], 0, 1], { role: 'support', dash: 0 });
  board.create('vector', [[0, 0], P], { role: 'result' });
  board.create('point', [() => P()[0], () => P()[1]], { color: 'result', name: 'P', withLabel: true });
  board.create('point', [0, 0]);

  addPlayButton(makeAnimation('t', { min: 0, max: 1, speed: 0.06, mode: 'loop', steady: () => s.steady }));
  addSlider('t', { min: 0, max: 1, step: 0.005 });
  addCheckbox('steady', { caption: 'estabilizar os números durante a animação' });

  addLive('point', () => `P = ${tex.point(P())}`);
  addLive('distance', () => `\\dist(O, P) \\approx ${tex.number(norm(P()))}`);

  addStatus(() => `P = ${text.point(P())}; a distância de P à origem é cerca de ${text.number(norm(P()))}.`);
}
