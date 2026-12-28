// O tórax anatômico (ADR-006): o GLB de tools/anatomia/ com esqueleto de animação, movido pelo estado do modelo.
//   - costelas e esterno são rígidos, presos aos ossos deles; cartilagens, diafragma, pulmões, árvores e brônquios
//     principais seguem os ossos pelos pesos gravados no GLB (D-92);
//   - o coração não dobra: desce inteiro com o centro tendíneo do diafragma, uma fração da descida das cúpulas;
//   - a pose sai da fração da CPT, V / CPT (D-93); o diafragma desce numa curva que satura (D-94);
//   - o cinza das bases fechadas é uma região do pulmão, presa ao tecido: de baixo para cima, a mesma fração do
//     volume que o modelo dá como fechada (D-95).
// O render não calcula fisiologia (ADR-001 D-05): lê V, CPT, FA e a fração fechada e devolve geometria e cor.
// Anatomia: BodyParts3D (© DBCLS) e Human Reference Atlas (HuBMAP), CC BY 4.0 (THIRD_PARTY_NOTICES.md).
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {COL, ORGAOS, orgaoDe, type BodyState, type Orgao} from './estado.ts';

export type Ponto = [number, number, number];
/** os pontos para onde apontam os rótulos do tórax, gravados no GLB (D-97) */
export const ROTULOS = ['traqueia', 'pulmao', 'pleura', 'costelas', 'diafragma', 'bases'] as const;
export type Rotulo = (typeof ROTULOS)[number];

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** O GLB, como vem, é o homem de referência na CRF, sentado (Lessa 2021, 30 anos, 1,75 m; core/cenarios.ts). Um
 * teste confere estes números contra o modelo. */
export const REPOUSO = {CRF: 3.32, CPT: 6.77};
/** D-93: o ΔV do corpo desenhado (L), pela fração da CPT em que o pulmão está */
export const poseDV = (V: number, TLC: number): number => clamp((V / TLC - REPOUSO.CRF / REPOUSO.CPT) * REPOUSO.CPT, -2.2, 3.6);
/** D-94: a descida do diafragma (m) para um ΔV (L). 3 cm/L na CRF (o rótulo DIAFRAGMA); acima, satura em
 * 12·(1 − e^(−ΔV/4)) cm, 6,9 cm na CPT do homem; abaixo, a mesma inclinação. Sem fonte conferida (DT-29). */
export const descida = (dV: number): number => (dV >= 0 ? 0.12 * (1 - Math.exp(-dV / 4)) : 0.03 * dV);
/** D-94: os ângulos de cada costela (rad) para um ΔV (L), as amplitudes do protótipo (KB-001 §5). Alça de balde em
 * torno do eixo cabeça → ponta, maior embaixo; braço de bomba em torno do eixo transversal, maior em cima. */
export const anguloCostela = (dV: number, n: number, lado: number) => ({
  balde: dV * 0.06 * (0.3 + 0.7 * (n / 12)) * lado,
  bomba: -dV * 0.035 * (1 - n / 14),
});

interface Costela {
  bone: THREE.Bone;
  axis: THREE.Vector3;
  head: THREE.Vector3;
  tip: THREE.Vector3;
  n: number;
  lado: number;
}
/** o esqueleto e as peças com nome, prontos para a pose */
export interface ToraxRig {
  root: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  parts: Record<string, THREE.Mesh>;
  costelas: Costela[];
  rotulos: Record<Rotulo, Ponto>;
  /** a altura dos pulmões na pose de repouso: [base, ápice] (m) */
  pulmoesY: [number, number];
  /** a altura abaixo da qual fica cada vigésimo do volume dos pulmões em repouso: 0, 5 %, … 100 % (m) */
  volumeY: number[];
  /** o coração, rígido, num pivô no centro dele; desce `segue` × a descida das cúpulas */
  coracao: {pivot: THREE.Object3D; segue: number};
}

const X = new THREE.Vector3(1, 0, 0);
const qa = new THREE.Quaternion();
const qb = new THREE.Quaternion();
const tmp = new THREE.Vector3();
const sum = new THREE.Vector3();

/** Monta o esqueleto a partir do GLB carregado: prende costelas e esterno aos ossos e lê os pontos da pose. */
export function rigTorax(gltf: GLTF): ToraxRig {
  const root = gltf.scene;
  root.updateMatrixWorld(true);
  const bones: Record<string, THREE.Bone> = {};
  const parts: Record<string, THREE.Mesh> = {};
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones[o.name] = o as THREE.Bone;
    else if ((o as THREE.Mesh).isMesh) parts[o.name] = o as THREE.Mesh;
  });
  for (const b of Object.values(bones)) b.userData.rest = b.position.clone();
  const costelas: Costela[] = [];
  for (const [name, mesh] of Object.entries(parts)) {
    if (!name.startsWith('costela_')) continue;
    const bone = bones[`osso_${name}`];
    if (!bone) throw new Error(`tórax: falta o osso de ${name}`);
    bone.attach(mesh); // rígida: a malha passa a ser filha do osso, sem sair do lugar
    const head = new THREE.Vector3(...(mesh.userData.cabeca as Ponto));
    const tip = new THREE.Vector3(...(mesh.userData.ponta_anterior as Ponto));
    costelas.push({bone, head, tip, axis: tip.clone().sub(head).normalize(), n: Number(name.slice(-2)), lado: name.includes('_d_') ? -1 : 1});
  }
  bones.osso_esterno.attach(parts.esterno);
  // o coração num pivô no centro dele: a pose o desce, a batida o escala
  const heart = parts.coracao;
  if (!heart || (heart as THREE.SkinnedMesh).isSkinnedMesh) throw new Error('tórax: o coração tem de vir rígido');
  const pivot = new THREE.Object3D();
  pivot.name = 'pivo_coracao';
  new THREE.Box3().setFromObject(heart).getCenter(pivot.position);
  root.add(pivot);
  pivot.updateMatrixWorld(true);
  pivot.attach(heart);
  pivot.userData.rest = pivot.position.clone();
  const ex = root.userData as {rotulos: Record<Rotulo, Ponto>; pulmoes_y: [number, number]; pulmoes_volume_y: number[]; coracao_segue_diafragma: number};
  for (const k of ROTULOS) if (!ex.rotulos?.[k]) throw new Error(`tórax: falta o ponto do rótulo ${k}`);
  if (ex.pulmoes_volume_y?.length !== 21) throw new Error('tórax: falta o volume dos pulmões por altura');
  if (!(ex.coracao_segue_diafragma >= 0)) throw new Error('tórax: falta quanto o coração segue o diafragma');
  return {root, bones, parts, costelas, rotulos: ex.rotulos, pulmoesY: ex.pulmoes_y, volumeY: ex.pulmoes_volume_y, coracao: {pivot, segue: ex.coracao_segue_diafragma}};
}

/** A pose do esqueleto para um ΔV (L) do corpo desenhado. */
export function poseTorax(rig: ToraxRig, dV: number): void {
  // costelas: giram na cabeça
  sum.set(0, 0, 0);
  let nTip = 0;
  let zTop = 0;
  let zBot = 0;
  let yTop = 0;
  let yBot = 0;
  for (const c of rig.costelas) {
    const a = anguloCostela(dV, c.n, c.lado);
    c.bone.quaternion.copy(qa.setFromAxisAngle(X, a.bomba)).multiply(qb.setFromAxisAngle(c.axis, a.balde));
    if (c.n > 7) continue;
    // o esterno segue as pontas anteriores das costelas 1 a 7
    tmp.copy(c.tip).sub(c.head).applyQuaternion(c.bone.quaternion).add(c.head).sub(c.tip);
    sum.add(tmp);
    nTip++;
    if (c.n === 1) {
      zTop += tmp.z / 2;
      yTop += c.tip.y / 2;
    }
    if (c.n === 7) {
      zBot += tmp.z / 2;
      yBot += c.tip.y / 2;
    }
  }
  const st = rig.bones.osso_esterno;
  st.position.copy(st.userData.rest).addScaledVector(sum, 1 / nTip);
  // a parte de baixo vai mais para a frente que a de cima: o esterno gira em torno do eixo transversal
  st.quaternion.setFromAxisAngle(X, (zTop - zBot) / Math.max(0.01, yTop - yBot));
  // diafragma: o pistão; a borda fica com a parede pelos pesos, e a cúpula achata
  const dia = rig.bones.osso_diafragma;
  dia.position.copy(dia.userData.rest);
  dia.position.y -= descida(dV);
  // o coração desce com o centro tendíneo, inteiro
  const h = rig.coracao.pivot;
  h.position.copy(h.userData.rest);
  h.position.y -= rig.coracao.segue * descida(dV);
}

/** D-95: a altura (m, pose de repouso) abaixo da qual fica a fração f do volume dos pulmões. O cinza pinta, de baixo
 * para cima, a mesma fração do volume que o modelo dá como fechada. */
export const alturaDaFracao = (volumeY: number[], f: number): number => {
  const x = clamp(f, 0, 1) * (volumeY.length - 1);
  const i = Math.min(volumeY.length - 2, Math.floor(x));
  return volumeY[i] + (volumeY[i + 1] - volumeY[i]) * (x - i);
};

/** a cor e o vidro de um pulmão, e o cinza das bases fechadas pela altura de repouso */
function lungMaterial(rest: THREE.Matrix4): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({color: COL.lung, roughness: 0.55, metalness: 0, envMapIntensity: 0.5, transparent: true, opacity: 1, side: THREE.DoubleSide});
  m.userData.u = {uClose: {value: -9}, uGrey: {value: new THREE.Color(COL.grey)}, uK: {value: 0}, uRest: {value: rest}};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.u);
    // a altura de repouso do vértice: a mesma região do tecido fica cinza enquanto ele se move
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vRestY; uniform mat4 uRest;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vRestY = (uRest * vec4(position, 1.0)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vRestY; uniform float uClose; uniform vec3 uGrey; uniform float uK;')
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );\n diffuseColor.rgb = mix(diffuseColor.rgb, uGrey, uK * (1.0 - smoothstep(uClose - 0.012, uClose + 0.012, vRestY)));');
  };
  return m;
}

export async function loadTorax(url: string) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  return buildTorax(gltf);
}

export function buildTorax(gltf: GLTF) {
  const rig = rigTorax(gltf);
  const {parts} = rig;
  const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.6, metalness: 0, envMapIntensity: 0.45, ...extra});
  const boneMat = mat(COL.bone, {transparent: true});
  const cartMat = mat(COL.cartilage, {roughness: 0.45, transparent: true});
  const discMat = mat(COL.disc, {roughness: 0.5, transparent: true});
  const muscleMat = mat(COL.muscle, {roughness: 0.65, envMapIntensity: 0.4, side: THREE.DoubleSide, transparent: true});
  const heartMat = mat(COL.heart, {roughness: 0.65, transparent: true});
  const airMat = mat(COL.airway, {roughness: 0.5, envMapIntensity: 0.5, transparent: true});
  // a coluna tem o material dela, para isolar a caixa sem a coluna e vice-versa (ADR-007 D-113)
  const colBoneMat = boneMat.clone();
  const cage: THREE.Mesh[] = [];
  const tree: THREE.Mesh[] = [];
  const lungs: {mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial}[] = [];
  for (const [name, mesh] of Object.entries(parts)) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const cat = mesh.userData.categoria as string;
    const orgao = orgaoDe(name, cat);
    mesh.userData.orgao = orgao;
    if (cat === 'osso' || cat === 'cartilagem' || cat === 'disco') {
      mesh.material = cat === 'osso' ? (orgao === 'coluna' ? colBoneMat : boneMat) : cat === 'cartilagem' ? cartMat : discMat;
      cage.push(mesh);
    } else if (cat === 'musculo') mesh.material = muscleMat;
    else if (cat === 'coracao') mesh.material = heartMat;
    else if (cat === 'via') {
      mesh.material = airMat;
      if (name.startsWith('arvore_')) tree.push(mesh);
    } else if (cat === 'pulmao') {
      // a pose de repouso de um vértice: osso × inversa de ligação, igual para todos os ossos da pele em repouso
      const sk = (mesh as THREE.SkinnedMesh).skeleton;
      const rest = new THREE.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld, sk.boneInverses[0]);
      const m = lungMaterial(rest);
      mesh.material = m;
      mesh.renderOrder = 2;
      lungs.push({mesh, mat: m});
    }
  }
  const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const clipped = [boneMat, colBoneMat, cartMat, discMat, muscleMat, heartMat, airMat];
  // os materiais de cada órgão, para o realce do escolhido
  const matsDe: Record<Orgao, THREE.MeshStandardMaterial[]> = {
    pulmao_d: lungs.filter((l) => l.mesh.userData.orgao === 'pulmao_d').map((l) => l.mat),
    pulmao_e: lungs.filter((l) => l.mesh.userData.orgao === 'pulmao_e').map((l) => l.mat),
    coracao: [heartMat],
    diafragma: [muscleMat],
    vias: [airMat],
    caixa: [boneMat, cartMat],
    coluna: [colBoneMat, discMat],
  };
  const realce = new THREE.Color(COL.accent).multiplyScalar(0.14);
  const meshes = Object.values(parts);
  const tmpC = new THREE.Color();
  const cLung = new THREE.Color(COL.lung);
  const cLow = new THREE.Color(COL.lungLow);
  const cO2 = new THREE.Color(COL.lungO2);
  const cGlass = new THREE.Color(COL.lungGlass);

  const update = (st: BodyState) => {
    poseTorax(rig, poseDV(st.V, st.TLC));
    const vis = (o: Orgao) => st.orgaos?.[o] ?? 1;
    const planes = st.section ? [clipPlane] : null;
    // cor: hipóxia puxa para o cinza-azulado, pré-oxigenação para o dourado
    const k = clamp((st.FA - 0.06) / 0.09, 0, 1);
    tmpC.copy(cLow).lerp(cLung, k);
    if (st.FA > 0.16) tmpC.lerp(cO2, Math.min(1, (st.FA - 0.16) / 0.6));
    if (st.glass > 0) tmpC.lerp(cGlass, st.glass);
    for (const {mesh, mat: m} of lungs) {
      const v = vis(mesh.userData.orgao);
      m.color.copy(tmpC);
      m.opacity = (1 - 0.78 * st.glass) * v;
      m.depthWrite = st.glass < 0.5 && v > 0.5;
      m.roughness = 0.55 - 0.3 * st.glass;
      mesh.castShadow = st.glass < 0.5 && v > 0.5;
      mesh.visible = v > 0.01;
      // bases fechadas: a altura do limite, na pose de repouso
      m.userData.u.uClose.value = alturaDaFracao(rig.volumeY, st.closed);
      m.userData.u.uK.value = st.closed > 0.01 ? 0.85 : 0;
      m.clippingPlanes = planes;
    }
    for (const m of clipped) m.clippingPlanes = planes;
    // o esqueleto some com COSTELAS e quase some no vidro
    const a = st.cage * (1 - 0.85 * st.glass);
    for (const [m, o] of [[boneMat, 'caixa'], [cartMat, 'caixa'], [colBoneMat, 'coluna'], [discMat, 'coluna']] as const) {
      m.opacity = a * vis(o);
      m.depthWrite = m.opacity > 0.5;
    }
    for (const o of cage) {
      const ao = a * vis(o.userData.orgao);
      o.visible = ao > 0.02;
      o.castShadow = ao > 0.5;
    }
    // no vidro, o diafragma (a parte costal envolve as bases) e o coração (na frente da carina) ficam translúcidos
    for (const [m, o] of [[muscleMat, 'diafragma'], [heartMat, 'coracao']] as const) {
      m.opacity = (1 - 0.7 * st.glass) * vis(o);
      m.depthWrite = st.glass < 0.5 && vis(o) > 0.5;
    }
    airMat.opacity = vis('vias');
    airMat.depthWrite = airMat.opacity > 0.5;
    for (const mesh of meshes) {
      const o = mesh.userData.orgao as Orgao;
      if (o !== 'caixa' && o !== 'coluna' && !o.startsWith('pulmao')) {
        mesh.visible = vis(o) > 0.01;
        mesh.castShadow = vis(o) > 0.5 && !(o === 'diafragma' || o === 'coracao' ? st.glass >= 0.5 : false);
      }
    }
    // a árvore intrapulmonar só aparece no vidro, no corte e com as vias aéreas isoladas
    for (const o of tree) o.visible = (st.glass > 0.05 || st.section || st.foco === 'vias') && vis('vias') > 0.01;
    // a batida (ADR-007 D-114): a peça inteira encolhe na sístole, em torno do pivô; não é a contração das câmaras
    rig.coracao.pivot.scale.setScalar(1 - 0.05 * (st.sistole ?? 0));
    // o escolhido ganha um realce na cor da página
    for (const o of ORGAOS) for (const m of matsDe[o]) m.emissive.copy(st.escolhido === o ? realce : PRETO);
  };
  return {root: rig.root, rig, rotulos: rig.rotulos, update, meshes};
}
const PRETO = new THREE.Color(0, 0, 0);
export type Torax = ReturnType<typeof buildTorax>;
