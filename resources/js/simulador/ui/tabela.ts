// A tabela ao vivo (ADR-008 D-132 a D-135): todos os parâmetros do quadro numa barra lateral, agrupados, com a
// origem de cada um. Ao contrário do console, que é um quadro fixo de 1600 × 900, a barra é HTML que reflui; por isso
// o seletor de tamanho do texto vale para ela (D-134).
// linhas() é pura e tem teste; createTabela() monta a barra e a atualiza cinco vezes por segundo.
import {CASOS, type CasoKey} from '../core/cenarios.ts';
import type {Mode, Reading} from '../core/lung.ts';
import {C, SCEN_LABEL, fmt} from './console.ts';

/** cenário: entrada do cenário escolhido; controle: o que se ajusta no console; calculado: sai do modelo a cada quadro */
export type Origem = 'cenário' | 'controle' | 'calculado';
export interface Linha {
  grupo: string;
  /** a sigla da tela (CPT, VR...), em mono; vazia quando não há */
  sigla: string;
  nome: string;
  valor: string;
  unidade: string;
  origem: Origem;
}
/** o que a tabela lê do quadro: o mesmo do console, menos o que é só da tela */
export interface TabelaEstado {
  m: Reading;
  mode: Mode;
  caso: CasoKey;
  preox: boolean;
  surf: boolean;
  peep: number;
  age: number;
  fc: number;
}
export const GRUPOS_TABELA = ['CASO E CENÁRIO', 'VOLUMES', 'CAPACIDADE DE FECHAMENTO', 'MECÂNICA', 'PRESSÕES AGORA', 'VENTILAÇÃO E GASES', 'CORAÇÃO'] as const;

const f0 = (x: number) => fmt(x, 0);
const f1 = (x: number) => fmt(x, 1);
const f2 = (x: number) => fmt(x, 2);
const ml = (litros: number) => f0(litros * 1000);
const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** As linhas da tabela, sempre as mesmas e na mesma ordem; só os valores mudam de um quadro para outro. */
export function linhas(s: TabelaEstado): Linha[] {
  const {m} = s;
  const p = m.p;
  const caso = CASOS[s.caso];
  const L: Linha[] = [];
  let grupo: string = GRUPOS_TABELA[0];
  const add = (sigla: string, nome: string, valor: string, unidade: string, origem: Origem) => L.push({grupo, sigla, nome, valor, unidade, origem});

  add('', 'Caso de referência', `${s.caso === 'homem' ? 'Homem' : 'Mulher'}, ${caso.idade} anos, ${f2(caso.alturaCm / 100)} m, ${caso.pesoKg} kg`, '', 'controle');
  add('', 'Cenário', capital(SCEN_LABEL[m.key]), '', 'controle');
  add('', 'Volumes de referência', 'Lessa 2021', '', 'cenário');
  add('', 'Postura da medida de referência', 'sentada', '', 'cenário');
  add('', 'Idade (move só a CC)', f0(s.age), 'anos', 'controle');
  add('', 'PEEP · CPAP', f0(s.peep), 'cmH₂O', 'controle');
  add('FiO₂', 'fração inspirada de O₂', s.preox ? '1,00' : '0,21', '', 'controle');
  add('', 'Surfactante (no alvéolo)', s.surf ? 'ligado' : 'desligado', '', 'controle');
  add('', 'Manobra', s.mode === 'vc' ? 'capacidade vital' : 'respiração corrente', '', 'controle');
  add('', 'Fase', capital(m.phaseName).replace(/\bcrf\b/, 'CRF'), '', 'calculado');

  grupo = GRUPOS_TABELA[1];
  add('CPT', 'capacidade pulmonar total', f2(p.TLC), 'L', 'cenário');
  add('VR', 'volume residual', f2(p.RV), 'L', 'cenário');
  add('CV', 'capacidade vital', f2(m.VC), 'L', 'calculado');
  add('CRF', 'capacidade residual funcional, estática', f2(m.CRF), 'L', 'calculado');
  add('VRE', 'volume de reserva expiratório', f2(m.ERV), 'L', 'calculado');
  add('CI', 'capacidade inspiratória', f2(m.IC), 'L', 'calculado');
  add('VRI', 'volume de reserva inspiratório', f2(m.IRV), 'L', 'calculado');
  add('VC', 'volume corrente, alvo', f2(p.VT), 'L', 'cenário');
  add('VC', 'volume corrente, medido', m.VTreal == null ? '—' : f2(m.VTreal), 'L', 'calculado');
  add('V', 'volume agora', f2(m.V), 'L', 'calculado');
  add('', 'Volume no fim da expiração', f2(m.endExp), 'L', 'calculado');
  add('', 'O₂ na CRF', f0(m.FA * m.V * 1000), 'mL', 'calculado');

  grupo = GRUPOS_TABELA[2];
  add('CC', 'capacidade de fechamento', f2(m.CC), 'L', 'calculado');
  add('', 'CC aos 20 anos', f2(p.CC20), 'L', 'cenário');
  add('', 'Aumento da CC por ano', ml(p.CCk), 'mL/ano', 'cenário');
  add('', 'Acréscimo do cenário', f2(p.CCadd), 'L', 'cenário');
  add('', 'Unidades fechadas', f0(m.closed * 100), '%', 'calculado');
  add('', 'Shunt', f0(m.shunt * 100), '%', 'calculado');

  grupo = GRUPOS_TABELA[3];
  add('CL', 'complacência do pulmão', ml(p.CL), 'mL/cmH₂O', 'cenário');
  add('Ccw', 'complacência da caixa torácica', ml(p.Ccw), 'mL/cmH₂O', 'cenário');
  add('Crs', 'complacência do sistema', ml(m.Crs), 'mL/cmH₂O', 'calculado');
  add('V0cw', 'volume de repouso da caixa', f2(p.V0cw), 'L', 'cenário');
  add('R', 'resistência das vias aéreas', f1(p.R), 'cmH₂O/L/s', 'cenário');
  add('τ', 'constante de tempo, R·C', f2(m.tau), 's', 'calculado');
  add('', 'Auto-PEEP', m.autoPeep == null ? '—' : f1(m.autoPeep), 'cmH₂O', 'calculado');

  grupo = GRUPOS_TABELA[4];
  add('Pmus', 'pressão muscular', f1(m.pmus), 'cmH₂O', 'calculado');
  add('Palv', 'pressão alveolar', f1(m.Palv), 'cmH₂O', 'calculado');
  add('Ppl', 'pressão pleural', f1(m.Ppl), 'cmH₂O', 'calculado');
  add('PL', 'retração do pulmão', f1(m.PL), 'cmH₂O', 'calculado');
  add('Pcw', 'pressão da caixa torácica', f1(m.Pcw), 'cmH₂O', 'calculado');
  add('Prs', 'pressão do sistema', f1(m.Prs), 'cmH₂O', 'calculado');
  add('', 'Fluxo (+ entra, − sai)', f2(m.Q), 'L/s', 'calculado');

  grupo = GRUPOS_TABELA[5];
  add('FR', 'frequência respiratória', f0(p.RR), 'rpm', 'cenário');
  add('VO₂', 'consumo de O₂', f0(p.VO2), 'mL/min', 'cenário');
  add('VCO₂', 'produção de CO₂', f0(p.VCO2), 'mL/min', 'cenário');
  add('PAO₂', 'O₂ alveolar', f0(m.PAO2), 'mmHg', 'calculado');
  add('PACO₂', 'CO₂ alveolar', f0(m.PACO2), 'mmHg', 'calculado');
  add('SaO₂', 'saturação arterial', f1(m.SaO2 * 100), '%', 'calculado');

  grupo = GRUPOS_TABELA[6];
  add('FC', 'frequência cardíaca, ilustrativa', f0(s.fc), 'bpm', 'controle');
  return L;
}

/** A tabela como texto separado por tabulação, para colar numa planilha. */
export const comoTexto = (L: Linha[]): string =>
  ['Grupo\tSigla\tParâmetro\tValor\tUnidade\tOrigem', ...L.map((l) => [l.grupo, l.sigla, l.nome, l.valor, l.unidade, l.origem].join('\t'))].join('\n');

/** Os três tamanhos do texto da barra (D-134): o fator da letra e a largura da barra, em px da janela. */
export const TAMANHOS = [
  {rotulo: 'A', nome: 'normal', k: 1, w: 360},
  {rotulo: 'A+', nome: 'grande', k: 1.25, w: 410},
  {rotulo: 'A++', nome: 'maior', k: 1.5, w: 460},
] as const;
const CHAVE = 'ventra-crf.tabela.tamanho';
/** a largura da faixa da tabela recolhida, em px da janela */
export const RECOLHIDA = 30;
const ATLAS = 'https://kdbnetworks.github.io/ventra-crf/atlas/';

const CSS = (top: number) => `
.tv{position:fixed;top:${top}px;right:0;bottom:0;z-index:60;display:flex;flex-direction:column;width:var(--w);background:#fcf8f2;border-left:1px solid ${C.line};box-shadow:-2px 0 14px rgba(120,90,50,.12);font-family:Inter,system-ui,sans-serif;font-size:calc(12px * var(--k));color:${C.ink};-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.tv.rec{width:${RECOLHIDA}px}
.tv.rec > :not(.tv-alca){display:none}
.tv-alca{display:none}
.tv.rec .tv-alca{flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 0;border:0;background:none;cursor:pointer;color:${C.ink};font:700 10px 'JetBrains Mono',monospace;letter-spacing:1.8px}
.tv-alca:hover{background:#f6efe4}
.tv-alca:focus-visible{outline:2px solid ${C.blueT};outline-offset:-3px}
.tv-alca i{display:block;width:13px;height:3px;background:${C.or}}
.tv-alca span{writing-mode:vertical-rl}
.tv-g{all:unset;cursor:pointer;display:flex;align-items:center;gap:7px;width:100%}
.tv-g:focus-visible{outline:2px solid ${C.blueT};outline-offset:2px}
.tv-g s{text-decoration:none;display:inline-block;width:.9em;color:${C.mute}}
.tv .mo{font-family:'JetBrains Mono',ui-monospace,monospace}
.tv-cab{padding:14px 14px 10px;border-bottom:1px solid ${C.line}}
.tv-l1,.tv-l2{display:flex;align-items:center;gap:6px}
.tv-l2{margin-top:10px}
.tv-tit{flex:1;display:flex;align-items:center;gap:9px;font:700 calc(10.5px * var(--k)) 'JetBrains Mono',monospace;letter-spacing:1.8px}
.tv-tit i{display:block;width:3px;height:1.1em;background:${C.or}}
.tv-rot{font:500 calc(9px * var(--k)) 'JetBrains Mono',monospace;letter-spacing:1.6px;color:${C.mute};margin-right:2px}
.tv-b{height:calc(23px * var(--k));padding:0 calc(9px * var(--k));border:1px solid ${C.faint};border-radius:4px;background:#fffdf9;font:700 calc(9.4px * var(--k)) 'JetBrains Mono',monospace;letter-spacing:1.2px;color:${C.ink};cursor:pointer}
.tv-b:hover{filter:brightness(.96)}
.tv-b[aria-pressed=true]{background:${C.orOn};border-color:${C.orOn};color:#fff}
.tv-b:focus-visible{outline:2px solid ${C.blueT};outline-offset:1px}
.tv-sep{flex:1}
.tv-corpo{flex:1;overflow-x:hidden;overflow-y:auto;padding:0 14px 8px;overscroll-behavior:contain}
.tv table{width:100%;border-collapse:collapse;table-layout:fixed}
.tv col.cv{width:36%}
.tv col.co{width:calc(62px * var(--k))}
.tv th.g{position:sticky;top:0;z-index:1;background:#fcf8f2;text-align:left;padding:14px 0 6px;border-bottom:1px solid ${C.line};font:700 calc(9.5px * var(--k)) 'JetBrains Mono',monospace;letter-spacing:1.6px;color:${C.orT}}
.tv td{padding:calc(4px * var(--k)) 0;border-bottom:1px solid #f1e8da;vertical-align:baseline;line-height:1.35}
.tv td.n{padding-right:8px;overflow-wrap:anywhere}
.tv td.n b{font:700 .92em 'JetBrains Mono',monospace;margin-right:.45em}
.tv td.v{text-align:right;white-space:nowrap;font:600 1em 'JetBrains Mono',monospace}
.tv td.v.t{white-space:normal;font-weight:500;font-size:.92em}
.tv td.v small{margin-left:.4em;font:500 .8em 'JetBrains Mono',monospace;color:${C.mute}}
.tv td.o{padding-left:.6em;text-align:right;white-space:nowrap;font:500 .68em 'JetBrains Mono',monospace;letter-spacing:.8px;text-transform:uppercase;color:${C.mute}}
.tv-pe{padding:10px 14px 14px;border-top:1px solid ${C.line};font-size:.86em;line-height:1.5;color:#5f564b}
.tv-pe a{color:${C.blueT}}
`;

/** A barra lateral, colapsável (D-132): recolhida, fica numa faixa com o nome na vertical; aberta, mostra a tabela.
 *  largura() é o que ela tira da janela; mudou() avisa a página para refazer o quadro. */
export function createTabela(opts: {top: number; mudou: () => void}) {
  const style = document.createElement('style');
  style.textContent = CSS(opts.top);
  document.head.appendChild(style);
  const raiz = document.createElement('aside');
  raiz.className = 'tv rec';
  raiz.setAttribute('aria-label', 'Tabela ao vivo');
  raiz.innerHTML = `
<button class="tv-alca" title="Abrir a tabela ao vivo (P)" aria-label="Abrir a tabela ao vivo" aria-expanded="false"><i></i><span>TABELA AO VIVO</span></button>
<div class="tv-cab">
  <div class="tv-l1"><div class="tv-tit"><i></i>TABELA AO VIVO</div><button class="tv-b" data-recolher title="Recolher a tabela (P)" aria-label="Recolher a tabela">›</button></div>
  <div class="tv-l2"><span class="tv-rot">TEXTO</span>${TAMANHOS.map((t, i) => `<button class="tv-b" data-tam="${i}" title="Texto ${t.nome}" aria-label="Texto ${t.nome}">${t.rotulo}</button>`).join('')}<span class="tv-sep"></span><button class="tv-b" data-copiar title="Copiar a tabela para colar numa planilha">COPIAR</button></div>
</div>
<div class="tv-corpo"><table><colgroup><col><col class="cv"><col class="co"></colgroup><tbody></tbody></table></div>
<div class="tv-pe"><b>Cenário</b>: entrada do cenário escolhido. <b>Controle</b>: o que se ajusta no console. <b>Calculado</b>: sai do modelo a cada quadro. A fonte de cada número está no <a href="${ATLAS}" target="_blank" rel="noopener">Atlas</a>.</div>`;
  document.body.appendChild(raiz);
  // a tabela não assume o tour: ler os números não é mexer no simulador
  raiz.addEventListener('pointerdown', (e) => e.stopPropagation());
  const corpo = raiz.querySelector('tbody') as HTMLElement;
  const copiar = raiz.querySelector('[data-copiar]') as HTMLButtonElement;
  const botoesTam = [...raiz.querySelectorAll<HTMLButtonElement>('[data-tam]')];

  let tam = 0;
  try {
    tam = Math.min(TAMANHOS.length - 1, Math.max(0, Number(localStorage.getItem(CHAVE) ?? 0) || 0));
  } catch {
    // sem localStorage (arquivo aberto do disco em alguns navegadores): fica o tamanho normal
  }
  const aplicarTam = () => {
    raiz.style.setProperty('--k', String(TAMANHOS[tam].k));
    raiz.style.setProperty('--w', `${TAMANHOS[tam].w}px`);
    botoesTam.forEach((b, i) => b.setAttribute('aria-pressed', String(i === tam)));
  };
  aplicarTam();

  let valores: HTMLElement[] = [];
  let montada = false;
  const montar = (L: Linha[]) => {
    let h = '';
    let g = '';
    let gi = -1;
    for (const l of L) {
      if (l.grupo !== g) {
        g = l.grupo;
        gi++;
        // o título do grupo abre e fecha as linhas dele
        h += `<tr><th class="g" colspan="3" scope="colgroup"><button class="tv-g" data-g="${gi}" aria-expanded="true"><s>▾</s>${g}</button></th></tr>`;
      }
      // o valor e a unidade na mesma célula; o valor em texto (sem unidade) pode quebrar a linha
      h += `<tr data-g="${gi}"><td class="n">${l.sigla ? `<b>${l.sigla}</b>` : ''}${l.nome}</td><td class="v${l.unidade ? '' : ' t'}"><span></span>${l.unidade ? `<small>${l.unidade}</small>` : ''}</td><td class="o">${l.origem}</td></tr>`;
    }
    corpo.innerHTML = h;
    valores = [...corpo.querySelectorAll<HTMLElement>('td.v > span')];
    montada = true;
  };

  let ultimo: TabelaEstado | null = null;
  let quando = 0;
  const escrever = (s: TabelaEstado) => {
    const L = linhas(s);
    if (!montada) montar(L);
    L.forEach((l, i) => {
      if (valores[i].textContent !== l.valor) valores[i].textContent = l.valor;
    });
  };

  let aberta = false;
  const alca = raiz.querySelector('.tv-alca') as HTMLButtonElement;
  const abrir = (sim: boolean) => {
    aberta = sim;
    raiz.classList.toggle('rec', !sim);
    alca.setAttribute('aria-expanded', String(sim));
    if (sim && ultimo) escrever(ultimo);
    opts.mudou();
  };
  alca.addEventListener('click', () => abrir(true));
  raiz.querySelector('[data-recolher]')?.addEventListener('click', () => abrir(false));
  corpo.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.tv-g');
    if (!b) return;
    const fechar = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!fechar));
    (b.firstElementChild as HTMLElement).textContent = fechar ? '▸' : '▾';
    for (const tr of corpo.querySelectorAll<HTMLElement>(`tr[data-g="${b.dataset.g}"]`)) tr.hidden = fechar;
  });
  botoesTam.forEach((b, i) =>
    b.addEventListener('click', () => {
      tam = i;
      aplicarTam();
      try {
        localStorage.setItem(CHAVE, String(i));
      } catch {
        // idem
      }
      opts.mudou();
    }),
  );
  copiar.addEventListener('click', async () => {
    if (!ultimo) return;
    const txt = comoTexto(linhas(ultimo));
    let ok = false;
    try {
      await navigator.clipboard.writeText(txt);
      ok = true;
    } catch {
      // a página aberta do disco não tem a área de transferência assíncrona: vai pelo caminho antigo
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    }
    copiar.textContent = ok ? 'COPIADA' : 'NÃO COPIOU';
    setTimeout(() => (copiar.textContent = 'COPIAR'), 1600);
  });

  return {
    aberta: () => aberta,
    alternar: () => abrir(!aberta),
    abrir,
    largura: () => (aberta ? TAMANHOS[tam].w : RECOLHIDA),
    /** chamado a cada quadro; escreve no máximo cinco vezes por segundo, e só com a barra aberta */
    update(s: TabelaEstado) {
      ultimo = s;
      if (!aberta) return;
      const agora = performance.now();
      if (agora - quando < 200) return;
      quando = agora;
      escrever(s);
    },
  };
}
