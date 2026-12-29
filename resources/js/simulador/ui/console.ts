// O console (ADR-009): a barra de cima, os cartões de vidro numa grade sobre o 3D, a barra da curva pressão–volume,
// os rótulos do 3D, as notas do palco e o rodapé. Os cartões arrastam pelo cabeçalho, redimensionam pelo canto e
// dobram; a grade e os arranjos prontos estão em grade.ts, e a estação de aparelhos, em estacao.ts.
// update(s) redesenha a partir do estado do quadro.
import {CASO_KEYS, type CasoKey} from '../core/cenarios.ts';
import {PL, Pcw, Prs, SCEN_KEYS, type Mode, type Reading, type ScenarioKey} from '../core/lung.ts';
import logo from '../kit/logo-crf.png';
import {ARRANJOS, area, caixa, CARTOES, celula, G, larguraEstacao, MIN, palco, PRESET_LABEL, PRESETS, valida, type Arranjo, type Cartao, type Palco, type Preset, type Vaga} from './grade.ts';

// As cores de texto têm contraste de 4,5:1 ou mais (ADR-008 D-130). Sobre o vidro, que deixa o 3D passar, o cinza
// de texto escurece de #645a4d para #5d5347 (ADR-009 D-140). tick é só traço; orT e blueT são as versões de texto.
export const C = {ink: '#2a2521', mute: '#5d5347', tick: '#9b8f80', faint: '#d9cdbb', line: '#eadfcd', or: '#e3562a', orT: '#b8441d', orOn: '#c94a22', green: '#2fa36b', blue: '#3c79a8', blueT: '#2b5f86', red: '#c0392b', pink: '#e39a8c'};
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
export const ACTION_LABEL: Record<Action, string> = {cv: 'CAP. VITAL', preox: 'PRÉ-O₂', surf: 'SURFACTANTE'};
export const CASO_LABEL: Record<CasoKey, string> = {homem: 'HOMEM', mulher: 'MULHER'};
export const SCEN_LABEL: Record<ScenarioKey, string> = {normal: 'NORMAL', supino: 'DECÚBITO', obeso: 'OBESIDADE', gestante: 'GESTANTE', anestesia: 'ANESTESIA', atelectasia: 'ATELECTASIA', dpoc: 'DPOC', sdra: 'SDRA'};
/** Todo botão do console: um cenário, um caso, uma ação, uma tela, uma vista, um modo de exibição ou uma ação de órgão. */
export type ButtonKey = ScenarioKey | CasoKey | Action | Tela | Vista | Display | OrgaoAcao;
export type SliderKey = 'peep' | 'age' | 'fc';
/** o que fica em NESTA TELA de cada tela, em ordem (ADR-007 D-112) */
export const NESTA: Record<Tela, readonly ButtonKey[]> = {
  torax: ['labels', 'vidro', 'corte', 'costelas', 'orbit'],
  arvore: ['labels', 'corte', 'costelas', 'orbit'],
  alveolo: ['labels', 'orbit', 'surf', 'colaterais'],
};
export type Point = [number, number];

/** O cursor do operador do tour e o anel do clique, em px da janela. */
export interface Cursor {
  x: number;
  y: number;
  press: boolean;
  ring: number;
  ringX: number;
  ringY: number;
}
/** Um rótulo com guia: o ponto da peça em px da janela (null se ficou atrás da câmera), o lado do palco onde a caixa
 *  do texto fica e a altura dela, de 0 (topo do palco) a 1 (base). */
export interface Callout {
  name: string;
  sub: string;
  at: Point | null;
  lado: 'esq' | 'dir';
  f: number;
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
  /** o tour está rodando */
  tour: boolean;
  /** o tempo da página (s) e a FC ilustrativa do coração (bpm) */
  t: number;
  fc: number;
  callouts: Callout[];
  cursor: Cursor;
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

/** Os três tamanhos do texto (ADR-009 D-147, que estende a D-134 da ADR-008 à página inteira). */
export const TAMANHOS = [
  {rotulo: 'A', nome: 'normal', k: 1},
  {rotulo: 'A+', nome: 'grande', k: 1.25},
  {rotulo: 'A++', nome: 'maior', k: 1.5},
] as const;
const CHAVE_TEXTO = 'ventra-crf.texto.tamanho';
const CHAVE_ARRANJO = 'ventra-crf.arranjo.v1';

/** Número para texto em PT-BR: vírgula decimal, sinal de menos tipográfico e nada de «−0,0». Só para texto; as
 *  coordenadas de SVG e CSS continuam com toFixed. */
export const fmt = (x: number, d: number): string => {
  const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
  return s.replace('.', ',').replace('-', '−');
};
const f0 = (x: number) => fmt(x, 0);
const f1 = (x: number) => fmt(x, 1);
const f2 = (x: number) => fmt(x, 2);
const sinal = (x: number, d: number) => (x > 0.05 ? '+' : '') + fmt(x, d);
const un = (v: string, u: string) => `${v}<small>${u}</small>`;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** as letras dos cartões e da estação crescem com o seletor: tamanho em rem sobre a raiz de 16 px */
export const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;

const CSS = `
:root{--ink:${C.ink};--mute:${C.mute};--tick:${C.tick};--faint:${C.faint};--line:rgba(110,84,52,.16);--or:${C.or};--orT:${C.orT};--orOn:${C.orOn};--green:${C.green};--blue:${C.blue};--blueT:${C.blueT};--red:${C.red};
  --glass:rgba(253,250,245,.68);--glass-bar:rgba(253,250,245,.78);--edge:rgba(255,255,255,.66);
  --shadow:inset 0 1px 0 rgba(255,255,255,.75),0 0 0 1px rgba(110,80,45,.07),0 22px 44px -22px rgba(64,40,18,.5),0 6px 14px -6px rgba(64,40,18,.18);
  --mono:'JetBrains Mono',ui-monospace,monospace;--sans:Inter,system-ui,sans-serif}
.cx{position:fixed;inset:0;z-index:2;pointer-events:none;font-family:var(--sans);color:var(--ink);-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
/* sem especificidade: as classes dos botões (.b, .seg, .aba) mandam na letra */
:where(.cx,.est) button{font:inherit;color:inherit}
:where(.cx,.est) svg{display:block}
.cx [hidden],.est [hidden]{display:none!important}
.cx :focus-visible,.est :focus-visible{outline:2px solid var(--blueT);outline-offset:2px}
.cx *,.est *{scrollbar-width:thin;scrollbar-color:rgba(110,84,52,.35) transparent}
.vidro{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);border:1px solid var(--edge);box-shadow:var(--shadow)}
.mk{flex:none;display:block;width:3px;height:13px;border-radius:1px;background:var(--or)}
.mini{width:26px;height:26px;border:0;border-radius:8px;background:transparent;display:grid;place-items:center;cursor:pointer;color:var(--mute);transition:background .15s,color .15s}
.mini:hover{background:rgba(255,255,255,.75);color:var(--ink)}
.sm{font:600 ${rem(11)} var(--mono);letter-spacing:.4px;color:var(--mute);text-transform:uppercase;white-space:nowrap}
.b{height:26px;padding:0 10px;border-radius:7px;border:1px solid rgba(110,84,52,.18);background:rgba(255,253,249,.74);font:700 ${rem(11)} var(--mono);letter-spacing:.5px;color:var(--ink);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;transition:background .15s,border-color .15s,color .15s,box-shadow .15s}
.b:hover{background:#fff;border-color:rgba(110,84,52,.32)}
.b[aria-pressed=true]{background:var(--orOn);border-color:var(--orOn);color:#fff;box-shadow:0 3px 10px -3px rgba(201,74,34,.6)}
.b:disabled{opacity:.38;cursor:default;box-shadow:none}

/* a barra de cima: sem faixa, o 3D passa por trás */
.topo{position:fixed;left:16px;right:16px;top:10px;height:46px;display:flex;align-items:center;gap:10px;z-index:30}
.topo > :not(.titulo){pointer-events:auto}
.titulo{margin-right:auto;min-width:0;display:flex;flex-direction:column;gap:5px;padding-left:2px}
.titulo h1{margin:0;font:700 21px/1 var(--sans);letter-spacing:-.45px;white-space:nowrap}
.titulo h1 span{color:var(--or);font-weight:400}
.titulo p{margin:0;font:500 10.5px var(--mono);letter-spacing:.7px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pilula{height:36px;border-radius:999px;display:flex;align-items:center;gap:2px;padding:3px}
.pilula .rot{font:600 10.5px var(--mono);letter-spacing:.8px;color:var(--mute);padding:0 6px 0 10px}
.seg{height:28px;padding:0 12px;white-space:nowrap;border:0;border-radius:999px;background:transparent;font:700 11px var(--mono);letter-spacing:.6px;cursor:pointer;color:var(--ink);transition:background .15s,color .15s}
.seg:hover{background:rgba(255,255,255,.7)}
.seg[aria-pressed=true]{background:var(--ink);color:#fff}
.seg.t{padding:0 9px}
.ico{width:28px;height:28px;border:0;border-radius:999px;background:transparent;display:grid;place-items:center;cursor:pointer;color:var(--mute);transition:background .15s,color .15s}
.ico:hover:not(:disabled){background:rgba(255,255,255,.75);color:var(--ink)}
.ico:disabled{opacity:.35;cursor:default}
.ap{height:36px;padding:0 14px 0 12px;border-radius:999px;display:flex;align-items:center;gap:8px;font:700 11px var(--mono);letter-spacing:.6px;cursor:pointer}
.ap kbd{font:600 10px var(--mono);border:1px solid var(--faint);border-radius:4px;padding:1px 4px;color:var(--mute);background:rgba(255,255,255,.6)}
.ap[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.ap[aria-pressed=true] kbd{color:#fff;border-color:rgba(255,255,255,.35);background:transparent}
.marca{display:flex;align-items:center;gap:12px;margin-left:6px}
.marca small{font:500 10px/13px var(--mono);letter-spacing:1px;color:var(--mute);text-align:right;padding-right:12px;border-right:1px solid rgba(110,84,52,.22)}
.marca img{height:48px;width:auto;display:block;filter:drop-shadow(0 4px 10px rgba(227,86,42,.18))}
@media (max-width:1499px){.marca small,.pilula .rot{display:none}}

/* os cartões */
.card{position:fixed;border-radius:16px;display:flex;flex-direction:column;overflow:hidden;z-index:10;pointer-events:auto;transition:transform .32s cubic-bezier(.2,.75,.2,1),box-shadow .2s}
.card.arrasto{transition:box-shadow .2s;box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 0 0 1px rgba(227,86,42,.35),0 30px 60px -20px rgba(64,40,18,.55)}
.card-h{position:relative;flex:none;height:36px;display:flex;align-items:center;gap:9px;padding:0 6px 0 14px;cursor:grab;user-select:none;touch-action:none}
.card.arrasto .card-h{cursor:grabbing}
/* o cabeçalho é a moldura do cartão: a letra dele não cresce com o seletor, como a da barra de cima */
.card-h h2{margin:0;flex:1;min-width:0;font:700 11.5px var(--mono);letter-spacing:.9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pega{position:absolute;left:50%;top:3px;transform:translateX(-50%);color:var(--tick);opacity:0;transition:opacity .15s;pointer-events:none}
.card-h:hover .pega{opacity:1}
.mini[data-dobrar] svg{transition:transform .2s}
.card.dobra .mini[data-dobrar] svg{transform:rotate(-90deg)}
.card-b{flex:1;min-height:0;padding:0 14px 12px;display:flex;flex-direction:column;gap:9px;overflow:auto;container-type:inline-size}
.card.dobra .card-b,.card.dobra .rz{display:none}
.rz{position:absolute;right:2px;bottom:2px;width:18px;height:18px;cursor:nwse-resize;color:var(--tick);opacity:0;transition:opacity .15s;display:grid;place-items:center;touch-action:none}
.card:hover .rz,.card.arrasto .rz{opacity:1}
.barra{border-radius:20px;--glass:var(--glass-bar)}
.grade{position:fixed;z-index:9;opacity:0;transition:opacity .2s;background-image:radial-gradient(circle,rgba(110,84,52,.38) 1.1px,transparent 1.6px)}
.grade.on{opacity:1}
.alvo{position:fixed;z-index:9;border:1.5px dashed var(--or);border-radius:16px;background:rgba(227,86,42,.07);display:none}

/* peças de dentro dos cartões */
.kvs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 10px}
.kv{font:600 ${rem(11)} var(--mono);letter-spacing:.3px;color:var(--mute);text-transform:uppercase;white-space:nowrap}
.kv b{display:block;margin-top:1px;font:600 ${rem(15)} var(--mono);letter-spacing:0;color:var(--ink);white-space:nowrap}
.kv b small,.leg b small,.gas b small,.linha b small{font-size:${rem(10)};font-weight:500;color:var(--mute);margin-left:3px;letter-spacing:.2px}
@container (max-width:250px){.kv b small{display:block;margin:1px 0 0}}
.btns{display:flex;flex-wrap:wrap;gap:6px}
.btns .b{flex:1 1 auto;padding:0 8px}
.b.vista{flex-direction:column;height:38px;gap:1px;padding:0;font-size:${rem(10)};letter-spacing:0}
.btns .b.vista{flex:1 1 0;min-width:fit-content;max-width:${rem(64)};padding:0 4px}
.cen{display:flex;flex-wrap:wrap;gap:5px}
.cen .b{flex:1 1 auto;padding:0 6px;letter-spacing:.2px}
.nesta{border-top:1px solid var(--line);padding-top:9px}
.btns.nesta{gap:5px}
.nesta .b{flex:0 1 auto;padding:0 5px;letter-spacing:0}
.orgaos{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line);padding-top:9px}
.orgaos .sm{overflow:hidden;text-overflow:ellipsis}
.orgaos .sm b{color:var(--ink)}
.linha{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;border-top:1px solid var(--line);padding-top:8px}
.linha span{font:600 ${rem(11)} var(--mono);letter-spacing:.2px;color:var(--mute);white-space:nowrap}
.linha b{font:600 ${rem(12)} var(--mono);letter-spacing:0;color:var(--ink);margin-left:5px}
.nota{border-top:1px solid var(--line);padding-top:9px;min-height:0;overflow:auto}
.nota b{display:block;font:700 ${rem(11)} var(--mono);letter-spacing:.6px;margin-bottom:4px}
.nota p{margin:0;font:400 ${rem(11.5)}/1.5 var(--sans);color:#4d443a}
.desl{display:grid;grid-template-columns:auto minmax(60px,1fr) auto;align-items:center;gap:6px 10px}
.desl output{font:700 ${rem(12)} var(--mono);text-align:right;white-space:nowrap;min-width:50px}
.desl output small{font-size:${rem(10)};font-weight:500;color:var(--mute);margin-left:3px}
.cx input[type=range],.est input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:18px;background:transparent;margin:0;cursor:pointer}
.cx input[type=range]::-webkit-slider-runnable-track,.est input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(var(--or),var(--or)) 0/var(--p,0%) 100% no-repeat,#e8dcc9}
.cx input[type=range]::-webkit-slider-thumb,.est input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-6px;border-radius:50%;background:#fff;border:2px solid var(--or);box-shadow:0 2px 6px rgba(64,40,18,.25)}
.cx input[type=range]::-moz-range-track,.est input[type=range]::-moz-range-track{height:4px;border-radius:2px;background:#e8dcc9}
.cx input[type=range]::-moz-range-progress,.est input[type=range]::-moz-range-progress{height:4px;border-radius:2px;background:var(--or)}
.cx input[type=range]::-moz-range-thumb,.est input[type=range]::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:#fff;border:2px solid var(--or)}
.gas{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 10px}
.gas i{display:block;height:5px;border-radius:3px;background:#eadfcd;overflow:hidden}
.gas i u{display:block;height:100%;width:0;border-radius:3px;background:var(--or);text-decoration:none;transition:width .25s}
.gas b{font:600 ${rem(11.5)} var(--mono);text-align:right;white-space:nowrap;min-width:72px}
.estado{display:flex;gap:11px;align-items:flex-start}
.estado .chip{flex:none;width:12px;height:26px;border-radius:3px;background:var(--green);transition:background .2s}
.estado strong{display:block;font:600 ${rem(16)}/1.15 var(--sans)}
.cresce{flex:1;min-height:56px;position:relative}
[data-id=espiro] .cresce{min-height:36px}
.cresce > svg,.cresce > canvas{position:absolute;inset:0;width:100%;height:100%}
.leg{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 10px}
.leg > span[style*="--c"]{display:inline-flex;align-items:center;gap:5px;font:600 ${rem(11)} var(--mono);color:var(--mute);white-space:nowrap}
.leg > span[style*="--c"]::before{content:'';width:12px;height:2px;border-radius:1px;background:var(--c)}
.leg > b{font:600 ${rem(12)} var(--mono)}
[data-id=mola] .card-b{gap:6px}
[data-id=pv] .card-b{flex-direction:row;gap:16px;padding-bottom:10px}
.card-h .sm{font-size:11px}
.card.estreita .card-h .sm{display:none}
.pvn{flex:none;width:${rem(200)};display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:10px 12px;padding-top:4px}

/* o palco: as notas sobre o 3D */
.rotulos{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:1;overflow:visible}
.call{position:fixed;white-space:normal;line-height:1.25}
.call b{display:flex;align-items:center;gap:6px;font:700 ${rem(11)} var(--mono);letter-spacing:.6px;color:var(--ink)}
.call b i{flex:none;display:block;width:6px;height:6px;background:var(--or)}
.call span{display:block;margin-top:2px;font:600 ${rem(10.5)} var(--mono);letter-spacing:.2px;color:var(--mute)}
.pnota{position:fixed;z-index:5;font:600 11px/16px var(--mono);letter-spacing:.8px;color:var(--mute);text-transform:uppercase}
.tourchip{position:fixed;z-index:6;transform:translateX(-50%);display:flex;align-items:center;gap:8px;height:30px;padding:0 14px;border-radius:999px;font:700 11px var(--mono);letter-spacing:.6px;white-space:nowrap;cursor:pointer;pointer-events:auto}
.tourchip i{display:block;width:7px;height:7px;border-radius:50%;background:var(--or)}
.tourchip.on i{animation:piscar 1.2s steps(2) infinite}
@keyframes piscar{50%{opacity:.2}}
.rodape{position:fixed;left:18px;right:18px;bottom:6px;z-index:5;display:flex;justify-content:space-between;gap:20px;font:600 10.5px var(--mono);letter-spacing:.6px;color:var(--mute);white-space:nowrap}
.rodape span{overflow:hidden;text-overflow:ellipsis}
.rodape a{color:var(--mute);text-decoration:none;pointer-events:auto}
.rodape a:hover{color:var(--ink);text-decoration:underline}
.cursor{position:fixed;inset:0;z-index:50;pointer-events:none}
.cur{position:absolute;left:0;top:0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}
.ring{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid var(--or);opacity:0}
/* com o texto maior num cartão estreito: duas colunas de números, e o controle deslizante embaixo do rótulo e do
   valor. A medida em rem acompanha o seletor. */
@container (max-width:17rem){.kvs{grid-template-columns:repeat(2,1fr)}}
@container (max-width:14rem){
  .desl{grid-template-columns:1fr auto;grid-auto-flow:row dense}
  .desl label{grid-column:1}
  .desl output{grid-column:2}
  .desl input{grid-column:1/-1}
}
@media (max-height:800px){
  .card-h{height:32px}
  .card-b{padding:0 12px 10px;gap:7px}
  .b{height:24px}
  .b.vista{height:34px}
  .kv b{font-size:${rem(13.5)}}
}
@media (prefers-reduced-motion:reduce){.cx *,.est *{transition:none!important;animation:none!important}}
`;

const I = {
  pega: '<svg class="pega" width="22" height="6" viewBox="0 0 22 6" fill="currentColor" aria-hidden="true"><circle cx="3" cy="1.5" r="1.1"/><circle cx="8" cy="1.5" r="1.1"/><circle cx="13" cy="1.5" r="1.1"/><circle cx="18" cy="1.5" r="1.1"/><circle cx="5.5" cy="4.5" r="1.1"/><circle cx="10.5" cy="4.5" r="1.1"/><circle cx="15.5" cy="4.5" r="1.1"/></svg>',
  dobra: '<button class="mini" data-dobrar title="Dobrar ou abrir" aria-label="Dobrar ou abrir" aria-expanded="true"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6 8 10.5 12.5 6"/></svg></button>',
  rz: '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M11 4 4 11M11 8 8 11"/></svg>',
  restaurar: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 3v3.5H6"/><path d="M3 6.2A5.5 5.5 0 1 1 2.6 9.5"/></svg>',
  aparelho: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="9" rx="1.5"/><path d="M3.8 8.4h2l1-2.6 1.6 4 1-1.4h2.6"/><path d="M6 14h4"/></svg>',
  info: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6.2"/><path d="M8 7.2v3.6M8 5.1v.1"/></svg>',
};

const cartao = (id: Cartao, titulo: string, corpo: string, extra = '', barra = false) =>
  `<section class="card vidro${barra ? ' barra' : ''}" data-id="${id}" aria-label="${titulo.charAt(0) + titulo.slice(1).toLowerCase()}">` +
  `<header class="card-h"><i class="mk"></i><h2>${titulo}</h2>${extra}${I.pega}${I.dobra}</header><div class="card-b">${corpo}</div><span class="rz" title="Redimensionar">${I.rz}</span></section>`;
const bt = (k: ButtonKey, label: string, extra = '') => `<button class="b" data-b="${k}" aria-pressed="false"${extra}>${label}</button>`;

/** o que o console pede da estação de aparelhos */
interface EstacaoApi {
  aberta(): boolean;
  abrir(sim: boolean, silencioso?: boolean): void;
  alternar(): void;
}

export function createConsole(opts: {estacao: EstacaoApi; ajustar: (k: SliderKey, v: number) => void; mexeu: () => void; tour: () => void; mudou: () => void}) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.className = 'cx';
  const GAS = [['PAO₂', 'mmHg', 0, 700], ['PACO₂', 'mmHg', 0, 80], ['SaO₂', '%', 70, 100], ['FECHADAS', '%', 0, 100]] as const;
  const NESTA_LABEL: Record<string, string> = {...DISPLAY_LABEL, ...ACTION_LABEL};
  root.innerHTML =
    `<svg class="rotulos" data-r="guias" aria-hidden="true"></svg><div data-r="caixas" aria-hidden="true"></div>` +
    `<header class="topo">
      <div class="titulo"><h1>Reserva Funcional Respiratória <span>/</span></h1><p>CAPACIDADE RESIDUAL FUNCIONAL · MODELO DE UM COMPARTIMENTO · MOLA DUPLA</p></div>
      <div class="pilula vidro" role="group" aria-label="Arranjo das caixas"><span class="rot">ARRANJO</span>${PRESETS.map((p) => `<button class="seg" data-preset="${p}" aria-pressed="false">${PRESET_LABEL[p]}</button>`).join('')}<button class="ico" data-restaurar title="Restaurar o arranjo pronto" aria-label="Restaurar o arranjo pronto">${I.restaurar}</button></div>
      <div class="pilula vidro" role="group" aria-label="Tamanho do texto"><span class="rot">TEXTO</span>${TAMANHOS.map((t, i) => `<button class="seg t" data-tam="${i}" aria-pressed="false" title="Texto ${t.nome}" aria-label="Texto ${t.nome}">${t.rotulo}</button>`).join('')}</div>
      <button class="ap vidro" data-aparelhos aria-pressed="false" title="Aparelhos (P)">${I.aparelho}APARELHOS <kbd>P</kbd></button>
      <div class="marca"><small>RESERVA<br>EQUILÍBRIO<br>TAMPÃO</small><img src="${logo}" alt="CRF" width="81" height="48"></div>
    </header>
    <div class="grade" aria-hidden="true"></div><div class="alvo" aria-hidden="true"></div>` +
    cartao('estado', 'ESTADO DO SISTEMA', `<div class="estado"><i class="chip" data-r="chip"></i><div><strong data-r="fase"></strong><span class="sm" data-r="faseSub"></span></div></div><div class="cresce"><svg data-r="coluna" role="img" aria-label="Coluna de volumes"></svg></div>`) +
    cartao('espiro', 'ESPIROGRAMA · 20 S', `<div class="cresce"><canvas data-r="espiro" role="img" aria-label="Espirograma dos últimos 20 segundos"></canvas></div><div class="kvs"><div class="kv">FREQ<b data-k="fr"></b></div><div class="kv">VT REAL<b data-k="vt"></b></div><div class="kv">τ = R·C<b data-k="tau"></b></div><div class="kv">AUTO-PEEP<b data-k="autop"></b></div><div class="kv">COMPLAC.<b data-k="crs"></b></div><div class="kv">RESIST.<b data-k="r"></b></div></div>`) +
    cartao('gas', 'GÁS ALVEOLAR E SANGUE', `<div class="gas">${GAS.map((g, i) => `<span class="sm">${g[0]}</span><i><u data-g="${i}"></u></i><b data-gv="${i}"></b>`).join('')}</div><div class="linha"><span>O₂ NA CRF<b data-k="o2crf"></b></span><span>VO₂<b data-k="vo2"></b></span><span>FiO₂<b data-k="fio2"></b></span></div>`) +
    cartao('mola', 'PLEURA E MOLA DUPLA', `<div class="leg"><span style="--c:var(--red)">PULMÃO RETRAI ←</span><span style="--c:var(--blue)">CAIXA EXPANDE →</span></div><div class="cresce"><svg data-r="mola" role="img" aria-label="A mola dupla: pulmão e caixa presos pela pleura"></svg></div><div class="leg"><span class="sm" data-r="molaEst" style="flex:1"></span><b data-r="molaPpl"></b></div>`) +
    cartao('cenario', 'CENÁRIO', `<div class="cen">${SCEN_KEYS.map((k) => bt(k, SCEN_LABEL[k])).join('')}</div><div class="nota"><b data-r="notaT"></b><p data-r="notaB"></p></div>`) +
    cartao(
      'controles',
      'CONTROLES',
      `<div class="btns">${CASO_KEYS.map((k) => bt(k, CASO_LABEL[k])).join('')}${bt('cv', ACTION_LABEL.cv, ' title="Capacidade vital lenta (V)"')}${bt('preox', ACTION_LABEL.preox, ' title="Pré-oxigenação: FiO₂ 100 % (O)"')}</div>` +
        `<div class="desl"><label class="sm" for="crf-peep">PEEP · CPAP</label><input type="range" id="crf-peep" data-sl="peep" min="0" max="15" step="1"><output for="crf-peep"><b data-r="peepV"></b><small>cmH₂O</small></output>` +
        `<label class="sm" for="crf-idade" title="A idade move só a capacidade de fechamento (CC)">IDADE</label><input type="range" id="crf-idade" data-sl="age" min="20" max="80" step="1" title="A idade move só a capacidade de fechamento (CC)"><output for="crf-idade"><b data-r="ageV"></b><small>anos</small></output></div>`,
    ) +
    cartao(
      'tela',
      'TELA E VISTA',
      `<div class="btns">${TELAS.map((k) => bt(k, TELA_LABEL[k])).join('')}</div>` +
        `<div class="btns">${VISTAS.map((k) => `<button class="b vista" data-b="${k}" aria-pressed="false" title="Vista ${VISTA_LABEL[k].toLowerCase()}"><svg width="22" height="18" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${VISTA_ICON[k]}</svg>${VISTA_LABEL[k]}</button>`).join('')}</div>` +
        `<div class="btns nesta" role="group" aria-label="Nesta tela">${[...new Set(Object.values(NESTA).flat())].map((k) => bt(k, NESTA_LABEL[k], ' hidden')).join('')}</div>` +
        `<div class="orgaos" data-r="orgao" role="group" aria-label="Órgão escolhido no 3D"><span class="sm" data-r="escolha"></span><div class="btns">${ORGAO_ACOES.map((k) => bt(k, ORGAO_ACAO_LABEL[k])).join('')}</div></div>`,
    ) +
    cartao(
      'pv',
      'CURVA PRESSÃO–VOLUME · PRESSÃO DE RELAXAMENTO',
      `<div class="cresce"><svg data-r="pv" role="img" aria-label="Curva pressão–volume"></svg></div><div class="pvn"><div class="kv">V AGORA<b data-k="pvV"></b></div><div class="kv">CRF<b data-k="pvCRF" style="color:var(--orT)"></b></div><div class="kv" style="color:var(--ink)">PRS<b data-k="pvPrs"></b></div><div class="kv">CRS<b data-k="pvCrs"></b></div><div class="kv" style="color:var(--red)">PL PULMÃO<b data-k="pvPL"></b></div><div class="kv" style="color:var(--blueT)">PCW CAIXA<b data-k="pvPcw"></b></div></div>`,
      `<span class="sm" style="margin-right:4px">R·Q = PMUS + PEEP − PRS(V)</span><a class="mini" href="${CREDITOS.url}" target="_blank" rel="noopener" aria-label="Autoria e créditos" title="${CREDITOS.nota}">${I.info}</a>`,
      true,
    ) +
    `<button class="tourchip vidro" data-r="tour"></button>
    <div class="pnota" data-r="vistaNota"></div>
    <footer class="rodape"><span>ANATOMIA BODYPARTS3D E HRA, CC BY 4.0 &nbsp;·&nbsp; VOLUMES DE REFERÊNCIA: LESSA 2021 &nbsp;·&nbsp; ENTRADA ÚNICA: PMUS</span><a href="${CREDITOS.url}" target="_blank" rel="noopener" title="${CREDITOS.nota}">${CREDITOS.linha}</a></footer>`;
  document.body.appendChild(root);
  const camada = document.createElement('div');
  camada.className = 'cursor';
  camada.innerHTML = `<div class="ring"></div><div class="cur"><svg width="22" height="22" viewBox="0 0 34 34"><path d="M4 3 L30 13.5 L17.5 17.5 L13.5 30 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/></svg></div>`;
  document.body.appendChild(camada);
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T;
  const R = <T extends Element = HTMLElement>(k: string) => $<T>(`[data-r="${k}"]`);
  const ring = camada.querySelector('.ring') as HTMLElement;
  const cur = camada.querySelector('.cur') as HTMLElement;
  const cards = [...root.querySelectorAll<HTMLElement>('.card')];
  const cardDe = Object.fromEntries(cards.map((c) => [c.dataset.id, c])) as Record<Cartao, HTMLElement>;
  const btn = Object.fromEntries([...root.querySelectorAll<HTMLButtonElement>('[data-b]')].map((b) => [b.dataset.b, b])) as Record<ButtonKey, HTMLButtonElement>;
  const sliders = {peep: $<HTMLInputElement>('[data-sl="peep"]'), age: $<HTMLInputElement>('[data-sl="age"]')};
  const sliderOut = {peep: R('peepV'), age: R('ageV')};
  // arrumar os cartões, trocar o arranjo ou o tamanho do texto não assume o tour; os botões e os controles, sim

  // ------------------------------------------------------------ o tamanho do texto (D-147)
  let tam = 0;
  try {
    const salvo = localStorage.getItem(CHAVE_TEXTO) ?? localStorage.getItem('ventra-crf.tabela.tamanho');
    tam = clamp(Number(salvo ?? 0) || 0, 0, TAMANHOS.length - 1);
  } catch {
    // sem localStorage (arquivo aberto do disco em alguns navegadores): fica o tamanho normal
  }
  const botoesTam = [...root.querySelectorAll<HTMLButtonElement>('[data-tam]')];
  const aplicarTam = () => {
    document.documentElement.style.fontSize = `${16 * TAMANHOS[tam].k}px`;
    botoesTam.forEach((b, i) => b.setAttribute('aria-pressed', String(i === tam)));
    pvChave = '';
  };
  botoesTam.forEach((b, i) =>
    b.addEventListener('click', () => {
      tam = i;
      aplicarTam();
      try {
        localStorage.setItem(CHAVE_TEXTO, String(i));
      } catch {
        // idem
      }
    }),
  );

  // ------------------------------------------------------------ a grade e os arranjos (D-140, D-141)
  const E = {preset: 'estudo' as Preset, livres: {} as Record<string, Arranjo>};
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE_ARRANJO) || '{}') as {preset?: string; livres?: Record<string, unknown>};
    if (o.preset && (PRESETS as readonly string[]).includes(o.preset)) E.preset = o.preset as Preset;
    for (const [k, v] of Object.entries(o.livres ?? {})) {
      const a = valida(v);
      if (a) E.livres[k] = a;
    }
  } catch {
    // arranjo ilegível: volta o pronto
  }
  const guardar = () => {
    try {
      localStorage.setItem(CHAVE_ARRANJO, JSON.stringify(E));
    } catch {
      // idem
    }
  };
  const janela = () => ({w: innerWidth, h: innerHeight});
  const variante = () => `${E.preset}.${opts.estacao.aberta() ? 'aberta' : 'fechada'}`;
  const arranjo = (): Arranjo => E.livres[variante()] ?? ARRANJOS[E.preset][opts.estacao.aberta() ? 'aberta' : 'fechada'];
  const areaAgora = () => area(janela(), larguraEstacao(janela(), opts.estacao.aberta()));
  let pal: Palco = palco(arranjo(), areaAgora(), janela());
  let primeira = true;
  let zTopo = 11;
  // o que os rótulos do 3D evitam: as caixas dos cartões e a nota da vista, em px da janela
  type Caixa = {x: number; y: number; w: number; h: number};
  let obst: Caixa[] = [];
  let notaVista: Caixa = {x: 0, y: 0, w: 0, h: 0};
  // a altura de uma caixa de rótulo: medida numa caixa escondida, guardada pelo texto (o comprimento do subtítulo
  // basta, porque a letra é mono), pela largura e pelo tamanho do texto
  const regua = document.createElement('div');
  regua.className = 'call';
  regua.setAttribute('aria-hidden', 'true');
  regua.style.visibility = 'hidden';
  root.appendChild(regua);
  const alturas = new Map<string, number>();
  const altura = (nome: string, sub: string, w: number) => {
    const chave = `${tam}|${w}|${nome}|${sub.length}|${sub.split(' ').length}`;
    let h = alturas.get(chave);
    if (h === undefined) {
      regua.style.width = `${w}px`;
      regua.innerHTML = `<b><i></i>${nome}</b>${sub ? `<span>${sub}</span>` : ''}`;
      h = regua.offsetHeight;
      if (alturas.size > 400) alturas.clear();
      alturas.set(chave, h);
    }
    return h;
  };
  const medirNota = () => {
    const r = R('vistaNota').getBoundingClientRect();
    notaVista = {x: r.left, y: r.top, w: r.width, h: r.height};
  };
  const grade = $('.grade');
  const sombra = $('.alvo');
  const restaurar = $<HTMLButtonElement>('[data-restaurar]');
  const apBtn = $<HTMLButtonElement>('[data-aparelhos]');
  const aplicar = (animar = true) => {
    const j = janela();
    const L = arranjo();
    const a = areaAgora();
    // a caixa pula para o lugar novo e desliza de onde estava: só o transform anima. Na troca de tamanho da janela,
    // só pula.
    const antes = primeira || !animar ? null : new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    obst = [];
    for (const c of cards) {
      const v = L[c.dataset.id as Cartao];
      const B = caixa(v, a, j);
      obst.push(B);
      Object.assign(c.style, {left: `${B.x}px`, top: `${B.y}px`, width: `${B.w}px`, height: `${B.h}px`});
      // numa barra P–V estreita, a fórmula do cabeçalho sai e o título fica inteiro
      c.classList.toggle('estreita', B.w < 720);
      c.classList.toggle('dobra', !!v[4]);
      c.querySelector('[data-dobrar]')?.setAttribute('aria-expanded', String(!v[4]));
    }
    if (antes)
      for (const c of cards) {
        const r0 = antes.get(c) as DOMRect;
        const r1 = c.getBoundingClientRect();
        const dx = r0.left - r1.left;
        const dy = r0.top - r1.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        c.style.transition = 'none';
        c.style.transform = `translate(${dx}px, ${dy}px)`;
        c.getBoundingClientRect();
        c.style.transition = '';
        c.style.transform = '';
      }
    primeira = false;
    for (const b of root.querySelectorAll<HTMLButtonElement>('[data-preset]')) b.setAttribute('aria-pressed', String(b.dataset.preset === E.preset));
    restaurar.disabled = !E.livres[variante()];
    apBtn.setAttribute('aria-pressed', String(opts.estacao.aberta()));
    const {cw, ch} = celula(a);
    Object.assign(grade.style, {left: `${a.x - 1}px`, top: `${a.y - 1}px`, width: `${a.w + 2}px`, height: `${a.h + 2}px`, backgroundSize: `${cw}px ${ch}px`});
    pal = palco(L, a, j);
    // as notas do palco: o tour em cima; a vista embaixo, no maior vão livre da faixa de baixo (um cartão pode
    // entrar no palco por baixo, como a mola no arranjo ESTUDO). Num vão estreito demais, a nota da vista sai.
    Object.assign(R('tour').style, {left: `${pal.cx}px`, top: `${pal.topo + 4}px`});
    const faixa = {y0: pal.baixo - 96, y1: pal.baixo - 6};
    const vaos: [number, number][] = [[pal.esq + 8, pal.dir - 8]];
    for (const o of obst) {
      if (o.y >= faixa.y1 || o.y + o.h <= faixa.y0) continue;
      const [a0, a1] = [o.x - 10, o.x + o.w + 10];
      for (let i = vaos.length - 1; i >= 0; i--) {
        const [v0, v1] = vaos[i];
        if (a1 <= v0 || a0 >= v1) continue;
        vaos.splice(i, 1, ...([[v0, a0], [a1, v1]] as [number, number][]).filter(([x0, x1]) => x1 - x0 > 40));
      }
    }
    const [g0, g1] = vaos.sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[0] ?? [pal.esq + 8, pal.dir - 8];
    Object.assign(R('vistaNota').style, {left: `${g0 + 6}px`, top: `${pal.baixo - 52}px`, maxWidth: `${g1 - g0 - 6}px`, display: g1 - g0 < 200 ? 'none' : ''});
    medirNota();
    pvChave = '';
    opts.mudou();
  };
  const arrastar = (card: HTMLElement, e: PointerEvent, modo: 'mover' | 'redim') => {
    e.preventDefault();
    const id = card.dataset.id as Cartao;
    const L = structuredClone(arranjo());
    const v = L[id];
    const a = areaAgora();
    const {cw, ch} = celula(a);
    const r0 = card.getBoundingClientRect();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const alvo = [...v] as Vaga;
    card.classList.add('arrasto');
    card.style.zIndex = String(++zTopo);
    grade.classList.add('on');
    try {
      card.setPointerCapture(e.pointerId);
    } catch {
      // o ponteiro já saiu: o arrasto segue pelos eventos do cartão
    }
    const mover = (ev: PointerEvent) => {
      const dx = ev.clientX - x0;
      const dy = ev.clientY - y0;
      if (modo === 'mover') {
        card.style.left = `${r0.left + dx}px`;
        card.style.top = `${r0.top + dy}px`;
        alvo[0] = clamp(Math.round((r0.left + dx - a.x) / cw), 0, G.cols - v[2]);
        alvo[1] = clamp(Math.round((r0.top + dy - a.y) / ch), 0, G.rows - (v[4] ? 1 : v[3]));
      } else {
        const nw = Math.max(r0.width + dx, MIN[id][0] * cw - G.gap);
        const nh = Math.max(r0.height + dy, MIN[id][1] * ch - G.gap);
        card.style.width = `${nw}px`;
        card.style.height = `${nh}px`;
        alvo[2] = clamp(Math.round((nw + G.gap) / cw), MIN[id][0], G.cols - v[0]);
        alvo[3] = clamp(Math.round((nh + G.gap) / ch), MIN[id][1], G.rows - v[1]);
        pvChave = '';
      }
      const B = caixa(alvo, a, janela());
      Object.assign(sombra.style, {display: 'block', left: `${B.x}px`, top: `${B.y}px`, width: `${B.w}px`, height: `${B.h}px`});
    };
    const soltar = () => {
      card.removeEventListener('pointermove', mover);
      card.classList.remove('arrasto');
      grade.classList.remove('on');
      sombra.style.display = 'none';
      L[id] = alvo;
      E.livres[variante()] = L;
      guardar();
      aplicar();
    };
    card.addEventListener('pointermove', mover);
    card.addEventListener('pointerup', soltar, {once: true});
    card.addEventListener('pointercancel', soltar, {once: true});
  };
  for (const c of cards) {
    c.querySelector('.card-h')?.addEventListener('pointerdown', (e) => {
      const ev = e as PointerEvent;
      if (ev.button !== 0 || (ev.target as Element).closest('button,a')) return;
      arrastar(c, ev, 'mover');
    });
    c.querySelector('.rz')?.addEventListener('pointerdown', (e) => {
      const ev = e as PointerEvent;
      if (ev.button !== 0) return;
      ev.stopPropagation();
      arrastar(c, ev, 'redim');
    });
    c.querySelector('[data-dobrar]')?.addEventListener('click', () => {
      const L = structuredClone(arranjo());
      const v = L[c.dataset.id as Cartao];
      v[4] = v[4] ? 0 : 1;
      c.style.zIndex = String(++zTopo);
      E.livres[variante()] = L;
      guardar();
      aplicar();
    });
  }
  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-preset]'))
    b.addEventListener('click', () => {
      E.preset = b.dataset.preset as Preset;
      guardar();
      opts.estacao.abrir(ARRANJOS[E.preset].estacao, true);
      aplicar();
    });
  restaurar.addEventListener('click', () => {
    delete E.livres[variante()];
    guardar();
    aplicar();
  });
  apBtn.addEventListener('click', () => opts.estacao.alternar());
  R('tour').addEventListener('click', () => opts.tour());
  // os controles deslizantes: o valor vai para o simulador ao arrastar; o quadro os acompanha quando o tour mexe
  const pintar = (k: 'peep' | 'age') => {
    const el = sliders[k];
    el.style.setProperty('--p', `${((Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min))) * 100}%`);
    sliderOut[k].textContent = el.value;
  };
  for (const k of ['peep', 'age'] as const)
    sliders[k].addEventListener('input', () => {
      opts.mexeu();
      opts.ajustar(k, Number(sliders[k].value));
      pintar(k);
    });

  // ------------------------------------------------------------ desenhos
  const tk = () => TAMANHOS[tam].k;
  const T = (x: number, y: number, s: string, fill = 'var(--mute)', extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="JetBrains Mono" font-size="${(10.5 * tk()).toFixed(1)}" font-weight="600" letter-spacing=".2" fill="${fill}" ${extra}>${s}</text>`;
  const tamanho = (el: Element): [number, number] => {
    const r = el.getBoundingClientRect();
    return [r.width, r.height];
  };
  // a coluna de volumes: VR, VRE e CI em faixas; CPT, CI, CRF, VRE, CC e VR rotulados sem se sobrepor
  const desenharColuna = (m: Reading) => {
    const el = R<SVGSVGElement>('coluna');
    const [W, H] = tamanho(el);
    if (W < 60 || H < 40) return;
    const p = m.p;
    const top = 8;
    const bot = H - 8;
    const Y = (v: number) => bot - (v / p.TLC) * (bot - top);
    const x0 = 10;
    const bw = 30;
    let h = `<rect x="${x0}" y="${Y(p.RV)}" width="${bw}" height="${bot - Y(p.RV)}" fill="#e2d6c4"/>`;
    h += `<rect x="${x0}" y="${Y(m.CRF)}" width="${bw}" height="${Math.max(0, Y(p.RV) - Y(m.CRF))}" fill="rgba(60,121,168,.22)"/>`;
    h += `<rect x="${x0}" y="${top}" width="${bw}" height="${Math.max(0, Y(m.CRF) - top)}" fill="rgba(227,86,42,.13)"/>`;
    h += `<rect x="${x0}" y="${top}" width="${bw}" height="${bot - top}" fill="none" stroke="rgba(110,84,52,.35)"/>`;
    const passo = 14 * tk();
    const folga = bot - top >= 110 * tk();
    const rot = (
      [
        [p.TLC, `CPT ${f2(p.TLC)}`, 'var(--ink)'],
        folga && [(m.CRF + p.TLC) / 2, `CI ${f2(m.IC)}`, 'var(--mute)'],
        [m.CRF, `CRF ${f2(m.CRF)}`, 'var(--orT)'],
        folga && [(m.CRF + p.RV) / 2, `VRE ${f2(m.ERV)}`, 'var(--mute)'],
        [m.CC, `CC ${f2(m.CC)}`, 'var(--blueT)'],
        [p.RV, `VR ${f2(p.RV)}`, 'var(--ink)'],
      ].filter(Boolean) as [number, string, string][]
    )
      .map(([v, s, c]) => ({y: Y(v), s, c}))
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < rot.length; i++) rot[i].y = Math.max(rot[i].y, rot[i - 1].y + passo);
    const deslo = Math.max(0, rot[rot.length - 1].y - (H - 4));
    if (rot[0].y - deslo < 8) rot.forEach((r, i) => (r.y = 8 + deslo + i * ((H - 12) / Math.max(1, rot.length - 1)) * 0.98));
    for (const r of rot) h += T(x0 + bw + 16, r.y - deslo + 4, r.s, r.c);
    h += `<line x1="${x0}" x2="${x0 + bw + 10}" y1="${Y(m.CRF)}" y2="${Y(m.CRF)}" stroke="var(--or)" stroke-dasharray="3 2"/>`;
    h += `<line x1="${x0}" x2="${x0 + bw + 10}" y1="${Y(m.CC)}" y2="${Y(m.CC)}" stroke="var(--blue)" stroke-dasharray="2 2"/>`;
    const yv = Y(m.V);
    h += `<line x1="${x0 - 2}" x2="${x0 + bw + 2}" y1="${yv}" y2="${yv}" stroke="var(--ink)" stroke-width="2"/><path d="M${x0 - 2} ${yv}l-6 -4.5v9z" fill="var(--or)"/>`;
    // o volume agora, à direita dos rótulos, quando cabe
    const xr = Math.min(W - 70 * tk(), x0 + bw + 130 * tk());
    if (xr > x0 + bw + 112 * tk()) h += T(xr, top + 10, 'V AGORA') + `<text x="${xr}" y="${top + 30 * tk()}" font-family="JetBrains Mono" font-size="${17 * tk()}" font-weight="600" fill="var(--ink)">${f2(m.V)}<tspan font-size="${10 * tk()}" fill="var(--mute)"> L</tspan></text>`;
    el.innerHTML = h;
  };
  // o espirograma: os últimos 20 s, com a CRF à esquerda e a CC à direita (os dois rótulos não se encontram, DT-05).
  // A escala acompanha o traço, a CRF e a CC, com pelo menos 1,2 L de altura e sem saltos: num cartão baixo, uma
  // respiração de 0,5 L numa escala de 0 à CPT teria 2 px. Na manobra, ela se abre até a CPT e o VR.
  const esp = {lo: NaN, hi: NaN};
  const desenharEspiro = (m: Reading) => {
    const cv = R<HTMLCanvasElement>('espiro');
    const r = cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const d = devicePixelRatio || 1;
    if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) {
      cv.width = Math.round(r.width * d);
      cv.height = Math.round(r.height * d);
    }
    const c = cv.getContext('2d') as CanvasRenderingContext2D;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, r.width, r.height);
    const tr = m.trace;
    const N = tr.length;
    let lo = Math.min(m.CRF, m.CC);
    let hi = Math.max(m.CRF, m.CC);
    for (let i = 0; i < N; i++) {
      const v = tr[i];
      if (!v) continue;
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const meio = (lo + hi) / 2;
    const meia = Math.max(0.6, (hi - lo) / 2 + 0.12);
    const [alvoLo, alvoHi] = [Math.max(0, meio - meia), meio + meia];
    if (Number.isNaN(esp.lo)) Object.assign(esp, {lo: alvoLo, hi: alvoHi});
    esp.lo += (alvoLo - esp.lo) * 0.12;
    esp.hi += (alvoHi - esp.hi) * 0.12;
    const Y = (v: number) => r.height - 3 - ((v - esp.lo) / (esp.hi - esp.lo)) * (r.height - 6);
    const linha = (v: number, cor: string, dash: number[]) => {
      c.strokeStyle = cor;
      c.setLineDash(dash);
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, Y(v));
      c.lineTo(r.width, Y(v));
      c.stroke();
    };
    linha(m.p.RV, 'rgba(110,84,52,.22)', [3, 3]);
    linha(m.CRF, 'rgba(227,86,42,.55)', [4, 3]);
    linha(m.CC, 'rgba(60,121,168,.55)', [2, 3]);
    c.setLineDash([]);
    // cada rótulo vai do lado de fora do par CRF–CC e volta para dentro quando a borda do quadro o cortaria
    const fs = 10.5 * tk();
    const rotulo = (txt: string, v: number, acima: boolean) => {
      const y = Y(v);
      const cima = acima ? y - 3 >= fs : y + fs + 2 > r.height - 1;
      c.fillText(txt, c.textAlign === 'left' ? 2 : r.width - 2, cima ? y - 3 : y + fs + 1);
    };
    c.font = `600 ${fs.toFixed(1)}px "JetBrains Mono"`;
    c.fillStyle = C.orT;
    c.textAlign = 'left';
    rotulo('CRF', m.CRF, m.CRF >= m.CC);
    c.fillStyle = C.blueT;
    c.textAlign = 'right';
    rotulo('CC', m.CC, m.CC > m.CRF);
    c.strokeStyle = C.ink;
    c.lineWidth = 1.5;
    c.lineJoin = 'round';
    c.beginPath();
    let first = true;
    for (let i = 0; i < N; i++) {
      const v = tr[(m.ti + i) % N];
      if (!v) continue;
      const x = (i / (N - 1)) * r.width;
      if (first) c.moveTo(x, Y(v));
      else c.lineTo(x, Y(v));
      first = false;
    }
    c.stroke();
  };
  // a curva P–V: o fundo (eixos, curvas, VR, CPT, CRF, CC, PEEP) só se refaz quando muda; o ponto e o rastro, a cada quadro
  let pvChave = '';
  let pvX = (v: number) => v;
  let pvY = (P: number) => P;
  const rastro: Point[] = [];
  const desenharPV = (m: Reading, peep: number) => {
    const el = R<SVGSVGElement>('pv');
    const [W, H] = tamanho(el);
    if (W < 160 || H < 70) return;
    const p = m.p;
    const k = tk();
    const ml = 40 * k;
    const mr = 22;
    const mt = 16 * k;
    const mb = 22 * k;
    const chave = [m.key, p.TLC, p.RV, p.CL, p.Ccw, p.V0cw, peep, m.CRF.toFixed(3), m.CC.toFixed(3), W, H, k].join('|');
    if (chave !== pvChave) {
      pvChave = chave;
      const X = (v: number) => ml + (v / 8) * (W - ml - mr);
      const P0 = -30;
      const P1 = 50;
      const Y = (P: number) => mt + ((P1 - P) / (P1 - P0)) * (H - mt - mb);
      pvX = X;
      pvY = Y;
      let h = '';
      for (let P = P0; P < P1; P += 10) h += `<line x1="${ml}" x2="${W - mr}" y1="${Y(P)}" y2="${Y(P)}" stroke="${P === 0 ? 'rgba(42,37,33,.45)' : 'rgba(110,84,52,.12)'}"/>` + T(ml - 6, Y(P) + 3, `${P > 0 ? '+' : ''}${f0(P)}`, 'var(--mute)', 'text-anchor="end"');
      for (let v = 0; v <= 8; v++) h += `<line x1="${X(v)}" x2="${X(v)}" y1="${mt}" y2="${H - mb}" stroke="rgba(110,84,52,.07)"/>` + T(X(v), H - mb + 13 * k, `${v}`, 'var(--mute)', 'text-anchor="middle"');
      h += T(W - 2, H - mb + 13 * k, 'L', 'var(--mute)', 'text-anchor="end"') + T(2, mt - 3, 'cmH₂O');
      h += `<clipPath id="crf-pvclip"><rect x="${ml}" y="${mt}" width="${W - ml - mr}" height="${H - mt - mb}"/></clipPath>`;
      h += `<rect x="${X(0)}" y="${mt}" width="${X(p.RV) - X(0)}" height="${H - mt - mb}" fill="rgba(110,84,52,.06)"/>` + T(X(p.RV / 2), mt + 10 * k, 'VR', 'var(--mute)', 'text-anchor="middle"');
      h += `<line x1="${X(p.TLC)}" x2="${X(p.TLC)}" y1="${mt}" y2="${H - mb}" stroke="rgba(42,37,33,.3)"/>` + T(X(p.TLC) + 4, mt + 10 * k, 'CPT', 'var(--ink)');
      const curva = (fn: (v: number) => number) => {
        let d = '';
        for (let i = 0; i <= 90; i++) {
          const v = p.RV + ((p.TLC - p.RV) * i) / 90;
          d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(clamp(fn(v), P0 - 20, P1 + 20)).toFixed(1)}`;
        }
        return d;
      };
      h += `<g clip-path="url(#crf-pvclip)"><path d="${curva((v) => PL(p, v))}" fill="none" stroke="var(--red)" stroke-width="1.6" stroke-dasharray="5 3"/>`;
      h += `<path d="${curva((v) => Pcw(p, v))}" fill="none" stroke="var(--blue)" stroke-width="1.6" stroke-dasharray="5 3"/>`;
      h += `<path d="${curva((v) => Prs(p, v))}" fill="none" stroke="var(--ink)" stroke-width="2.6"/></g>`;
      const em = (f: number) => p.RV + f * (p.TLC - p.RV);
      const vPL = em(0.5);
      const vPrs = em(0.74);
      const vPcw = em(0.84);
      h += T(X(vPL) + 6, Y(PL(p, vPL)) + 15 * k, 'PL pulmão', 'var(--red)');
      h += T(X(vPrs) - 6, Y(Prs(p, vPrs)) - 8, 'Prs sistema', 'var(--ink)', 'text-anchor="end"');
      h += T(X(vPcw) + 6, Y(Pcw(p, vPcw)) + 15 * k, 'Pcw caixa', 'var(--blueT)');
      if (peep > 0.1) h += `<line x1="${ml}" x2="${W - mr}" y1="${Y(peep)}" y2="${Y(peep)}" stroke="var(--or)" stroke-dasharray="2 3"/>` + T(W - mr - 4, Y(peep) - 4, `PEEP ${f0(peep)}`, 'var(--orT)', 'text-anchor="end"');
      h += `<line x1="${X(m.CRF)}" x2="${X(m.CRF)}" y1="${mt}" y2="${H - mb}" stroke="var(--or)" stroke-dasharray="4 3"/>` + T(X(m.CRF) + 4, H - mb - 6, `CRF ${f2(m.CRF)}`, 'var(--orT)');
      h += `<line x1="${X(m.CC)}" x2="${X(m.CC)}" y1="${H - mb - 26 * k}" y2="${H - mb}" stroke="var(--blue)" stroke-dasharray="2 2"/>` + T(X(m.CC) - 4, H - mb - 16 * k, `CC ${f2(m.CC)}`, 'var(--blueT)', 'text-anchor="end"');
      h += '<g data-r="pvRastro"></g><circle data-r="pvPt" r="5" fill="var(--or)" stroke="#fff" stroke-width="1.6"/>';
      el.innerHTML = h;
      rastro.length = 0;
    }
    const x = pvX(m.V);
    const y = pvY(clamp(m.Prs, -30, 50));
    rastro.push([x, y]);
    if (rastro.length > 42) rastro.shift();
    let r = '';
    for (let i = 0; i < rastro.length - 1; i += 2) r += `<circle cx="${rastro[i][0].toFixed(1)}" cy="${rastro[i][1].toFixed(1)}" r="${(1 + (2.6 * i) / rastro.length).toFixed(2)}" fill="var(--or)" opacity="${((0.5 * i) / rastro.length).toFixed(2)}"/>`;
    (el.querySelector('[data-r="pvRastro"]') as SVGGElement).innerHTML = r;
    const pt = el.querySelector('[data-r="pvPt"]') as SVGCircleElement;
    pt.setAttribute('cx', x.toFixed(1));
    pt.setAttribute('cy', y.toFixed(1));
  };
  // a mola dupla: o pulmão (comprimido, quer encolher) e a caixa (esticada, quer abrir), presos pela pleura
  const desenharMola = (m: Reading) => {
    const el = R<SVGSVGElement>('mola');
    const [W, H] = tamanho(el);
    if (W < 80 || H < 30) return;
    const p = m.p;
    const xa = 4;
    const xb = W - 4;
    const y0 = 18 * tk();
    const y1 = Math.max(y0 + 24, H - 18 * tk());
    const lo = xa + 0.18 * (xb - xa);
    const hi = xa + 0.82 * (xb - xa);
    const pos = (v: number) => lo + (hi - lo) * clamp((v - p.RV) / (p.TLC - p.RV), 0, 1);
    const xP = pos(m.V);
    const xF = pos(m.CRF);
    const amp = clamp((y1 - y0) * 0.14, 4, 10);
    const ya = y0 + (y1 - y0) * 0.33;
    const yb = y0 + (y1 - y0) * 0.69;
    const mola = (a: number, b: number, y: number, n: number) => {
      let d = `M${a.toFixed(1)} ${y.toFixed(1)}`;
      const st = (b - a) / (n * 2);
      for (let i = 0; i < n * 2; i++) d += ` L${(a + st * (i + 0.5)).toFixed(1)} ${(y + (i % 2 ? -amp : amp)).toFixed(1)}`;
      return `${d} L${b.toFixed(1)} ${y.toFixed(1)}`;
    };
    const voltas = Math.round(clamp((xb - xa) / 34, 5, 9));
    let h = `<rect x="${xa}" y="${y0}" width="7" height="${y1 - y0}" rx="2" fill="var(--ink)"/><rect x="${xb - 7}" y="${y0}" width="7" height="${y1 - y0}" rx="2" fill="var(--ink)"/>`;
    h += `<path d="${mola(xa + 7, xP - 5, ya, voltas)}" fill="none" stroke="var(--red)" stroke-width="2.2" stroke-linejoin="round"/>`;
    h += `<path d="${mola(xP + 5, xb - 7, yb, voltas)}" fill="none" stroke="var(--blue)" stroke-width="2.2" stroke-linejoin="round"/>`;
    h += `<rect x="${(xP - 5).toFixed(1)}" y="${y0 + 2}" width="10" height="${y1 - y0 - 4}" rx="2" fill="var(--or)"/>`;
    h += T(clamp(xP, xa + 30, xb - 30), y0 - 6, 'PLEURA', 'var(--orT)', 'text-anchor="middle"');
    h += `<line x1="${xF.toFixed(1)}" x2="${xF.toFixed(1)}" y1="${y1 + 2}" y2="${y1 + 8}" stroke="var(--or)" stroke-width="1.6"/>` + T(xF, H - 1, 'CRF', 'var(--orT)', 'text-anchor="middle"');
    el.innerHTML = h;
    const est = m.V > m.CRF + 0.02 ? 'ACIMA DA CRF' : m.V < m.CRF - 0.02 ? 'ABAIXO DA CRF' : 'NO EQUILÍBRIO';
    const e1 = R('molaEst');
    if (e1.textContent !== est) e1.textContent = est;
    const ppl = un(`Ppl ${f1(m.Ppl)}`, 'cmH₂O');
    const e2 = R('molaPpl');
    if (e2.innerHTML !== ppl) e2.innerHTML = ppl;
  };

  // ------------------------------------------------------------ números, quatro vezes por segundo
  const setK = (k: string, html: string) => {
    for (const el of root.querySelectorAll<HTMLElement>(`[data-k="${k}"]`)) if (el.innerHTML !== html) el.innerHTML = html;
  };
  const setT = (el: HTMLElement, s: string) => {
    if (el.textContent !== s) el.textContent = s;
  };
  const marcar = (k: ButtonKey, on: boolean) => {
    const v = String(on);
    if (btn[k].getAttribute('aria-pressed') !== v) btn[k].setAttribute('aria-pressed', v);
  };
  const NOTA_VISTA: Record<Vista, string> = {
    geral: 'VISTA ANTERIOR OBLÍQUA<br>A PESSOA OLHA PARA VOCÊ',
    frente: 'VISTA ANTERIOR<br>A PESSOA OLHA PARA VOCÊ',
    lado: 'VISTA LATERAL ESQUERDA<br>A PESSOA OLHA PARA A ESQUERDA',
    baixo: 'VISTA INFERIOR OBLÍQUA<br>O DIAFRAGMA VISTO DE BAIXO',
  };
  let arranjada: Tela | null = null;
  const numeros = (s: ConsoleState) => {
    const {m} = s;
    const p = m.p;
    setT(R('fase'), (m.phaseName.charAt(0) + m.phaseName.slice(1).toLowerCase()).replace(/\bcrf\b/, 'CRF'));
    setT(R('faseSub'), `${CASO_LABEL[s.caso]} · ${SCEN_LABEL[m.key]}${s.peep > 0.1 ? ` · PEEP ${f0(s.peep)}` : ''}`);
    setK('fr', un(f0(p.RR), 'rpm'));
    setK('vt', m.VTreal == null ? '—' : un(f2(m.VTreal), 'L'));
    setK('tau', un(f2(m.tau), 's'));
    setK('autop', m.autoPeep == null ? '—' : un(f1(m.autoPeep), 'cmH₂O'));
    setK('crs', un(f0(m.Crs * 1000), 'mL/cmH₂O'));
    setK('r', un(f1(p.R), 'cmH₂O/L/s'));
    const gv = [m.PAO2, m.PACO2, m.SaO2 * 100, m.closed * 100];
    GAS.forEach((g, i) => {
      const u = $(`[data-g="${i}"]`);
      u.style.width = `${clamp((gv[i] - g[2]) / (g[3] - g[2]), 0, 1) * 100}%`;
      u.style.background = i === 2 ? (m.SaO2 < 0.9 ? C.red : C.green) : i === 3 ? C.blue : C.or;
      const t = un(i === 2 ? f1(gv[i]) : f0(gv[i]), g[1]);
      const b = $(`[data-gv="${i}"]`);
      if (b.innerHTML !== t) b.innerHTML = t;
    });
    setK('o2crf', un(f0(m.FA * m.V * 1000), 'mL'));
    setK('vo2', un(f0(p.VO2), 'mL/min'));
    setK('fio2', s.preox ? '1,00' : '0,21');
    setK('pvV', un(f2(m.V), 'L'));
    setK('pvCRF', un(f2(m.CRF), 'L'));
    setK('pvPrs', un(sinal(m.Prs, 1), 'cmH₂O'));
    setK('pvCrs', un(f0(m.Crs * 1000), 'mL/cmH₂O'));
    setK('pvPL', un(f1(m.PL), 'cmH₂O'));
    setK('pvPcw', un(sinal(m.Pcw, 1), 'cmH₂O'));
    if (R('notaT').textContent !== p.sub) {
      R('notaT').textContent = p.sub;
      R('notaB').textContent = p.note;
    }
  };
  let ultNum = -1;
  let quadroN = 0;

  return {
    btn,
    /** o centro de um botão na janela; com o cartão dobrado ou o botão escondido, o cabeçalho do cartão */
    spot(k: ButtonKey): Point {
      const b = btn[k];
      const r = b.getBoundingClientRect();
      if (b.offsetParent !== null && r.width > 0 && !b.closest('.dobra')) return [r.left + r.width / 2, r.top + r.height / 2];
      const h = b.closest('.card')?.querySelector('.card-h')?.getBoundingClientRect();
      return h ? [h.left + h.width / 2, h.top + h.height / 2] : [-99, -99];
    },
    /** o botão de um controle deslizante no valor u (0 a 1), na janela */
    sliderKnob(k: SliderKey, u: number): Point {
      if (k === 'fc') return [-99, -99];
      const el = sliders[k];
      const r = el.getBoundingClientRect();
      if (!r.width || el.closest('.dobra')) return this.spot('cv');
      return [r.left + 8 + u * (r.width - 16), r.top + r.height / 2];
    },
    palco: () => pal,
    aplicar,
    iniciar() {
      aplicarTam();
      aplicar();
    },
    update(s: ConsoleState) {
      const {m} = s;
      quadroN++;
      // estado: a fase pela cor
      R('chip').style.background = m.phaseName.startsWith('INSPIRA') ? C.or : m.phaseName.startsWith('EXPIRA') ? C.blue : m.phaseName === 'APNEIA' ? C.red : C.green;
      desenharPV(m, s.peep);
      desenharMola(m);
      if (quadroN % 2 === 0) {
        desenharColuna(m);
        desenharEspiro(m);
      }
      if (s.t - ultNum > 0.25 || s.t < ultNum) {
        ultNum = s.t;
        numeros(s);
      }
      // botões
      for (const k of SCEN_KEYS) marcar(k, m.key === k);
      for (const k of CASO_KEYS) marcar(k, s.caso === k);
      marcar('cv', s.mode === 'vc');
      marcar('preox', s.preox);
      marcar('surf', s.surf);
      for (const k of TELAS) marcar(k, s.tela === k);
      for (const k of VISTAS) {
        marcar(k, s.vista === k);
        btn[k].disabled = s.tela === 'alveolo';
      }
      for (const k of DISPLAY) marcar(k, !!s.display[k]);
      if (arranjada !== s.tela) {
        arranjada = s.tela;
        for (const k of new Set(Object.values(NESTA).flat())) btn[k].hidden = !NESTA[s.tela].includes(k);
      }
      // os controles deslizantes acompanham o simulador, menos o que está sob o dedo
      const vals = {peep: Math.round(s.peep), age: Math.round(s.age)};
      for (const k of ['peep', 'age'] as const)
        if (document.activeElement !== sliders[k] && Number(sliders[k].value) !== vals[k]) {
          sliders[k].value = String(vals[k]);
          pintar(k);
        } else if (!sliderOut[k].textContent) pintar(k);
      // o palco: o tour, o órgão escolhido e a nota da vista
      const tour = R('tour');
      if (tour.classList.contains('on') !== s.tour || !tour.firstChild) {
        tour.classList.toggle('on', s.tour);
        tour.innerHTML = s.tour ? '<i></i>TOUR AUTOMÁTICO · CLIQUE PARA ASSUMIR' : '▶ RETOMAR O TOUR';
      }
      const orgaos = s.tela !== 'alveolo';
      R('orgao').hidden = !orgaos;
      if (orgaos) {
        btn.isolar.disabled = !s.escolhido;
        btn.ocultar.disabled = !s.escolhido;
        btn.tudo.disabled = !s.isolando;
        const esc = s.escolhido ? `ESCOLHIDO · <b>${s.escolhido}</b>` : 'CLIQUE NUM ÓRGÃO NO 3D';
        if (R('escolha').innerHTML !== esc) R('escolha').innerHTML = esc;
      }
      const nv = s.tela === 'alveolo' ? 'ÁCINO AMPLIADO<br>ESCALA DIDÁTICA' : NOTA_VISTA[s.vista];
      if (R('vistaNota').innerHTML !== nv) {
        R('vistaNota').innerHTML = nv;
        medirNota();
      }
      // rótulos: a caixa do texto se prende ao lado dela do palco, em px da janela; a letra cresce com o seletor.
      // Em cada lado, as caixas descem em ordem até não tocarem umas nas outras, nos cartões que entram no palco
      // nem na nota da vista; se passarem da base, sobem de baixo para cima. Se ainda assim não couberem, aquele lado
      // mostra só os nomes. A altura de cada caixa é medida uma vez por texto e largura.
      let lh = '';
      let ch = '';
      const w = Math.round(clamp((pal.dir - pal.esq - 240) / 2, 110, 190));
      const k = tk();
      const lim = {topo: pal.topo + 34, baixo: pal.baixo - 60};
      for (const lado of ['esq', 'dir'] as const) {
        const lx = lado === 'esq' ? pal.esq + 14 : pal.dir - 14 - w;
        const obs = [...obst, notaVista].filter((o) => o.w > 0 && o.x < lx + w + 6 && lx - 6 < o.x + o.w);
        const bate = (y: number, h: number) => obs.find((o) => y < o.y + o.h + 6 && o.y - 6 < y + h);
        const vis = s.callouts.filter((c) => c.lado === lado && c.o >= 0.02 && c.at);
        const arrumar = (comSub: boolean) => {
          const col = vis.map((c) => ({c, y: lim.topo + c.f * (lim.baixo - lim.topo - 40), h: altura(c.name, comSub ? c.sub : '', w)})).sort((a, b) => a.y - b.y);
          let fundo = lim.topo - 10;
          for (const x of col) {
            let y = Math.max(x.y, fundo + 10);
            for (let n = 0, o = bate(y, x.h); o && n < 8; n++, o = bate(y, x.h)) y = o.y + o.h + 6;
            x.y = y;
            fundo = y + x.h;
          }
          if (fundo > lim.baixo) {
            let teto = lim.baixo + 10;
            for (const x of [...col].reverse()) {
              let y = Math.min(x.y, teto - 10 - x.h);
              for (let n = 0, o = bate(y, x.h); o && n < 8; n++, o = bate(y, x.h)) y = o.y - 6 - x.h;
              x.y = y;
              teto = y;
            }
          }
          const cabe = col.every((x, i) => x.y >= lim.topo - 1 && !bate(x.y, x.h) && (i === 0 || x.y >= col[i - 1].y + col[i - 1].h + 4));
          return {col, cabe};
        };
        let r = arrumar(true);
        const comSub = r.cabe;
        if (!comSub) r = arrumar(false);
        for (const {c, y} of r.col) {
          const [ax, ay] = c.at as Point;
          const ex = lado === 'esq' ? lx + w + 6 : lx - 6;
          const o = c.o.toFixed(2);
          lh += `<polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${ex.toFixed(1)},${(y + 7 * k).toFixed(1)}" fill="none" stroke="${C.or}" stroke-width=".9" opacity="${o}"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.4" fill="${C.or}" opacity="${o}"/>`;
          ch += `<div class="call" style="left:${lx.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w}px;opacity:${o}"><b><i></i>${c.name}</b>${comSub && c.sub ? `<span>${c.sub}</span>` : ''}</div>`;
        }
      }
      R('guias').innerHTML = lh;
      R('caixas').innerHTML = ch;
      // o cursor do tour
      const c = s.cursor;
      cur.style.display = c.x < 0 ? 'none' : 'block';
      cur.style.transform = `translate(${(c.x - 3).toFixed(2)}px, ${(c.y - 2).toFixed(2)}px) scale(${c.press ? 0.88 : 1})`;
      ring.style.left = `${c.ringX}px`;
      ring.style.top = `${c.ringY}px`;
      ring.style.opacity = String(c.ring * 0.85);
      ring.style.transform = `scale(${(0.35 + 0.9 * (1 - c.ring)).toFixed(3)})`;
    },
  };
}
