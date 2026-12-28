// Protótipo: o tórax anatômico (saida/torax.glb) respirando com o modelo do CRF. Serve para decidir se a stack
// atual (three.js + glTF) aguenta anatomia real: carga, animação das peças e custo do quadro na GPU.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createLung, volumes} from './saida/lung.js';

const estado = document.getElementById('estado');
const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f2e6d2');
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 20);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
scene.add(new THREE.HemisphereLight('#fffaf2', '#cdb894', 1.1));
const sun = new THREE.DirectionalLight('#fff6ea', 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 6;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.003; // sem isto as costelas ganham listras de sombra sobre si mesmas
Object.assign(sun.shadow.camera, {left: -0.4, right: 0.4, top: 0.4, bottom: -0.4, near: 0.1, far: 4});
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#ffe9d6', 0.6);
scene.add(fill);

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

// ------------------------------------------------------------ o modelo do CRF, o mesmo da página
// O protótipo mediu o adulto normal da ADR-002 (KB-001). Desde a ADR-004, os cenários vêm de cenarios.ts e o modelo
// recebe a tabela; aqui fica o caso medido, com a capacidade de fechamento da D-11 (VR + 0,25 + 0,019 por ano).
const NORMAL_ADR002 = {name: 'Adulto jovem', sub: 'REFERÊNCIA', note: '', TLC: 5.8, RV: 1.2, CL: 0.2, Ccw: 0.2, V0cw: 3.4, R: 2.0, VT: 0.5, RR: 12, CC20: 1.45, CCk: 0.019, CCadd: 0, VO2: 250, VCO2: 200};
const L = createLung({normal: NORMAL_ADR002}, 'normal');
const cmd = {peep: 0, age: 30, preox: false, surf: true, mode: 'tidal'};
const FRC = volumes(L.S.p, 0, 30).CRF;
L.S.V = FRC;

// ------------------------------------------------------------ carga do tórax
const t0 = performance.now();
const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./saida/torax.glb');
const tLoad = performance.now() - t0;
const root = gltf.scene;
scene.add(root);
const box = new THREE.Box3().setFromObject(root);
const center = box.getCenter(new THREE.Vector3());
const size = box.getSize(new THREE.Vector3());
sun.position.copy(center).add(new THREE.Vector3(-0.8, 1.6, 1.2));
sun.target.position.copy(center);
fill.position.copy(center).add(new THREE.Vector3(1, 0.2, 1));
controls.target.copy(center);

const parts = {};
let tris = 0;
root.traverse((o) => {
  if (!o.isMesh) return;
  o.castShadow = true;
  o.receiveShadow = true;
  parts[o.name] = o;
  tris += o.geometry.index.count / 3;
});
// translucidez leve nos pulmões para ver a árvore brônquica por dentro
for (const k of ['pulmao_d', 'pulmao_e']) {
  const m = parts[k].material = parts[k].material.clone();
  m.transparent = true;
  m.opacity = 0.55;
  m.depthWrite = false;
  parts[k].castShadow = false;
  parts[k].renderOrder = 2;
}

// pivôs: cada peça fica com a matriz própria, montada a cada quadro a partir do volume
const P = (a) => new THREE.Vector3(...a);
const ribs = Object.values(parts).filter((o) => o.name.startsWith('costela_')).map((o) => {
  const head = P(o.userData.cabeca);
  const tip = P(o.userData.ponta_anterior);
  const n = Number(o.name.slice(-2));
  return {o, head, axis: tip.clone().sub(head).normalize(), side: o.name.includes('_d_') ? -1 : 1, n};
});
const lungPivot = {};
for (const k of ['pulmao_d', 'pulmao_e']) {
  const b = new THREE.Box3().setFromObject(parts[k]);
  lungPivot[k] = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2); // ápice
}
const lungBase = new THREE.Box3().setFromObject(parts.pulmao_d).min.y;
const lungTop = new THREE.Box3().setFromObject(parts.pulmao_d).max.y;
// A quantização do glTF guarda as posições entre −1 e 1 e devolve a escala real na matriz do nó: o movimento da
// respiração se compõe com essa matriz de base, nunca a substitui.
for (const o of Object.values(parts)) {
  o.updateMatrix();
  o.userData.base = o.matrix.clone();
  o.matrixAutoUpdate = false;
}

const X = new THREE.Vector3(1, 0, 0);
const M = () => new THREE.Matrix4();
const about = (pivot, inner) => M().makeTranslation(pivot.x, pivot.y, pivot.z).multiply(inner).multiply(M().makeTranslation(-pivot.x, -pivot.y, -pivot.z));
const apply = (o, motion) => o.matrix.multiplyMatrices(motion, o.userData.base);
const pose = (dV) => {
  // costelas: alça de balde (eixo cabeça → ponta) cresce para baixo; braço de bomba (eixo transversal) para cima
  const ribMotion = {};
  for (const r of ribs) {
    const bucket = dV * 0.06 * (0.3 + 0.7 * (r.n / 12)) * r.side;
    const pump = -dV * 0.035 * (1 - r.n / 14);
    ribMotion[r.o.name] = about(r.head, M().makeRotationAxis(X, pump).multiply(M().makeRotationAxis(r.axis, bucket)));
    apply(r.o, ribMotion[r.o.name]);
  }
  // esterno e cartilagens acompanham a ponta anterior da 4ª costela esquerda
  const tip = P(parts.costela_e_04.userData.ponta_anterior);
  const moved = tip.clone().applyMatrix4(ribMotion.costela_e_04).sub(tip);
  const front = M().makeTranslation(0, moved.y, Math.max(0, moved.z));
  for (const o of Object.values(parts)) if (o.name === 'esterno' || o.name.startsWith('cartilagem_')) apply(o, front);
  // diafragma: o pistão, ~3 cm por litro, achatando a cúpula
  const desc = -0.03 * dV;
  apply(parts.diafragma, M().makeTranslation(0, desc, 0));
  apply(parts.coracao, M().makeTranslation(0, desc * 0.5, 0));
  // pulmões: crescem a partir do ápice, mais na altura (diafragma) que na largura (costelas)
  for (const k of ['pulmao_d', 'pulmao_e', 'arvore_d', 'arvore_e']) {
    const piv = lungPivot[k.endsWith('_d') ? 'pulmao_d' : 'pulmao_e'];
    const sy = 1 - desc / (lungTop - lungBase);
    const sxz = 1 + 0.025 * dV;
    apply(parts[k], about(piv, M().makeScale(sxz, sy, sxz)));
  }
  for (const o of Object.values(parts)) o.matrixWorldNeedsUpdate = true;
};

// ------------------------------------------------------------ vistas e teclas
const VIEWS = {
  1: [0, 0, 1],
  2: [1, 0, 0],
  3: [0.75, 0.25, 0.85],
};
const setView = (k) => {
  const d = new THREE.Vector3(...VIEWS[k]).normalize().multiplyScalar(Math.max(size.x, size.y, size.z) * 2.6);
  camera.position.copy(center).add(d);
  controls.update();
};
setView(3);
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (VIEWS[k]) setView(k);
  if (k === 'p') for (const n of ['pulmao_d', 'pulmao_e']) parts[n].visible = !parts[n].visible;
  if (k === 'c') {
    L.startVC();
    cmd.mode = 'vc';
  }
});

// ------------------------------------------------------------ quadro e medição (mesmo método da revisão do CRF)
const gl = renderer.getContext();
const px = new Uint8Array(4);
const costs = [];
let last = performance.now();
let frames = 0;
let fpsT = performance.now();
let fps = 0;
const frame = (now) => {
  const ts = performance.now();
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (L.step(dt, cmd) === 'done') cmd.mode = 'tidal';
  const m = L.read(cmd);
  pose(m.V - FRC);
  controls.update();
  renderer.render(scene, camera);
  if (window.SPIKE.sync) {
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    costs.push(performance.now() - ts);
    if (costs.length > 120) costs.shift();
  }
  frames++;
  if (now - fpsT > 1000) {
    fps = (frames * 1000) / (now - fpsT);
    frames = 0;
    fpsT = now;
  }
  const s = [...costs].sort((a, b) => a - b);
  estado.textContent = `${Math.round(tris / 1000)} mil triângulos · ${renderer.info.render.calls} draw calls · carga ${Math.round(tLoad)} ms · ${fps.toFixed(0)} fps` +
    (s.length ? ` · quadro ${s[s.length >> 1].toFixed(1)} ms` : '') + ` · V ${m.V.toFixed(2)} L`;
  requestAnimationFrame(frame);
};
window.SPIKE = {renderer, scene, camera, parts, L, cmd, costs, sync: false, tris, tLoad, setView, pose};
requestAnimationFrame(frame);
