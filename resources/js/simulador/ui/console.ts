// O console, a 1600 x 900: cabeçalho, estado do sistema com a coluna de volumes, espirograma, gases, cenários,
// controles (o caso, as manobras, PEEP e idade), vistas, exibição, a nota do cenário e a curva pressão–volume com a
// mola dupla.
// update(s) redesenha tudo a partir do estado do frame. Rótulos com guias apontam para as peças no 3D.
import {CASO_KEYS, type CasoKey} from '../core/cenarios.ts';
import {PL, Pcw, Prs, SCEN_KEYS, type Mode, type Reading, type ScenarioKey} from '../core/lung.ts';
import {ecg} from './ecg.ts';

// As cores de texto têm contraste de 4,5:1 ou mais contra o painel, e as que ficam soltas sobre o 3D, contra o fundo
// (ADR-008 D-130). mute era #9b8f80 (3,0:1 no painel, 2,6:1 no fundo) e continua só nos traços, como tick. O laranja,
// o azul e o vermelho de traço e de preenchimento ficam; orT e blueT são as versões de texto, e orOn é o fundo do
// botão ligado, com o texto branco a 4,7:1.
export const C = {ink: '#2a2521', mute: '#645a4d', tick: '#9b8f80', faint: '#d9cdbb', line: '#eadfcd', panel: 'rgba(252,249,244,.95)', or: '#e3562a', orT: '#b8441d', orOn: '#c94a22', green: '#2fa36b', blue: '#3c79a8', blueT: '#2b5f86', red: '#c0392b', pink: '#e39a8c'};
// ADR-007 D-111: a TELA é o que se vê; a VISTA, de onde se olha; NESTA TELA, o que só vale na tela aberta
export const TELAS = ['torax', 'arvore', 'alveolo'] as const;
export type Tela = (typeof TELAS)[number];
export const TELA_LABEL: Record<Tela, string> = {torax: 'TÓRAX', arvore: 'ÁRVORE', alveolo: 'ALVÉOLO'};
export const VISTAS = ['geral', 'frente', 'lado', 'baixo'] as const;
export type Vista = (typeof VISTAS)[number];
export const VISTA_LABEL: Record<Vista, string> = {geral: 'GERAL', frente: 'FRENTE', lado: 'LADO', baixo: 'DE BAIXO'};
/** os pictogramas das vistas: o tronco visto daquele lado (viewBox 26 × 22, traço na cor do texto) */
const VISTA_ICON: Record<Vista, string> = {
  geral: '<circle cx="14.5" cy="4.6" r="3"/><path d="M7 21v-7c0-3.2 2-5.6 5.2-6h4.2c2.3.4 3.9 2.6 3.9 5.5V21"/><path d="M12.4 13v8"/>',
  frente: '<circle cx="13" cy="4.6" r="3"/><path d="M5 21v-7c0-3 2.2-5.5 5.2-6h5.6c3 .5 5.2 3 5.2 6v7"/><path d="M13 13v8"/>',
  lado: '<circle cx="13" cy="4.6" r="3"/><path d="M10.4 21v-8.4c0-2.8 1.2-4.6 2.8-4.6s2.6 1.4 2.6 4v9"/><path d="M9.6 4.8H8.2"/>',
  baixo: '<path d="M4 14c2.4-7.4 15.6-7.4 18 0"/><path d="M3 14h20"/><path d="M13 21v-4.4M10.8 18.6 13 16.4l2.2 2.2"/>',
};
export const DISPLAY = ['labels', 'vidro', 'corte', 'costelas', 'orbit', 'colaterais'] as const;
export type Display = (typeof DISPLAY)[number];
export const DISPLAY_LABEL: Record<Display, string> = {labels: 'RÓTULOS', vidro: 'VIDRO', corte: 'CORTE', costelas: 'COSTELAS', orbit: 'ÓRBITA', colaterais: 'COLATERAIS'};
/** isolar, ocultar e ver tudo agem sobre o órgão escolhido com um clique no 3D (ADR-007 D-113) */
export const ORGAO_ACOES = ['isolar', 'ocultar', 'tudo'] as const;
export type OrgaoAcao = (typeof ORGAO_ACOES)[number];
export const ORGAO_ACAO_LABEL: Record<OrgaoAcao, string> = {isolar: 'ISOLAR', ocultar: 'OCULTAR', tudo: 'VER TUDO'};
// A apneia saiu daqui (DT-17): com os volumes de referência, o tempo até dessaturar fica acima do medido.
export const ACTIONS = ['cv', 'preox', 'surf'] as const;
export type Action = (typeof ACTIONS)[number];
export const ACTION_LABEL: Record<Action, string> = {cv: 'CAP. VITAL', preox: 'PRÉ-O₂ 100 %', surf: 'SURFACTANTE'};
export const CASO_LABEL: Record<CasoKey, string> = {homem: 'HOMEM', mulher: 'MULHER'};
export const SCEN_LABEL: Record<ScenarioKey, string> = {normal: 'NORMAL', supino: 'DECÚBITO', obeso: 'OBESIDADE', gestante: 'GESTANTE', anestesia: 'ANESTESIA', atelectasia: 'ATELECTASIA', dpoc: 'DPOC', sdra: 'SDRA'};
/** Todo botão do console: um cenário, um caso, uma ação, uma vista ou um modo de exibição. */
export type ButtonKey = ScenarioKey | CasoKey | Action | Tela | Vista | Display | OrgaoAcao;
export type SliderKey = 'peep' | 'age' | 'fc';
/** o que fica no painel NESTA TELA de cada tela, em ordem (ADR-007 D-112) */
export const NESTA: Record<Tela, readonly ButtonKey[]> = {
  torax: ['labels', 'vidro', 'corte', 'costelas', 'orbit'],
  arvore: ['labels', 'corte', 'costelas', 'orbit'],
  alveolo: ['labels', 'orbit', 'surf', 'colaterais'],
};
export type Point = [number, number];

/** O cursor do operador do tour e o anel do clique. */
export interface Cursor {
  x: number;
  y: number;
  press: boolean;
  ring: number;
  ringX: number;
  ringY: number;
}
/** Um rótulo com guia: o ponto da peça já projetado na tela (null se ficou atrás da câmera) e a caixa do texto. */
export interface Callout {
  name: string;
  sub: string;
  at: Point | null;
  label: Point;
  w: number;
  o: number;
}
/** Tudo o que o console redesenha a cada quadro. */
export interface ConsoleState {
  m: Reading;
  mode: Mode;
  caso: CasoKey;
  preox: boolean;
  surf: boolean;
  peep: number;
  age: number;
  tela: Tela;
  vista: Vista;
  display: Record<Display, number>;
  /** o nome do órgão escolhido no 3D, ou null */
  escolhido: string | null;
  /** algum órgão está isolado ou oculto */
  isolando: boolean;
  /** o tempo da página (s) e a FC ilustrativa do coração e do ECG (bpm) */
  t: number;
  fc: number;
  callouts: Callout[];
  cursor: Cursor;
}
interface Slider {
  /** o grupo de âncora do controle */
  g: Grupo;
  /** a caixa que some junto com o controle, quando há */
  box?: HTMLElement;
  x: number;
  w: number;
  y: number;
  fill: HTMLElement;
  knob: HTMLElement;
  val: HTMLElement;
}

/** A nota de autoria e créditos (ADR-005 D-75). O texto completo é o da seção «Autoria e créditos» do README. */
export const CREDITOS = {
  linha: 'IDEALIZAÇÃO E DESENVOLVIMENTO: JULIA RUFINO, GRADUANDA EM BIOMEDICINA',
  nota:
    'Idealização e desenvolvimento: Julia Rufino. Formação acadêmica: Graduanda em Biomedicina. ' +
    'Projeto independente desenvolvido com finalidade educativa e informativa na área da saúde. ' +
    '© 2026 Julia Rufino e KDB Networks. Código sob licença MIT.',
  url: 'https://github.com/kdbnetworks/ventra-crf#autoria-e-créditos',
};

/** Os grupos de âncora do console (ADR-007 D-110): coluna (L, C, R) e linha (T, M, B); F é o quadro inteiro. */
export const GRUPOS = ['LT', 'CT', 'RT', 'LM', 'CM', 'RM', 'LB', 'CB', 'RB', 'F'] as const;
export type Grupo = (typeof GRUPOS)[number];

const CSS = `
#app{font-family:Inter,system-ui,sans-serif;color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.ui{position:absolute;inset:0;pointer-events:none}
.mo{font-family:'JetBrains Mono',ui-monospace,monospace}
.cp{position:absolute;background:${C.panel};border:1px solid ${C.line};border-radius:6px;box-shadow:0 2px 10px rgba(120,90,50,.08)}
.ph{position:absolute;display:flex;align-items:center;gap:9px;font:700 10.5px 'JetBrains Mono',monospace;letter-spacing:1.8px}
.ph i{display:block;width:3px;height:13px;background:${C.or}}
.pn{position:absolute;font:500 9.5px 'JetBrains Mono',monospace;color:${C.mute};letter-spacing:1px}
.sm{font:500 9px 'JetBrains Mono',monospace;letter-spacing:1.6px;color:${C.mute};text-transform:uppercase;white-space:nowrap}
.bt.off{opacity:.35;pointer-events:none}
.bt{position:absolute;height:21px;padding:0 10px;display:flex;align-items:center;justify-content:center;border:1px solid ${C.faint};border-radius:4px;background:#fffdf9;font:700 9.4px 'JetBrains Mono',monospace;letter-spacing:1.3px;color:${C.ink};white-space:nowrap}
.call{position:absolute;white-space:nowrap}
.call b{display:flex;align-items:center;gap:6px;font:700 9.4px 'JetBrains Mono',monospace;letter-spacing:1.3px;color:${C.ink}}
.call b i{display:block;width:6px;height:6px;background:${C.or}}
.call span{display:block;font:500 7.8px 'JetBrains Mono',monospace;letter-spacing:1.2px;color:${C.mute};margin-top:2px}
.cur{position:absolute;left:0;top:0;z-index:50;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
.ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid ${C.or};opacity:0;z-index:49}
.kv{position:absolute;font:500 9px 'JetBrains Mono',monospace;letter-spacing:1.4px;color:${C.mute};text-transform:uppercase}
.kv b{display:block;font:600 15px 'JetBrains Mono',monospace;letter-spacing:0;color:${C.ink};margin-top:2px}
.kv b small{font-size:9px;color:${C.mute};margin-left:3px;letter-spacing:1px}
`;
// os elementos do console são HTML ou SVG; os dois têm innerHTML, style e getBoundingClientRect
const el = (h: string): HTMLElement => {
  const d = document.createElement('div');
  d.innerHTML = h.trim();
  return d.firstElementChild as HTMLElement;
};
/** Número para texto em PT-BR: vírgula decimal, sinal de menos tipográfico e nada de «−0,0». Só para texto; as
 *  coordenadas de SVG e CSS continuam com toFixed. */
export const fmt = (x: number, d: number): string => {
  const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
  return s.replace('.', ',').replace('-', '−');
};
const f1 = (x: number) => fmt(x, 1);
const f2 = (x: number) => fmt(x, 2);
const T = (x: number, y: number, s: string, fill: string = C.mute, extra = '') => `<text x="${x}" y="${y}" font-size="7.6" letter-spacing="1" fill="${fill}" font-family="JetBrains Mono" ${extra}>${s}</text>`;

export function createConsole(app: HTMLElement) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const ui = el(`<div class="ui"></div>`);
  app.appendChild(ui);
  // as âncoras (ADR-007 D-110): o console é desenhado num quadro de 1600×900, e cada grupo de peças se prende a uma
  // borda da janela (L, C, R na largura; T, M, B na altura). F é o quadro inteiro: rótulos, o cursor e o anel.
  const G = {} as Record<Grupo, HTMLElement>;
  for (const g of GRUPOS) {
    G[g] = el(`<div style="position:absolute;left:0;top:0;${g === 'F' ? 'right:0;bottom:0' : 'width:1600px;height:900px'}"></div>`);
    ui.appendChild(G[g]);
  }
  const OFF = Object.fromEntries(GRUPOS.map((g) => [g, [0, 0]])) as Record<Grupo, Point>;
  const grupoDe = new WeakMap<Element, Grupo>();
  let atual: Grupo = 'LT';
  let dentro: HTMLElement | null = null; // uma caixa do grupo atual, quando as peças somem juntas
  const grupo = (g: Grupo) => (atual = g);
  const add = (h: string): HTMLElement => {
    const n = el(h);
    (dentro ?? G[atual]).appendChild(n);
    grupoDe.set(n, atual);
    return n;
  };
  const panel = (x: number, y: number, w: number, h: number, title: string, n: string) => {
    add(`<div class="cp" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`);
    add(`<div class="ph" style="left:${x + 14}px;top:${y + 13}px"><i></i>${title}</div>`);
    add(`<div class="pn" style="right:${1600 - x - w + 14}px;top:${y + 15}px">${n}</div>`);
  };
  const kv = (x: number, y: number, label: string): HTMLElement => {
    const n = add(`<div class="kv" style="left:${x}px;top:${y}px">${label}<b></b></div>`);
    return n.querySelector('b') as HTMLElement;
  };

  // ------------------------------------------------------------ cabeçalho
  grupo('LT');
  add(`<div style="position:absolute;left:0;top:0;width:160px;height:89px;background:${C.or}"></div>`);
  add(`<svg style="position:absolute;left:22px;top:22px" width="60" height="44" viewBox="0 0 60 44"><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M30 2v12"/><path d="M30 14c-6 0-9 4-12 8s-6 10-6 14c0 4 3 6 7 6s8-3 10-8"/><path d="M30 14c6 0 9 4 12 8s6 10 6 14c0 4-3 6-7 6s-8-3-10-8"/></g></svg>`);
  add(`<div class="mo" style="position:absolute;left:92px;top:33px;color:#fff;font-size:17px;font-weight:600;letter-spacing:3px">CRF</div>`);
  add(`<div class="sm" style="position:absolute;left:182px;top:22px;letter-spacing:2.4px">FISIOLOGIA RESPIRATÓRIA</div>`);
  add(`<div style="position:absolute;left:181px;top:37px;font-size:31px;font-weight:700;letter-spacing:-.6px;line-height:1">Reserva Funcional Respiratória <span style="color:${C.or};font-weight:400">/</span></div>`);
  add(`<div class="mo" style="position:absolute;left:182px;top:77px;font-size:11.2px;letter-spacing:2.2px;color:#6d6357">CAPACIDADE RESIDUAL FUNCIONAL / MODELO DE UM COMPARTIMENTO · MOLA DUPLA</div>`);
  grupo('CT');
  add(`<div class="mo" style="position:absolute;left:1000px;top:49px;letter-spacing:2px;font-size:9.6px;color:${C.mute}">R·Q = Pmus + PEEP − Prs(V)</div>`);
  grupo('RT');
  add(`<div class="mo" style="position:absolute;left:1352px;top:47px;color:${C.or};font-size:12px;letter-spacing:-1px">//////</div>`);
  add(`<div style="position:absolute;left:1418px;top:34px;color:${C.or};font-size:39px;font-weight:700;letter-spacing:-.8px;line-height:1">V<sub style="font-size:18px">CRF</sub></div>`);
  add(`<div style="position:absolute;left:1500px;top:33px;width:1px;height:44px;background:${C.faint}"></div>`);
  add(`<div class="sm" style="position:absolute;left:1516px;top:34px;line-height:14px;letter-spacing:2.2px">RESERVA<br>EQUILÍBRIO<br>TAMPÃO</div>`);

  // ------------------------------------------------------------ 01 estado + coluna de volumes
  grupo('LM');
  panel(28, 110, 282, 254, 'ESTADO DO SISTEMA', '01');
  const chip = add(`<div style="position:absolute;left:42px;top:150px;width:13px;height:24px;border-radius:2px;background:${C.green}"></div>`);
  const stTitle = add(`<div style="position:absolute;left:66px;top:148px;font-size:15px;font-weight:600"></div>`);
  const stSub = add(`<div class="sm" style="position:absolute;left:67px;top:167px"></div>`);
  add(`<div style="position:absolute;left:42px;top:186px;width:254px;height:1px;background:${C.line}"></div>`);
  const col = add(`<svg style="position:absolute;left:42px;top:194px" width="254" height="162"></svg>`);

  // ------------------------------------------------------------ 02 espirograma
  panel(28, 378, 282, 248, 'ESPIROGRAMA · 20 S', '02');
  const spiro = add(`<svg style="position:absolute;left:42px;top:412px" width="254" height="120"></svg>`);
  const kvF = kv(42, 544, 'FREQ');
  const kvVT = kv(108, 544, 'VT REAL');
  const kvTau = kv(196, 544, 'τ = R·C');
  const kvAuto = kv(42, 582, 'AUTO-PEEP');
  const kvCrs = kv(108, 582, 'COMPLAC.');
  const kvR = kv(196, 582, 'RESIST.');

  // ------------------------------------------------------------ 03 gases
  panel(28, 640, 282, 220, 'GÁS ALVEOLAR E SANGUE', '03');
  const gasBars = ([['PAO₂', 'mmHg', 0, 700], ['PACO₂', 'mmHg', 0, 80], ['SaO₂', '%', 70, 100], ['FECHADAS', '%', 0, 100]] as const).map((b, i) => {
    const y = 680 + i * 26;
    add(`<div class="sm" style="position:absolute;left:42px;top:${y}px">${b[0]}</div>`);
    add(`<div style="position:absolute;left:112px;top:${y + 4}px;width:112px;height:4px;background:#efe6d8;border-radius:2px"></div>`);
    const f = add(`<div style="position:absolute;left:112px;top:${y + 4}px;height:4px;background:${C.or};border-radius:2px"></div>`);
    const v = add(`<div class="mo" style="position:absolute;right:${1600 - 296}px;top:${y - 2}px;font-size:11px;font-weight:600"></div>`);
    return {f, v, lo: b[2], hi: b[3], unit: b[1]};
  });
  add(`<div style="position:absolute;left:42px;top:790px;width:254px;height:1px;background:${C.line}"></div>`);
  const kvO2 = kv(42, 802, 'O₂ NA CRF');
  const kvVO2 = kv(132, 802, 'VO₂');
  const kvFi = kv(222, 802, 'FiO₂');

  // ------------------------------------------------------------ 04 cenário
  // A coluna da direita começa em 110 px e os painéis ficam a 10 px um do outro: cabem os cinco, com TELA E VISTA
  // e NESTA TELA no lugar de VISTAS e EXIBIÇÃO (ADR-007 D-111).
  grupo('RM');
  const btn = {} as Record<ButtonKey, HTMLElement>;
  const largura = (label: string, pad = 22) => Math.round(label.length * 7.1 + pad);
  // pad: folga do botão além do texto. 22 é o padrão; a fileira de cenários usa 18 (com 6 px de respiro em vez de 10)
  // para os oito cenários caberem em três linhas no painel CENÁRIO
  const btnRow = <K extends ButtonKey>(keys: readonly K[], labels: Record<K, string>, x0: number, y: number, wmax = 230, pad = 22) => {
    let x = x0;
    let yy = y;
    const respiro = pad < 22 ? 'padding:0 6px;' : '';
    for (const k of keys) {
      const w = largura(labels[k], pad);
      if (x + w > x0 + wmax) {
        x = x0;
        yy += 29;
      }
      btn[k] = add(`<div class="bt" style="left:${x}px;top:${yy}px;width:${w}px;height:23px;${respiro}">${labels[k]}</div>`);
      x += w + 6;
    }
    return yy + 29;
  };
  panel(1313, 110, 258, 136, 'CENÁRIO', '04');
  btnRow(SCEN_KEYS, SCEN_LABEL, 1327, 147, 230, 18);

  // ------------------------------------------------------------ 05 controles
  // o caso (homem ou mulher de referência, 30 anos, sentados; Lessa 2021) vem antes das manobras. O SURFACTANTE
  // saiu daqui: ele só muda o ácino e fica em NESTA TELA do ALVÉOLO (ADR-007 D-112).
  panel(1313, 256, 258, 190, 'CONTROLES', '05');
  btnRow(CASO_KEYS, CASO_LABEL, 1327, 293);
  btnRow(['cv', 'preox'] as const, ACTION_LABEL, 1327, 322);
  const slider = (y: number, name: string, x0 = 1327, w = 150): Slider => {
    add(`<div class="sm" style="position:absolute;left:${x0}px;top:${y - 2}px">${name}</div>`);
    add(`<div style="position:absolute;left:${x0}px;top:${y + 16}px;width:${w}px;height:3px;background:#efe6d8;border-radius:2px"></div>`);
    const fill = add(`<div style="position:absolute;left:${x0}px;top:${y + 16}px;height:3px;background:${C.or};border-radius:2px"></div>`);
    const knob = add(`<div style="position:absolute;top:${y + 10}px;width:15px;height:15px;margin-left:-7.5px;border-radius:50%;background:#fff;border:2px solid ${C.or};box-sizing:border-box"></div>`);
    const val = add(`<div class="mo" style="position:absolute;left:${x0 + w + 14}px;top:${y + 9}px;font-size:11px;font-weight:700"></div>`);
    return {g: atual, box: dentro ?? undefined, x: x0, w, y: y + 17, fill, knob, val};
  };
  const SL = {peep: slider(360, 'PEEP · CPAP  (cmH₂O)'), age: slider(402, 'IDADE  (anos)')} as Record<SliderKey, Slider>;

  // ------------------------------------------------------------ o ECG ilustrativo e a FC (ADR-007 D-114)
  // sem painel, no canto direito do 3D, acima da curva P–V, como as notas de chão; só no TÓRAX e na ÁRVORE
  const ecgBox = add(`<div style="position:absolute;inset:0"></div>`);
  dentro = ecgBox;
  const ecgT = add(`<div class="mo" style="position:absolute;left:1012px;top:598px;font-size:9px;font-weight:700;letter-spacing:1.4px;color:${C.ink}"></div>`);
  const ecgSvg = add(`<svg style="position:absolute;left:1012px;top:614px" width="280" height="50"></svg>`);
  SL.fc = slider(672, 'FC  (bpm)', 1012, 150);
  dentro = null;

  // ------------------------------------------------------------ 06 tela e vista
  panel(1313, 456, 258, 118, 'TELA E VISTA', '06');
  btnRow(TELAS, TELA_LABEL, 1327, 493);
  VISTAS.forEach((k, i) => {
    btn[k] = add(
      `<div class="bt" style="left:${1327 + i * 58}px;top:522px;width:52px;height:40px;padding:0;flex-direction:column;gap:2px" title="VISTA ${VISTA_LABEL[k]}">` +
        `<svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${VISTA_ICON[k]}</svg>` +
        `<span style="font-size:7.4px;letter-spacing:1px">${VISTA_LABEL[k]}</span></div>`,
    );
  });

  // ------------------------------------------------------------ 07 nesta tela
  // os botões de todas as telas ficam no painel; arranjar(tela) mostra e posiciona só os da tela aberta
  panel(1313, 584, 258, 147, 'NESTA TELA', '07');
  const NESTA_LABEL: Record<string, string> = {...DISPLAY_LABEL, ...ACTION_LABEL};
  for (const k of [...new Set(Object.values(NESTA).flat())]) btn[k] = add(`<div class="bt" style="display:none;height:23px">${NESTA_LABEL[k]}</div>`);
  const escolhaT = add(`<div class="sm" style="position:absolute;left:1327px;top:682px"></div>`);
  btnRow(ORGAO_ACOES, ORGAO_ACAO_LABEL, 1327, 698);
  let arranjada: Tela | null = null;
  const arranjar = (tela: Tela) => {
    arranjada = tela;
    for (const k of new Set(Object.values(NESTA).flat())) btn[k].style.display = 'none';
    let x = 1327;
    let y = 621;
    for (const k of NESTA[tela]) {
      const w = largura(NESTA_LABEL[k]);
      if (x + w > 1327 + 230) {
        x = 1327;
        y += 29;
      }
      Object.assign(btn[k].style, {display: 'flex', left: `${x}px`, top: `${y}px`, width: `${w}px`});
      x += w + 6;
    }
    const orgaos = tela !== 'alveolo';
    for (const k of ORGAO_ACOES) btn[k].style.display = orgaos ? 'flex' : 'none';
    escolhaT.style.display = orgaos ? 'block' : 'none';
  };

  // ------------------------------------------------------------ 08 sobre o cenário
  // a nota do cenário e a fonte dela; não é um histórico de revisões (ADR-007 D-117)
  panel(1313, 741, 258, 119, 'SOBRE O CENÁRIO', '08');
  const noteT = add(`<div class="mo" style="position:absolute;left:1327px;top:776px;font-size:10.5px;font-weight:700;letter-spacing:1.4px"></div>`);
  const noteB = add(`<div class="mo" style="position:absolute;left:1327px;top:794px;width:232px;font-size:9.2px;line-height:1.6;color:#5f564b"></div>`);

  // ------------------------------------------------------------ 09 curva pressão–volume e a mola dupla
  grupo('CB');
  panel(430, 740, 740, 120, 'CURVA PRESSÃO–VOLUME · PRESSÃO DE RELAXAMENTO', '09');
  const pv = add(`<svg style="position:absolute;left:444px;top:770px" width="480" height="84"></svg>`);
  add(`<div style="position:absolute;left:936px;top:770px;width:1px;height:78px;background:${C.line}"></div>`);
  const spring = add(`<svg style="position:absolute;left:948px;top:768px" width="210" height="86"></svg>`);

  // ------------------------------------------------------------ o botão da tabela ao vivo (ADR-008 D-132)
  // no cabeçalho, antes da marca, preso à direita como ela; a tecla P faz o mesmo. Não é um ButtonKey: abrir a
  // tabela não mexe no simulador nem assume o tour.
  grupo('RT');
  const tabelaW = largura('TABELA AO VIVO');
  const tabelaBtn = add(`<div class="bt" style="left:${1340 - tabelaW}px;top:42px;width:${tabelaW}px;height:23px" title="Tabela ao vivo (P)">TABELA AO VIVO</div>`);
  let tabelaOn = false;

  // ------------------------------------------------------------ rodapé e notas de chão
  grupo('LB');
  add(`<div class="sm" style="position:absolute;left:27px;top:882px;letter-spacing:2.2px">ESTUDO DIRIGIDO &nbsp;·&nbsp; ANATOMIA BODYPARTS3D E HRA, CC BY 4.0 &nbsp;·&nbsp; ENTRADA ÚNICA: PMUS</div>`);
  grupo('RB');
  add(`<div class="sm" style="position:absolute;right:28px;top:882px;letter-spacing:2.2px">VOLUMES DE REFERÊNCIA: LESSA 2021 <span style="color:${C.or}">//////</span></div>`);
  // Autoria (ADR-005 D-75): centrada no vão entre os dois textos do rodapé; a nota completa está no README.
  grupo('CB');
  add(`<a class="sm" href="${CREDITOS.url}" target="_blank" rel="noopener" title="${CREDITOS.nota}" style="position:absolute;left:955px;top:882px;transform:translateX(-50%);pointer-events:auto;text-decoration:none;color:${C.mute}">${CREDITOS.linha}</a>`);
  grupo('LM');
  const notes = add(`<div style="position:absolute;inset:0"></div>`);
  notes.innerHTML = `<div class="sm" data-vista style="position:absolute;left:367px;top:690px;line-height:16px;letter-spacing:2px"></div>
    <svg style="position:absolute;left:398px;top:162px" width="90" height="80"><path d="M0 80V0h80" fill="none" stroke="${C.or}" stroke-width="1" stroke-dasharray="3 3" opacity=".6"/></svg>
`;

  // a nota de chão diz de onde se olha: +x é a esquerda da pessoa, e a vista LADO olha desse lado
  const vistaNota = notes.querySelector('[data-vista]') as HTMLElement;
  const NOTA_VISTA: Record<Vista, string> = {
    geral: 'VISTA ANTERIOR OBLÍQUA<br>A PESSOA OLHA PARA VOCÊ',
    frente: 'VISTA ANTERIOR<br>A PESSOA OLHA PARA VOCÊ',
    lado: 'VISTA LATERAL ESQUERDA<br>A PESSOA OLHA PARA A ESQUERDA',
    baixo: 'VISTA INFERIOR OBLÍQUA<br>O DIAFRAGMA VISTO DE BAIXO',
  };
  // ------------------------------------------------------------ rótulos, o ponteiro
  grupo('F');
  const callSvg = add(`<svg data-callouts style="position:absolute;inset:0;overflow:visible" width="1600" height="900"></svg>`);
  const callG = add(`<div data-callouts style="position:absolute;inset:0"></div>`);
  const ring = add(`<div class="ring"></div>`);
  const cur = add(`<div class="cur"><svg width="22" height="22" viewBox="0 0 34 34"><path d="M4 3 L30 13.5 L17.5 17.5 L13.5 30 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`);
  // o centro de um botão no quadro da janela, onde ele estiver agora (a tela muda a posição de alguns)
  const spot = (k: ButtonKey): Point => {
    const n = btn[k];
    const o = OFF[grupoDe.get(n) ?? 'F'];
    return [n.offsetLeft + n.offsetWidth / 2 + o[0], n.offsetTop + n.offsetHeight / 2 + o[1]];
  };
  const layout = (Wd: number, Hd: number) => {
    const dx = {L: 0, C: (Wd - 1600) / 2, R: Wd - 1600};
    const dy = {T: 0, M: (Hd - 900) / 2, B: Hd - 900};
    for (const g of GRUPOS) {
      if (g === 'F') continue;
      OFF[g] = [dx[g[0] as 'L' | 'C' | 'R'], dy[g[1] as 'T' | 'M' | 'B']];
      G[g].style.transform = `translate(${OFF[g][0]}px, ${OFF[g][1]}px)`;
    }
    callSvg.setAttribute('width', String(Wd));
    callSvg.setAttribute('height', String(Hd));
  };
  const pointer = (c: Cursor) => {
    cur.style.display = c.x < 0 ? 'none' : 'block';
    cur.style.transform = `translate(${(c.x - 3).toFixed(2)}px, ${(c.y - 2).toFixed(2)}px) scale(${c.press ? 0.88 : 1})`;
    ring.style.left = `${c.ringX}px`;
    ring.style.top = `${c.ringY}px`;
    ring.style.opacity = String(c.ring * 0.85);
    ring.style.transform = `scale(${(0.35 + 0.9 * (1 - c.ring)).toFixed(3)})`;
  };
  const onBtn = (k: ButtonKey, on: boolean) => {
    btn[k].style.background = on ? C.orOn : '#fffdf9';
    btn[k].style.color = on ? '#fff' : C.ink;
    btn[k].style.borderColor = on ? C.orOn : C.faint;
  };
  let noteKey = '';

  return {
    spot,
    btn,
    root: ui,
    grupos: G,
    /** o deslocamento de um grupo no quadro da janela */
    ancora: (g: Grupo): Point => OFF[g],
    layout,
    SL,
    sliderKnob: (k: SliderKey, u: number): Point => [SL[k].x + u * SL[k].w + OFF[SL[k].g][0], SL[k].y + OFF[SL[k].g][1]],
    tabelaBtn,
    /** o botão da tabela aceso quando ela está aberta */
    marcarTabela(on: boolean) {
      if (on === tabelaOn) return;
      tabelaOn = on;
      Object.assign(tabelaBtn.style, {background: on ? C.orOn : '#fffdf9', color: on ? '#fff' : C.ink, borderColor: on ? C.orOn : C.faint});
    },
    update(s: ConsoleState) {
      const m = s.m; // leitura do modelo
      const p = m.p;
      // estado
      const moving = m.phaseName.startsWith('INSP') || m.phaseName.startsWith('EXP');
      chip.style.background = m.phaseName === 'APNEIA' ? C.red : moving ? C.or : C.green;
      stTitle.textContent = (m.phaseName.charAt(0) + m.phaseName.slice(1).toLowerCase()).replace(/\bcrf\b/, 'CRF');
      stSub.textContent = `${m.p.name.toUpperCase()} · V ${f2(m.V)} L`;
      // a coluna de volumes: CPT no topo, zero em baixo; as faixas VRI / VC / VRE / VR, a CRF, a CC e o marcador
      {
        const H = 150;
        const top = 6;
        const VMAX = p.TLC > 6 ? 8 : p.TLC > 4 ? 6 : 4;
        const Y = (v: number) => top + H * (1 - v / VMAX);
        const x0 = 60;
        const w = 46;
        const band = (a: number, b: number, fill: string, name: string, sub: string, dy = 0) => `<rect x="${x0}" y="${Y(b).toFixed(1)}" width="${w}" height="${Math.max(0, Y(a) - Y(b)).toFixed(1)}" fill="${fill}"/>` + T(x0 + w + 8, (Y(a) + Y(b)) / 2 + 3 + dy, `${name} ${sub}`, C.ink);
        const crf = m.CRF;
        let h = '';
        h += band(0, p.RV, '#d9cdbb', 'VR', `${f1(p.RV)} L`);
        h += band(p.RV, crf, '#efc7b9', 'VRE', `${f1(crf - p.RV)} L`, crf - p.RV < 0.9 ? 6 : 0);
        // em transição o VT real é null: a faixa usa o alvo e o rótulo mostra «—»
        const vt = m.VTreal ?? p.VT;
        h += band(crf, Math.min(p.TLC, crf + vt), C.or, 'VC', m.VTreal == null ? '—' : `${f2(m.VTreal)} L`, -5);
        h += band(Math.min(p.TLC, crf + vt), p.TLC, '#f5dccf', 'VRI', `${f1(Math.max(0, p.TLC - crf - vt))} L`);
        // escala
        for (let v = 0; v <= VMAX; v += VMAX > 4 ? 2 : 1) h += `<line x1="${x0 - 6}" x2="${x0 - 2}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.tick}" stroke-width="1"/>` + T(x0 - 26, Y(v) + 3, `${v} L`);
        // CPT, CRF e CC
        h += `<line x1="${x0 - 2}" x2="${x0 + w + 2}" y1="${Y(p.TLC)}" y2="${Y(p.TLC)}" stroke="${C.ink}" stroke-width="1.2"/>` + T(x0 + w + 92, Y(p.TLC) + 3, `CPT ${f1(p.TLC)}`, C.ink);
        h += `<line x1="${x0 - 8}" x2="${x0 + w + 4}" y1="${Y(crf)}" y2="${Y(crf)}" stroke="${C.or}" stroke-width="1.4"/><line x1="${x0 + w + 80}" x2="${x0 + w + 88}" y1="${Y(crf)}" y2="${Y(crf)}" stroke="${C.or}" stroke-width="1.4"/>` + T(x0 + w + 92, Y(crf) + 3, `CRF ${f2(crf)}`, C.orT);
        const ccY = Y(m.CC) + (Math.abs(m.CC - crf) < 0.45 ? (m.CC < crf ? 11 : -8) : 3);
        h += `<line x1="${x0 - 8}" x2="${x0 + w + 4}" y1="${Y(m.CC)}" y2="${Y(m.CC)}" stroke="${C.blue}" stroke-width="1.2" stroke-dasharray="3 3"/><line x1="${x0 + w + 80}" x2="${x0 + w + 88}" y1="${Y(m.CC)}" y2="${Y(m.CC)}" stroke="${C.blue}" stroke-width="1.2"/>` + T(x0 + w + 92, ccY, `CC ${f2(m.CC)}`, C.blueT);
        // o volume agora
        const yv = Y(m.V);
        h += `<polygon points="${x0 - 14},${yv - 5} ${x0 - 4},${yv} ${x0 - 14},${yv + 5}" fill="${C.ink}"/>`;
        h += `<rect x="${x0 + 1}" y="${(yv - 1).toFixed(1)}" width="${w - 2}" height="2" fill="${C.ink}"/>`;
        col.innerHTML = h;
      }
      // espirograma: o traço dos últimos 20 s, CRF estática, CC
      {
        const W = 254;
        const H = 120;
        const vmin = Math.max(0, p.RV - 0.25);
        const vmax = p.TLC + 0.1;
        const Y = (v: number) => 4 + (H - 8) * (1 - (v - vmin) / (vmax - vmin));
        const N = m.trace.length;
        let d = '';
        for (let i = 0; i < N; i += 2) {
          const j = (m.ti + i) % N;
          const v = m.trace[j];
          if (v === 0) continue;
          d += `${d ? 'L' : 'M'}${((i / N) * W).toFixed(1)} ${Y(v).toFixed(1)}`;
        }
        let h = `<line x1="0" x2="${W}" y1="${Y(m.CRF)}" y2="${Y(m.CRF)}" stroke="${C.or}" stroke-width="1" stroke-dasharray="4 3"/>`;
        h += `<line x1="0" x2="${W}" y1="${Y(m.CC)}" y2="${Y(m.CC)}" stroke="${C.blue}" stroke-width="1" stroke-dasharray="2 3"/>`;
        h += `<line x1="0" x2="${W}" y1="${Y(p.TLC)}" y2="${Y(p.TLC)}" stroke="${C.faint}" stroke-width="1"/>`;
        h += `<line x1="0" x2="${W}" y1="${Y(p.RV)}" y2="${Y(p.RV)}" stroke="${C.faint}" stroke-width="1"/>`;
        h += T(2, Y(p.TLC) + 9, 'CPT') + T(2, Y(p.RV) - 3, 'VR') + T(22, Y(m.CRF) + 9, 'CRF est.', C.orT) + T(W - 20, Y(m.CC) + 9, 'CC', C.blueT);
        h += `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="1.4"/>`;
        const vx = W - 1;
        h += `<circle cx="${vx}" cy="${Y(m.V)}" r="2.6" fill="${C.or}"/>`;
        spiro.innerHTML = h;
        kvF.innerHTML = `${p.RR}<small>rpm</small>`;
        kvVT.innerHTML = m.VTreal == null ? '—' : `${f2(m.VTreal)}<small>L</small>`;
        kvTau.innerHTML = `${f2(m.tau)}<small>s</small>`;
        kvAuto.innerHTML = m.autoPeep == null ? '—' : `${f1(m.autoPeep)}<small>cmH₂O</small>`;
        kvCrs.innerHTML = `${Math.round(m.Crs * 1000)}<small>mL/cmH₂O</small>`;
        kvR.innerHTML = `${f1(p.R)}<small>cmH₂O/L/s</small>`;
      }
      // gases
      {
        const vals = [m.PAO2, m.PACO2, m.SaO2 * 100, m.closed * 100];
        const txt = [`${Math.round(m.PAO2)} mmHg`, `${Math.round(m.PACO2)} mmHg`, `${f1(m.SaO2 * 100)} %`, `${Math.round(m.closed * 100)} %`];
        gasBars.forEach((b, i) => {
          const u = Math.min(1, Math.max(0, (vals[i] - b.lo) / (b.hi - b.lo)));
          b.f.style.width = `${(u * 112).toFixed(1)}px`;
          b.v.textContent = txt[i];
          b.f.style.background = i === 2 ? (m.SaO2 < 0.9 ? C.red : C.green) : i === 3 ? C.blue : C.or;
        });
        kvO2.innerHTML = `${Math.round(m.FA * m.V * 1000)}<small>mL</small>`;
        kvVO2.innerHTML = `${Math.round(p.VO2)}<small>mL/min</small>`;
        kvFi.innerHTML = s.preox ? `1,00` : `0,21`;
      }
      // botões
      for (const k of SCEN_KEYS) onBtn(k, m.key === k);
      onBtn('cv', s.mode === 'vc');
      for (const k of CASO_KEYS) onBtn(k, s.caso === k);
      onBtn('preox', !!s.preox);
      onBtn('surf', !!s.surf);
      if (arranjada !== s.tela) arranjar(s.tela);
      const nv = s.tela === 'alveolo' ? 'ÁCINO AMPLIADO<br>ESCALA DIDÁTICA' : NOTA_VISTA[s.vista];
      if (vistaNota.innerHTML !== nv) vistaNota.innerHTML = nv;
      for (const k of TELAS) onBtn(k, s.tela === k);
      for (const k of VISTAS) {
        onBtn(k, s.vista === k);
        btn[k].classList.toggle('off', s.tela === 'alveolo');
      }
      for (const k of DISPLAY) onBtn(k, !!s.display[k]);
      // isolar e ocultar pedem um órgão escolhido; ver tudo, algum isolado ou oculto
      btn.isolar.classList.toggle('off', !s.escolhido);
      btn.ocultar.classList.toggle('off', !s.escolhido);
      btn.tudo.classList.toggle('off', !s.isolando);
      const esc = s.escolhido ? `ESCOLHIDO · <b style="color:${C.ink}">${s.escolhido}</b>` : 'CLIQUE NUM ÓRGÃO NO 3D';
      if (escolhaT.innerHTML !== esc) escolhaT.innerHTML = esc;
      // sliders
      const sl = (k: SliderKey, u: number, text: string) => {
        const S = SL[k];
        S.fill.style.width = `${(u * S.w).toFixed(1)}px`;
        S.knob.style.left = `${(S.x + u * S.w).toFixed(1)}px`;
        S.val.textContent = text;
      };
      sl('peep', s.peep / 15, `${Math.round(s.peep)}`);
      sl('age', (s.age - 20) / 60, `${Math.round(s.age)}`);
      // o ECG: os últimos 3 s, o mais novo à direita; some no ALVÉOLO, onde o coração não aparece
      ecgBox.style.display = s.tela === 'alveolo' ? 'none' : 'block';
      if (s.tela !== 'alveolo') {
        sl('fc', (s.fc - 40) / 140, `${Math.round(s.fc)}`);
        const tx = `ECG ILUSTRATIVO · ${Math.round(s.fc)} bpm`;
        if (ecgT.textContent !== tx) ecgT.textContent = tx;
        let d = '';
        for (let i = 0; i <= 168; i++) d += `${d ? 'L' : 'M'}${(i * (278 / 168)).toFixed(1)} ${(34 - 26 * ecg(s.t - 3 + (3 * i) / 168, s.fc)).toFixed(1)}`;
        ecgSvg.innerHTML = `<line x1="0" x2="280" y1="34" y2="34" stroke="${C.line}" stroke-width="1"/><path d="${d}" fill="none" stroke="${C.red}" stroke-width="1.3" stroke-linejoin="round"/>`;
      }
      // nota
      if (noteKey !== m.p.sub + m.p.note) {
        noteKey = m.p.sub + m.p.note;
        noteT.textContent = m.p.sub;
        noteB.textContent = m.p.note;
      }
      // curva P–V: V no eixo x, pressão no y; PL tracejada, Pcw tracejada em azul, Prs contínua; o ponto atual
      {
        const W = 480;
        const H = 84;
        const x0 = 26;
        const X = (v: number) => x0 + ((v - 0) / 8.0) * (W - x0 - 4);
        const Yp = (P: number) => 42 - (P / 40) * 36;
        let h = `<line x1="${x0}" x2="${W}" y1="${Yp(0)}" y2="${Yp(0)}" stroke="${C.faint}" stroke-width="1"/>`;
        h += `<line x1="${x0}" x2="${x0}" y1="4" y2="80" stroke="${C.faint}" stroke-width="1"/>`;
        for (let v = 0; v <= 8; v += 2) h += T(X(v) - 4, 82, `${v}`);
        for (const P of [-20, 0, 20, 40]) h += T(0, Yp(P) + 3, `${P > 0 ? '+' : ''}${fmt(P, 0)}`);
        const path = (fn: (v: number) => number, col: string, dash: string, wdt = 1.2) => {
          let d = '';
          for (let i = 0; i <= 60; i++) {
            const v = p.RV + ((p.TLC - p.RV) * i) / 60;
            const P = Math.max(-45, Math.min(60, fn(v)));
            d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Yp(P).toFixed(1)}`;
          }
          return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wdt}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
        };
        h += path((v) => PL(p, v), C.red, '4 3');
        h += path((v) => Pcw(p, v), C.blue, '4 3');
        h += path((v) => Prs(p, v), C.ink, '', 1.6);
        // PEEP e CRF
        if (s.peep > 0.1) h += `<line x1="${x0}" x2="${W}" y1="${Yp(s.peep)}" y2="${Yp(s.peep)}" stroke="${C.or}" stroke-width="1" stroke-dasharray="2 3"/>` + T(W - 60, Yp(s.peep) - 3, `PEEP ${Math.round(s.peep)}`, C.orT);
        h += `<line x1="${X(m.CRF)}" x2="${X(m.CRF)}" y1="18" y2="78" stroke="${C.or}" stroke-width="1" stroke-dasharray="3 3"/>` + T(X(m.CRF) + 4, 28, 'CRF', C.orT);
        h += `<line x1="${X(m.CC)}" x2="${X(m.CC)}" y1="60" y2="78" stroke="${C.blue}" stroke-width="1" stroke-dasharray="2 3"/>` + T(X(m.CC) + 4, 68, 'CC', C.blueT);
        h += `<circle cx="${X(m.V)}" cy="${Yp(Math.max(-45, Math.min(60, m.Prs)))}" r="4" fill="${C.or}" stroke="#fff" stroke-width="1.2"/>`;
        h += T(X(5.4), 14, 'PL pulmão', C.red) + T(X(5.4), 68, 'Pcw caixa', C.blueT) + T(X(6.8), 46, 'Prs sistema', C.ink);
        h += T(x0 + 8, 14, `V ${f2(m.V)} L · Prs ${m.Prs >= 0 ? '+' : ''}${f1(m.Prs)} cmH₂O · PL ${f1(m.PL)} · Pcw ${f1(m.Pcw)}`, C.ink);
        pv.innerHTML = h;
      }
      // a mola dupla: o pulmão (comprimido, quer encolher) e a caixa (esticada, quer abrir), presos pela pleura
      {
        const u = Math.min(1, Math.max(0, (m.V - p.RV) / (p.TLC - p.RV)));
        const xP = 30 + 150 * u; // a posição da pleura
        const coil = (xa: number, xb: number, y: number, n: number, col: string) => {
          let d = `M${xa} ${y}`;
          const step = (xb - xa) / (n * 2);
          for (let i = 0; i < n * 2; i++) d += ` L${(xa + step * (i + 0.5)).toFixed(1)} ${y + (i % 2 ? -7 : 7)}`;
          d += ` L${xb} ${y}`;
          return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/>`;
        };
        let h = T(0, 10, 'MOLA DUPLA · EQUILÍBRIO NA CRF', C.ink);
        h += `<line x1="4" x2="4" y1="22" y2="62" stroke="${C.ink}" stroke-width="2"/>`; // parede: o esterno/coluna
        h += coil(4, xP, 34, 7, C.red) + T(6, 72, 'pulmão ← retrai', C.red);
        h += coil(xP, 200, 50, 7, C.blue) + T(118, 72, 'caixa → expande', C.blueT);
        h += `<line x1="200" x2="200" y1="22" y2="62" stroke="${C.ink}" stroke-width="2"/>`;
        h += `<rect x="${xP - 3}" y="24" width="6" height="36" fill="${C.or}"/>`;
        h += T(xP - 16, 20, 'PLEURA', C.orT);
        const xF = 30 + 150 * Math.min(1, Math.max(0, (m.CRF - p.RV) / (p.TLC - p.RV)));
        h += `<line x1="${xF}" x2="${xF}" y1="58" y2="66" stroke="${C.or}" stroke-width="1" stroke-dasharray="2 2"/>`;
        h += T(206, 84, `Ppl ${f1(m.Ppl)} cmH₂O`, C.mute, 'text-anchor="end"');
        spring.innerHTML = h;
      }
      // rótulos com guias
      let lh = '';
      let ch = '';
      for (const c of s.callouts) {
        if (c.o < 0.02 || !c.at) continue;
        const [ax, ay] = c.at;
        const [lx, ly] = c.label;
        const right = lx > ax;
        const ex = right ? lx - 6 : lx + c.w + 6;
        lh += `<polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${(ly + 6).toFixed(1)}" fill="none" stroke="${C.or}" stroke-width=".9" opacity="${c.o.toFixed(2)}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.4" fill="${C.or}" opacity="${c.o.toFixed(2)}"/>`;
        ch += `<div class="call" style="left:${lx.toFixed(1)}px;top:${(ly - 1).toFixed(1)}px;opacity:${c.o.toFixed(2)}"><b><i></i>${c.name}</b><span>${c.sub}</span></div>`;
      }
      callSvg.innerHTML = lh;
      callG.innerHTML = ch;
      pointer(s.cursor);
    },
    pointer,
  };
}
