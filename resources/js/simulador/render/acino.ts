// O ácino ampliado da tela ALVÉOLO, construído em código (ADR-007 D-115 e D-116). Não há modelo anatômico nesta
// escala: é uma ampliação didática. Fica fora do tórax, em x = ACINO_X.
// - O bronquíolo terminal se divide em dois ramos. Um leva ao par de Laplace (o alvéolo pequeno e o grande), que
//   segue o modelo: raios ∝ V^(1/3) e, sem surfactante, o pequeno esvazia no grande.
// - O outro ramo é o bronquíolo respiratório, que se abre no ducto alveolar e termina no saco alveolar. O saco é uma
//   espuma: cada alvéolo é uma esfera da qual se descarta, no fragmento, o que fica mais perto do centro de um
//   vizinho. O que sobra encontra o vizinho no plano bissetor, onde um disco desenha o septo em comum. O lado do
//   ducto fica aberto (a boca do alvéolo), e a metade da frente é cortada para mostrar o interior.
// - A rede capilar corre nas paredes: as bordas de uma célula de Worley, do azul ao vermelho.
// - Os colaterais: um poro de Kohn em cada septo, um canal de Lambert do bronquíolo respiratório a um alvéolo e um
//   canal de Martin entre o bronquíolo terminal e um bronquíolo vizinho. COLATERAIS os destaca na cor da página.
import * as THREE from 'three';
import {rng} from '../kit/util.ts';
import {COL, type BodyState} from './estado.ts';

const V3 = THREE.Vector3;
/** onde fica o ácino ampliado, fora do tórax (m) */
export const ACINO_X = 1.6;
/** o volume em que os raios do ácino valem o desenho de base (L) */
const V_REF = 2.3;
const PAREDE = '#f1b7aa';

const GLSL_COMUM = /* glsl */ `
varying vec3 vP;
varying float vI;
varying vec2 vPar;
varying vec2 vD;
varying vec2 vFuro;
uniform vec3 uArt;
uniform vec3 uVen;
uniform vec3 uAc;
uniform float uEsc;
uniform vec3 uG0;
uniform vec3 uG1;
uniform float uCol;
#ifdef CELULAS
uniform vec3 uC[CELULAS];
uniform vec3 uA;
uniform vec3 uB;
uniform float uDuto;
uniform float uR2;
uniform float uCorte;
float distSeg(vec3 p, vec3 a, vec3 b) {
  vec3 ab = b - a;
  float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * t);
}
#endif
vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// a rede capilar: 1 nas bordas das células de Worley (F2 − F1 pequeno), 0 no meio
float capilar(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  float f1 = 9.0;
  float f2 = 9.0;
  for (int z = -1; z <= 1; z++)
    for (int y = -1; y <= 1; y++)
      for (int x = -1; x <= 1; x++) {
        vec3 g = vec3(float(x), float(y), float(z));
        float d = length(g + hash3(i + g) - f);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
  float e = f2 - f1;
  float aa = fwidth(e);
  return 1.0 - smoothstep(0.05, 0.075 + aa, e);
}
`;

interface Opcoes {
  celulas?: number;
  septos?: boolean;
}
/** a parede de um alvéolo com a rede capilar; com celulas, a espuma do saco (as esferas ou os septos) */
function paredeMat(u: Record<string, THREE.IUniform>, o: Opcoes = {}) {
  const m = new THREE.MeshStandardMaterial({color: PAREDE, roughness: 0.5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.55});
  m.defines = {};
  if (o.celulas) m.defines.CELULAS = o.celulas;
  if (o.septos) m.defines.SEPTOS = 1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_COMUM.split('vec3 hash3')[0]}\n#ifdef SEPTOS\nattribute vec2 aPar;\nattribute vec2 aFuro;\n#endif`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 pI = vec4(transformed, 1.0);
         #ifdef USE_INSTANCING
           pI = instanceMatrix * pI;
           vI = float(gl_InstanceID);
         #endif
         vP = pI.xyz;
         vD = position.xy;
         #ifdef SEPTOS
           vPar = aPar;
           vFuro = aFuro;
         #endif`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_COMUM}`)
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `vec4 diffuseColor = vec4( diffuse, opacity );
         float anel = 0.0;
         #ifdef CELULAS
           if (vP.z > uCorte) discard;
           if (distSeg(vP, uA, uB) < uDuto) discard;
           #ifdef SEPTOS
             int ia = int(vPar.x + 0.5);
             int ib = int(vPar.y + 0.5);
             float da = dot(vP - uC[ia], vP - uC[ia]);
             if (da > uR2) discard;
             for (int k = 0; k < CELULAS; k++) {
               if (k == ia || k == ib) continue;
               vec3 d = vP - uC[k];
               if (dot(d, d) < da) discard;
             }
             // o poro de Kohn: um furo no septo, com um anel quando COLATERAIS está ligado
             float dp = length(vD - vFuro);
             if (dp < 0.16) discard;
             anel = uCol * (1.0 - smoothstep(0.03, 0.07, dp - 0.16));
           #else
             int ii = int(vI + 0.5);
             vec3 ci = uC[ii];
             float di = dot(vP - ci, vP - ci);
             for (int k = 0; k < CELULAS; k++) {
               if (k == ii) continue;
               vec3 d = vP - uC[k];
               if (dot(d, d) < di) discard;
             }
           #endif
         #endif
         float tg = clamp(dot(vP - uG0, uG1), 0.0, 1.0);
         // por dentro do alvéolo (a face de trás, que o corte deixa ver) a parede é mais escura e a rede mais discreta
         float dentro = gl_FrontFacing ? 0.0 : 1.0;
         diffuseColor.rgb = mix(diffuseColor.rgb, mix(uArt, uVen, tg), (0.75 - 0.3 * dentro) * capilar(vP * uEsc));
         diffuseColor.rgb *= 1.0 - 0.16 * dentro;
         #ifdef CELULAS
           // a linha do corte: a espessura da parede, vista de frente
           float bordaCorte = 1.0 - smoothstep(0.0, 0.0014, uCorte - vP.z);
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.3, 0.27), bordaCorte);
         #endif
         diffuseColor.rgb = mix(diffuseColor.rgb, uAc, anel);`,
      );
  };
  return m;
}

export function buildAcinus() {
  const r = rng(7);
  const airMat = new THREE.MeshStandardMaterial({color: COL.airway, roughness: 0.5, metalness: 0, envMapIntensity: 0.5});
  const colMat = new THREE.MeshStandardMaterial({color: COL.airway, roughness: 0.45, metalness: 0, envMapIntensity: 0.5});
  const cilindro = new THREE.CylinderGeometry(1, 1, 1, 12, 1, false);
  /** um tubo de a a b: raio rb em b e um pouco mais largo em a */
  const tube = (a: THREE.Vector3, b: THREE.Vector3, rad: number, mat: THREE.Material = airMat) => {
    const d = new V3().subVectors(b, a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.86, rad, d.length(), 12, 1, false), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  /** põe um cilindro unitário entre a e b, com raio rad (os canais, que seguem a respiração) */
  const liga = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, rad: number) => {
    const d = new V3().subVectors(b, a);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize());
    m.scale.set(rad, d.length(), rad);
  };

  const ac = new THREE.Group();
  ac.position.set(ACINO_X, 0.02, 0);
  ac.visible = false;
  const uComum = {
    uArt: {value: new THREE.Color(COL.vein)},
    uVen: {value: new THREE.Color(COL.cap)},
    uAc: {value: new THREE.Color(COL.accent)},
    uCol: {value: 0},
  };

  // ------------------------------------------------------------ o bronquíolo terminal e o par de Laplace
  const J = new V3(0, 0.1, 0);
  ac.add(tube(new V3(0, 0.26, 0), J, 0.016));
  const yA = new V3(-0.075, 0.0, 0);
  const yB = new V3(0.085, -0.02, 0);
  ac.add(tube(J, yA, 0.012));
  ac.add(tube(J, yB, 0.012));
  // a rede numa esfera unitária: umas três células por raio, do azul embaixo ao vermelho em cima
  const uLaplace = () => ({...uComum, uEsc: {value: 5.5}, uG0: {value: new V3(0, -1, 0)}, uG1: {value: new V3(0, 0.5, 0)}});
  const matA = paredeMat(uLaplace());
  const matB = paredeMat(uLaplace());
  const esfera = new THREE.SphereGeometry(1, 48, 32);
  const alvA = new THREE.Mesh(esfera, matA);
  const alvB = new THREE.Mesh(esfera, matB);
  for (const a of [alvA, alvB]) a.castShadow = a.receiveShadow = true;
  alvA.position.copy(yA).add(new V3(-0.03, -0.03, 0));
  alvB.position.copy(yB).add(new V3(0.05, -0.05, 0));
  ac.add(alvA, alvB);

  // ------------------------------------------------------------ o bronquíolo respiratório, o ducto e o saco
  // o bronquíolo respiratório sai da divisão, passa por trás e por cima do alvéolo pequeno (K) e chega à entrada do
  // ducto, em E, à esquerda dele; o saco pende de E e cresce com a respiração a partir dali. S é a escala do saco: menor que o par de
  // Laplace, para caber entre o alvéolo pequeno e os rótulos.
  const S = 0.72;
  const K = new V3(-0.05, 0.06, -0.12);
  const E = new V3(-0.22, 0, -0.09);
  const eixo = new V3(-0.35, -0.92, 0.2).normalize();
  const P = E.clone().addScaledVector(eixo, 0.13 * S); // o centro do saco, na pose de base
  const lado = new V3(0, 0, 1).cross(eixo).normalize();
  const cima = eixo.clone().cross(lado);
  const R = 0.032 * S; // o raio de cada alvéolo do saco
  const C: THREE.Vector3[] = [];
  const anel = (t: number, n: number, rad: number, fase: number) => {
    for (let k = 0; k < n; k++) {
      const a = fase + (2 * Math.PI * k) / n + 0.25 * (r() - 0.5);
      C.push(eixo.clone().multiplyScalar(S * (t + 0.006 * (r() - 0.5))).addScaledVector(lado, S * Math.cos(a) * rad).addScaledVector(cima, S * Math.sin(a) * rad));
    }
  };
  anel(-0.075, 5, 0.04, 0);
  anel(-0.035, 6, 0.043, 0.5);
  anel(0.005, 6, 0.045, 0);
  anel(0.045, 6, 0.043, 0.5);
  anel(0.08, 4, 0.03, 0.3);
  C.push(eixo.clone().multiplyScalar(0.105 * S));
  const A = eixo.clone().multiplyScalar(-0.13 * S); // a entrada do ducto
  const B = eixo.clone().multiplyScalar(0.085 * S); // o fim do ducto, dentro do saco
  const saco = new THREE.Group();
  saco.position.copy(P);
  ac.add(saco);
  const uSaco = {
    ...uComum,
    uEsc: {value: 150 / S},
    uG0: {value: A.clone()},
    uG1: {value: B.clone().sub(A).divideScalar(B.distanceToSquared(A))},
    uC: {value: C},
    uA: {value: A},
    uB: {value: B},
    uDuto: {value: 0.018 * S},
    uR2: {value: R * R * 1.0004},
    uCorte: {value: 0.004},
  };
  // os alvéolos: uma esfera por centro, instanciada
  const celulas = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 36, 24), paredeMat(uSaco, {celulas: C.length}), C.length);
  const mtx = new THREE.Matrix4();
  C.forEach((c, i) => celulas.setMatrixAt(i, mtx.makeTranslation(c.x, c.y, c.z)));
  celulas.receiveShadow = true;
  saco.add(celulas);
  // os septos: um disco no plano bissetor de cada par que se toca, do tamanho do círculo de interseção
  const pares: [number, number][] = [];
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) if (C[i].distanceTo(C[j]) < 2 * R * 0.985) pares.push([i, j]);
  const disco = new THREE.CircleGeometry(1, 40);
  const aPar = new Float32Array(pares.length * 2);
  const aFuro = new Float32Array(pares.length * 2);
  const septos = new THREE.InstancedMesh(disco, paredeMat(uSaco, {celulas: C.length, septos: true}), pares.length);
  const q = new THREE.Quaternion();
  const z = new V3(0, 0, 1);
  pares.forEach(([i, j], k) => {
    const d = C[i].distanceTo(C[j]);
    const rs = Math.sqrt(R * R - (d / 2) ** 2);
    const m = C[i].clone().add(C[j]).multiplyScalar(0.5);
    q.setFromUnitVectors(z, C[j].clone().sub(C[i]).normalize());
    septos.setMatrixAt(k, mtx.compose(m, q, new V3(rs, rs, 1)));
    aPar.set([i, j], 2 * k);
    const a = r() * Math.PI * 2;
    aFuro.set([0.3 * Math.cos(a), 0.3 * Math.sin(a)], 2 * k);
  });
  disco.setAttribute('aPar', new THREE.InstancedBufferAttribute(aPar, 2));
  disco.setAttribute('aFuro', new THREE.InstancedBufferAttribute(aFuro, 2));
  septos.receiveShadow = true;
  saco.add(septos);
  // o bronquíolo respiratório, da divisão até a entrada do ducto
  ac.add(tube(J, K, 0.011), tube(K, E, 0.0105));
  const junta = new THREE.Mesh(new THREE.SphereGeometry(0.0107, 12, 8), airMat);
  junta.position.copy(K);
  ac.add(junta);

  // ------------------------------------------------------------ os colaterais (os canais seguem a respiração)
  const lambert = new THREE.Mesh(cilindro, colMat);
  const martin = new THREE.Mesh(cilindro, colMat);
  ac.add(lambert, martin);
  // o canal de Lambert: do bronquíolo respiratório ao alvéolo do saco mais perto dele
  const naParede = K.clone().lerp(E, 0.85);
  const kL = C.reduce((b, c, i) => (P.clone().add(c).distanceTo(naParede) < P.clone().add(C[b]).distanceTo(naParede) ? i : b), 0);
  // o canal de Martin: do bronquíolo terminal a um bronquíolo vizinho, que desce por trás do alvéolo grande
  const viz0 = new V3(0.05, 0.34, -0.06);
  const viz1 = new V3(0.16, -0.25, -0.13);
  ac.add(tube(viz0, viz1, 0.013));
  // do ramo que vai ao alvéolo grande ao bronquíolo vizinho, na mesma altura
  const mA = J.clone().lerp(yB, 0.45);
  const mB = viz0.clone().lerp(viz1, (viz0.y - mA.y) / (viz0.y - viz1.y));
  liga(martin, mA, mB, 0.004);
  // o septo com o poro de Kohn mais à vista: o mais à frente que o corte deixa
  let kK = 0;
  pares.forEach(([i, j], k) => {
    const m = C[i].clone().add(C[j]).multiplyScalar(0.5);
    const mk = C[pares[kK][0]].clone().add(C[pares[kK][1]]).multiplyScalar(0.5);
    if (m.z < -0.004 && m.z > mk.z - 0.01 && m.y > mk.y) kK = k;
  });
  const kohn = C[pares[kK][0]].clone().add(C[pares[kK][1]]).multiplyScalar(0.5).add(P);

  /** os pontos dos rótulos, no mundo, na pose de base */
  const noMundo = (p: THREE.Vector3): [number, number, number] => [p.x + ac.position.x, p.y + ac.position.y, p.z + ac.position.z];
  const pontos = {
    saco: noMundo(P.clone().add(new V3(0, -0.045, 0))),
    kohn: noMundo(kohn),
    lambert: noMundo(naParede.clone().lerp(P.clone().add(C[kL]), 0.5)),
    martin: noMundo(mA.clone().lerp(mB, 0.5)),
  };

  const cBase = new THREE.Color(PAREDE);
  const cAccent = new THREE.Color(COL.accent);
  const cGrey = new THREE.Color(COL.grey);
  const cAir = new THREE.Color(COL.airway);
  const update = (st: BodyState) => {
    ac.visible = st.acinus;
    if (!ac.visible) return;
    const tether = Math.cbrt(Math.max(0.6, st.V) / V_REF);
    alvA.scale.setScalar(0.055 * tether * (1 - 0.7 * st.instab));
    alvB.scale.setScalar(0.075 * tether * (1 + 0.28 * st.instab));
    matB.color.copy(cBase).lerp(cAccent, 0.35 * st.instab);
    matA.color.copy(cBase).lerp(cGrey, 0.6 * st.instab);
    saco.scale.setScalar(tether);
    saco.position.copy(E).addScaledVector(A, -tether);
    liga(lambert, naParede, saco.position.clone().addScaledVector(C[kL], tether), 0.0032);
    const col = st.colaterais ?? 0;
    uComum.uCol.value = col;
    colMat.color.copy(cAir).lerp(cAccent, col);
    colMat.emissive.copy(cAccent).multiplyScalar(0.25 * col);
  };
  return {root: ac, update, pontos};
}
