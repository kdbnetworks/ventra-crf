// Monta o tórax anatômico da página num GLB só, com esqueleto de animação (ADR-006, D-90 a D-92 e D-97):
//   esqueleto, cartilagens, clavículas, diafragma, traqueia, brônquios principais e coração do BodyParts3D
//   (CC BY 4.0, DBCLS); pulmões (segmentos broncopulmonares) e árvore brônquica intrapulmonar do Human Reference
//   Atlas, pulmão masculino v1.4 (CC BY 4.0, HuBMAP), encaixados no espaço pulmonar do BodyParts3D, porque os dois
//   vêm de corpos diferentes (DT-01).
//
//   cd tools/anatomia && npm install --ignore-scripts
//   node montar-torax.mjs <pasta das fontes> <glb de saída> [relatório.json]
//
// A pasta das fontes tem os quatro arquivos do KB-001 §7 (fora do git). O GLB de saída da página é
// resources/js/simulador/render/modelos/torax.glb; o relatório (triângulos, encaixe, ossos) vai para
// tools/anatomia/relatorio.json se nada for dito.
//
// O contrato com o render (D-91) são os nomes: as peças, os ossos `osso_*` e os pontos dos rótulos nos extras da
// cena. O referencial é o da página: metros, y para cima, frente em +z, esquerda da pessoa em +x, os pulmões
// centrados em x e z e o ápice em y = 0,2.
//
// O esqueleto (D-92): costelas e esterno são rígidos e o render os prende ao osso deles; cartilagens, diafragma,
// pulmões, árvores, brônquios principais e coração são malhas com pele, com pesos calculados aqui:
//   - cartilagem: do osso da costela na ponta lateral ao osso do esterno na ponta medial;
//   - diafragma: o osso do diafragma no centro, a parede (costelas, cartilagens, esterno, coluna) na borda;
//   - o resto: média ponderada pelo inverso do quadrado da distância dos pontos de parede mais próximos.
import fs from 'node:fs';
import path from 'node:path';
import {Document, NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup, meshopt, prune, quantize, simplifyPrimitive, weld} from '@gltf-transform/functions';
import {MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier} from 'meshoptimizer';

const [FONTES, SAIDA, RELATORIO = path.join(import.meta.dirname, 'relatorio.json')] = process.argv.slice(2);
if (!FONTES || !SAIDA) throw new Error('uso: node montar-torax.mjs <pasta das fontes> <glb de saída> [relatório.json]');
const OBJ_DIR = path.join(FONTES, 'bp3d', 'partof_BP3D_4.0_obj_99');

// ------------------------------------------------------------ BodyParts3D: cabeçalhos e seleção pelo nome
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const head = {};
for (const f of fs.readdirSync(OBJ_DIR).filter((f) => f.endsWith('.obj'))) {
  const txt = fs.readFileSync(path.join(OBJ_DIR, f), 'utf8').slice(0, 1200);
  head[f.replace('.obj', '')] = /# English name : (.*)/.exec(txt)?.[1]?.trim();
}
const byName = (re) => Object.entries(head).filter(([, n]) => n && re.test(n)).map(([id]) => id).sort();
const elementsOf = (() => {
  const rows = fs.readFileSync(path.join(FONTES, 'partof_element_parts.txt'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
  return (fma) => rows.filter((r) => r[0] === fma).map((r) => r[2].trim()).sort();
})();

const groups = [];
const add = (nome, cat, ids) => {
  if (!ids.length) throw new Error(`nenhuma malha para ${nome}`);
  groups.push({nome, cat, ids});
};
for (const [lado, L] of [['d', 'Right'], ['e', 'Left']]) {
  ORD.forEach((o, i) => add(`costela_${lado}_${String(i + 1).padStart(2, '0')}`, 'osso', byName(new RegExp(`^${L} ${o} rib$`))));
  ORD.slice(0, 7).forEach((o, i) => add(`cartilagem_${lado}_${String(i + 1).padStart(2, '0')}`, 'cartilagem', byName(new RegExp(`^${L} ${o} costal cartilage$`))));
  add(`clavicula_${lado}`, 'osso', byName(new RegExp(`^${L} clavicle$`)));
}
add('esterno', 'osso', byName(/^(Manubrium of sternum|Body of sternum|Xiphoid process)$/));
add('vertebras_t', 'osso', byName(/^(First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth|Eleventh|Twelfth) thoracic vertebra$/));
add('discos_t', 'disco', byName(/^Intervertebral disk of .* thoracic vertebra$/));
add('diafragma', 'musculo', byName(/^Diaphragm$/));
add('traqueia', 'via', byName(/^Trachea$/));
add('bronquio_principal_d', 'via', elementsOf('FMA7395')); // o elemento se chama «Right main bronchus proper»
add('bronquio_principal_e', 'via', elementsOf('FMA7396'));
add('coracao', 'coracao', elementsOf('FMA7088'));

// ------------------------------------------------------------ OBJ → arrays em metros, y para cima
const readObj = (id) => {
  const txt = fs.readFileSync(path.join(OBJ_DIR, `${id}.obj`), 'utf8');
  const v = [];
  const vn = [];
  const idx = [];
  for (const line of txt.split('\n')) {
    if (line.startsWith('v ')) {
      const [, x, y, z] = line.trim().split(/\s+/).map(Number);
      v.push(x / 1000, z / 1000, -y / 1000);
    } else if (line.startsWith('vn ')) {
      const [, x, y, z] = line.trim().split(/\s+/).map(Number);
      vn.push(x, z, -y);
    } else if (line.startsWith('f ')) {
      const f = line.trim().split(/\s+/).slice(1).map((t) => Number(t.split('/')[0]) - 1);
      for (let k = 1; k < f.length - 1; k++) idx.push(f[0], f[k], f[k + 1]);
    }
  }
  return {v, vn: vn.length === v.length ? vn : null, idx};
};
// junta várias malhas numa só, com arrays tipados pré-alocados (spread em arrays grandes estoura a pilha)
const merge = (parts) => {
  const nv = parts.reduce((s, p) => s + p.v.length, 0);
  const ni = parts.reduce((s, p) => s + p.idx.length, 0);
  const v = new Float32Array(nv);
  const vn = new Float32Array(nv);
  const idx = new Uint32Array(ni);
  let ov = 0;
  let oi = 0;
  for (const p of parts) {
    const base = ov / 3;
    v.set(p.v, ov);
    if (p.vn) vn.set(p.vn, ov);
    for (let i = 0; i < p.idx.length; i++) idx[oi + i] = p.idx[i] + base;
    ov += p.v.length;
    oi += p.idx.length;
  }
  return {v, vn, idx};
};
const bbox = (arr) => {
  const mn = [Infinity, Infinity, Infinity];
  const mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3)
    for (let k = 0; k < 3; k++) {
      mn[k] = Math.min(mn[k], arr[i + k]);
      mx[k] = Math.max(mx[k], arr[i + k]);
    }
  return {mn, mx};
};
const r4 = (a) => a.map((x) => +x.toFixed(4));

// ------------------------------------------------------------ HRA: pulmões, encaixados no espaço pulmonar do BP3D
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder});
const hra = await io.read(path.join(FONTES, '3d-vh-m-lung.glb'));
const hraMeshes = hra.getRoot().listMeshes().map((m) => {
  const p = m.listPrimitives()[0];
  return {name: m.getName(), v: p.getAttribute('POSITION').getArray(), vn: p.getAttribute('NORMAL')?.getArray(), idx: p.getIndices()?.getArray()};
});
const isLeft = (n) => /(_left_|_L$)/.test(n);
const hraGroups = [
  ['pulmao_d', 'pulmao', (n) => /segment|hilum/.test(n) && !isLeft(n)],
  ['pulmao_e', 'pulmao', (n) => /segment|hilum/.test(n) && isLeft(n)],
  ['arvore_d', 'via', (n) => /bronch/.test(n) && !/segment/.test(n) && !isLeft(n)],
  ['arvore_e', 'via', (n) => /bronch/.test(n) && !/segment/.test(n) && isLeft(n)],
];
const usados = new Set();
const hraParts = hraGroups.map(([nome, cat, test]) => {
  const parts = hraMeshes.filter((m) => test(m.name));
  parts.forEach((m) => usados.add(m.name));
  return {nome, cat, geo: merge(parts)};
});
const naoUsados = hraMeshes.filter((m) => !usados.has(m.name)).map((m) => m.name);

const lungSrc = bbox(merge([hraParts[0].geo, hraParts[1].geo]).v);
const lungTgt = bbox(merge(['FMA7309', 'FMA7310'].flatMap((c) => elementsOf(c)).map(readObj)).v);
const scale = [0, 1, 2].map((k) => (lungTgt.mx[k] - lungTgt.mn[k]) / (lungSrc.mx[k] - lungSrc.mn[k]));
const offset = [0, 1, 2].map((k) => lungTgt.mn[k] - lungSrc.mn[k] * scale[k]);
for (const p of hraParts) {
  const a = p.geo.v;
  for (let i = 0; i < a.length; i += 3) for (let k = 0; k < 3; k++) a[i + k] = a[i + k] * scale[k] + offset[k];
  const n = p.geo.vn; // normais: transformação inversa-transposta de uma escala diagonal, depois normaliza
  for (let i = 0; i < n.length; i += 3) {
    const x = n[i] / scale[0];
    const y = n[i + 1] / scale[1];
    const z = n[i + 2] / scale[2];
    const l = Math.hypot(x, y, z) || 1;
    n[i] = x / l;
    n[i + 1] = y / l;
    n[i + 2] = z / l;
  }
}

// ------------------------------------------------------------ todas as peças, no referencial da página
const pecas = [...groups.map((g) => ({nome: g.nome, cat: g.cat, geo: merge(g.ids.map(readObj))})), ...hraParts];
const lungBox = bbox(merge([hraParts[0].geo, hraParts[1].geo]).v);
const APICE_Y = 0.2;
const shift = [-(lungBox.mn[0] + lungBox.mx[0]) / 2, APICE_Y - lungBox.mx[1], -(lungBox.mn[2] + lungBox.mx[2]) / 2];
for (const p of pecas) for (let i = 0; i < p.geo.v.length; i += 3) for (let k = 0; k < 3; k++) p.geo.v[i + k] += shift[k];

// ------------------------------------------------------------ documento, simplificado antes dos pesos
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('torax');
const COR = {
  osso: [0.91, 0.86, 0.78, 0.55],
  cartilagem: [0.8, 0.87, 0.9, 0.45],
  disco: [0.78, 0.82, 0.84, 0.5],
  musculo: [0.66, 0.24, 0.2, 0.6],
  via: [0.94, 0.78, 0.65, 0.5],
  pulmao: [0.9, 0.6, 0.56, 0.75],
  coracao: [0.58, 0.16, 0.16, 0.5],
};
const mats = Object.fromEntries(Object.entries(COR).map(([k, [r, g, b, rough]]) => [k, doc.createMaterial(k).setBaseColorFactor([r, g, b, 1]).setRoughnessFactor(rough).setMetallicFactor(0)]));
const report = {
  fontes: {bodyparts3d: 'BodyParts3D 4.0, partof, 99 % de redução · © DBCLS · CC BY 4.0', hra: 'HRA 3D Reference Organ, Lung male v1.4 · HuBMAP · CC BY 4.0 · doi:10.48539/HBM532.KLZD.394'},
  encaixe: {escala: r4(scale), deslocamento_m: r4(offset)},
  referencial: {deslocamento_m: r4(shift), nota: 'metros, y para cima, frente em +z, esquerda da pessoa em +x; pulmões centrados em x e z, ápice em y = 0,2'},
  hra_nao_usados: naoUsados,
  pecas: {},
};
const nodes = {};
for (const p of pecas) {
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(p.geo.v).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(p.geo.vn).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(p.geo.idx).setBuffer(buffer))
    .setMaterial(mats[p.cat]);
  const node = doc.createNode(p.nome).setMesh(doc.createMesh(p.nome).addPrimitive(prim)).setExtras({categoria: p.cat});
  scene.addChild(node);
  nodes[p.nome] = node;
  report.pecas[p.nome] = {categoria: p.cat, triangulos_bruto: p.geo.idx.length / 3};
}
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
// os pulmões não se simplificam: são as peças que mais se deformam, e com poucos triângulos a curva vira dobra
await doc.transform(weld());
for (const [nome, node] of Object.entries(nodes)) {
  if (nome.startsWith('pulmao_')) continue;
  for (const prim of node.getMesh().listPrimitives()) simplifyPrimitive(prim, {simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.0015});
}
await doc.transform(dedup(), prune());

const pos = (nome) => nodes[nome].getMesh().listPrimitives()[0].getAttribute('POSITION').getArray();
for (const [nome, node] of Object.entries(nodes)) {
  const b = bbox(pos(nome));
  Object.assign(report.pecas[nome], {triangulos_final: node.getMesh().listPrimitives()[0].getIndices().getCount() / 3, bbox_m: {min: r4(b.mn), max: r4(b.mx)}});
}

// ------------------------------------------------------------ pontos de cada costela: cabeça e ponta anterior
// A costela gira em torno do eixo que vai da cabeça (junto da coluna) à ponta anterior.
const RIBS = Object.keys(nodes).filter((n) => n.startsWith('costela_'));
const ribPoints = (v) => {
  let post = null;
  let ant = null;
  for (let i = 0; i < v.length; i += 3) {
    const p = [v[i], v[i + 1], v[i + 2]];
    if (!post || -Math.abs(p[0]) - p[2] * 0.5 > -Math.abs(post[0]) - post[2] * 0.5) post = p; // a parte mais medial e posterior
    if (!ant || p[2] > ant[2]) ant = p;
  }
  return {cabeca: r4(post), ponta_anterior: r4(ant)};
};
for (const n of RIBS) nodes[n].setExtras({...nodes[n].getExtras(), ...ribPoints(pos(n))});

// ------------------------------------------------------------ ossos
const center = (v) => {
  const b = bbox(v);
  return b.mn.map((m, k) => (m + b.mx[k]) / 2);
};
const diaBox = bbox(pos('diafragma'));
const BONES = [
  ['osso_raiz', [0, 0, 0]],
  ...RIBS.map((n) => [`osso_${n}`, nodes[n].getExtras().cabeca]),
  ['osso_esterno', center(pos('esterno'))],
  ['osso_diafragma', [(diaBox.mn[0] + diaBox.mx[0]) / 2, diaBox.mx[1], (diaBox.mn[2] + diaBox.mx[2]) / 2]],
];
const J = Object.fromEntries(BONES.map(([n], i) => [n, i]));
const boneNodes = BONES.map(([n, t]) => doc.createNode(n).setTranslation(t.map((x) => +x.toFixed(5))));
scene.addChild(boneNodes[0]);
for (const b of boneNodes.slice(1)) boneNodes[0].addChild(b);
const ibm = new Float32Array(16 * BONES.length);
BONES.forEach(([, t], i) => {
  ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -t[0], -t[1], -t[2], 1], 16 * i); // a inversa de uma translação
});
const skin = doc.createSkin('torax').setSkeleton(boneNodes[0]).setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(ibm).setBuffer(buffer));
for (const b of boneNodes) skin.addJoint(b);

// ------------------------------------------------------------ vizinhos: uma grade uniforme para os k mais próximos
class Grid {
  constructor(pts, cell = 0.02) {
    this.pts = pts;
    this.cell = cell;
    this.map = new Map();
    for (let i = 0; i < pts.length / 3; i++) {
      const key = this.key(pts[3 * i], pts[3 * i + 1], pts[3 * i + 2]);
      if (!this.map.has(key)) this.map.set(key, []);
      this.map.get(key).push(i);
    }
  }
  key(x, y, z) {
    return `${Math.floor(x / this.cell)},${Math.floor(y / this.cell)},${Math.floor(z / this.cell)}`;
  }
  /** os k pontos mais próximos de (x, y, z): [índice, distância²] em ordem */
  knn(x, y, z, k) {
    const best = [];
    const cx = Math.floor(x / this.cell);
    const cy = Math.floor(y / this.cell);
    const cz = Math.floor(z / this.cell);
    for (let r = 0; r < 64; r++) {
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++)
          for (let l = -r; l <= r; l++) {
            if (Math.max(Math.abs(i), Math.abs(j), Math.abs(l)) !== r) continue; // só a casca do anel r
            const list = this.map.get(`${cx + i},${cy + j},${cz + l}`);
            if (!list) continue;
            for (const p of list) {
              const dx = this.pts[3 * p] - x;
              const dy = this.pts[3 * p + 1] - y;
              const dz = this.pts[3 * p + 2] - z;
              const d2 = dx * dx + dy * dy + dz * dz;
              if (best.length < k || d2 < best[best.length - 1][1]) {
                best.push([p, d2]);
                best.sort((a, b) => a[1] - b[1]);
                if (best.length > k) best.pop();
              }
            }
          }
      // nada fora do anel r pode estar mais perto que r·célula
      if (best.length === k && best[k - 1][1] <= (r * this.cell) ** 2) break;
    }
    return best;
  }
}
// um conjunto de pontos de ancoragem, cada um com o seu vetor de pesos {osso: peso}
const anchors = {pts: [], w: []};
const addAnchors = (v, weightOf, step = 1) => {
  for (let i = 0; i < v.length / 3; i += step) {
    const w = weightOf(i);
    if (!w) continue;
    anchors.pts.push(v[3 * i], v[3 * i + 1], v[3 * i + 2]);
    anchors.w.push(w);
  }
};
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const nearestDist = (grid, x, y, z) => Math.sqrt(grid.knn(x, y, z, 1)[0][1]);
const blend = (list) => {
  // soma ponderada de vetores de pesos, os quatro maiores, normalizados
  const acc = {};
  for (const [w, k] of list) for (const [j, x] of Object.entries(w)) acc[j] = (acc[j] ?? 0) + x * k;
  const top = Object.entries(acc).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const s = top.reduce((t, [, x]) => t + x, 0) || 1;
  return Object.fromEntries(top.map(([j, x]) => [j, x / s]));
};

// costelas e esterno: um osso cada (no render, as malhas se prendem ao osso; aqui viram âncoras)
for (const n of RIBS) addAnchors(pos(n), () => ({[J[`osso_${n}`]]: 1}), 3);
addAnchors(pos('esterno'), () => ({[J.osso_esterno]: 1}), 2);
// coluna e traqueia: paradas
for (const n of ['vertebras_t', 'discos_t', 'traqueia']) addAnchors(pos(n), () => ({[J.osso_raiz]: 1}), 3);

// cartilagens: da costela (ponta lateral) ao esterno (ponta medial)
const vertexWeights = {};
const sternumGrid = new Grid(pos('esterno'));
for (const n of Object.keys(nodes).filter((x) => x.startsWith('cartilagem_'))) {
  const rib = n.replace('cartilagem_', 'costela_');
  const ribGrid = new Grid(pos(rib));
  const v = pos(n);
  const ws = [];
  for (let i = 0; i < v.length / 3; i++) {
    const dL = nearestDist(ribGrid, v[3 * i], v[3 * i + 1], v[3 * i + 2]);
    const dM = nearestDist(sternumGrid, v[3 * i], v[3 * i + 1], v[3 * i + 2]);
    const t = smooth(0, 1, dL / (dL + dM + 1e-9)); // 0 junto da costela, 1 junto do esterno
    ws.push(t < 1e-3 ? {[J[`osso_${rib}`]]: 1} : t > 1 - 1e-3 ? {[J.osso_esterno]: 1} : {[J[`osso_${rib}`]]: 1 - t, [J.osso_esterno]: t});
  }
  vertexWeights[n] = ws;
  addAnchors(v, (i) => ws[i], 2);
}

// diafragma: a cúpula no osso do diafragma, a borda na parede onde ele se insere, os pilares parados. O osso só move a
// cúpula: o peso dele cai com a altura (de 2,5 a 11 cm abaixo do topo), e o que fica longe da parede e abaixo da
// cúpula (os pilares, que se prendem na coluna lombar, fora do modelo) fica com a raiz. Assim a cúpula achata ao
// descer e a borda não estica para fora da caixa. No meio, o centro tendíneo, onde o coração se apoia, desce menos
// que as duas cúpulas: TENDAO da descida, crescendo para os lados até 8 cm da linha média.
const TENDAO = 0.4;
const diaX = (() => {
  const b = bbox(pos('diafragma'));
  return (b.mn[0] + b.mx[0]) / 2;
})();
const diaTop = bbox(pos('diafragma')).mx[1];
const lateral = (x) => TENDAO + (1 - TENDAO) * smooth(0.02, 0.08, Math.abs(x - diaX));
// o centro tendíneo é onde o coração se apoia: a pegada da base do coração vista de cima (os vértices dos 3 cm de
// baixo dele). Sob ela, a parte de cima do diafragma desce TENDAO, igual ao coração, que desce inteiro.
const heartFoot = (() => {
  const v = pos('coracao');
  const y0 = bbox(v).mn[1];
  const pts = [];
  for (let i = 0; i < v.length / 3; i++) if (v[3 * i + 1] < y0 + 0.03) pts.push(v[3 * i], 0, v[3 * i + 2]);
  return new Grid(new Float32Array(pts), 0.01);
})();
const foot = (x, y, z) => (1 - smooth(0.005, 0.04, nearestDist(heartFoot, x, 0, z))) * smooth(diaTop - 0.08, diaTop - 0.05, y);
// o campo de pesos do diafragma é uma função da posição, não da malha: o pulmão que encosta nele avalia a mesma
// função no próprio ponto e sai com o mesmo peso, a menos de milímetros. A parede entra por uma gaussiana de 1,5 cm
// sobre as costelas, as cartilagens, o esterno e a coluna, para o peso não saltar de uma costela para a outra.
const wallGrid = new Grid(new Float32Array(anchors.pts));
const wallW = anchors.w.slice();
const WALL_SIG2 = 2 * 0.015 ** 2;
const diaField = (x, y, z) => {
  const near = wallGrid.knn(x, y, z, 16);
  const kw = 1 - smooth(0.004, 0.045, Math.sqrt(near[0][1])); // 1 encostado na parede, 0 a 4,5 cm dela
  const kd = smooth(diaTop - 0.11, diaTop - 0.025, y) * lateral(x); // a cúpula, menos perto da linha média
  const fromWall = blend(near.map(([p, d2]) => [wallW[p], Math.exp(-d2 / WALL_SIG2) + 1e-6]));
  const base = blend([[fromWall, kw], [{[J.osso_diafragma]: 1}, (1 - kw) * kd], [{[J.osso_raiz]: 1}, (1 - kw) * (1 - kd)]]);
  // sob o coração, o diafragma se move como ele: TENDAO da descida, sem a parede
  const f = foot(x, y, z);
  return f > 1e-3 ? blend([[base, 1 - f], [{[J.osso_diafragma]: TENDAO, [J.osso_raiz]: 1 - TENDAO}, f]]) : base;
};
{
  const v = pos('diafragma');
  const ws = [];
  for (let i = 0; i < v.length / 3; i++) ws.push(diaField(v[3 * i], v[3 * i + 1], v[3 * i + 2]));
  vertexWeights.diafragma = ws;
  addAnchors(v, (i) => ws[i], 3);
}

// pulmões: a base segue o diafragma logo abaixo dela, o resto segue a parede, e a passagem é gradual pela altura;
// depois os pesos se alisam pela malha do pulmão, com a base presa ao diafragma
{
  const all = new Grid(new Float32Array(anchors.pts));
  const allW = anchors.w;
  const SIG2 = 2 * 0.015 ** 2; // a parede: gaussiana de 1,5 cm sobre as 16 âncoras mais próximas
  const wallAt = (x, y, z) => blend(all.knn(x, y, z, 16).map(([p, d2]) => [allW[p], Math.exp(-d2 / SIG2) + 1e-6]));
  // a distância de cada ponto ao diafragma (o vértice mais próximo)
  const diaGrid = new Grid(new Float32Array(pos('diafragma')));
  const raw = {};
  for (const n of ['pulmao_d', 'pulmao_e']) {
    const v = pos(n);
    const bl = bbox(v);
    const ws = [];
    const preso = [];
    for (let i = 0; i < v.length / 3; i++) {
      const [x, y, z] = [v[3 * i], v[3 * i + 1], v[3 * i + 2]];
      const wall = wallAt(x, y, z);
      // encostado no diafragma, o peso do vértice dele mais próximo: os dois lados do contato se movem juntos
      const [[k, d2]] = diaGrid.knn(x, y, z, 1);
      // o contato: 1 até 1,5 cm do diafragma, 0 a 6 cm; a altura: o estiramento se espalha da base ao ápice, que fica
      const contato = 1 - smooth(0.015, 0.06, Math.sqrt(d2));
      const altura = 1 - (y - bl.mn[1]) / (bl.mx[1] - bl.mn[1]);
      const g = Math.max(contato, altura);
      ws.push(g > 1e-3 ? blend([[vertexWeights.diafragma[k], g], [wall, 1 - g]]) : wall);
      preso.push(contato > 0.9); // encostado no diafragma: segue o diafragma, sem alisar
    }
    raw[n] = {ws, preso};
  }
  // o alisamento é no espaço, não na malha: os dois lados de uma fissura entre lobos ficam no mesmo lugar, mas em
  // pedaços de malha separados, e têm de sair com o mesmo peso, senão a fissura abre ao respirar
  const lp = new Float32Array([...pos('pulmao_d'), ...pos('pulmao_e')]);
  const lgrid = new Grid(lp, 0.01);
  let cur = [...raw.pulmao_d.ws, ...raw.pulmao_e.ws];
  const fixo = [...raw.pulmao_d.preso, ...raw.pulmao_e.preso];
  const SM2 = 2 * 0.012 ** 2;
  const viz = Array.from({length: lp.length / 3}, (_, i) => lgrid.knn(lp[3 * i], lp[3 * i + 1], lp[3 * i + 2], 24));
  for (let it = 0; it < 3; it++) cur = cur.map((w, i) => (fixo[i] ? w : blend(viz[i].map(([p, d2]) => [cur[p], Math.exp(-d2 / SM2)]))));
  const nd = pos('pulmao_d').length / 3;
  vertexWeights.pulmao_d = cur.slice(0, nd);
  vertexWeights.pulmao_e = cur.slice(nd);
  // árvores e brônquios principais: seguem o pulmão em volta; perto da carina, a traqueia (parada)
  const lv = new Float32Array([...pos('pulmao_d'), ...pos('pulmao_e')]);
  const lw = [...vertexWeights.pulmao_d, ...vertexWeights.pulmao_e];
  const lungs = new Grid(lv);
  const tq = new Grid(new Float32Array(pos('traqueia')));
  for (const n of ['arvore_d', 'arvore_e', 'bronquio_principal_d', 'bronquio_principal_e']) {
    const v = pos(n);
    const ws = [];
    for (let i = 0; i < v.length / 3; i++) {
      const [x, y, z] = [v[3 * i], v[3 * i + 1], v[3 * i + 2]];
      const lung = blend(lungs.knn(x, y, z, 8).map(([p, d2]) => [lw[p], 1 / (d2 + 1e-4)]));
      const kt = n.startsWith('bronquio') ? 1 - smooth(0.005, 0.04, nearestDist(tq, x, y, z)) : 0;
      ws.push(kt > 1e-3 ? blend([[{[J.osso_raiz]: 1}, kt], [lung, 1 - kt]]) : lung);
    }
    vertexWeights[n] = ws;
  }
}
// o coração não dobra: desce inteiro com o centro tendíneo em que se apoia (o render o move, D-92)
report.coracao_segue_diafragma = TENDAO;
report.ancoras = anchors.w.length;

// grava JOINTS_0 e WEIGHTS_0 e liga a pele
for (const [n, ws] of Object.entries(vertexWeights)) {
  const joints = new Uint8Array(ws.length * 4);
  const weights = new Float32Array(ws.length * 4);
  ws.forEach((w, i) => {
    Object.entries(w).forEach(([j, x], k) => {
      joints[4 * i + k] = Number(j);
      weights[4 * i + k] = x;
    });
  });
  const prim = nodes[n].getMesh().listPrimitives()[0];
  prim.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(joints).setBuffer(buffer));
  prim.setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(weights).setBuffer(buffer));
  nodes[n].setSkin(skin);
}
report.ossos = BONES.map(([n, t]) => ({nome: n, posicao_m: r4(t)}));
report.com_pele = Object.keys(vertexWeights);

// ------------------------------------------------------------ pontos dos rótulos (D-97) e a altura dos pulmões
const band = (v, lo, hi) => {
  const b = bbox(v);
  const out = [];
  for (let i = 0; i < v.length; i += 3) {
    const u = (v[i + 1] - b.mn[1]) / (b.mx[1] - b.mn[1]);
    if (u >= lo && u <= hi) out.push([v[i], v[i + 1], v[i + 2]]);
  }
  return out;
};
const pick = (list, score) => list.reduce((a, p) => (score(p) > score(a) ? p : a));
const rotulos = {};
{
  const tq = band(pos('traqueia'), 0.55, 0.85);
  rotulos.traqueia = pick(tq, (p) => p[2]); // a frente da traqueia, no terço de cima
  rotulos.pulmao = pick(band(pos('pulmao_d'), 0.4, 0.6), (p) => -p[0] + 0.3 * p[2]); // a face lateral do pulmão direito
  const pl = pick(band(pos('pulmao_e'), 0.5, 0.65), (p) => p[0] + 0.3 * p[2]);
  rotulos.pleura = [pl[0] + 0.004, pl[1], pl[2]]; // logo fora da face lateral do pulmão esquerdo
  rotulos.costelas = pick(pos('costela_e_05').reduce((a, x, i, v) => (i % 3 ? a : [...a, [v[i], v[i + 1], v[i + 2]]]), []), (p) => p[0]);
  rotulos.diafragma = pick(band(pos('diafragma'), 0.6, 1), (p) => p[2] - 2 * Math.abs(p[0] + 0.04)); // a cúpula direita, de frente
  rotulos.bases = pick(band(pos('pulmao_d'), 0.04, 0.16), (p) => p[2] - Math.abs(p[0] + 0.07)); // a base do pulmão direito, de frente
  for (const k of Object.keys(rotulos)) rotulos[k] = r4(rotulos[k]);
}
const lungsY = bbox(new Float32Array([...pos('pulmao_d'), ...pos('pulmao_e')]));

// o volume dos pulmões por altura: a altura abaixo da qual fica cada vigésimo do volume (0, 5 %, … 100 %). O render
// pinta de cinza, de baixo para cima, a mesma fração do volume que o modelo dá como fechada (D-95). As retas
// horizontais em x cruzam as superfícies; os trechos entre cruzamentos pares e ímpares estão dentro.
const volumeByHeight = (names, dy = 0.002, dz = 0.003) => {
  const tris = [];
  for (const n of names) {
    const v = pos(n);
    const idx = nodes[n].getMesh().listPrimitives()[0].getIndices().getArray();
    for (let t = 0; t < idx.length; t += 3) tris.push([idx[t], idx[t + 1], idx[t + 2]].map((k) => [v[3 * k], v[3 * k + 1], v[3 * k + 2]]));
  }
  const b = bbox(new Float32Array(names.flatMap((n) => [...pos(n)])));
  const ys = [];
  const areas = [];
  for (let y = b.mn[1] + dy / 2; y < b.mx[1]; y += dy) {
    const cut = tris.filter((t) => Math.min(t[0][1], t[1][1], t[2][1]) <= y && Math.max(t[0][1], t[1][1], t[2][1]) > y);
    let area = 0;
    for (let z = b.mn[2] + dz / 2; z < b.mx[2]; z += dz) {
      const xs = [];
      for (const [p, q, r] of cut) {
        // a reta (y, z) fixos, x livre, contra o triângulo pqr: coordenadas baricêntricas no plano yz
        const d = (q[1] - p[1]) * (r[2] - p[2]) - (r[1] - p[1]) * (q[2] - p[2]);
        if (Math.abs(d) < 1e-14) continue;
        const u = ((y - p[1]) * (r[2] - p[2]) - (r[1] - p[1]) * (z - p[2])) / d;
        const w = ((q[1] - p[1]) * (z - p[2]) - (y - p[1]) * (q[2] - p[2])) / d;
        if (u < 0 || w < 0 || u + w > 1) continue;
        xs.push(p[0] + u * (q[0] - p[0]) + w * (r[0] - p[0]));
      }
      xs.sort((a, c) => a - c);
      for (let k = 0; k + 1 < xs.length; k += 2) area += (xs[k + 1] - xs[k]) * dz;
    }
    ys.push(y);
    areas.push(area);
  }
  const total = areas.reduce((s, a) => s + a * dy, 0);
  const out = [b.mn[1]];
  let acc = 0;
  for (let i = 0, f = 1; i < ys.length && f < 20; i++) {
    const next = acc + areas[i] * dy;
    while (f < 20 && next >= (f / 20) * total) {
      out.push(ys[i] - dy / 2 + dy * (((f / 20) * total - acc) / (areas[i] * dy)));
      f++;
    }
    acc = next;
  }
  out.push(b.mx[1]);
  return {alturas: out.map((y) => +y.toFixed(4)), litros: +(total * 1000).toFixed(2)};
};
const lungVolume = volumeByHeight(['pulmao_d', 'pulmao_e']);
report.pulmoes_volume = lungVolume;
scene.setExtras({
  contrato: 'ADR-006 D-91',
  referencial: report.referencial.nota,
  rotulos,
  pulmoes_y: [+lungsY.mn[1].toFixed(4), +lungsY.mx[1].toFixed(4)],
  pulmoes_volume_y: lungVolume.alturas,
  coracao_segue_diafragma: TENDAO,
  fontes: 'BodyParts3D, © The Database Center for Life Science, CC BY 4.0; 3D Reference Organ for Lung, Male v1.4, HuBMAP, CC BY 4.0, doi:10.48539/HBM532.KLZD.394',
});
report.rotulos = rotulos;
report.pulmoes_y = [lungsY.mn[1], lungsY.mx[1]].map((x) => +x.toFixed(4));

// ------------------------------------------------------------ quantizar e comprimir
await doc.transform(quantize(), meshopt({encoder: MeshoptEncoder, level: 'medium'}));
fs.mkdirSync(path.dirname(SAIDA), {recursive: true});
await io.write(SAIDA, doc);
const sum = (k) => Object.values(report.pecas).reduce((s, p) => s + p[k], 0);
report.totais = {pecas: Object.keys(report.pecas).length, ossos: BONES.length, triangulos_bruto: sum('triangulos_bruto'), triangulos_final: sum('triangulos_final'), kb_final: Math.round(fs.statSync(SAIDA).size / 1024)};
fs.writeFileSync(RELATORIO, `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({encaixe: report.encaixe, referencial: report.referencial.deslocamento_m, totais: report.totais, ancoras: report.ancoras, rotulos}, null, 1));
