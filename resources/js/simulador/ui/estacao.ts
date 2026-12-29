// A estação de aparelhos (ADR-009 D-144 a D-148): sete abas, cada uma com o que o aparelho real mostraria. Na fileira
// de cima, a beira do leito (ventilador, balão esofágico, monitor, gasometria); na de baixo, o laboratório
// (espirometria, pletismografia) e o que só o modelo tem. As telas de aparelho são escuras e as ondas varrem como
// num monitor; os laudos saem em papel. O que o aparelho não mede naquela situação aparece vazio, com o motivo.
// Os números vêm de aparelhos.ts, que é puro e tem teste. Ler a estação não assume o tour.
import {ABA_LABEL, ABA_LAB, ABAS, casoTexto, cenarioTexto, chaveDe, COMO_SE_MEDE, laudoEspiro, laudoPleto, leituras, linhasAparelhos, textoAparelhos, type Aba, type EstadoAparelhos, type Leitor, type LinhaLaudo, type VU} from './aparelhos.ts';
import {fmt, rem} from './console.ts';
import {ecg, pulso} from './ecg.ts';
import {larguraEstacao} from './grade.ts';
import {comoTexto, linhas} from './tabela.ts';

const CHAVE = 'ventra-crf.aparelhos';
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const f0 = (x: number) => fmt(x, 0);
const f1 = (x: number) => fmt(x, 1);
const un = (v: string, u: string) => (v === '—' || !u ? v : `${v}<small>${u}</small>`);

// As telas de aparelho são escuras, como as de verdade, e as cores das ondas seguem o costume dos monitores
// (pressão em âmbar, fluxo em verde, volume em azul, ECG em verde, pletismografia em ciano). A letra das telas e das
// abas não cresce com o seletor: é a de um aparelho. A do papel e das notas cresce (ADR-009 D-147).
const CSS = `
.est{--scr:#0c1113;--bezel:#262c2f;--st:#e6edef;--sm:#8d9da3;--amber:#f2bf4c;--flow:#46d49b;--vol:#83a9ff;--pes:#ff8fa8;--pl:#e9eef0;--ecg:#4be08a;--spo2:#45d2f2;--resp:#f4d35e;
  position:fixed;top:64px;right:16px;bottom:26px;border-radius:20px;z-index:20;display:flex;flex-direction:column;overflow:hidden;font-family:var(--sans);color:var(--ink);-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;pointer-events:auto}
.est.rec > :not(.alca){display:none}
.est .alca{display:none}
.est.rec .alca{flex:1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px 0;border:0;background:none;cursor:pointer;font:700 11px var(--mono);letter-spacing:1.2px;color:var(--ink)}
.est .alca:hover{background:rgba(255,255,255,.45)}
.est .alca span{writing-mode:vertical-rl}
.est-h{flex:none;height:46px;display:flex;align-items:center;gap:9px;padding:0 8px 0 16px}
.est-h h2{margin:0;flex:1;font:700 11.5px var(--mono);letter-spacing:.9px}
.abas{flex:none;display:grid;grid-template-columns:repeat(12,1fr);gap:6px;padding:0 12px 12px}
.aba{grid-column:span 3;height:48px;border-radius:9px;border:1px solid rgba(110,84,52,.18);background:rgba(255,253,249,.7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0 4px;font:700 10.5px var(--mono);letter-spacing:.2px;cursor:pointer;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.aba.l2{grid-column:span 4}
.aba:hover{background:#fff}
.aba[aria-selected=true]{background:var(--ink);border-color:var(--ink);color:#fff}
.aba svg{flex:none;opacity:.85}
.est-corpo{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 12px 6px;overscroll-behavior:contain}
.est-pe{flex:none;max-height:30%;overflow:auto;padding:11px 16px 14px;border-top:1px solid var(--line);font:400 ${rem(11.5)}/1.5 var(--sans);color:#463d33}
.est-pe b{font:700 ${rem(10.5)} var(--mono);letter-spacing:.7px;color:var(--ink);display:block;margin-bottom:3px}
.painel[hidden]{display:none}
.tela{margin:8px 6px 14px;border-radius:13px;background:var(--scr);color:var(--st);padding:10px 10px 12px;box-shadow:0 0 0 1px #000,0 0 0 6px var(--bezel),0 0 0 7px rgba(255,255,255,.1),0 18px 32px -12px rgba(0,0,0,.6)}
.tela-st{display:flex;align-items:center;gap:8px;padding:0 2px 8px;border-bottom:1px solid rgba(255,255,255,.08);font:600 10.5px var(--mono);letter-spacing:.5px;color:var(--sm);white-space:nowrap;overflow:hidden}
.tela-st .modo{color:var(--st);background:rgba(255,255,255,.08);border-radius:4px;padding:2px 6px}
.tela-st .vivo{margin-left:auto;display:flex;align-items:center;gap:5px}
.tela-st .vivo i{width:6px;height:6px;border-radius:50%;background:var(--flow)}
.vent{display:grid;grid-template-columns:1fr 120px;gap:10px;margin-top:8px}
.mon{display:grid;grid-template-columns:1fr 104px;gap:10px;margin-top:8px}
.ondas{display:flex;flex-direction:column;gap:6px;min-width:0}
.onda{position:relative;height:clamp(58px,8.4vh,80px);border-radius:5px;background:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px) 0 0/100% 25%,rgba(255,255,255,.015)}
.mon .onda{height:clamp(62px,9vh,86px)}
.onda.alta{height:clamp(92px,13vh,120px)}
.onda.media{height:clamp(76px,10.5vh,98px)}
.onda canvas{position:absolute;inset:0;width:100%;height:100%}
.onda .z{position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(255,255,255,.14)}
.onda b{position:absolute;left:6px;top:4px;font:700 10.5px var(--mono);letter-spacing:.5px;z-index:1}
.onda small{position:absolute;right:6px;top:5px;font:500 10px var(--mono);color:var(--sm);z-index:1}
.nums{display:flex;flex-direction:column;gap:5px}
.n{border-radius:7px;background:rgba(255,255,255,.04);padding:5px 8px 6px;border:1px solid rgba(255,255,255,.04)}
.n span{display:block;font:600 10px var(--mono);letter-spacing:.4px;color:var(--sm);white-space:nowrap}
.n b{display:block;font:600 21px/1.08 var(--mono);color:var(--st);letter-spacing:-.3px;white-space:nowrap}
.n b small{font-size:10px;font-weight:500;color:var(--sm);margin-left:3px;letter-spacing:0}
.n.amb b{color:var(--amber)}.n.flo b{color:var(--flow)}.n.vol b{color:var(--vol)}.n.pes b{color:var(--pes)}
.n.ecg b{color:var(--ecg)}.n.spo b{color:var(--spo2)}.n.res b{color:var(--resp)}
.n.vaz b{color:#5b6a70}
.pausa{margin-top:10px;border-top:1px dashed rgba(255,255,255,.14);padding-top:8px}
.pausa > span{display:flex;align-items:center;gap:6px;font:700 10.5px var(--mono);letter-spacing:.5px;color:var(--sm)}
.pausa .g4{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-top:6px}
.pausa .g4.g2{grid-template-columns:1fr 1fr}
.pausa .g4 .n b{font-size:17px}
.pausa p{margin:7px 2px 0;font:500 10.5px/1.5 var(--mono);color:var(--sm);letter-spacing:.2px}
.pausa p em{font-style:normal;color:var(--st)}
.fc{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;margin:10px 2px 0;padding-top:9px;border-top:1px dashed rgba(255,255,255,.14);font:700 10.5px var(--mono);letter-spacing:.5px;color:var(--sm)}
.fc output{color:var(--ecg);min-width:58px;text-align:right}
.est .fc input[type=range]::-webkit-slider-runnable-track{background:linear-gradient(var(--ecg),var(--ecg)) 0/var(--p,0%) 100% no-repeat,#2a3438}
.est .fc input[type=range]::-webkit-slider-thumb{border-color:var(--ecg);background:var(--scr)}
.est .fc input[type=range]::-moz-range-track{background:#2a3438}
.est .fc input[type=range]::-moz-range-progress{background:var(--ecg)}
.est .fc input[type=range]::-moz-range-thumb{border-color:var(--ecg);background:var(--scr)}
.manobra{display:flex;align-items:center;gap:10px;margin:8px 4px 0}
.manobra .b{flex:none}
.manobra .sm{white-space:normal;line-height:1.35}
.papel{margin:8px 4px 14px;background:#fffdf9;color:#1f1b18;border-radius:3px;padding:16px 16px 12px;box-shadow:0 1px 1px rgba(0,0,0,.07),0 14px 28px -14px rgba(64,40,18,.45);font:400 ${rem(11.5)}/1.45 var(--sans)}
.papel h3{margin:0;font:700 ${rem(13)} var(--sans);letter-spacing:-.1px}
.papel .ln{font:500 ${rem(10)} var(--mono);letter-spacing:.6px;color:#675e53;text-transform:uppercase;margin-top:3px}
.papel .pac{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin-top:10px;padding:8px 0;border-top:1px solid #1f1b18;border-bottom:1px solid #e9e1d4;font-size:${rem(11)}}
.papel .pac span{font:600 ${rem(10)} var(--mono);letter-spacing:.5px;color:#675e53;text-transform:uppercase;padding-top:2px}
.papel table{width:100%;border-collapse:collapse;margin-top:8px}
.papel th{font:600 ${rem(10)} var(--mono);letter-spacing:.4px;text-transform:uppercase;color:#675e53;text-align:right;padding:5px 0;border-bottom:1.5px solid #1f1b18;white-space:nowrap}
.papel td{padding:5px 0;border-bottom:1px solid #ede6da;text-align:right;font:500 ${rem(11)} var(--mono);white-space:nowrap}
.papel th:first-child,.papel td:first-child{text-align:left}
.papel th + th,.papel td + td{padding-left:10px}
.papel td:first-child{font:500 ${rem(11.5)} var(--sans);white-space:normal}
.papel td:first-child b{font:700 ${rem(10.5)} var(--mono);margin-right:6px}
.papel tr.sec td{font:700 ${rem(10)} var(--mono);letter-spacing:.5px;color:#675e53;text-transform:uppercase;padding-top:9px;border-bottom:1px solid #1f1b18}
.papel td.nm{color:#8a8173}
.papel .rod{margin:9px 0 0;font:400 ${rem(11)}/1.5 var(--sans);color:#675e53}
.graf{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.graf figure{margin:0;min-width:0}
.graf figcaption{font:600 ${rem(10)} var(--mono);letter-spacing:.3px;color:#675e53;text-transform:uppercase;margin-bottom:3px}
.graf svg{width:100%;height:auto;border:1px solid #e9e1d4;background:#fffefb}
.cupom{position:relative;width:min(300px,100%);margin:18px auto 14px;background:#fbfaf5;color:#2b2a27;font:500 ${rem(11)}/1.6 var(--mono);padding:14px 16px 16px;box-shadow:0 14px 28px -14px rgba(64,40,18,.45),0 1px 1px rgba(0,0,0,.07)}
.cupom::before{content:'';position:absolute;left:0;right:0;top:-7px;height:8px;background:linear-gradient(135deg,transparent 5px,#fbfaf5 0) 0 0/10px 8px,linear-gradient(225deg,transparent 5px,#fbfaf5 0) 0 0/10px 8px}
.cupom h3{margin:0;font:700 ${rem(12)} var(--mono);letter-spacing:.8px;text-align:center}
.cupom .c{text-align:center;color:#6f6b62;font-size:${rem(10.5)};letter-spacing:.3px}
.cupom hr{border:0;border-top:1px dashed #a39e93;margin:8px 0}
.cupom .l{display:grid;grid-template-columns:4.75em 4.4em 1fr;gap:6px;align-items:baseline}
.cupom .l b{text-align:right;font-weight:700;white-space:nowrap}
.cupom .l i{font-style:normal;color:#6f6a60;font-size:${rem(10)};line-height:1.3}
.cupom .l.nm b{color:#8f897d;font-weight:500}
.cupom .sec{font-weight:700;letter-spacing:.6px;font-size:${rem(10.5)};margin:2px 0}
.cupom .obs{font:500 ${rem(10.5)}/1.55 var(--mono);color:#5b574f}
.mod{display:flex;flex-direction:column;gap:1px;margin:6px 2px 12px}
.mod .r{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 6px;border-bottom:1px solid var(--line)}
.mod .r strong{font:500 ${rem(12)} var(--sans)}
.mod .r strong b{font:700 ${rem(10.5)} var(--mono);margin-right:6px}
.mod .r > b{font:600 ${rem(12)} var(--mono);text-align:right;white-space:nowrap}
.mod .r > b small{font-size:${rem(10)};color:var(--mute);font-weight:500;margin-left:3px}
.mod .r i{grid-column:1/-1;font:italic 400 ${rem(11)}/1.4 var(--sans);color:#5f564b}
.toast{position:fixed;left:50%;bottom:34px;transform:translate(-50%,12px);opacity:0;z-index:60;padding:8px 14px;border-radius:999px;background:var(--ink);color:#fff;font:700 11px var(--mono);letter-spacing:.6px;transition:opacity .2s,transform .2s;pointer-events:none}
.toast.on{opacity:1;transform:translate(-50%,0)}
@media (max-height:800px){.est-h{height:40px}.abas{padding-bottom:9px}.aba{height:42px;gap:3px}}
`;

const S = (w: number, d: string, extra = '') => `<svg width="${w}" height="${w}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ICONE: Record<Aba, string> = {
  ventilador: S(15, '<rect x="1.5" y="2.5" width="13" height="9" rx="1.5"/><path d="M3.8 8.4h2l1-2.6 1.6 4 1-1.4h2.6"/>'),
  balao: S(15, '<path d="M2 2.5h3.5c1 0 1.5.6 1.5 1.5v4"/><ellipse cx="7" cy="11" rx="2.2" ry="3.2"/><path d="M11 6.5c1.6 0 3 1.3 3 3"/>'),
  monitor: S(15, '<rect x="1.5" y="2" width="13" height="10" rx="1.5"/><path d="M3.5 7.5h2.2l.9-2 1.4 4.2 1.2-3 .8.8h2.5"/><path d="M5.5 14.5h5"/>'),
  gaso: S(15, '<path d="M8 1.8c2.4 3 4.2 5.4 4.2 7.6A4.2 4.2 0 0 1 8 13.6a4.2 4.2 0 0 1-4.2-4.2C3.8 7.2 5.6 4.8 8 1.8Z"/><path d="M6 10a2 2 0 0 0 2 1.8"/>'),
  espirom: S(16, '<path d="M2 2v12h12"/><path d="M3.5 11.5 5 3.5c2.2.6 6 4.4 8.5 8"/>'),
  pleto: S(15, '<rect x="2.5" y="1.5" width="11" height="13" rx="2"/><circle cx="8" cy="6" r="1.6"/><path d="M5.2 12.5c.4-2 1.4-3 2.8-3s2.4 1 2.8 3"/>'),
  modelo: S(15, '<path d="M8 1.8 13.8 5v6L8 14.2 2.2 11V5Z"/><path d="M2.2 5 8 8.2 13.8 5M8 8.2v6"/>'),
};
const CADEADO = '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
const COPIAR = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5"/></svg>';

const n = (cls: string, rot: string, k: string) => `<div class="n ${cls}"><span>${rot}</span><b data-k="${k}"></b></div>`;
const vazio = (rot: string, motivo: string) => `<div class="n vaz" title="${motivo}"><span>${rot}</span><b>—</b></div>`;
const PAINEIS: Record<Aba, string> = {
  ventilador: `<div class="tela">
    <div class="tela-st"><span class="modo" data-k="vModo"></span><span>ADULTO</span><span data-k="vFio"></span><span class="vivo"><i></i>AO VIVO</span></div>
    <div class="vent"><div class="ondas">
      <div class="onda" data-onda="paw"><b style="color:var(--amber)">Paw</b><small>cmH₂O · −5 a 25</small><canvas></canvas></div>
      <div class="onda" data-onda="fluxo"><b style="color:var(--flow)">FLUXO</b><small>L/min · ±60</small><i class="z"></i><canvas></canvas></div>
      <div class="onda" data-onda="vol"><b style="color:var(--vol)">VOLUME</b><small>mL · 0 a 900</small><canvas></canvas></div>
    </div><div class="nums">${n('amb', 'PPICO', 'vPpico')}${n('amb', 'PEEP', 'vPeep')}${n('', 'FR', 'vFr')}${n('vol', 'VC EXP.', 'vVt')}${n('flo', 'VOL. MIN.', 'vVe')}</div></div>
    <div class="pausa"><span>${CADEADO}PEDEM PAUSA E PACIENTE PASSIVO</span>
      <div class="g4">${['PPLAT', 'CRS', 'R', 'AUTO-PEEP'].map((r) => vazio(r, 'Não sai neste cenário: pede pausa com o paciente passivo')).join('')}</div>
      <p data-k="vModelo"></p></div></div>`,
  balao: `<div class="tela">
    <div class="tela-st"><span class="modo">PRESSÃO ESOFÁGICA</span><span>BALÃO 0,5 mL</span><span class="vivo"><i></i>AO VIVO</span></div>
    <div class="vent"><div class="ondas">
      <div class="onda alta" data-onda="pawpes"><b><span style="color:var(--amber)">Paw</span> · <span style="color:var(--pes)">Pes</span></b><small>cmH₂O · −15 a 20</small><canvas></canvas></div>
      <div class="onda media" data-onda="ptp"><b style="color:var(--pl)">PL = Paw − Pes</b><small>cmH₂O · 0 a 25</small><canvas></canvas></div>
    </div><div class="nums">${n('pes', 'PES ≈ PPL', 'bPes')}${n('', 'PL', 'bPl')}${n('pes', 'ΔPES', 'bDpes')}${n('', 'PMUS EST.', 'bPmus')}</div></div>
    <div class="pausa"><span>${CADEADO}PEDEM PAUSA</span><div class="g4 g2">${vazio('CL PULMÃO', 'Pede pausa: a variação de Pes entre duas pausas separa o pulmão da caixa')}${vazio('CCW CAIXA', 'Pede pausa: a variação de Pes entre duas pausas separa o pulmão da caixa')}</div><p data-k="bModelo"></p></div></div>`,
  monitor: `<div class="tela">
    <div class="tela-st"><span class="modo">MONITOR</span><span>ADULTO</span><span class="vivo"><i></i>AO VIVO</span></div>
    <div class="mon"><div class="ondas">
      <div class="onda" data-onda="ecg"><b style="color:var(--ecg)">ECG II · ILUSTRATIVO</b><canvas></canvas></div>
      <div class="onda" data-onda="pleth"><b style="color:var(--spo2)">PLETH</b><canvas></canvas></div>
      <div class="onda" data-onda="resp"><b style="color:var(--resp)">RESP</b><canvas></canvas></div>
    </div><div class="nums">${n('ecg', 'FC bpm', 'mFc')}${n('spo', 'SpO₂ %', 'mSpo')}${n('res', 'FR rpm', 'mFr')}${vazio('EtCO₂', 'Não modelado: o modelo não separa o CO₂ expirado da PACO₂')}</div></div>
    <label class="fc" title="A FC é ilustrativa: move o coração do 3D e o ECG, não o modelo"><span>FC ILUSTRATIVA</span><input type="range" data-sl="fc" min="40" max="180" step="1" aria-label="Frequência cardíaca ilustrativa"><output data-k="mFcV"></output></label>
    <div class="pausa"><p>EtCO₂ vazio: o capnógrafo mede o CO₂ expirado, que o modelo não separa da PACO₂ (<em data-k="mPaco"></em>).</p></div></div>`,
  gaso: '<div class="cupom" data-r="cupom"></div>',
  espirom: `<div class="manobra"><button class="b" data-acao="cv" aria-pressed="false" title="Capacidade vital lenta (tecla V)">FAZER A MANOBRA</button><span class="sm" data-k="eMan"></span></div><div class="papel" data-r="espiro"></div>`,
  pleto: '<div class="papel" data-r="pleto"></div>',
  modelo: '<div class="mod" data-r="modelo"></div>',
};

interface Traco {
  cor: string;
  min: number;
  max: number;
  lw?: number;
}
/** Uma onda em varredura, como nos aparelhos: a pena anda da esquerda para a direita e apaga um pouco à frente. */
class Onda {
  readonly el: HTMLElement;
  readonly cv: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  W = 0;
  H = 0;
  ult: {x: number; ys: number[]} | null = null;
  constructor(
    el: HTMLElement,
    readonly tracos: Traco[],
    readonly span: number,
  ) {
    this.el = el;
    this.cv = el.querySelector('canvas') as HTMLCanvasElement;
    this.ctx = this.cv.getContext('2d') as CanvasRenderingContext2D;
  }
  medir() {
    const r = this.cv.getBoundingClientRect();
    const d = devicePixelRatio || 1;
    this.ult = null;
    // escondida (aba fechada), não mede: mede quando aparecer
    this.W = r.width < 2 ? 0 : r.width;
    this.H = r.height;
    if (!this.W) return;
    this.cv.width = Math.round(this.W * d);
    this.cv.height = Math.round(this.H * d);
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  passo(t: number, vals: number[]) {
    if (!this.W || Math.abs(this.cv.clientWidth - this.W) > 1) this.medir();
    if (!this.W) return;
    const x = ((t % this.span) / this.span) * this.W;
    const ys = this.tracos.map((tr, i) => clamp(this.H - 4 - ((vals[i] - tr.min) / (tr.max - tr.min)) * (this.H - 8), 1, this.H - 1));
    const c = this.ctx;
    const vao = 16;
    if (this.ult && x >= this.ult.x) {
      const u = this.ult;
      c.clearRect(u.x + 0.75, 0, x - u.x + vao, this.H);
      this.tracos.forEach((tr, i) => {
        c.strokeStyle = tr.cor;
        c.lineWidth = tr.lw ?? 1.7;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(u.x, u.ys[i]);
        c.lineTo(x, ys[i]);
        c.stroke();
      });
    } else c.clearRect(0, 0, x + vao, this.H);
    this.ult = {x, ys};
  }
}

/** A estação. mexeu() avisa a página de que o visitante assumiu; manobra() faz a capacidade vital; mudou() pede à
 *  página para refazer a grade e o palco, que dependem da largura da estação. */
export function createEstacao(opts: {manobra: () => void; ajustarFc: (v: number) => void; mexeu: () => void; mudou: () => void}) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const E = {aberta: false, aba: 'ventilador' as Aba};
  try {
    const o = JSON.parse(localStorage.getItem(CHAVE) || '{}') as {aberta?: unknown; aba?: unknown};
    if (typeof o.aberta === 'boolean') E.aberta = o.aberta;
    if (typeof o.aba === 'string' && (ABAS as readonly string[]).includes(o.aba)) E.aba = o.aba as Aba;
  } catch {
    // estado ilegível: começa fechada no ventilador
  }
  // ?aparelhos abre a página com a estação aberta, para um link de estudo; ?tabela, o link antigo, também
  const q = new URLSearchParams(location.search);
  if (q.has('aparelhos') || q.has('tabela')) E.aberta = true;
  const guardar = () => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(E));
    } catch {
      // sem localStorage: vale só nesta visita
    }
  };

  const raiz = document.createElement('aside');
  raiz.className = 'est vidro';
  raiz.setAttribute('aria-label', 'Aparelhos');
  raiz.innerHTML =
    `<button class="alca" title="Abrir os aparelhos (P)" aria-expanded="false">${ICONE.ventilador}<span>APARELHOS</span></button>` +
    `<div class="est-h"><i class="mk"></i><h2>APARELHOS</h2><button class="b" data-copiar title="Copiar os aparelhos e todos os parâmetros do modelo, para colar numa planilha">${COPIAR}COPIAR</button>` +
    `<button class="mini" data-recolher title="Recolher (P)" aria-label="Recolher os aparelhos"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg></button></div>` +
    `<div class="abas" role="tablist" aria-label="Aparelho">${ABAS.map((k) => `<button class="aba${ABA_LAB[k] ? ' l2' : ''}" role="tab" id="aba-${k}" aria-controls="painel-${k}" aria-selected="false" data-aba="${k}">${ICONE[k]}${ABA_LABEL[k]}</button>`).join('')}</div>` +
    `<div class="est-corpo">${ABAS.map((k) => `<section class="painel" id="painel-${k}" role="tabpanel" aria-labelledby="aba-${k}" hidden>${PAINEIS[k]}</section>`).join('')}</div>` +
    '<div class="est-pe"></div>';
  document.body.appendChild(raiz);
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  // ler a estação não assume o tour: o clique não chega à página
  raiz.addEventListener('pointerdown', (e) => e.stopPropagation());

  const $ = <T extends Element = HTMLElement>(s: string) => raiz.querySelector(s) as T;
  const alca = $('.alca');
  const pe = $('.est-pe');
  const corpo = $('.est-corpo');
  const abas = [...raiz.querySelectorAll<HTMLButtonElement>('[data-aba]')];
  const paineis = Object.fromEntries(ABAS.map((k) => [k, $(`#painel-${k}`)])) as Record<Aba, HTMLElement>;
  const cor = (v: string) => getComputedStyle(raiz).getPropertyValue(v).trim();
  const onda = (k: string, tracos: Traco[], span: number) => new Onda($(`[data-onda="${k}"]`), tracos, span);
  const ONDAS = {
    paw: onda('paw', [{cor: cor('--amber'), min: -5, max: 25}], 8),
    fluxo: onda('fluxo', [{cor: cor('--flow'), min: -60, max: 60}], 8),
    vol: onda('vol', [{cor: cor('--vol'), min: 0, max: 900}], 8),
    pawpes: onda('pawpes', [{cor: cor('--amber'), min: -15, max: 20}, {cor: cor('--pes'), min: -15, max: 20}], 8),
    ptp: onda('ptp', [{cor: cor('--pl'), min: 0, max: 25}], 8),
    ecg: onda('ecg', [{cor: cor('--ecg'), min: -0.45, max: 1.15, lw: 1.5}], 5),
    pleth: onda('pleth', [{cor: cor('--spo2'), min: -0.05, max: 1.1}], 5),
    resp: onda('resp', [{cor: cor('--resp'), min: 0, max: 1}], 10),
  };
  const fcEl = $<HTMLInputElement>('[data-sl="fc"]');
  const fcOut = $('[data-k="mFcV"]');
  const pintarFc = () => {
    fcEl.style.setProperty('--p', `${((Number(fcEl.value) - 40) / 140) * 100}%`);
    fcOut.textContent = `${fcEl.value} bpm`;
  };
  fcEl.addEventListener('input', () => {
    opts.mexeu();
    opts.ajustarFc(Number(fcEl.value));
    pintarFc();
  });
  $('[data-acao="cv"]').addEventListener('click', () => opts.manobra());

  const medir = () => {
    raiz.style.width = `${larguraEstacao({w: innerWidth, h: innerHeight}, E.aberta)}px`;
    raiz.classList.toggle('rec', !E.aberta);
    alca.setAttribute('aria-expanded', String(E.aberta));
    for (const o of Object.values(ONDAS)) o.medir();
  };
  const mostrarAba = () => {
    for (const b of abas) b.setAttribute('aria-selected', String(b.dataset.aba === E.aba));
    for (const k of ABAS) paineis[k].hidden = k !== E.aba;
    const [t, b] = COMO_SE_MEDE[E.aba];
    pe.innerHTML = `<b>${t}</b>${b}`;
    corpo.scrollTop = 0;
    ultNum = -1;
    requestAnimationFrame(() => {
      for (const o of Object.values(ONDAS)) o.medir();
    });
  };
  const abrir = (sim: boolean, silencioso = false) => {
    if (E.aberta === sim) return;
    E.aberta = sim;
    guardar();
    medir();
    ultNum = -1;
    if (!silencioso) opts.mudou();
  };
  abas.forEach((b) =>
    b.addEventListener('click', () => {
      E.aba = b.dataset.aba as Aba;
      guardar();
      mostrarAba();
    }),
  );
  // as setas trocam de aba, como numa lista de abas
  raiz.querySelector('.abas')?.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    const i = (ABAS.indexOf(E.aba) + (k === 'ArrowRight' ? 1 : ABAS.length - 1)) % ABAS.length;
    E.aba = ABAS[i];
    guardar();
    mostrarAba();
    abas[i].focus();
    e.preventDefault();
    e.stopPropagation();
  });
  alca.addEventListener('click', () => abrir(true));
  $('[data-recolher]').addEventListener('click', () => abrir(false));
  addEventListener('resize', medir);
  new ResizeObserver(() => {
    for (const o of Object.values(ONDAS)) o.medir();
  }).observe(corpo);

  let aviso = 0;
  const avisar = (s: string) => {
    toast.textContent = s;
    toast.classList.add('on');
    clearTimeout(aviso);
    aviso = window.setTimeout(() => toast.classList.remove('on'), 1600);
  };
  let ultimo: {s: EstadoAparelhos; leitor: Leitor} | null = null;
  $('[data-copiar]').addEventListener('click', async () => {
    if (!ultimo) return;
    const {s, leitor} = ultimo;
    const man = leitor.manobra(chaveDe(s.caso, s.m.key));
    // dois blocos: os aparelhos e, depois de uma linha em branco, todos os parâmetros do modelo (ADR-008 D-133)
    const txt = `${textoAparelhos(linhasAparelhos(s, leitor.dPes(), man))}\n\n${comoTexto(linhas(s))}`;
    try {
      await navigator.clipboard.writeText(txt);
      avisar('COPIADO: OS APARELHOS E TODOS OS PARÂMETROS');
    } catch {
      avisar('NÃO FOI POSSÍVEL COPIAR NESTE NAVEGADOR');
    }
  });

  // ------------------------------------------------------------ o que se escreve
  const setK = (k: string, html: string) => {
    for (const el of raiz.querySelectorAll<HTMLElement>(`[data-k="${k}"]`)) if (el.innerHTML !== html) el.innerHTML = html;
  };
  const vu = ([v, u]: VU) => un(v, u);
  const tabela = (linhas: LinhaLaudo[]) =>
    linhas.map((l) => {
      const nm = l.prev === '—' && l.med === '—' ? ' class="nm"' : '';
      return `<tr><td><b>${l.sigla}</b>${l.nome}</td><td${nm}>${l.prev}</td><td${nm}>${l.med}</td><td${nm}>${l.pct}</td></tr>`;
    }).join('');
  const CAB = '<thead><tr><th>Parâmetro</th><th>Previsto</th><th>Medido</th><th>% prev.</th></tr></thead>';
  const pleto = (s: EstadoAparelhos) => {
    const nota =
      s.peep > 0.1
        ? `O exame é feito sem CPAP: estes números são os do cenário com PEEP 0, não os de agora (PEEP ${f0(s.peep)}). `
        : '';
    return `<h3>Pletismografia de corpo inteiro</h3><div class="ln">Laboratório de função pulmonar · laudo simulado</div>
      <div class="pac"><span>Caso</span><div>${casoTexto(s.caso)}</div><span>Cenário</span><div>${cenarioTexto(s.m.key)} · sentado · sem CPAP</div></div>
      <table>${CAB}<tbody>${tabela(laudoPleto(s.caso, s.m.key, s.age))}</tbody></table>
      <p class="rod">${nota}Previsto: o caso de referência no cenário NORMAL (Lessa 2021, sentado). O laudo real usa equações de referência, com limite inferior e escore z, e não traz o caso de referência. A Raw é das vias aéreas, e o modelo tem só a resistência do sistema (${f1(s.m.p.R)} cmH₂O/L/s): por isso a linha fica vazia. Este laudo não traz interpretação.</p>`;
  };
  const SVG_W = 172;
  const SVG_H = 138;
  const eixo = (x: number, y: number, s: string | number, anc = 'end') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anc}" font-family="JetBrains Mono" font-size="10" fill="#675e53">${s}</text>`;
  const espiro = (s: EstadoAparelhos, leitor: Leitor) => {
    const {m} = s;
    const p = m.p;
    const reg = leitor.manobra(chaveDe(s.caso, m.key));
    const corrente = leitor.corrente();
    const [ml, mr, mt, mb] = [26, 6, 8, 20];
    // fluxo × volume: o volume a partir da CPT, a expiração para cima (a convenção do laudo)
    const fv = (() => {
      const xmax = Math.ceil(p.TLC - p.RV + 0.3);
      let fmax = 1;
      for (const a of corrente) fmax = Math.max(fmax, Math.abs(a[2]) * 1.2);
      if (reg) for (const a of reg.am) fmax = Math.max(fmax, Math.abs(a[2]) * 1.15);
      const passo = fmax <= 3 ? 1 : 2;
      fmax = Math.ceil(Math.ceil(fmax) / passo) * passo;
      const X = (v: number) => ml + (clamp(p.TLC - v, 0, xmax) / xmax) * (SVG_W - ml - mr);
      const Y = (q: number) => mt + ((fmax + q) / (2 * fmax)) * (SVG_H - mt - mb);
      let h = '';
      for (let f = -fmax; f <= fmax; f += passo) h += `<line x1="${ml}" x2="${SVG_W - mr}" y1="${Y(-f).toFixed(1)}" y2="${Y(-f).toFixed(1)}" stroke="${f === 0 ? '#8c8273' : '#efe8dc'}"/>` + eixo(ml - 4, Y(-f) + 3.5, f < 0 ? `−${-f}` : f);
      for (let v = 0; v <= xmax; v++) h += eixo(X(p.TLC - v), SVG_H - 6, v, 'middle');
      const linha = (pts: readonly (readonly [number, number, number])[], c: string, lw: number) =>
        pts.length > 1 ? `<path d="${pts.map((a, i) => `${i ? 'L' : 'M'}${X(a[1]).toFixed(1)} ${Y(-a[2]).toFixed(1)}`).join('')}" fill="none" stroke="${c}" stroke-width="${lw}" stroke-linejoin="round"/>` : '';
      if (reg) h += linha(reg.am, '#c94a22', 1.8);
      h += linha(corrente, '#1f1b18', 1.3);
      return `<svg viewBox="0 0 ${SVG_W} ${SVG_H}" role="img" aria-label="Curva fluxo por volume">${h}</svg>`;
    })();
    // volume × tempo: a manobra, ou os últimos 10,5 s da respiração corrente
    const vt = (() => {
      const v0 = Math.floor(p.RV - 0.2);
      const v1 = Math.ceil(p.TLC + 0.2);
      const T1 = 10.5;
      const X = (t: number) => ml + (t / T1) * (SVG_W - ml - mr);
      const Y = (v: number) => mt + ((v1 - v) / (v1 - v0)) * (SVG_H - mt - mb);
      let h = '';
      for (let v = v0; v <= v1; v++) h += `<line x1="${ml}" x2="${SVG_W - mr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#efe8dc"/>` + eixo(ml - 4, Y(v) + 3.5, v);
      for (let t = 0; t <= 10; t += 2) h += eixo(X(t), SVG_H - 6, t, 'middle');
      for (const [v, c] of [[p.TLC, '#1f1b18'], [m.CRF, '#c94a22'], [p.RV, '#1f1b18']] as const) h += `<line x1="${ml}" x2="${SVG_W - mr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${c}" stroke-dasharray="3 3" opacity=".55"/>`;
      let pts: [number, number][] = [];
      if (reg) pts = reg.am.map((a) => [a[0], a[1]]);
      else {
        const tr = m.trace;
        const N = tr.length;
        const k = Math.min(N, Math.round(T1 * 60));
        for (let i = 0; i < k; i++) {
          const v = tr[(m.ti - k + i + N) % N];
          if (v) pts.push([i / 60, v]);
        }
      }
      if (pts.length > 1) h += `<path d="${pts.map((a, i) => `${i ? 'L' : 'M'}${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)}`).join('')}" fill="none" stroke="${reg ? '#c94a22' : '#1f1b18'}" stroke-width="1.6" stroke-linejoin="round"/>`;
      return `<svg viewBox="0 0 ${SVG_W} ${SVG_H}" role="img" aria-label="Curva volume por tempo">${h}</svg>`;
    })();
    const {lenta, forcada} = laudoEspiro(s.caso, s.age, reg, m);
    const quando = reg ? new Date(reg.quando).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}) : '';
    const nota = !reg
      ? 'Sem manobra neste caso e cenário: as curvas mostram a respiração corrente. Faça a manobra para medir a CVL. '
      : reg.peep > 0.1
        ? `A manobra foi feita com PEEP ${f0(reg.peep)}; o exame real é feito sem CPAP. `
        : '';
    return `<h3>Espirometria</h3><div class="ln">Laboratório de função pulmonar · laudo simulado</div>
      <div class="pac"><span>Caso</span><div>${casoTexto(s.caso)}</div><span>Cenário</span><div>${cenarioTexto(m.key)} · sentado${s.peep > 0.1 ? ` · PEEP ${f0(s.peep)}` : ''}</div><span>Manobra</span><div>${reg ? `capacidade vital lenta, ${quando}` : 'nenhuma ainda'}</div></div>
      <div class="graf"><figure><figcaption>Fluxo (L/s) × volume (L)</figcaption>${fv}</figure><figure><figcaption>Volume (L) × tempo (s)</figcaption>${vt}</figure></div>
      <table>${CAB}<tbody><tr class="sec"><td colspan="4">Capacidade vital lenta</td></tr>${tabela(lenta)}<tr class="sec"><td colspan="4">Manobra forçada · não modelada</td></tr>${tabela(forcada)}</tbody></table>
      <p class="rod">${nota}O modelo tem um compartimento e uma resistência fixa: não reproduz a compressão dinâmica das vias aéreas, que limita o fluxo na expiração forçada, e por isso a parte forçada fica vazia. Previsto: o caso de referência no cenário NORMAL (Lessa 2021); o laudo real usa equações de referência (GLI ou, no Brasil, Pereira 2007), com limite inferior e escore z. Este laudo não traz interpretação.</p>`;
  };
  const cupom = (s: EstadoAparelhos) => {
    const {m} = s;
    const agora = new Date().toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'});
    const nm = (rot: string, nota: string) => `<div class="l nm"><span>${rot}</span><b>—</b><i>${nota}</i></div>`;
    return `<h3>GASOMETRIA ARTERIAL</h3><div class="c">AMOSTRA SIMULADA · ${agora}</div><div class="c">37,0 °C · FiO₂ ${s.preox ? '1,00' : '0,21'}</div><hr>
      ${nm('pH', 'não modelado')}${nm('PaCO₂', 'não modelado')}${nm('PaO₂', 'não modelado')}${nm('HCO₃⁻', 'não modelado')}${nm('BE', 'não modelado')}
      <div class="l"><span>SaO₂</span><b>${f1(m.SaO2 * 100)} %</b><i>co-oxímetro</i></div><hr>
      <div class="sec">CALCULADOS</div>
      <div class="l"><span>PAO₂</span><b>${f0(m.PAO2)}</b><i>mmHg · equação do gás alveolar</i></div>
      ${nm('P/F', 'pede a PaO₂')}${nm('Grad. A-a', 'pede a PaO₂')}<hr>
      <div class="obs">O modelo para no alvéolo: PAO₂ ${f0(m.PAO2)} e PACO₂ ${f0(m.PACO2)} mmHg, shunt ${f0(m.shunt * 100)} %. A PaO₂ sairia da mistura do sangue do shunt com o dos alvéolos abertos.</div>`;
  };
  const modelo = (L: ReturnType<typeof leituras>) =>
    L.modelo.map(([sig, nome, v, nota]) => `<div class="r"><strong>${sig ? `<b>${sig}</b>` : ''}${nome}</strong><b>${vu(v)}</b><i>${nota}</i></div>`).join('');

  let ultNum = -1;
  medir();
  mostrarAba();
  pintarFc();
  return {
    aberta: () => E.aberta,
    abrir,
    alternar: () => abrir(!E.aberta),
    /** um quadro: as ondas a cada quadro, os números quatro vezes por segundo, só da aba aberta */
    update(s: EstadoAparelhos, t: number, leitor: Leitor) {
      ultimo = {s, leitor};
      if (document.activeElement !== fcEl && Number(fcEl.value) !== Math.round(s.fc)) {
        fcEl.value = String(Math.round(s.fc));
        pintarFc();
      }
      if (!E.aberta) return;
      const {m} = s;
      if (E.aba === 'ventilador') {
        ONDAS.paw.passo(t, [s.peep]);
        ONDAS.fluxo.passo(t, [m.Q * 60]);
        ONDAS.vol.passo(t, [Math.max(0, (m.V - m.endExp) * 1000)]);
      } else if (E.aba === 'balao') {
        ONDAS.pawpes.passo(t, [s.peep, m.Ppl]);
        ONDAS.ptp.passo(t, [s.peep - m.Ppl]);
      } else if (E.aba === 'monitor') {
        // o ECG e o pulso usam o tempo da página, o mesmo da sístole do coração 3D (ADR-009 D-148)
        ONDAS.ecg.passo(t, [ecg(t, s.fc)]);
        ONDAS.pleth.passo(t, [pulso(t, s.fc)]);
        ONDAS.resp.passo(t, [m.inflate]);
      }
      if (t - ultNum < 0.25 && t >= ultNum) return;
      ultNum = t;
      const L = leituras(s, leitor.dPes());
      if (E.aba === 'ventilador') {
        const v = L.ventilador;
        setK('vModo', v.modo);
        setK('vFio', v.fio2);
        setK('vPpico', vu(v.ppico));
        setK('vPeep', vu(v.peep));
        setK('vFr', vu(v.fr));
        setK('vVt', vu(v.vte));
        setK('vVe', vu(v.ve));
        setK('vModelo', `O modelo sabe: <em>${v.modelo}</em>. Com o paciente passivo, o ventilador os mediria numa pausa.`);
      } else if (E.aba === 'balao') {
        const b = L.balao;
        setK('bPes', vu(b.pes));
        setK('bPl', vu(b.pl));
        setK('bDpes', vu(b.dpes));
        setK('bPmus', vu(b.pmus));
        setK('bModelo', `O modelo sabe: <em>${b.modelo}</em>. Em pausa, a variação de Pes separa os dois.`);
      } else if (E.aba === 'monitor') {
        setK('mFc', L.monitor.fc[0]);
        setK('mSpo', L.monitor.spo2[0]);
        setK('mFr', L.monitor.fr[0]);
        setK('mPaco', L.monitor.paco2);
      } else if (E.aba === 'gaso') $('[data-r="cupom"]').innerHTML = cupom(s);
      else if (E.aba === 'pleto') $('[data-r="pleto"]').innerHTML = pleto(s);
      else if (E.aba === 'modelo') $('[data-r="modelo"]').innerHTML = modelo(L);
      else if (E.aba === 'espirom') {
        $('[data-acao="cv"]').setAttribute('aria-pressed', String(s.mode === 'vc'));
        const reg = leitor.manobra(chaveDe(s.caso, m.key));
        setK('eMan', s.mode === 'vc' ? `MANOBRA EM CURSO · ${f1(m.vcT)} S DE 10,5` : reg ? 'REFAZER SUBSTITUI A ÚLTIMA' : 'CAPACIDADE VITAL LENTA · TECLA V');
        $('[data-r="espiro"]').innerHTML = espiro(s, leitor);
      }
    },
  };
}
export type Estacao = ReturnType<typeof createEstacao>;
