// Uma combinação linear de dois vetores vista pela geometria, sem coordenadas.
// Partes (o capítulo pode deixar de fora as últimas):
//   vectors        os vetores livres u e v
//   combination    u, v, a·u, b·v e a·u + b·v a partir de um ponto; sem ele, não há sliders
//   decomposition  o vetor livre w e w = a·u + b·v, construído com retas paralelas
//   answer, sum    expressões para o texto
//
// Casos especiais, decididos uma vez em decompose():
//   u e v não são múltiplos um do outro     uma decomposição, construída no board
//   u e v múltiplos (um deles pode ser nulo):
//     w fora da direção comum               "Decomposição impossível"
//     w nessa direção                       "Existem infinitas decomposições"
//
// Arrastados à mão, dois vetores quase nunca são múltiplos exatos, nem um vetor é
// exatamente nulo. Para que se chegue a esses casos sem uma malha, a extremidade
// arrastada se encaixa na outra extremidade (vetor nulo) e na direção de outro vetor.

import { expr, tex, text } from '../../src/math/format.js';
import { coordsInBasis, det, dot, norm, vectorMultiple, vectorSum } from '../../src/math/vec.js';

// Em px: é uma questão de pontaria, como a área de captura de um ponto. As setas do
// teclado andam 10 px, e com 6 px uma delas sempre solta o encaixe.
const snapToDirection = 6;
const snapToNull = 8;
const snapSine = 0.2; // Num vetor curto, poucos px são um ângulo grande: só abaixo de uns 11°.
const touchFactor = 2;

const isNull = (v) => norm(v) < 1e-9;
const areMultiples = (p, q) => Math.abs(det(p, q)) <= 1e-9 * norm(p) * norm(q);
const ratio = (p, q) => dot(p, q) / dot(q, q); // k tal que p = k·q

// A decomposição w = a·u + b·v, decidida uma vez: a figura, o texto e o status a leem.
function decompose(u, v, w) {
  if (!isNull(u) && !isNull(v) && !areMultiples(u, v)) {
    const [a, b] = coordsInBasis(u, v, w);
    return { kind: 'unique', a, b };
  }

  let examples = null;
  if (isNull(u) && isNull(v)) {
    if (isNull(w)) examples = [[0, 0], [1, 1], [1, -1]];
  } else if (isNull(u)) {
    if (isNull(w) || areMultiples(w, v)) examples = [[0, ratio(w, v)], [1, ratio(w, v)], [-1, ratio(w, v)]];
  } else if (isNull(v)) {
    if (isNull(w) || areMultiples(w, u)) examples = [[ratio(w, u), 0], [ratio(w, u), 1], [ratio(w, u), -1]];
  } else if (isNull(w)) {
    const k = ratio(v, u); // v = k·u, e então a·u + b·v é nulo quando a = -k·b
    examples = [[0, 0], [-k, 1], [k, -1]];
  } else if (areMultiples(w, u)) {
    const [a, b] = [ratio(w, u), ratio(w, v)];
    examples = [[a, 0], [0, b], [a / 2, b / 2]];
  }
  return examples ? { kind: 'infinite', examples } : { kind: 'impossible' };
}

// a·u + b·v em TeX: os termos nulos somem, a não ser que os dois sumissem.
function combinationTex(a, b) {
  const terms = expr.sum(expr.times(a, '\\vec{u}'), expr.times(b, '\\vec{v}'));
  return terms ? expr.write(terms) : '0\\vec{u} + 0\\vec{v}';
}

// O mesmo, lido em voz alta: "2 u - v".
function combinationText(a, b) {
  const terms = [[text.number(a), 'u'], [text.number(b), 'v']]
    .filter(([n]) => n !== '0')
    .map(([n, name], i) => {
      const negative = n.startsWith('-');
      const size = negative ? n.slice(1) : n;
      const term = size === '1' ? name : `${size} ${name}`;
      return i === 0 ? (negative ? `-${term}` : term) : `${negative ? '-' : '+'} ${term}`;
    });
  return terms.length > 0 ? terms.join(' ') : '0 u + 0 v';
}

const relationText = (a, b) => (expr.relation(a, b) === '=' ? '=' : '≈');

// O lado de p (à esquerda ou à direita da direção dele) oposto a q: o nome de p fica
// fora do paralelogramo de p e q.
function outerSide(p, q, fallback) {
  if (Math.abs(det(p, q)) <= 1e-9 * norm(p) * norm(q)) return fallback;
  return det(p, q) > 0 ? 'right' : 'left';
}

const opposite = (side) => (side === 'left' ? 'right' : 'left');
const fromPoint = (P, f) => () => vectorSum([P.X(), P.Y()], f());

export default function ({ addBoard, shareScale, makeState, addSlider, addLive, addStatus, JXG }) {
  // Os três boards têm a mesma escala (shareScale): um vetor tem o mesmo tamanho em
  // todos, qualquer que seja o arranjo do capítulo. Cada região é o mínimo que o board
  // mostra. A do primeiro é pequena porque ele costuma ser estreito, ao lado do texto:
  // com 10 × 8, a escala comum seria a dele, e tudo ficaria pequeno nos outros dois.
  // No celular, onde os três têm a mesma largura, ele mostra 10 × 8 como os outros.
  // Os outros dão lugar a a·u + b·v com a e b entre -2 e 2.
  const vectors = addBoard('vectors', {
    spoken: 'Os vetores u e v, com as duas extremidades arrastáveis',
    region: [-2, 1.6, 2, -1.6],
  });
  const combination = addBoard('combination', {
    spoken: 'Os vetores u, v, a vezes u, b vezes v e a soma deles, a partir de um mesmo ponto',
    region: [-5, 4, 5, -4],
  });
  const decomposition = addBoard('decomposition', {
    spoken: 'O vetor w, com as duas extremidades arrastáveis, e a decomposição de w',
    region: [-5, 4, 5, -4],
  });
  shareScale(vectors, combination, decomposition);

  // Leva `end` para a outra extremidade, ou para a reta que passa por ela numa das direções.
  function snap(end, other, directions, event) {
    const factor = event?.pointerType === 'touch' ? touchFactor : 1;
    const pxPerUnit = end.board.unitX;
    const base = [other.X(), other.Y()];
    const r = [end.X() - base[0], end.Y() - base[1]];
    const length = norm(r) * pxPerUnit;

    if (length < snapToNull * factor) {
      end.setPositionDirectly(JXG.COORDS_BY_USER, base);
      return;
    }

    let target = null;
    let closest = snapToDirection * factor;
    for (const d of directions) {
      if (isNull(d)) continue;
      const distance = (Math.abs(det(d, r)) / norm(d)) * pxPerUnit;
      if (distance < closest && distance / length < snapSine) {
        closest = distance;
        target = vectorSum(base, vectorMultiple(ratio(r, d), d));
      }
    }

    // Um encaixe fora da região seria desfeito pelo board.
    const [xMin, yMax, xMax, yMin] = end.board.getBoundingBox();
    if (target && target[0] >= xMin && target[0] <= xMax && target[1] >= yMin && target[1] <= yMax) {
      end.setPositionDirectly(JXG.COORDS_BY_USER, target);
    }
  }

  // Sem a malha dos décimos: ela levaria a extremidade encaixada de volta para a malha,
  // e os vetores deixariam de ser exatamente múltiplos.
  function snappingVector(target, ends, name, side, directions) {
    const vector = target.create('handlevector', ends, { name, side, snapToGrid: false });
    vector.origin.on('drag', (event) => snap(vector.origin, vector.tip, directions(), event));
    vector.tip.on('drag', (event) => snap(vector.tip, vector.origin, directions(), event));
    return vector;
  }

  // ---- Primeiro board: u e v ----

  // u = (2, 1) e v = (-1, 2), e então w = 2u + v no terceiro board.
  const U = snappingVector(vectors, [[-1.6, -1.1], [0.4, -0.1]], '\\vec{u}', 'left', () => [v()]);
  const V = snappingVector(vectors, [[1.6, -1.2], [0.6, 0.8]], '\\vec{v}', 'right', () => [u()]);
  const u = () => U.Direction();
  const v = () => V.Direction();

  const s = makeState({ a: 1.5, b: -1 });
  const au = () => vectorMultiple(s.a, u());
  const bv = () => vectorMultiple(s.b, v());
  const sum = () => vectorSum(au(), bv());

  // ---- Segundo board: a·u, b·v e a·u + b·v ----

  if (combination) {
    const O = combination.create('point', [0, 0]);

    // Os lados que fecham o paralelogramo.
    const hasParallelogram = () => !isNull(au()) && !isNull(bv());
    const corner = (f) => [() => f()[0], () => f()[1]];
    combination.create('segment', [corner(au), corner(sum)], { role: 'support', visible: hasParallelogram });
    combination.create('segment', [corner(bv), corner(sum)], { role: 'support', visible: hasParallelogram });

    // Nomes: a·u e b·v fora do paralelogramo; a soma perto da ponta dela, do lado de
    // b·v; u e v dentro, depois do meio, onde a soma está mais longe. Com tudo numa
    // reta só, os nomes de u e v somem: cinco nomes numa reta não se leriam.
    const sideOfAu = () => outerSide(au(), bv(), 'right');
    const sideOfBv = () => outerSide(bv(), au(), 'left');
    const sideOfSum = () => {
      if (isNull(au())) return 'right';
      if (isNull(bv()) || areMultiples(au(), bv())) return 'left';
      return opposite(outerSide(sum(), bv(), 'right'));
    };

    const strong = { role: 'result' };
    combination.create('vector', [O, au], { ...strong, name: 'a\\vec{u}', side: sideOfAu, visible: () => !isNull(au()) });
    combination.create('vector', [O, bv], { ...strong, name: 'b\\vec{v}', side: sideOfBv, visible: () => !isNull(bv()) });
    combination.create('vector', [O, sum], { ...strong, name: 'a\\vec{u} + b\\vec{v}', side: sideOfSum, at: 0.7, visible: () => !isNull(sum()) });

    // Por cima, finos: u e v continuam à vista quando a·u os cobre.
    const thin = { weight: 'thin', at: 0.65 };
    combination.create('vector', [O, u], {
      ...thin,
      name: '\\vec{u}',
      side: () => opposite(sideOfAu()),
      visible: () => !isNull(u()),
      nameVisible: () => !isNull(u()) && !areMultiples(u(), v()),
    });
    combination.create('vector', [O, v], {
      ...thin,
      name: '\\vec{v}',
      side: () => opposite(sideOfBv()),
      visible: () => !isNull(v()),
      nameVisible: () => !isNull(v()) && !areMultiples(u(), v()),
    });

    addSlider('a', { min: -2, max: 2, step: 0.1 });
    addSlider('b', { min: -2, max: 2, step: 0.1 });
  }

  // ---- Terceiro board: w = a·u + b·v ----

  let W = null;
  let w = () => [0, 0];
  let result = () => null;

  if (decomposition) {
    W = snappingVector(decomposition, [[-3, -2.5], [0, 1.5]], '\\vec{w}', 'left', () => [u(), v()]);
    const A = W.origin;
    const B = W.tip;
    w = () => W.Direction();
    result = () => decompose(u(), v(), w());

    const isUnique = () => result().kind === 'unique';
    const coefficients = () => {
      const r = result();
      return r.kind === 'unique' ? [r.a, r.b] : [NaN, NaN];
    };

    const line = (P, d, visible) =>
      decomposition.create('line', [[() => P.X(), () => P.Y()], [() => P.X() + d()[0], () => P.Y() + d()[1]]], { role: 'support', visible });

    // As paralelas a u e a v pelas extremidades de w: a de u por A e a de v por B
    // se encontram em A + a·u; as outras duas, em A + b·v.
    line(A, u, isUnique);
    line(A, v, isUnique);
    line(B, u, isUnique);
    line(B, v, isUnique);

    // Com u e v múltiplos, toda combinação a partir de A termina na reta da direção deles.
    const commonDirection = () => (isNull(u()) ? v() : u());
    line(A, commonDirection, () => !isUnique() && !(isNull(u()) && isNull(v())));

    const partA = () => vectorMultiple(coefficients()[0], u());
    const partB = () => vectorMultiple(coefficients()[1], v());
    decomposition.create('vector', [A, fromPoint(A, partA)], {
      role: 'result',
      name: 'a\\vec{u}',
      side: () => outerSide(partA(), w(), 'right'),
      visible: () => isUnique() && !isNull(partA()),
    });
    decomposition.create('vector', [A, fromPoint(A, partB)], {
      role: 'result',
      name: 'b\\vec{v}',
      side: () => outerSide(partB(), w(), 'left'),
      visible: () => isUnique() && !isNull(partB()),
    });

    // Duas linhas curtas: numa só, as frases passam da coluna ao lado de um board.
    addLive('answer', () => {
      const r = result();
      if (r.kind === 'unique') return `\\vec{w} ${expr.relation(r.a, r.b)} ${combinationTex(r.a, r.b)}`;
      if (r.kind === 'impossible') return '\\begin{gathered}\\text{Decomposição}\\\\ \\text{impossível}\\end{gathered}';
      const rows = r.examples.map(([a, b]) => `\\vec{w} ${expr.relation(a, b)} ${combinationTex(a, b)}`);
      return `\\begin{gathered}\\text{Existem infinitas}\\\\ \\text{decomposições:}\\\\ ${rows.join(' \\\\ ')}\\end{gathered}`;
    });
  }

  addLive('sum', () => combinationTex(s.a, s.b));

  // ---- Em palavras ----

  function describePair() {
    if (isNull(u()) && isNull(v())) return 'u e v são nulos';
    if (isNull(u())) return 'u é nulo';
    if (isNull(v())) return 'v é nulo';
    return areMultiples(u(), v()) ? 'u e v são múltiplos' : 'u e v não são múltiplos';
  }

  function describeW() {
    const r = result();
    if (r.kind === 'unique') return `w ${relationText(r.a, r.b)} ${combinationText(r.a, r.b)}`;
    if (r.kind === 'impossible') {
      let reason = 'w não é múltiplo de u';
      if (isNull(u()) && isNull(v())) reason = 'w não é nulo';
      else if (isNull(u())) reason = 'w não é múltiplo de v';
      return `decomposição impossível: ${reason}`;
    }
    const list = r.examples.map(([a, b]) => `w ${relationText(a, b)} ${combinationText(a, b)}`);
    return `existem infinitas decomposições, como ${list[0]}, ${list[1]} e ${list[2]}`;
  }

  addStatus(() => {
    const sentences = [`No primeiro quadro, ${describePair()}.`];
    if (combination) sentences.push(`No segundo, a = ${text.number(s.a)} e b = ${text.number(s.b)}.`);
    if (decomposition) sentences.push(`No terceiro, ${describeW()}.`);
    return sentences.join(' ');
  });
}
