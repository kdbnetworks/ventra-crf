// O estúdio: fundo pêssego claro, um chão macio que recebe a sombra, um sol quente e um ambiente de caixas de luz.
// Desenha direto no canvas, com o MSAA dele e uma sombra, sem pós-processamento (ADR-001 D-06, ADR-006 D-96).
// frame(state, cam) move o tórax (torax.ts) e o ácino (acino.ts) e desenha um quadro.
// Adaptado do cessna-shared/stage.js do teardown (MIT, ver THIRD_PARTY_NOTICES.md).
import * as THREE from 'three';
import {ACINO_X, buildAcinus} from './acino.ts';
import {ORGAOS, type BodyState, type Orgao} from './estado.ts';
import toraxUrl from './modelos/torax.glb?url';
import {loadTorax} from './torax.ts';

const V3 = THREE.Vector3;
/** o campo vertical da câmera no quadro de base, 1600×900 (graus) */
const FOV = 28;
const DEG = Math.PI / 180;
export const COL = {bg: '#f2e6d2', ground: '#ecdcc2', shadow: '#6e4a2e'};

/** A câmera de um quadro: alvo (m), azimute e elevação (rad), distância (m) e deslocamento da vista (px). */
export interface CameraPose {
  tx: number;
  ty: number;
  tz: number;
  az: number;
  el: number;
  d: number;
  sx: number;
  sy: number;
}
/** O que muda entre os níveis de qualidade (ver app/live.ts): o lado do mapa de sombra, em texels. */
export interface Quality {
  shadow?: number;
}

const GROUND_VERT = /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const GROUND_FRAG = /* glsl */ `uniform vec3 uG; uniform vec3 uBg; uniform vec3 uC; varying vec3 vW;
  void main(){
    float n = fract(sin(dot(floor(vW.xz * 90.0), vec2(12.9898, 78.233))) * 43758.5453);
    // uma grelha fina de 10 cm, como papel milimetrado
    vec2 g = abs(fract(vW.xz * 10.0) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.03, min(g.x, g.y));
    vec3 col = uG * (0.985 + 0.03 * n);
    col = mix(col, col * 0.93, line * 0.6);
    float d = length(vW.xz - uC.xz);
    gl_FragColor = vec4(mix(col, uBg, smoothstep(0.9, 2.6, d)), 1.0);
  }`;

export async function createLungStage({canvas}: {canvas: HTMLCanvasElement}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COL.bg);
  scene.fog = new THREE.Fog(COL.bg, 2.2, 5.5);
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.01, 40);

  {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#e9dcc6');
    const box = (w: number, h: number, pos: THREE.Vector3, k: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(1, 0.98, 0.95).multiplyScalar(k), side: THREE.DoubleSide}));
      m.position.copy(pos);
      m.lookAt(0, 0, 0);
      env.add(m);
    };
    box(12, 12, new V3(0, 14, 2), 2.4);
    box(3, 14, new V3(-12, 4, 6), 3.0);
    box(3, 14, new V3(12, 4, -4), 2.0);
    box(18, 2, new V3(0, 2, 14), 1.5);
    const g = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({color: '#d8c6a8', side: THREE.DoubleSide}));
    g.rotation.x = -Math.PI / 2;
    g.position.y = -2;
    env.add(g);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    scene.environmentIntensity = 0.95;
    pm.dispose();
  }
  const SUN_DIR = new V3(-0.4, 0.8, 0.45).normalize();
  const sun = new THREE.DirectionalLight('#fff6ea', 2.2);
  sun.castShadow = true;
  const EXT = 0.55;
  Object.assign(sun.shadow.camera, {left: -EXT, right: EXT, top: EXT, bottom: -EXT, near: 0.2, far: 6});
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.radius = 8;
  sun.shadow.blurSamples = 20;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.002; // sem isto as costelas ganham listras de sombra sobre si mesmas (KB-001)
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#fffaf2', '#d9c6a6', 0.7));

  const FLOOR = -0.36;
  const groundMat = new THREE.ShaderMaterial({
    vertexShader: GROUND_VERT,
    fragmentShader: GROUND_FRAG,
    uniforms: {uG: {value: new THREE.Color(COL.ground)}, uBg: {value: new THREE.Color(COL.bg)}, uC: {value: new V3()}},
    toneMapped: false,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = FLOOR;
  scene.add(ground);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({color: COL.shadow, opacity: 0.28, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8}));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = FLOOR + 0.0005;
  shade.receiveShadow = true;
  scene.add(shade);

  const torax = await loadTorax(toraxUrl);
  scene.add(torax.root);
  const acino = buildAcinus();
  scene.add(acino.root);
  const size = {w: 1600, h: 900};
  const resize = (w: number, h: number, pr: number) => {
    size.w = w;
    size.h = h;
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // os 900 px de altura do quadro de base veem sempre os mesmos 28°: numa janela mais alta, o campo cresce junto,
    // e o tórax mantém o tamanho em relação ao console (ADR-007 D-110)
    camera.fov = (2 * Math.atan(Math.tan((FOV / 2) * DEG) * (h / 900))) / DEG;
    camera.updateProjectionMatrix();
  };
  const tmp = new V3();
  const right = new V3().crossVectors(new V3(0, 1, 0), SUN_DIR).normalize();
  const upL = new V3().crossVectors(SUN_DIR, right);
  let texel = (2 * EXT) / sun.shadow.mapSize.x;

  const desvio = {x: 0, y: 0};
  // o palco (ADR-009 D-149): o 3D ocupa a janela inteira, e o tórax vai para o centro do espaço livre entre os
  // cartões, com o tamanho dele. dx e dy deslocam a imagem (px do quadro); k é o zoom da câmera, que não muda a
  // perspectiva. A projeção dos rótulos e a escolha do órgão usam a mesma câmera e acompanham sozinhas.
  const palco = {dx: 0, dy: 0, k: 1};
  const setPalco = (dx: number, dy: number, k: number) => Object.assign(palco, {dx, dy, k});
  const frame = (st: BodyState, cam: CameraPose) => {
    torax.update(st);
    acino.update(st);
    camera.position.set(cam.tx + cam.d * Math.cos(cam.el) * Math.sin(cam.az), cam.ty + cam.d * Math.sin(cam.el), cam.tz + cam.d * Math.cos(cam.el) * Math.cos(cam.az));
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    camera.zoom = palco.k;
    desvio.x = -(cam.sx ?? 0) * palco.k - palco.dx;
    desvio.y = -(cam.sy ?? 0) * palco.k - palco.dy;
    camera.setViewOffset(size.w, size.h, desvio.x, desvio.y, size.w, size.h);
    camera.updateMatrixWorld();
    groundMat.uniforms.uC.value.set(cam.tx, 0, cam.tz);
    // a sombra segue o alvo (o tórax ou o ácino), com os texels alinhados para não tremer
    tmp.set(st.acinus ? ACINO_X : 0, 0, 0);
    const rr = Math.round(tmp.dot(right) / texel) * texel;
    const uu = Math.round(tmp.dot(upL) / texel) * texel;
    sun.target.position.copy(right).multiplyScalar(rr).addScaledVector(upL, uu).addScaledVector(SUN_DIR, tmp.dot(SUN_DIR));
    sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 3);
    sun.target.updateMatrixWorld();
    renderer.render(scene, camera);
  };
  const pv = new V3();
  const project = (x: number, y: number, z: number): [number, number] | null => {
    pv.set(x, y, z).project(camera);
    if (pv.z > 1) return null;
    return [(pv.x * 0.5 + 0.5) * size.w, (-pv.y * 0.5 + 0.5) * size.h];
  };
  const setQuality = ({shadow: sh}: Quality) => {
    if (sh === undefined) return;
    sun.shadow.mapSize.set(sh, sh);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    texel = (2 * EXT) / sh;
  };
  // o órgão sob um ponto do quadro (px), com a câmera e a pose do último quadro (ADR-007 D-113). Um quadro de 1×1
  // px só com o tórax, cada órgão numa cor: a GPU faz o esqueleto e o corte como no quadro visível, em poucos ms. As
  // peças ocultas ou quase transparentes (o vidro, a caixa no vidro, os órgãos fora do isolado) não entram.
  const alvo = new THREE.WebGLRenderTarget(1, 1);
  const px = new Uint8Array(4);
  const corFundo = new THREE.Color();
  const idMat = ORGAOS.map((_, i) => new THREE.MeshBasicMaterial({color: new THREE.Color((i + 1) * 30 / 255, 0, 0), toneMapped: false}));
  const pick = (x: number, y: number): Orgao | null => {
    const guarda: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
    for (const m of torax.meshes) {
      const mat = m.material as THREE.MeshStandardMaterial;
      guarda.push([m, m.material, m.visible]);
      if (!m.visible || mat.opacity < 0.3) m.visible = false;
      else {
        const id = idMat[ORGAOS.indexOf(m.userData.orgao as Orgao)];
        id.clippingPlanes = mat.clippingPlanes;
        id.side = mat.side;
        m.material = id;
      }
    }
    const fora = scene.children.filter((o) => o !== torax.root && o.visible);
    for (const o of fora) o.visible = false;
    const auto = renderer.shadowMap.autoUpdate;
    const fundo = scene.background;
    renderer.shadowMap.autoUpdate = false;
    scene.background = null;
    camera.setViewOffset(size.w, size.h, desvio.x + x, desvio.y + y, 1, 1);
    renderer.setRenderTarget(alvo);
    renderer.getClearColor(corFundo);
    const alfaFundo = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(alvo, 0, 0, 1, 1, px);
    renderer.setRenderTarget(null);
    renderer.setClearColor(corFundo, alfaFundo);
    camera.setViewOffset(size.w, size.h, desvio.x, desvio.y, size.w, size.h);
    scene.background = fundo;
    renderer.shadowMap.autoUpdate = auto;
    for (const o of fora) o.visible = true;
    for (const [m, mat, v] of guarda) {
      m.material = mat;
      m.visible = v;
    }
    const i = Math.round(px[0] / 30) - 1;
    return px[3] > 0 && i >= 0 && i < ORGAOS.length ? ORGAOS[i] : null;
  };
  return {renderer, scene, camera, torax, acino, sun, resize, frame, project, pick, size, setQuality, setPalco};
}
