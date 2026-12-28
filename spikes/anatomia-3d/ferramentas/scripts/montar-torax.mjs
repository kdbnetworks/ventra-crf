// Monta o tórax do protótipo de anatomia num GLB só, com cada peça nomeada:
//   esqueleto, cartilagens, diafragma, traqueia, brônquios principais e coração do BodyParts3D (CC BY 4.0, DBCLS);
//   pulmões (segmentos broncopulmonares) e árvore brônquica intrapulmonar do Human Reference Atlas, pulmão masculino
//   v1.4 (CC BY 4.0, HuBMAP), encaixados no espaço pulmonar do BodyParts3D, porque os dois vêm de corpos diferentes.
//
//   node scripts/montar-torax.mjs <pasta fontes> <pasta saída>
//
// Saídas: torax-bruto.glb (sem simplificar), torax.glb (simplificado, quantizado e comprimido com meshopt) e
// relatorio.json (triângulos por peça, fatores de encaixe, pontos para a animação).
// Eixos: o BodyParts3D usa milímetros com z para cima e a frente em −y; aqui vira metros, y para cima, frente em +z
// e a esquerda do corpo em +x, como no HRA.
import fs from 'node:fs';
import path from 'node:path';
import {Document, NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS, EXTMeshoptCompression} from '@gltf-transform/extensions';
import {dedup, meshopt, prune, quantize, simplify, weld} from '@gltf-transform/functions';
import {MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier} from 'meshoptimizer';

const [FONTES, SAIDA] = process.argv.slice(2);
if (!FONTES || !SAIDA) throw new Error('uso: node scripts/montar-torax.mjs <pasta fontes> <pasta saída>');
fs.mkdirSync(SAIDA, {recursive: true});
const OBJ_DIR = path.join(FONTES, 'bp3d', 'partof_BP3D_4.0_obj_99');

// ------------------------------------------------------------ BodyParts3D: cabeçalhos e seleção pelo nome
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const head = {};
for (const f of fs.readdirSync(OBJ_DIR).filter((f) => f.endsWith('.obj'))) {
  const txt = fs.readFileSync(path.join(OBJ_DIR, f), 'utf8').slice(0, 1200);
  const name = /# English name : (.*)/.exec(txt)?.[1]?.trim();
  head[f.replace('.obj', '')] = name;
}
const byName = (re) => Object.entries(head).filter(([, n]) => n && re.test(n)).map(([id]) => id);
const elementsOf = (() => {
  const rows = fs.readFileSync(path.join(FONTES, 'partof_element_parts.txt'), 'utf8').trim().split(/\r?\n/).slice(1).map((l) => l.split('\t'));
  return (fma) => rows.filter((r) => r[0] === fma).map((r) => r[2]);
})();

const groups = [];
const add = (nome, cat, ids) => {
  if (!ids.length) throw new Error(`nenhuma malha para ${nome}`);
  groups.push({nome, cat, ids});
};
for (const [lado, L] of [['d', 'Right'], ['e', 'Left']]) {
  ORD.forEach((o, i) => add(`costela_${lado}_${String(i + 1).padStart(2, '0')}`, 'osso', byName(new RegExp(`^${L} ${o} rib$`))));
  ORD.slice(0, 7).forEach((o, i) => add(`cartilagem_${lado}_${String(i + 1).padStart(2, '0')}`, 'cartilagem', byName(new RegExp(`^${L} ${o} costal cartilage$`))));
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
  for (let i = 0; i < arr.length; i += 3) for (let k = 0; k < 3; k++) {
    mn[k] = Math.min(mn[k], arr[i + k]);
    mx[k] = Math.max(mx[k], arr[i + k]);
  }
  return {mn, mx};
};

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

// ------------------------------------------------------------ documento de saída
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
const report = {fontes: {bodyparts3d: 'BodyParts3D 4.0, partof, 99 % de redução · © DBCLS · CC BY 4.0', hra: 'HRA 3D Reference Organ, Lung male v1.4 · HuBMAP · CC BY 4.0 · doi:10.48539/HBM532.KLZD.394'}, encaixe: {escala: scale.map((s) => +s.toFixed(3)), deslocamento_m: offset.map((s) => +s.toFixed(4))}, hra_nao_usados: naoUsados, pecas: {}};
const addMesh = (nome, cat, geo, extras = {}) => {
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(geo.v).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(geo.vn).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(geo.idx).setBuffer(buffer))
    .setMaterial(mats[cat]);
  const node = doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(prim)).setExtras({categoria: cat, ...extras});
  scene.addChild(node);
  const b = bbox(geo.v);
  report.pecas[nome] = {categoria: cat, triangulos_bruto: geo.idx.length / 3, bbox_m: {min: b.mn.map((x) => +x.toFixed(4)), max: b.mx.map((x) => +x.toFixed(4))}, ...extras};
};

// pontos para a animação: costela gira em torno do eixo que vai da cabeça (junto da coluna) à ponta anterior
const ribPoints = (geo) => {
  let post = null;
  let ant = null;
  for (let i = 0; i < geo.v.length; i += 3) {
    const p = [geo.v[i], geo.v[i + 1], geo.v[i + 2]];
    const medial = -Math.abs(p[0]); // cabeça da costela: a parte mais medial e posterior
    if (!post || medial - p[2] * 0.5 > -Math.abs(post[0]) - post[2] * 0.5) post = p;
    if (!ant || p[2] > ant[2]) ant = p;
  }
  return {cabeca: post.map((x) => +x.toFixed(4)), ponta_anterior: ant.map((x) => +x.toFixed(4))};
};
for (const g of groups) {
  const geo = merge(g.ids.map(readObj));
  addMesh(g.nome, g.cat, geo, g.nome.startsWith('costela_') ? ribPoints(geo) : {});
}
for (const p of hraParts) addMesh(p.nome, p.cat, p.geo);

await io.write(path.join(SAIDA, 'torax-bruto.glb'), doc);
const brutoKB = fs.statSync(path.join(SAIDA, 'torax-bruto.glb')).size / 1024;

// ------------------------------------------------------------ simplificar, quantizar e comprimir
await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
await doc.transform(weld(), simplify({simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.0015}), dedup(), prune(), quantize(), meshopt({encoder: MeshoptEncoder, level: 'medium'}));
for (const node of doc.getRoot().listNodes()) {
  const m = node.getMesh();
  if (!m) continue;
  const tris = m.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  report.pecas[node.getName()].triangulos_final = tris;
}
await io.write(path.join(SAIDA, 'torax.glb'), doc);
const finalKB = fs.statSync(path.join(SAIDA, 'torax.glb')).size / 1024;
const sum = (k) => Object.values(report.pecas).reduce((s, p) => s + p[k], 0);
report.totais = {pecas: Object.keys(report.pecas).length, triangulos_bruto: sum('triangulos_bruto'), triangulos_final: sum('triangulos_final'), kb_bruto: Math.round(brutoKB), kb_final: Math.round(finalKB)};
fs.writeFileSync(path.join(SAIDA, 'relatorio.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify({encaixe: report.encaixe, totais: report.totais, hra_nao_usados: naoUsados}, null, 1));
