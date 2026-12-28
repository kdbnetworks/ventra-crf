// Vendorizado do kit do teardown (sims/kit/warm.js, MIT, ver THIRD_PARTY_NOTICES.md), com tipos.
//
// Aquece os shaders antes do primeiro quadro. O three.js liga um programa na primeira vez que algo desenha com ele, e
// o quadro espera cada um por vez: 1 a 2 s num celular ou numa GPU integrada, com a página congelada. Aqui todos
// começam juntos e a página espera sem travar (renderer.compileAsync, KHR_parallel_shader_compile): os materiais da
// cena e os dos passes de pós-processamento (GTAO, saída), que o compileAsync sozinho não encontra porque só chegam ao
// renderer dentro de composer.render().
//
// Um programa aquecido só ajuda se a chave de cache bater com a que o quadro pede, então tudo aqui imita o quadro:
// cada conjunto compila contra o alvo em que desenha (tone mapping, espaço de cor), os quads dos passes não têm
// normais (como o triângulo de tela cheia do three), os materiais de sobreposição (as normais do GTAO) veem as luzes e
// as sombras da cena, e os dois ajustes que o three só fixa no primeiro render (PCFSoftShadowMap e os defines do
// OutputPass) são fixados antes.
import * as THREE from 'three';
import type {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import type {Pass} from 'three/addons/postprocessing/Pass.js';

// a geometria do FullScreenQuad do three: posição e uv, sem normal
const TRI = new THREE.BufferGeometry();
TRI.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
TRI.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
// um substituto das malhas da cena sob um material de sobreposição
const MESH = new THREE.PlaneGeometry(1, 1);

type AnyPass = Pass & Record<string, unknown> & {isOutputPass?: boolean};

// todo material que um passe guarda direto ou num array (GTAOPass, ShaderPass, OutputPass)
const materialsOf = (pass: AnyPass): THREE.Material[] =>
  Object.values(pass).flatMap((v) => ((v as THREE.Material | null)?.isMaterial ? [v as THREE.Material] : Array.isArray(v) ? v.filter((m) => (m as THREE.Material | null)?.isMaterial) : []));
// desenhados sobre as malhas da cena em vez de sobre um quad
const isOverride = (m: THREE.Material): boolean =>
  (m as THREE.MeshNormalMaterial).isMeshNormalMaterial || (m as THREE.MeshDepthMaterial).isMeshDepthMaterial || (m as THREE.MeshDistanceMaterial).isMeshDistanceMaterial;

export interface WarmJob {
  scene?: THREE.Object3D;
  materials?: THREE.Material[];
  target?: THREE.WebGLRenderTarget | null;
  lights?: THREE.Scene | null;
  override?: boolean;
}

/** target null é o canvas; lights, uma cena cujas luzes valem; override, materiais desenhados como overrideMaterial. */
export function warmUp(renderer: THREE.WebGLRenderer, camera: THREE.Camera, jobs: WarmJob[]): Promise<unknown[]> {
  // o three troca o PCFSoftShadowMap removido pelo PCFShadowMap dentro do primeiro render de sombra, depois do aquecimento
  if (renderer.shadowMap.type === THREE.PCFSoftShadowMap) renderer.shadowMap.type = THREE.PCFShadowMap;
  const prev = renderer.getRenderTarget();
  const waits = jobs.map(({scene, materials = [], target = null, lights = null, override = false}) => {
    let root = scene;
    if (!root) {
      const s = new THREE.Scene();
      for (const m of materials) s.add(new THREE.Mesh(override || isOverride(m) ? MESH : TRI, m));
      root = s;
    }
    renderer.setRenderTarget(target);
    return renderer.compileAsync(root, camera, lights);
  });
  renderer.setRenderTarget(prev);
  return Promise.all(waits);
}

/** A cena e cada passe ligado de um EffectComposer; o último passe desenha no canvas quando o composer desenha. */
export function warmComposer(renderer: THREE.WebGLRenderer, composer: EffectComposer, scene: THREE.Scene, camera: THREE.Camera, jobs: WarmJob[] = []): Promise<unknown[]> {
  const target = composer.renderTarget1;
  const passes = (composer.passes as AnyPass[]).filter((p) => p.enabled);
  const last = composer.renderToScreen ? passes[passes.length - 1] : null;
  // o OutputPass escolhe os defines a partir do renderer no primeiro render: roda essa parte agora, sem desenhar
  for (const p of passes.filter((x) => x.isOutputPass)) {
    const quad = p._fsQuad;
    p._fsQuad = {render() {}};
    p.render(renderer, composer.renderTarget2, composer.renderTarget1, 0, false);
    p._fsQuad = quad;
  }
  const mats = passes.filter((p) => p !== last).flatMap(materialsOf);
  return warmUp(renderer, camera, [
    {scene, target},
    {materials: mats.filter((m) => !isOverride(m)), target},
    {materials: mats.filter(isOverride), target, lights: scene},
    {materials: last ? materialsOf(last) : [], target: null},
    ...jobs,
  ]);
}
