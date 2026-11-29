// O ponto P do círculo unitário no ângulo x, com o cosseno e o seno e, se o capítulo
// quiser, os gráficos deles num board largo, de escalas livres, em que x percorre
// várias voltas.
// Partes: circle, graph (os dois opcionais), os controles e as expressões cos e sin.
//
// A malha de x: passos de 3°, que passam por todos os múltiplos de 15° (de π/12). Nos
// ângulos notáveis, o cosseno e o seno aparecem exatos (\tfrac{\sqrt{3}}{2}); nos
// outros, com o sinal de aproximação (pedido de 2026-11-12: nos gráficos de funções
// trigonométricas, a malha ganha os múltiplos de π).

import { tex, text } from '../src/math/format.js';

const tau = 2 * Math.PI;

export default function ({ addBoard, makeState, makeAnimation, addSlider, addRadio, addCheckbox, addPlayButton, addLive, addStatus }) {
  // x é medido em voltas: pode ser negativo ou passar de uma volta.
  const s = makeState({ turns: 0.1, unit: 'deg', cos: true, sin: true });
  const x = () => tau * s.turns;
  const angleTex = (radians) => tex.angle(radians, s.unit);

  const circle = addBoard('circle', {
    spoken: 'O círculo trigonométrico, com o ponto P no ângulo x, o cosseno e o seno',
    region: [-1.5, 1.5, 1.5, -1.5],
    axis: { x: { ticks: false }, y: { ticks: false } },
  });

  if (circle) {
    const P = circle.create('point', [() => Math.cos(x()), () => Math.sin(x())], { color: 'text', name: 'P', withLabel: true });
    const footX = [() => P.X(), 0];
    const footY = [0, () => P.Y()];
    const O = [0, 0];

    circle.create('circle', [O, 1], { role: 'support', dash: 0 });
    circle.create('segment', [O, P], { role: 'support', dash: 0 });

    // O setor do ângulo, a menos de voltas inteiras, e uma espiral para o giro total.
    const radius = 30;
    const start = circle.create('point', [1, 0], { visible: false });
    circle.create('angle', [start, circle.create('point', O, { visible: false }), P], {
      color: 'result',
      radius: () => radius / circle.unitX,
      orthoType: 'sector',
      withLabel: false,
      strokeWidth: 0,
    });
    const spiralRadius = (u) => (0.55 * radius + (0.25 * radius * Math.abs(u)) / tau) / circle.unitX;
    circle.create('curve', [
      (u) => spiralRadius(u) * Math.cos(u),
      (u) => spiralRadius(u) * Math.sin(u),
      () => Math.min(0, x()),
      () => Math.max(0, x()),
    ], { role: 'result', weight: 'thin', dash: 0 });

    const middle = () => (((x() % tau) + tau) % tau) / 2;
    const gap = () => (radius + 18) / circle.unitX;
    circle.create('text', [() => gap() * Math.cos(middle()), () => gap() * Math.sin(middle()), () => angleTex(x())], {
      anchorX: 'middle',
      anchorY: 'middle',
      fontSize: 14,
    });

    circle.create('segment', [O, footX], { role: 'given', visible: () => s.cos });
    circle.create('segment', [P, footX], { role: 'support', visible: () => s.cos });
    circle.create('segment', [O, footY], { role: 'result', visible: () => s.sin });
    circle.create('segment', [P, footY], { role: 'support', visible: () => s.sin });
    circle.create('measure', [O, footX], { tex: '\\cos x', side: () => (P.Y() > 0 === P.X() > 0 ? 'right' : 'left'), visible: () => s.cos });
    circle.create('measure', [O, footY], { tex: '\\operatorname{sen} x', side: () => (P.X() > 0 === P.Y() > 0 ? 'left' : 'right'), visible: () => s.sin });
  }

  // Aqui as escalas são livres: x cobre várias voltas, e y só vai de -1 a 1. A malha
  // marca os múltiplos de π/2 em x e os meios em y.
  const graph = addBoard('graph', {
    spoken: 'Os gráficos do cosseno e do seno, com o ponto correspondente a x',
    region: [-19.5, 1.6, 19.5, -1.6],
    ratio: '5 / 1',
    grid: { step: [Math.PI / 2, 0.5] },
    axis: {
      x: { step: Math.PI, tex: (v) => (s.unit === 'deg' ? tex.angle(v, 'deg') : tex.piMultiple(v)) },
      y: { step: 1 },
    },
  });

  if (graph) {
    const curve = (f, color, isShown) => {
      graph.create('functiongraph', [f], { color, visible: isShown });
      const P = graph.create('point', [x, () => f(x())], { color, visible: isShown });
      graph.create('leaders', [P], { values: false, visible: isShown });
    };
    curve(Math.cos, 'given', () => s.cos);
    curve(Math.sin, 'result', () => s.sin);
  }

  addPlayButton(makeAnimation('turns', { min: -3, max: 3, speed: 0.12 }));
  addSlider('turns', {
    min: -3,
    max: 3,
    step: 1 / 120,
    name: 'x',
    spoken: 'ângulo x',
    tex: () => `x ${tex.equalsAngle(x(), s.unit)}`,
    text: () => text.angle(x(), s.unit),
    // Para quem escolheu os campos: x na unidade em uso, "36°" ou "π/6" (o leitor pode
    // digitar pi/6), e triângulos que andam 15°.
    field: {
      read: (turns) => (s.unit === 'deg' ? 360 : tau) * turns,
      write: (shown) => shown / (s.unit === 'deg' ? 360 : tau),
      text: (shown) => text.angle(s.unit === 'deg' ? (shown * Math.PI) / 180 : shown, s.unit),
      step: 1 / 24,
    },
  });
  addRadio('unit', { spoken: 'unidade do ângulo', options: [['deg', 'graus'], ['rad', 'radianos']] });
  addCheckbox('cos', { caption: 'cosseno' });
  addCheckbox('sin', { caption: 'seno' });

  // Exato nos ângulos notáveis (30°: \tfrac{\sqrt{3}}{2}); aproximado nos outros.
  addLive('cos', () => (s.cos ? `\\cos x ${tex.equalsExact(Math.cos(x()))}` : ''));
  addLive('sin', () => (s.sin ? `\\operatorname{sen} x ${tex.equalsExact(Math.sin(x()))}` : ''));

  addStatus(() => `x ${text.equalsAngle(x(), s.unit)}; cosseno de x ${text.equalsExact(Math.cos(x()))}; seno de x ${text.equalsExact(Math.sin(x()))}.`);
}
