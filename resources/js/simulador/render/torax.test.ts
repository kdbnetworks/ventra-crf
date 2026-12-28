// O contrato do tórax anatômico (ADR-006 D-91) e o esqueleto que segura as cartilagens (D-92, DT-02): o GLB do
// repositório é aberto como a página o abre, posto nos extremos da capacidade vital e medido.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {beforeAll, describe, expect, it} from 'vitest';
import {TABELAS} from '../core/cenarios.ts';
import {volumes} from '../core/lung.ts';
import {alturaDaFracao, descida, poseDV, poseTorax, REPOUSO, rigTorax, ROTULOS, type ToraxRig} from './torax.ts';

const GLB = path.join(import.meta.dirname, 'modelos', 'torax.glb');
const LADOS = ['d', 'e'];
const n2 = (i: number) => String(i).padStart(2, '0');
const PECAS = [
  ...LADOS.flatMap((l) => Array.from({length: 12}, (_, i) => `costela_${l}_${n2(i + 1)}`)),
  ...LADOS.flatMap((l) => Array.from({length: 7}, (_, i) => `cartilagem_${l}_${n2(i + 1)}`)),
  'esterno', 'clavicula_d', 'clavicula_e', 'vertebras_t', 'discos_t', 'diafragma', 'coracao', 'traqueia',
  'bronquio_principal_d', 'bronquio_principal_e', 'pulmao_d', 'pulmao_e', 'arvore_d', 'arvore_e',
];
const COM_PELE = [...PECAS.filter((p) => p.startsWith('cartilagem_')), 'diafragma', 'bronquio_principal_d', 'bronquio_principal_e', 'pulmao_d', 'pulmao_e', 'arvore_d', 'arvore_e'];

/** o pedaço JSON de um GLB */
const glbJson = (buf: Buffer) => {
  const len = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + len).toString('utf8'));
};

describe('o contrato do GLB', () => {
  const json = glbJson(fs.readFileSync(GLB));
  const nomes = new Set<string>(json.nodes.map((n: {name?: string}) => n.name));
  it('tem todas as peças com nome', () => {
    for (const p of PECAS) expect(nomes.has(p), p).toBe(true);
  });
  it('tem os ossos: raiz, 24 costelas, esterno e diafragma', () => {
    const ossos = [...nomes].filter((n) => n.startsWith('osso_'));
    expect(ossos).toHaveLength(27);
    for (const p of PECAS.filter((x) => x.startsWith('costela_'))) expect(nomes.has(`osso_${p}`), p).toBe(true);
    for (const o of ['osso_raiz', 'osso_esterno', 'osso_diafragma']) expect(nomes.has(o), o).toBe(true);
  });
  it('liga a pele só às peças que dobram', () => {
    const comPele = json.nodes.filter((n: {skin?: number}) => n.skin !== undefined).map((n: {name: string}) => n.name).sort();
    expect(comPele).toEqual([...COM_PELE].sort());
  });
  it('traz os pontos dos rótulos e a altura dos pulmões', () => {
    const ex = json.scenes[0].extras;
    for (const k of ROTULOS) expect(ex.rotulos[k], k).toHaveLength(3);
    expect(ex.pulmoes_y[1]).toBeCloseTo(0.2, 3); // o ápice no referencial da página
    // o volume por altura: 21 alturas, da base ao ápice, sem descer
    const h: number[] = ex.pulmoes_volume_y;
    expect(h).toHaveLength(21);
    expect(h[0]).toBeCloseTo(ex.pulmoes_y[0], 4);
    expect(h[20]).toBeCloseTo(ex.pulmoes_y[1], 4);
    for (let i = 1; i < h.length; i++) expect(h[i]).toBeGreaterThan(h[i - 1]);
    expect(ex.coracao_segue_diafragma).toBeGreaterThan(0);
    expect(ex.coracao_segue_diafragma).toBeLessThan(1);
  });
});

describe('a pose (D-93 e D-94)', () => {
  it('o repouso é o homem de referência na CRF, sentado', () => {
    const v = volumes(TABELAS.homem.normal, 0, 30);
    expect(REPOUSO.CRF).toBeCloseTo(v.CRF, 2);
    expect(REPOUSO.CPT).toBeCloseTo(v.TLC, 2);
    expect(poseDV(v.CRF, v.TLC)).toBeCloseTo(0, 2);
  });
  it('na CPT, todo cenário chega à mesma pose', () => {
    for (const p of Object.values(TABELAS.homem)) expect(poseDV(p.TLC, p.TLC)).toBeCloseTo(REPOUSO.CPT - REPOUSO.CRF, 6);
  });
  it('a DPOC fica hiperinsuflada até no VR', () => {
    const p = TABELAS.homem.dpoc;
    expect(poseDV(p.RV, p.TLC)).toBeGreaterThan(poseDV(TABELAS.homem.normal.RV, TABELAS.homem.normal.TLC) + 0.5);
  });
  it('o cinza das bases cobre a fração fechada do volume, de baixo para cima', () => {
    const h = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((i) => i / 10);
    expect(alturaDaFracao(h, 0)).toBe(0);
    expect(alturaDaFracao(h, 1)).toBe(2);
    expect(alturaDaFracao(h, 0.3)).toBeCloseTo(0.6, 9);
    expect(alturaDaFracao(h, 0.325)).toBeCloseTo(0.65, 9);
  });
  it('o diafragma desce 3 cm/L na CRF e satura acima', () => {
    expect(descida(0.1) / 0.1).toBeCloseTo(0.03, 3);
    const cpt = descida(REPOUSO.CPT - REPOUSO.CRF);
    expect(cpt).toBeGreaterThan(0.047); // acima do limite inferior do normal no homem (Boussuges 2009)
    expect(cpt).toBeLessThan(0.08);
  });
});

describe('o esqueleto segura as peças (DT-02)', () => {
  let rig: ToraxRig;
  beforeAll(async () => {
    await MeshoptDecoder.ready;
    const buf = fs.readFileSync(GLB);
    const gltf = await new Promise<GLTF>((ok, fail) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', ok, fail));
    rig = rigTorax(gltf);
  });
  // os vértices de uma peça no mundo, com a pele e com o osso de que ela é filha
  const world = (name: string): THREE.Vector3[] => {
    const mesh = rig.parts[name];
    const out: THREE.Vector3[] = [];
    const n = mesh.geometry.attributes.position.count;
    for (let i = 0; i < n; i++) out.push(mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    return out;
  };
  // a junção: cada vértice da cartilagem a menos de 2 mm da costela (ou do esterno) em repouso, com o vértice dela
  // mais próximo. Posto o esqueleto, mede quanto cada par se afastou: deslizar ou soltar, as duas coisas contam.
  const pairs = (a: THREE.Vector3[], b: THREE.Vector3[]) => {
    const out: [number, number, number][] = [];
    a.forEach((p, i) => {
      let k = -1;
      let d = Infinity;
      b.forEach((q, j) => {
        const x = p.distanceTo(q);
        if (x < d) [d, k] = [x, j];
      });
      if (d < 0.002) out.push([i, k, d]);
    });
    return out;
  };
  const CARTS = PECAS.filter((p) => p.startsWith('cartilagem_'));
  const junctions = () => {
    rig.root.updateMatrixWorld(true);
    const est = world('esterno');
    return CARTS.map((c) => {
      const cart = world(c);
      return {c, costela: pairs(cart, world(c.replace('cartilagem_', 'costela_'))), esterno: pairs(cart, est)};
    });
  };
  const stretch = (dV: number, rest: ReturnType<typeof junctions>) => {
    poseTorax(rig, dV);
    rig.root.updateMatrixWorld(true);
    const est = world('esterno');
    return rest.map(({c, costela, esterno}) => {
      const cart = world(c);
      const rib = world(c.replace('cartilagem_', 'costela_'));
      const worst = (ps: [number, number, number][], b: THREE.Vector3[]) => Math.max(0, ...ps.map(([i, k, d0]) => cart[i].distanceTo(b[k]) - d0));
      return {c, costela: worst(costela, rib), esterno: worst(esterno, est)};
    });
  };
  it('na CPT e no VR, as junções da cartilagem com a costela e com o esterno se afastam menos de 1 mm', () => {
    poseTorax(rig, 0);
    const rest = junctions();
    for (const j of rest) expect(j.costela.length, `${j.c}: junção com a costela`).toBeGreaterThan(0);
    for (const dV of [REPOUSO.CPT - REPOUSO.CRF, 1.72 - REPOUSO.CRF]) {
      for (const g of stretch(dV, rest)) {
        expect(g.costela, `${g.c} × costela, ΔV ${dV}`).toBeLessThan(0.001);
        expect(g.esterno, `${g.c} × esterno, ΔV ${dV}`).toBeLessThan(0.001);
      }
    }
    poseTorax(rig, 0);
  });
  // o que encosta no diafragma (de 1 a 15 mm do vértice dele mais próximo, em repouso) não o atravessa na CPT nem no
  // VR: a medida é ao longo da reta que liga os dois em repouso, a normal do contato. Deslizar ao longo do diafragma
  // pode; passar para o outro lado, não.
  const atravessa = (peca: string) => {
    poseTorax(rig, 0);
    rig.root.updateMatrixWorld(true);
    const top0 = world(peca);
    const dia0 = world('diafragma');
    const cell = 0.015;
    const grid = new Map<string, number[]>();
    const key = (v: THREE.Vector3) => `${Math.floor(v.x / cell)},${Math.floor(v.y / cell)},${Math.floor(v.z / cell)}`;
    dia0.forEach((q, j) => grid.set(key(q), [...(grid.get(key(q)) ?? []), j]));
    const pares: [number, number, THREE.Vector3][] = [];
    top0.forEach((p, i) => {
      let k = -1;
      let d = Infinity;
      const [cx, cy, cz] = key(p).split(',').map(Number);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          for (let c = -1; c <= 1; c++)
            for (const j of grid.get(`${cx + a},${cy + b},${cz + c}`) ?? []) {
              const x = p.distanceTo(dia0[j]);
              if (x < d) [d, k] = [x, j];
            }
      if (d > 0.001 && d < 0.015) pares.push([i, k, p.clone().sub(dia0[k]).normalize()]);
    });
    expect(pares.length, `${peca}: pontos junto do diafragma`).toBeGreaterThan(20);
    let pior = 0;
    for (const dV of [REPOUSO.CPT - REPOUSO.CRF, 1.72 - REPOUSO.CRF]) {
      poseTorax(rig, dV);
      rig.root.updateMatrixWorld(true);
      const top = world(peca);
      const dia = world('diafragma');
      for (const [i, k, n] of pares) pior = Math.max(pior, -top[i].clone().sub(dia[k]).dot(n)); // > 0: do outro lado
    }
    poseTorax(rig, 0);
    return pior;
  };
  it('na CPT e no VR, os pulmões e o coração não atravessam o diafragma (mais de 3 mm)', () => {
    const m = Object.fromEntries(['pulmao_d', 'pulmao_e', 'coracao'].map((p) => [p, +(atravessa(p) * 1000).toFixed(2)]));
    for (const [p, mm] of Object.entries(m)) expect(mm, `${p} (mm): ${JSON.stringify(m)}`).toBeLessThan(3);
  });
  it('na CPT e no VR, os brônquios principais não se soltam da traqueia (menos de 1 mm)', () => {
    poseTorax(rig, 0);
    rig.root.updateMatrixWorld(true);
    const tq = world('traqueia');
    const rest = ['bronquio_principal_d', 'bronquio_principal_e'].map((b) => ({b, ps: pairs(world(b), tq)}));
    for (const r of rest) expect(r.ps.length, `${r.b}: junção com a traqueia`).toBeGreaterThan(0);
    for (const dV of [REPOUSO.CPT - REPOUSO.CRF, 1.72 - REPOUSO.CRF]) {
      poseTorax(rig, dV);
      rig.root.updateMatrixWorld(true);
      const t2 = world('traqueia');
      for (const {b, ps} of rest) {
        const v = world(b);
        expect(Math.max(0, ...ps.map(([i, k, d0]) => v[i].distanceTo(t2[k]) - d0)), `${b}, ΔV ${dV}`).toBeLessThan(0.001);
      }
    }
    poseTorax(rig, 0);
  });
});
