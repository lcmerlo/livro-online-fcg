// Um board pequeno para cada objeto do livro (Autoria de applets, "Elementos novos", e
// componentes/elementos.qmd, para os testes). A página
// escolhe quais mostrar; cada parte é opcional.

import { tex } from '../../src/math/format.js';

const region = [-1, 4, 5, -1];
const small = { region, axis: true, grid: true };

export default function ({ addBoard }) {
  const handle = addBoard('handle', { spoken: 'Pontos livres e restritos de várias formas', ...small });
  if (handle) {
    handle.create('handle', [1, 1], { name: 'A' });
    handle.create('handle', [3, 1], { name: 'B', face: '[]', color: 'result' });
    const line = handle.create('line', [[0, 3], [1, 3]], { role: 'support' });
    handle.create('handle', [2, 3, line], { name: 'P', face: '<>' });
  }

  const vector = addBoard('vector', { spoken: 'Vetores com o nome de cada lado', ...small });
  if (vector) {
    vector.create('vector', [[0, 0], [3, 2]], { name: '\\vet{AB}' });
    vector.create('vector', [[1, 3.5], [4.5, 2.5]], { role: 'result', name: '\\vec{b}', side: 'right' });
  }

  const free = addBoard('handlevector', { spoken: 'Um vetor com as duas extremidades móveis', ...small });
  free?.create('handlevector', [[0.5, 0.5], [3, 2]], { name: '\\vec{u}' });

  const copy = addBoard('parallelvector', { spoken: 'Cópias de um vetor a partir de outros pontos', ...small });
  if (copy) {
    const u = copy.create('handlevector', [[0.5, 0.5], [2, 1.5]], { name: '\\vec{u}' });
    copy.create('parallelvector', [u, [2, 2.5]], { name: '\\vec{u}', role: 'support' });
    copy.create('parallelvector', [u, [0.5, 2], 2], { name: '2\\vec{u}', role: 'result' });
  }

  const mark = addBoard('rightangle', { spoken: 'A marca de ângulo reto', ...small });
  if (mark) {
    const A = mark.create('handle', [3.5, 2.5], { name: 'A' });
    const B = mark.create('point', [1, 1], { name: 'B', withLabel: true });
    const foot = mark.create('point', [() => A.X(), 1], { visible: false });
    mark.create('segment', [B, foot], { role: 'given' });
    mark.create('segment', [foot, A], { role: 'given' });
    mark.create('rightangle', [B, foot, A]);
  }

  const measure = addBoard('measure', { spoken: 'Medidas presas aos objetos', ...small });
  if (measure) {
    const A = measure.create('handle', [0.5, 0.5], { name: 'A' });
    const B = measure.create('handle', [4, 2.5], { name: 'B' });
    measure.create('segment', [A, B], { role: 'given' });
    measure.create('measure', [A, B], { tex: () => `\\dist(A,B) \\approx ${tex.number(A.Dist(B))}`, side: 'left' });
  }

  const leaders = addBoard('leaders', { spoken: 'As linhas de um ponto até os eixos', ...small });
  if (leaders) {
    const P = leaders.create('handle', [3, 2], { name: 'P' });
    leaders.create('leaders', [P]);
  }

}
