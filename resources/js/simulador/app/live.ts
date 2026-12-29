// A página que se conduz: o modelo (lung.ts) integrado em tempo real, o tórax anatômico (torax.ts) e o ácino (acino.ts)
// no estúdio (stage.ts) sob o console (console.ts). O caso (homem ou mulher), cenários, manobras, PEEP e idade; seis vistas, os modos de exibição, uma órbita que se
// arrasta e um zoom na roda. Deixada em paz, a página percorre um roteiro com o cursor do operador; qualquer clique,
// arrasto, roda ou tecla entrega o controle ao visitante, e 25 s de mãos paradas o devolvem ao tour.
import {CASO_KEYS, TABELAS, type CasoKey} from '../core/cenarios.ts';
import {createLung, laplace, SCEN_KEYS, tension, volumes, type Command, type ScenarioKey} from '../core/lung.ts';
import {warmUp} from '../kit/warm.ts';
import {ACINO_X} from '../render/acino.ts';
import {sistole} from '../ui/ecg.ts';
import {createTabela} from '../ui/tabela.ts';
import {ORGAO_NOME, ORGAOS, type Orgao} from '../render/estado.ts';
import {createLungStage, type CameraPose} from '../render/stage.ts';
import {ACTIONS, createConsole, DISPLAY, fmt, ORGAO_ACOES, SCEN_LABEL, TELAS, VISTAS, type Action, type ButtonKey, type Callout, type Cursor, type Display, type OrgaoAcao, type Point, type SliderKey, type Tela, type Vista} from '../ui/console.ts';

declare global {
  interface Window {
    /** o primeiro quadro já foi desenhado (as revisões por quadros esperam por isto) */
    SIM_SHOWN?: boolean;
    /** a página exposta para automação: tools/shot.mjs e as revisões no navegador */
    LIVE?: unknown;
  }
}

const W = 1600;
const H = 900;
const IDLE = 25;
const D2R = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smoother = (x: number) => {
  const u = clamp(x, 0, 1);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
const ss = (a: number, b: number, t: number) => smoother((t - a) / (b - a));
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const isIn = <K extends string>(keys: readonly K[], k: string): k is K => (keys as readonly string[]).includes(k);

const CSS = (top: number) => `
html,body{background:#f2e6d2;overflow:hidden}
#app{position:absolute!important;inset:auto!important;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0}
#gl{touch-action:none;cursor:grab}
#gl.drag{cursor:grabbing}
.bt{pointer-events:auto;cursor:pointer}
.bt:hover{filter:brightness(.96)}
.hit{position:absolute;pointer-events:auto;cursor:ew-resize}
.tourchip{position:absolute;left:800px;top:150px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:22px;padding:0 11px;border:1px solid #eadfcd;border-radius:4px;background:rgba(252,249,244,.95);color:#2a2521;font:700 9px 'JetBrains Mono',monospace;letter-spacing:1.3px;white-space:nowrap;cursor:pointer;pointer-events:auto}
.tourchip i{display:block;width:6px;height:6px;border-radius:50%;background:#e3562a}
.tourchip.on i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
.turn{position:fixed;left:0;right:0;bottom:18px;text-align:center;font:600 12px/1.4 'JetBrains Mono',monospace;letter-spacing:1px;color:#645a4d;text-transform:uppercase;display:none}
@media (orientation:portrait) and (max-width:820px){.turn{display:block}}
`;

// ------------------------------------------------------------ as vistas e as telas (alvo em metros), u = segundos nela
// A vista é de onde se olha; a tela, o que se vê (ADR-007 D-111). No TÓRAX, cada vista é a vista antiga de mesmo
// nome (a DE BAIXO é a antiga DIAFRAGMA). A ÁRVORE usa o ângulo da vista com o enquadramento da árvore; o ALVÉOLO
// tem a câmera dele, e arrastar gira.
const AX = ACINO_X;
export const VISTA_FN: Record<Vista, (u: number) => CameraPose> = {
  geral: (u) => ({tx: 0, ty: 0.04, tz: 0.0, az: 28 + 2 * u, el: 12, d: 1.38, sx: 0, sy: -30}),
  frente: (u) => ({tx: 0, ty: 0.04, tz: 0.0, az: 0 + 1.2 * u, el: 4, d: 1.35, sx: 0, sy: -30}),
  lado: (u) => ({tx: 0, ty: 0.04, tz: 0.0, az: 88 + 1.5 * u, el: 6, d: 1.3, sx: 0, sy: -30}),
  baixo: (u) => ({tx: 0, ty: -0.1, tz: 0.02, az: 36 + 2.5 * u, el: -8, d: 1.0, sx: 0, sy: -20}),
};
export const cameraDe = (tela: Tela, vista: Vista, u: number): CameraPose => {
  if (tela === 'alveolo') return {tx: AX - 0.01, ty: -0.01, tz: 0, az: 8 + 2 * u, el: 11, d: 1.12, sx: 0, sy: -30};
  const c = VISTA_FN[vista](u);
  return tela === 'arvore' ? {...c, tx: -0.01, ty: 0.06, tz: 0, d: 1.05, sy: -30} : c;
};

// ------------------------------------------------------------ o roteiro do tour: [t, ação]
// ação: {btn} clica um botão; {slider, to} arrasta um controle deslizante; {reset} volta ao estado inicial
interface ScriptAction {
  reset?: true;
  btn?: ButtonKey;
  slider?: SliderKey;
  to?: number;
  /** de onde o controle deslizante parte: calculado logo depois do roteiro */
  from?: number;
}
export const SCRIPT: [number, ScriptAction][] = [
  [0.0, {reset: true}],
  [2.6, {btn: 'labels'}],
  [7.5, {btn: 'vidro'}],
  [8.3, {btn: 'arvore'}],
  [14.5, {btn: 'torax'}],
  [15.2, {btn: 'cv'}],
  [27.0, {btn: 'labels'}],
  [27.6, {btn: 'vidro'}],
  [28.4, {btn: 'supino'}],
  [34.5, {btn: 'obeso'}],
  [40.0, {btn: 'lado'}],
  [40.8, {btn: 'gestante'}],
  [46.5, {btn: 'geral'}],
  // atelectasia: o rótulo BASES mostra as fechadas e o shunt; PEEP 10 reabre tudo o que fecha (a SDRA, logo
  // depois, com a mesma PEEP, fica com ~20 % fechado). A PEEP sobe cedo de propósito: assim a transição acaba
  // no começo do 2º ciclo (RR 16, ciclos de 3,75 s a partir de 47,2), ele vale, e o VT real com PEEP 10
  // aparece de ~54,7 s até a PEEP voltar a 0.
  [47.2, {btn: 'atelectasia'}],
  [47.9, {btn: 'labels'}],
  [50.3, {slider: 'peep', to: 10}],
  [57.8, {slider: 'peep', to: 0}],
  [59.6, {btn: 'labels'}],
  [60.4, {btn: 'dpoc'}],
  [61.2, {btn: 'vidro'}],
  [68.7, {btn: 'sdra'}],
  [69.5, {btn: 'corte'}],
  [72.2, {slider: 'peep', to: 10}],
  [78.2, {slider: 'peep', to: 0}],
  [79.5, {btn: 'corte'}],
  [80.0, {btn: 'vidro'}],
  [80.5, {btn: 'alveolo'}],
  [82.2, {btn: 'surf'}],
  [89.2, {btn: 'surf'}],
  [91.2, {btn: 'torax'}],
  // o caso: com pré-O₂, o O₂ guardado na CRF; a mulher de referência tem CRF menor e guarda menos
  [91.9, {btn: 'normal'}],
  [92.7, {btn: 'preox'}],
  [99.0, {btn: 'mulher'}],
  [104.5, {btn: 'homem'}],
  [107.0, {btn: 'preox'}],
  [108.2, {btn: 'orbit'}],
];
export const DURATION = 116;
// cada controle deslizante parte do valor que o passo anterior deixou (ou do reset: PEEP 0, idade 30)
{
  const at: Partial<Record<SliderKey, number>> = {};
  for (const [, a] of SCRIPT) {
    if (a.reset) Object.assign(at, {peep: 0, age: 30});
    else if (a.slider) {
      a.from = at[a.slider];
      at[a.slider] = a.to;
    }
  }
}
const REST: Point[] = [[860, 470], [760, 420], [940, 520], [820, 380]];

/** um rótulo com guia: o ponto da peça no mundo (m) e a caixa do texto no console (px) */
interface LabelDef {
  name: string;
  sub: string;
  at: [number, number, number];
  label: Point;
  w: number;
}

export async function runLive() {
  const top = Number(document.body.dataset.top || 0);
  const style = document.createElement('style');
  style.textContent = CSS(top);
  document.head.appendChild(style);
  const app = document.getElementById('app') as HTMLElement;
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  app.appendChild(canvas);
  const st = await createLungStage({canvas});
  const ui = createConsole(app);
  // a tabela ao vivo (ADR-008 D-132): aberta, ela tira a largura dela da janela e o quadro se refaz no que sobra
  const tabela = createTabela({top, mudou: () => fit()});

  // ------------------------------------------------------------ qualidade
  // O nível sai do custo medido de um quadro (JS + GPU, com a GPU sincronizada), não do intervalo entre quadros:
  // o intervalo também sobe com limites que não são da GPU (economia de bateria, tela a 30 Hz, aba em segundo
  // plano), e aí baixar a qualidade não adianta. Começa no meio (no celular, embaixo); sobe se o nível de cima
  // couber com folga em 60 Hz, desce se este passar de SLOW. Um nível que já falhou não é tentado de novo.
  // sem pós-processamento (ADR-006 D-96): o nível muda só a resolução e a sombra; o MSAA é o do canvas
  const TIERS = [
    {shadow: 4096, pr: 2},
    {shadow: 2048, pr: 1.5},
    {shadow: 1024, pr: 1},
  ];
  const UP_RATIO = [0, 2.1, 1.4]; // custo do nível de cima ÷ custo deste (MX350, 2026-12-28, ADR-006: 14→30 ms e 10→14 ms)
  const UP_BUDGET = 14; // ms: o nível de cima tem de caber com folga num quadro de 60 Hz (16,7 ms)
  const SLOW = 22; // ms: acima disto (menos de ~45 fps) o nível não serve
  const q = new URLSearchParams(location.search).get('q');
  const fixed = q != null; // ?q=0|1|2 fixa o nível e desliga o ajuste
  let tier = fixed ? clamp(Number(q), 0, 2) : matchMedia('(pointer: coarse)').matches ? 2 : 1;
  let ceiling = 0; // o nível mais alto ainda permitido; sobe de número quando um nível falha
  let scale = 1;
  // a janela inteira (ADR-007 D-110): o quadro cresce na largura ou na altura até a proporção da janela; o 3D o
  // preenche, e os grupos do console se prendem às bordas. A escala é a de antes, a menor das duas razões.
  // Com a tabela aberta, o quadro usa a largura que sobra; se sobrar menos de 480 px, a tabela cobre o console.
  const fit = () => {
    const h = innerHeight - top;
    const livre = innerWidth - tabela.largura();
    const wv = livre >= 480 ? livre : innerWidth;
    const asp = wv / h;
    const Wd = Math.max(W, H * asp);
    const Hd = Math.max(H, W / asp);
    scale = wv / Wd;
    Object.assign(app.style, {width: `${Wd}px`, height: `${Hd}px`, transform: `translate(0px, ${top}px) scale(${scale})`});
    st.resize(Wd, Hd, clamp((devicePixelRatio || 1) * scale, 0.75, TIERS[tier].pr));
    ui.layout(Wd, Hd);
  };
  const applyTier = () => {
    const {pr, ...q} = TIERS[tier];
    st.setQuality(q);
    fit();
  };
  applyTier();
  addEventListener('resize', fit);
  // ?tabela abre a página com a tabela aberta, para um link de estudo
  if (new URLSearchParams(location.search).has('tabela')) tabela.abrir(true);
  ui.tabelaBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  ui.tabelaBtn.addEventListener('click', () => tabela.alternar());
  // a medição: de tempos em tempos espera a GPU acabar o quadro (ler um pixel força isso) e cronometra o quadro
  // inteiro. Cinco por segundo enquanto afina, depois uma a cada 2 s para acompanhar janela e aquecimento. O
  // espaçamento é por relógio, não por quadros: numa página lenta os quadros rareiam e a reação atrasaria.
  const gl = st.renderer.getContext();
  const px = new Uint8Array(4);
  const tune = {cost: [] as number[], next: performance.now() + 1500};
  const setTier = (t: number) => {
    tier = t;
    applyTier();
    tune.cost = [];
    tune.next = performance.now() + 500; // deixa passar a realocação de sombras e alvos e a compilação de shaders
  };
  const tuneQuality = (t0: number) => {
    if (fixed || t0 < tune.next) return;
    st.renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const t1 = performance.now();
    tune.cost.push(t1 - t0);
    if (tune.cost.length > 7) tune.cost.shift();
    tune.next = t1 + (tune.cost.length < 7 ? 200 : 2000);
    if (tune.cost.length < 5) return;
    const med = [...tune.cost].sort((a, b) => a - b)[tune.cost.length >> 1];
    if (med > SLOW && tier < TIERS.length - 1) {
      ceiling = tier + 1;
      setTier(tier + 1);
    } else if (tier > ceiling && med * UP_RATIO[tier] < UP_BUDGET) setTier(tier - 1);
  };
  const costNow = () => (tune.cost.length ? [...tune.cost].sort((a, b) => a - b)[tune.cost.length >> 1] : null);
  const toStage = (cx: number, cy: number): Point => {
    const r = app.getBoundingClientRect();
    return [(cx - r.left) / scale, (cy - r.top) / scale];
  };
  const tourChip = document.createElement('div');
  tourChip.className = 'tourchip';
  ui.grupos.CT.appendChild(tourChip);
  const note = document.createElement('div');
  note.className = 'turn';
  note.textContent = 'Gire o celular na horizontal para ver o console completo';
  document.body.appendChild(note);

  // ------------------------------------------------------------ estado
  let T = 0;
  let caso: CasoKey = 'homem';
  const L = createLung(TABELAS[caso], 'normal');
  const cmd: Command = {peep: 0, age: 30, preox: false, surf: true, mode: 'tidal'};
  // a FC ilustrativa do coração e do ECG: um valor da página, fora do modelo (ADR-007 D-114, DT-31)
  let fc = 70;
  const ajustar = (k: SliderKey, v: number) => {
    if (k === 'fc') fc = v;
    else cmd[k] = v;
  };
  L.S.V = volumes(L.S.p, 0, 30).CRF;
  let tela: Tela = 'torax';
  let vista: Vista = 'geral';
  let viewAt0 = 0;
  // o órgão escolhido no 3D e o que está isolado ou oculto (ADR-007 D-113)
  let escolhido: Orgao | null = null;
  let isolado: Orgao | null = null;
  const ocultos = new Set<Orgao>();
  const disp = Object.fromEntries(DISPLAY.map((k) => [k, {on: k === 'costelas' ? 1 : 0, t: -9}])) as Record<Display, {on: number; t: number}>;
  const off = {az: 0, el: 0, k: 1};
  const cam: CameraPose = {...cameraDe('torax', 'geral', 0)};
  let ring = {t: -9, x: 0, y: 0};
  // o que o render recebe já suavizado: a opacidade de cada órgão e o vidro (a ÁRVORE liga o vidro sozinha)
  const opac = Object.fromEntries(ORGAOS.map((o) => [o, 1])) as Record<Orgao, number>;
  let vidro = 0;
  const eased = (k: Display, dur = 0.7) => {
    const d = disp[k];
    const x = ss(d.t, d.t + dur, T);
    return d.on ? x : 1 - x;
  };
  const pulse = (k: ButtonKey) => {
    const [x, y] = ui.spot(k);
    ring = {t: T, x, y};
  };
  const reset = () => {
    caso = 'homem';
    L.setTabela(TABELAS[caso], 'normal');
    Object.assign(cmd, {peep: 0, age: 30, preox: false, surf: true, mode: 'tidal'});
    fc = 70;
    L.S.V = volumes(L.S.p, 0, 30).CRF;
    L.S.FA = 0.137;
    L.S.FC = 0.056;
    for (const k of DISPLAY) disp[k] = {on: k === 'costelas' ? 1 : 0, t: -9};
    tela = 'torax';
    vista = 'geral';
    viewAt0 = T;
    Object.assign(off, {az: 0, el: 0, k: 1});
    escolhido = null;
    isolado = null;
    ocultos.clear();
  };

  // ------------------------------------------------------------ ações (o visitante e o tour usam as mesmas)
  const act = {
    scenario(k: ScenarioKey) {
      L.setScenario(k);
      cmd.mode = 'tidal';
    },
    cv() {
      if (cmd.mode === 'vc') cmd.mode = 'tidal';
      else {
        L.startVC();
        cmd.mode = 'vc';
      }
    },
    // trocar de caso é trocar de pessoa, não uma transição fisiológica: o volume salta junto com a CRF, para a
    // troca não aparecer como uma inspiração ou expiração no espirograma nem diluir os gases alveolares
    caso(k: CasoKey) {
      const d = volumes(TABELAS[k][L.S.key], cmd.peep, cmd.age).CRF - volumes(L.S.p, cmd.peep, cmd.age).CRF;
      for (const v of ['V', 'Vmin', 'Vmax', 'lastMin', 'lastMax', 'endExp'] as const) L.S[v] += d;
      caso = k;
      L.setTabela(TABELAS[k]);
      cmd.mode = 'tidal';
    },
    preox() {
      cmd.preox = !cmd.preox;
    },
    surf() {
      cmd.surf = !cmd.surf;
    },
    tela(t: Tela) {
      tela = t;
      viewAt0 = T;
      Object.assign(off, {az: 0, el: 0, k: 1});
      // trocar de tela desfaz a escolha (ADR-007 D-113)
      escolhido = null;
      isolado = null;
      ocultos.clear();
    },
    vista(v: Vista) {
      vista = v;
      viewAt0 = T;
      Object.assign(off, {az: 0, el: 0, k: 1});
    },
    orgao(k: OrgaoAcao) {
      if (k === 'tudo') {
        isolado = null;
        ocultos.clear();
      } else if (escolhido && k === 'isolar') {
        isolado = escolhido;
        ocultos.delete(escolhido);
      } else if (escolhido && k === 'ocultar') {
        ocultos.add(escolhido);
        if (isolado === escolhido) isolado = null;
        escolhido = null;
      }
    },
    display(k: Display) {
      disp[k].on = disp[k].on ? 0 : 1;
      disp[k].t = T;
    },
  };
  const press = (key: ButtonKey) => {
    if (isIn(SCEN_KEYS, key)) act.scenario(key);
    else if (isIn(CASO_KEYS, key)) act.caso(key);
    else if (isIn<Action>(ACTIONS, key)) act[key]();
    else if (isIn<Tela>(TELAS, key)) act.tela(key);
    else if (isIn<Vista>(VISTAS, key)) act.vista(key);
    else if (isIn<Display>(DISPLAY, key)) act.display(key);
    else if (isIn<OrgaoAcao>(ORGAO_ACOES, key)) act.orgao(key);
    pulse(key);
  };

  // ------------------------------------------------------------ o tour
  const AP = {on: true, t0: 0, last: -1};
  let lastInput = 0;
  const startTour = () => {
    AP.on = true;
    AP.t0 = T;
    AP.last = -1;
  };
  const takeOver = () => {
    lastInput = T;
    if (!AP.on) return;
    AP.on = false;
  };
  tourChip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    lastInput = T;
    if (AP.on) takeOver();
    else startTour();
  });
  addEventListener('pointerdown', (e) => {
    if (e.target !== tourChip) takeOver();
  });
  // o cursor do operador: vai ao botão 0,16 s antes, clica, descansa
  const SLIDER_SPOT = (k: SliderKey, to: number): Point => ui.sliderKnob(k, k === 'peep' ? to / 15 : k === 'fc' ? (to - 40) / 140 : (to - 20) / 60);
  // o ponto de um passo do roteiro: o centro do botão ou o botão do controle deslizante no valor de destino
  const spotOf = (a: ScriptAction): Point => (a.btn ? ui.spot(a.btn) : SLIDER_SPOT(a.slider as SliderKey, a.to as number));
  // os pontos do caminho são funções: a posição de um botão depende da janela e da tela aberta
  const rest = (p: Point) => (): Point => {
    const [ox, oy] = ui.ancora('CM');
    return [p[0] + ox, p[1] + oy];
  };
  const WP: [number, () => Point][] = [[0, rest([900, 600])]];
  // os pontos ficam em ordem de tempo: quando o passo seguinte chega antes do descanso do anterior, o descanso
  // sai e o cursor vai direto ao próximo botão (fora de ordem, ele não chegava ao botão e depois saltava)
  const way = (t: number, xy: () => Point) => {
    while (WP.length > 1 && WP[WP.length - 1][0] >= t) WP.pop();
    WP.push([t, xy]);
  };
  SCRIPT.forEach(([t, a], i) => {
    if (a.reset) return;
    const spot = () => spotOf(a);
    if (a.slider) {
      const from = () => SLIDER_SPOT(a.slider as SliderKey, a.from as number);
      way(t - 0.4, from);
      way(t - 0.1, from);
      way(t + 0.9, spot);
      way(t + 1.2, spot);
    } else {
      way(t - 0.16, spot);
      way(t + 0.22, spot);
    }
    way(t + 1.6, rest(REST[i % REST.length]));
  });
  way(DURATION, rest([900, 600]));
  const cursorAt = (c: number): Cursor => {
    let i = 0;
    while (i < WP.length - 2 && WP[i + 1][0] <= c) i++;
    const [t0, p0] = WP[i];
    const [t1, p1] = WP[i + 1];
    const [x0, y0] = p0();
    const [x1, y1] = p1();
    const k = ss(t0, t1, c);
    const ev = SCRIPT.find(([t, a]) => !a.reset && c >= t && c < t + 0.3);
    const rk = ev ? Math.max(0, 1 - (c - ev[0]) / 0.55) : 0;
    const spot: Point = ev ? spotOf(ev[1]) : [0, 0];
    return {x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, press: !!ev && c - ev[0] < 0.12, ring: rk, ringX: spot[0], ringY: spot[1]};
  };
  // um controle deslizante do tour anda sozinho durante 1 s
  const sliderDrive = (c: number) => {
    for (const [t, a] of SCRIPT) {
      if (!a.slider) continue;
      const from = a.from as number;
      const to = a.to as number;
      if (c >= t && c < t + 1.0) ajustar(a.slider, from + (to - from) * ss(t, t + 0.9, c));
    }
  };

  // ------------------------------------------------------------ controles
  for (const k of Object.keys(ui.btn) as ButtonKey[])
    ui.btn[k].addEventListener('click', () => {
      takeOver();
      press(k);
    });
  const slider = (k: SliderKey, lo: number, hi: number) => {
    const S = ui.SL[k];
    const d = document.createElement('div');
    d.className = 'hit';
    Object.assign(d.style, {left: `${S.x - 8}px`, top: `${S.y - 11}px`, width: `${S.w + 16}px`, height: '22px'});
    const move = (e: PointerEvent) => {
      const [x] = toStage(e.clientX, e.clientY);
      ajustar(k, lo + clamp((x - ui.ancora(S.g)[0] - S.x) / S.w, 0, 1) * (hi - lo));
      lastInput = T;
    };
    d.addEventListener('pointerdown', (e) => {
      takeOver();
      d.setPointerCapture(e.pointerId);
      const up = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      move(e);
    });
    (S.box ?? ui.grupos[S.g]).appendChild(d);
  };
  slider('peep', 0, 15);
  slider('age', 20, 80);
  slider('fc', 40, 180);
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key.toLowerCase();
    if (key === 'p') {
      tabela.alternar();
      e.preventDefault();
      return;
    }
    const map: Record<string, ButtonKey> = {1: 'geral', 2: 'frente', 3: 'lado', 4: 'baixo', 5: 'torax', 6: 'arvore', 7: 'alveolo', i: 'isolar', u: 'tudo', v: 'cv', h: 'homem', m: 'mulher', o: 'preox', s: 'surf', r: 'labels', g: 'vidro', c: 'corte', k: 'costelas', b: 'orbit', n: 'normal', d: 'dpoc', t: 'atelectasia'};
    const k = map[key];
    if (!k) return;
    takeOver();
    press(k);
    e.preventDefault();
  });
  let drag: {x: number; y: number} | null = null;
  let toque: {x: number; y: number; t: number} | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = {x: e.clientX, y: e.clientY};
    toque = {x: e.clientX, y: e.clientY, t: performance.now()};
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    off.az += ((e.clientX - drag.x) / scale) * 0.3;
    off.el = clamp(off.el + ((e.clientY - drag.y) / scale) * 0.2, -30, 60);
    drag = {x: e.clientX, y: e.clientY};
    lastInput = T;
  });
  const endDrag = (): void => {
    drag = null;
    canvas.classList.remove('drag');
  };
  // um toque curto e parado escolhe o órgão sob o cursor; no vazio, desfaz a escolha (ADR-007 D-113)
  canvas.addEventListener('pointerup', (e) => {
    if (toque && tela !== 'alveolo' && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 5 && performance.now() - toque.t < 450) {
      const [x, y] = toStage(e.clientX, e.clientY);
      escolhido = st.pick(x, y);
    }
    toque = null;
    endDrag();
  });
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      takeOver();
      off.k = clamp(off.k * Math.exp(e.deltaY * 0.0012), 0.4, 2.4);
    },
    {passive: false},
  );

  // ------------------------------------------------------------ rótulos: pontos no mundo → tela
  // os pontos do tórax vêm do GLB (ADR-006 D-97); as caixas de texto ficam onde o console as põe
  const P = st.torax.rotulos;
  const PA = st.acino.pontos;
  const LABELS: Record<'thorax' | 'acinus' | 'colaterais', LabelDef[]> = {
    thorax: [
      {name: 'TRAQUEIA', sub: 'R ∝ 1/r⁴ · 80 % DA RESISTÊNCIA NAS VIAS GRANDES', at: P.traqueia, label: [1020, 196], w: 150},
      {name: 'PULMÃO', sub: 'A MOLA QUE RETRAI · PL = (V − VR)/CL', at: P.pulmao, label: [360, 300], w: 150},
      {name: 'PLEURA', sub: 'ESPAÇO VIRTUAL · Ppl ≈ −5 cmH₂O NA CRF', at: P.pleura, label: [1020, 330], w: 150},
      {name: 'COSTELAS', sub: 'A MOLA QUE EXPANDE · ALÇA DE BALDE', at: P.costelas, label: [1020, 262], w: 150},
      {name: 'DIAFRAGMA', sub: '≈ 1,5 cm POR 0,5 L · O PISTÃO', at: P.diafragma, label: [360, 580], w: 150},
      {name: 'BASES', sub: 'FECHAM ABAIXO DA CAPACIDADE DE FECHAMENTO', at: P.bases, label: [360, 450], w: 150},
    ],
    acinus: [
      {name: 'BRONQUÍOLO TERMINAL', sub: 'SEM CARTILAGEM · SEGURO PELO PARÊNQUIMA', at: [AX, 0.2, 0], label: [360, 196], w: 170},
      {name: 'ALVÉOLO PEQUENO', sub: '', at: [AX - 0.105, -0.03, 0], label: [360, 300], w: 160},
      {name: 'ALVÉOLO GRANDE', sub: '', at: [AX + 0.135, -0.02, 0.06], label: [1010, 196], w: 160},
      {name: 'CAPILAR', sub: 'O TROCADOR ESTÁ NA PAREDE · SANGUE DO OUTRO LADO', at: [AX + 0.135, -0.145, 0.07], label: [1010, 236], w: 160},
      {name: 'SACO ALVEOLAR', sub: 'ALVÉOLOS COM PAREDES EM COMUM', at: PA.saco, label: [360, 652], w: 160},
    ],
    // os colaterais, com COLATERAIS ligado (ADR-007 D-116); sem medidas enquanto o DT-30 estiver aberto
    colaterais: [
      {name: 'POROS DE KOHN', sub: 'ENTRE ALVÉOLOS VIZINHOS', at: PA.kohn, label: [690, 590], w: 160},
      {name: 'CANAL DE LAMBERT', sub: 'DO BRONQUÍOLO AO ALVÉOLO', at: PA.lambert, label: [690, 640], w: 160},
      {name: 'CANAL DE MARTIN', sub: 'ENTRE BRONQUÍOLOS', at: PA.martin, label: [1010, 300], w: 160},
    ],
  };

  // ------------------------------------------------------------ o frame
  startTour();
  reset();
  let last = performance.now();
  const frame = (now: number) => {
    const t0 = performance.now();
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    T += dt;

    let cursor: Cursor;
    if (AP.on) {
      const c = (T - AP.t0) % DURATION;
      // dispara as ações do roteiro em ordem, uma vez cada
      const idx = SCRIPT.findIndex(([t]) => t > c);
      const upto = idx < 0 ? SCRIPT.length : idx;
      if (upto < AP.last) AP.last = -1; // deu a volta
      for (let i = AP.last + 1; i < upto; i++) {
        const a = SCRIPT[i][1];
        if (a.reset) reset();
        else if (a.btn) press(a.btn);
      }
      AP.last = upto - 1;
      sliderDrive(c);
      cursor = cursorAt(c);
    } else {
      if (T - lastInput > IDLE) startTour();
      const rk = Math.max(0, 1 - (T - ring.t) / 0.55);
      cursor = {x: -99, y: -99, press: false, ring: rk, ringX: ring.x, ringY: ring.y};
    }
    // o modelo avança; uma manobra acabada volta à respiração corrente
    const mode = L.step(dt, cmd);
    if (mode === 'done') cmd.mode = 'tidal';
    const m = L.read(cmd);

    // câmera
    const since = T - viewAt0;
    const tgt = cameraDe(tela, vista, since);
    tgt.az += off.az + (disp.orbit.on ? 12 * (T - disp.orbit.t) : 0);
    tgt.el = clamp(tgt.el + off.el, -25, 88);
    tgt.d *= off.k;
    const k = 1 - Math.exp(-dt / (AP.on ? 0.22 : 0.45));
    cam.az += wrap(tgt.az - cam.az) * k;
    for (const key of ['tx', 'ty', 'tz', 'el', 'd', 'sx', 'sy'] as const) cam[key] += (tgt[key] - cam[key]) * k;

    const acinus = tela === 'alveolo' || Math.abs(cam.tx - AX) < 0.8;
    const kv = 1 - Math.exp(-dt / 0.15);
    for (const o of ORGAOS) opac[o] += ((ocultos.has(o) ? 0 : isolado && o !== isolado ? 0.08 : 1) - opac[o]) * kv;
    vidro += ((tela === 'arvore' || disp.vidro.on ? 1 : 0) - vidro) * (1 - Math.exp(-dt / 0.25));
    st.frame(
      {V: m.V, TLC: m.TLC, inflate: m.inflate, rRel: m.rRel, FA: m.FA, closed: m.closed, glass: vidro, section: !!disp.corte.on, cage: eased('costelas'), instab: m.instab, acinus, t: T, orgaos: opac, foco: isolado, escolhido, sistole: sistole(T, fc), colaterais: eased('colaterais', 0.5)},
      {...cam, az: cam.az * D2R, el: cam.el * D2R},
    );
    // rótulos
    const lab = eased('labels', 0.5) * ss(0.9, 1.5, since);
    const col = eased('colaterais', 0.5);
    const set = tela === 'alveolo' ? [...LABELS.acinus, ...(col > 0.02 ? LABELS.colaterais : [])] : LABELS.thorax;
    const callouts = set.map((c): Callout => {
      const at = st.project(...c.at);
      let sub = c.sub;
      if (c.name === 'ALVÉOLO PEQUENO' || c.name === 'ALVÉOLO GRANDE') {
        const small = c.name === 'ALVÉOLO PEQUENO';
        const r = small ? 70 * (1 - 0.7 * m.instab) : 100 * (1 + 0.28 * m.instab);
        const Tn = tension(cmd.surf, small ? 0.6 : 1.0);
        sub = `r ${Math.round(r)} µm · T ${Math.round(Tn)} mN/m · P = 2T/r = ${fmt(laplace(Tn, r), 1)} cmH₂O`;
      }
      if (c.name === 'BASES') sub = m.closed > 0.02 ? `${Math.round(m.closed * 100)} % FECHADAS · SHUNT ${Math.round(m.shunt * 100)} %` : `ABERTAS · CRF ${fmt(m.CRF, 2)} > CC ${fmt(m.CC, 2)} L`;
      if (c.name === 'PLEURA') sub = `ESPAÇO VIRTUAL · Ppl ≈ ${fmt(m.Ppl, 1)} cmH₂O AGORA`;
      // a caixa do texto se prende à coluna do lado dela (ADR-007 D-110)
      const [ox, oy] = ui.ancora(c.label[0] < W / 2 ? 'LM' : 'RM');
      return {...c, sub, at, label: [c.label[0] + ox, c.label[1] + oy] as Point, o: LABELS.colaterais.includes(c) ? col * ss(0.9, 1.5, since) : lab};
    });
    ui.update({m, mode: cmd.mode, caso, preox: cmd.preox, surf: cmd.surf, peep: cmd.peep, age: cmd.age, tela, vista, escolhido: escolhido && ORGAO_NOME[escolhido], isolando: !!isolado || ocultos.size > 0, t: T, fc, display: Object.fromEntries(DISPLAY.map((x) => [x, disp[x].on])) as Record<Display, number>, callouts, cursor});
    tabela.update({m, mode: cmd.mode, caso, preox: cmd.preox, surf: cmd.surf, peep: cmd.peep, age: cmd.age, fc});
    ui.marcarTabela(tabela.aberta());
    if (tourChip.classList.contains('on') !== AP.on || !tourChip.firstChild) {
      tourChip.classList.toggle('on', AP.on);
      tourChip.innerHTML = AP.on ? '<i></i>TOUR AUTOMÁTICO · CLIQUE PARA ASSUMIR' : '▶ RETOMAR O TOUR';
    }
    if (!window.SIM_SHOWN) {
      window.SIM_SHOWN = true;
      dispatchEvent(new Event('simframe'));
    }
    tuneQuality(t0);
    requestAnimationFrame(frame);
  };
  warmUp(st.renderer, st.camera, [{scene: st.scene}]).then(() => requestAnimationFrame(frame));
  window.LIVE = {st, cam, L, cmd, startTour, takeOver, press, snap: () => Object.assign(cam, cameraDe(tela, vista, T - viewAt0)), get tier() {
    return tier;
  }, get ceiling() {
    return ceiling;
  }, get cost() {
    return costNow();
  }, get T() {
    return T;
  }};
  void SCEN_LABEL;
}
