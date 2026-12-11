// Um board pequeno para cada elemento nativo do JSXGraph que os applets do livro usam
// (Autoria de applets, "Elementos nativos", e componentes/elementos-nativos.qmd, para os
// testes), na ordem dessas páginas.
// A página escolhe quais mostrar; cada parte é opcional.
//
// Casos especiais: o JSXGraph esconde sozinho a perpendicular, a paralela e a interseção que
// não existem, mas não a bissetriz, o círculo por três pontos nem o ângulo: esses levam
// visible.

import { tex } from '../../src/math/format.js';
import { det, vectorCoords } from '../../src/math/vec.js';

const region = [-1, 4, 5, -1];
const small = { region, axis: true, grid: true };
const f = (x) => 2 + Math.sin(x);

// Com um dos lados sem comprimento, não há ângulo; com os três pontos na mesma reta, não há
// círculo que passe por eles.
const isAngle = (A, V, B) => A.Dist(V) > 0 && B.Dist(V) > 0;
const isFlat = (A, B, C) => Math.abs(det(vectorCoords(A, B), vectorCoords(A, C))) < 1e-9;

export default function ({ addBoard, addLive, JXG }) {
  // ---- Pontos e linhas ----

  const point = addBoard('point', { spoken: 'Um ponto parado, um ponto vazado e um ponto calculado', ...small });
  if (point) {
    const A = point.create('handle', [3, 2], { name: 'A' });
    point.create('point', [1, 1], { name: 'P', withLabel: true });
    point.create('point', [1, 3], { open: true });
    point.create('point', [() => A.X(), 0], { color: 'result' });
  }

  const line = addBoard('line', { spoken: 'Um segmento, uma reta e uma semirreta', ...small });
  if (line) {
    const A = line.create('handle', [1, 3], { name: 'A' });
    const B = line.create('handle', [3, 2], { name: 'B' });
    const C = line.create('handle', [1.5, 1], { name: 'C' });
    line.create('line', [A, B], { role: 'support' });
    line.create('segment', [A, B], { role: 'given' });
    line.create('line', [A, C], { role: 'result', straightFirst: false });
  }

  const midpoint = addBoard('midpoint', { spoken: 'O ponto médio de um segmento', ...small });
  if (midpoint) {
    const A = midpoint.create('handle', [0.5, 3], { name: 'A' });
    const B = midpoint.create('handle', [4, 1], { name: 'B' });
    midpoint.create('segment', [A, B], { role: 'given' });
    midpoint.create('midpoint', [A, B], { name: 'M', withLabel: true, color: 'result' });
  }

  const intersection = addBoard('intersection', { spoken: 'Os dois pontos em que uma reta corta um círculo', ...small });
  if (intersection) {
    const A = intersection.create('handle', [0.3, 1.6], { name: 'A' });
    const B = intersection.create('handle', [4.3, 0.8], { name: 'B' });
    const r = intersection.create('line', [A, B], { role: 'given' });
    const c = intersection.create('circle', [[2.2, 1.5], 1.3], { role: 'given' });
    intersection.create('intersection', [r, c, 0], { name: 'P', withLabel: true, color: 'result' });
    intersection.create('intersection', [r, c, 1], { name: 'Q', withLabel: true, color: 'result' });
  }

  const perpendicular = addBoard('perpendicular', { spoken: 'A perpendicular a uma reta por um ponto', ...small });
  if (perpendicular) {
    const A = perpendicular.create('handle', [0.5, 2], { name: 'A' });
    const B = perpendicular.create('handle', [4, 1], { name: 'B' });
    const C = perpendicular.create('handle', [2, 3], { name: 'C' });
    const r = perpendicular.create('line', [A, B], { role: 'given' });
    perpendicular.create('perpendicular', [r, C], { role: 'result' });
  }

  const parallel = addBoard('parallel', { spoken: 'A paralela a uma reta por um ponto', ...small });
  if (parallel) {
    const A = parallel.create('handle', [0.5, 2], { name: 'A' });
    const B = parallel.create('handle', [4, 1], { name: 'B' });
    const C = parallel.create('handle', [2, 3], { name: 'C' });
    const r = parallel.create('line', [A, B], { role: 'given' });
    parallel.create('parallel', [r, C], { role: 'result' });
  }

  const bisector = addBoard('bisector', { spoken: 'A bissetriz de um ângulo', ...small });
  if (bisector) {
    const A = bisector.create('handle', [1.5, 3.5], { name: 'A' });
    const V = bisector.create('handle', [4, 1], { name: 'V' });
    const C = bisector.create('handle', [0.5, 0.5], { name: 'C' });
    bisector.create('segment', [V, A], { role: 'given' });
    bisector.create('segment', [V, C], { role: 'given' });
    bisector.create('bisector', [A, V, C], { role: 'result', visible: () => isAngle(A, V, C) });
  }

  const circle = addBoard('circle', { spoken: 'Um círculo pelo raio e outro por um ponto dele', ...small });
  if (circle) {
    const C = circle.create('handle', [2, 2], { name: 'C' });
    const P = circle.create('handle', [3.5, 2], { name: 'P' });
    circle.create('circle', [C, P], { role: 'given' });
    circle.create('circle', [C, 1], { role: 'support' });
  }

  const circumcircle = addBoard('circumcircle', { spoken: 'O círculo que passa por três pontos', ...small });
  if (circumcircle) {
    const A = circumcircle.create('handle', [0.5, 1], { name: 'A' });
    const B = circumcircle.create('handle', [3.5, 1], { name: 'B' });
    const C = circumcircle.create('handle', [2.5, 3], { name: 'C' });
    circumcircle.create('circumcircle', [A, B, C], { role: 'result', visible: () => !isFlat(A, B, C) });
  }

  // ---- Regiões e ângulos ----

  const polygon = addBoard('polygon', { spoken: 'Um triângulo', ...small });
  if (polygon) {
    const A = polygon.create('handle', [0.5, 0.5], { name: 'A' });
    const B = polygon.create('handle', [4, 1], { name: 'B' });
    const C = polygon.create('handle', [1, 3], { name: 'C' });
    polygon.create('polygon', [A, B, C], { role: 'given' });
  }

  const angle = addBoard('angle', { spoken: 'Um ângulo, marcado com a letra alfa', ...small });
  if (angle) {
    const A = angle.create('handle', [1.5, 3.5], { name: 'A' });
    const V = angle.create('handle', [4, 1], { name: 'V' });
    const B = angle.create('handle', [0.5, 0.5], { name: 'B' });
    angle.create('segment', [V, A], { role: 'given' });
    angle.create('segment', [V, B], { role: 'given' });
    angle.create('angle', [A, V, B], { color: 'result', name: '\\alpha', visible: () => isAngle(A, V, B) });
  }

  // ---- Curvas e textos ----

  const graph = addBoard('functiongraph', { spoken: 'O gráfico de uma função, com um trecho em destaque', ...small });
  if (graph) {
    graph.create('functiongraph', [f], { role: 'given' });
    graph.create('functiongraph', [f, 1, 3], { role: 'result' });
  }

  const tangent = addBoard('tangent', { spoken: 'A reta tangente a um gráfico', ...small });
  if (tangent) {
    const g = tangent.create('functiongraph', [f], { role: 'given' });
    const P = tangent.create('handle', [2, f(2), g], { name: 'P' });
    tangent.create('tangent', [P], { role: 'result' });

    const slope = JXG.Math.Numerics.D(f);
    addLive('slope', () => `f'(${tex.number(P.X())}) \\approx ${tex.number(slope(P.X()))}`);
  }

  const riemannsum = addBoard('riemannsum', { spoken: 'Uma soma de Riemann, com seis retângulos', ...small });
  if (riemannsum) {
    const B = riemannsum.create('handle', [4, 0, riemannsum.defaultAxes.x], { name: 'b' });
    const sum = riemannsum.create('riemannsum', [f, 6, 'left', 0, () => B.X()], { role: 'result' });
    riemannsum.create('functiongraph', [f], { role: 'given' });

    addLive('sum', () => `S \\approx ${tex.number(sum.Value())}`);
    addLive('integral', () => `\\int_0^b f(x)\\,dx \\approx ${tex.number(JXG.Math.Numerics.I([0, B.X()], f))}`);
  }

  const curve = addBoard('curve', { spoken: 'Uma curva paramétrica: uma elipse', ...small });
  curve?.create('curve', [(t) => 2 + 1.5 * Math.cos(t), (t) => 1.5 + Math.sin(t), 0, 2 * Math.PI], { role: 'given' });

  const label = addBoard('text', { spoken: 'Um texto parado e outro que acompanha um ponto', ...small });
  if (label) {
    const A = label.create('handle', [2, 1.5], { name: 'A' });
    label.create('text', [0.3, 3.5, '\\text{um texto}']);
    label.create('text', [() => A.X(), () => A.Y() - 0.5, () => tex.point(A)], { anchorX: 'middle' });
  }
}
