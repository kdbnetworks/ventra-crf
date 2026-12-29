// Os aparelhos da estação (ADR-009 D-144 a D-146): o que cada um mostra, tirado do quadro do modelo. O que o aparelho
// real não mede naquela situação vem vazio, com o motivo. Tudo aqui é puro e tem teste; estacao.ts desenha as telas e
// os laudos.
import {CASOS, TABELAS, type CasoKey} from '../core/cenarios.ts';
import {volumes, type Mode, type Reading, type ScenarioKey} from '../core/lung.ts';
import {fmt, SCEN_LABEL} from './console.ts';

export const ABAS = ['ventilador', 'balao', 'monitor', 'gaso', 'espirom', 'pleto', 'modelo'] as const;
export type Aba = (typeof ABAS)[number];
export const ABA_LABEL: Record<Aba, string> = {ventilador: 'VENTILADOR', balao: 'BALÃO ESOF.', monitor: 'MONITOR', gaso: 'GASOMETRIA', espirom: 'ESPIROMETRIA', pleto: 'PLETISMOGRAFIA', modelo: 'SÓ O MODELO'};
/** na fileira de cima, os de beira do leito; na de baixo, o laboratório e o que só o modelo tem */
export const ABA_LAB: Record<Aba, boolean> = {ventilador: false, balao: false, monitor: false, gaso: false, espirom: true, pleto: true, modelo: true};
/** o rodapé de cada aba: como o aparelho real mede */
export const COMO_SE_MEDE: Record<Aba, [string, string]> = {
  ventilador: ['COMO SE MEDE', 'O ventilador mede pressão e fluxo na via aérea e integra o volume. Platô, complacência, resistência e auto-PEEP pedem uma pausa com o paciente passivo. Aqui o modelo respira sozinho, sob CPAP, e esses campos ficam vazios.'],
  balao: ['COMO SE MEDE', 'Um cateter com balão no esôfago mede a Pes, que faz as vezes da pressão pleural. Com ela saem a pressão transpulmonar (Paw − Pes) e o esforço do paciente, que o ventilador sozinho não mostra.'],
  monitor: ['COMO SE MEDE', 'Monitor multiparamétrico ao lado do leito. O ECG e a FC são ilustrativos, como o coração do 3D; a SpO₂ acompanha a SaO₂ do modelo; a curva respiratória é o volume.'],
  gaso: ['COMO SE MEDE', 'Sangue arterial, no gasômetro. O modelo calcula o gás alveolar e a SaO₂. pH, PaO₂, PaCO₂ e HCO₃⁻ ainda não: são o elo que falta entre a CRF e a gasometria.'],
  espirom: ['COMO SE MEDE', 'O espirômetro mede o fluxo na boca e integra o volume. Na capacidade vital lenta, a pessoa enche o pulmão até a CPT e esvazia devagar até o VR; na forçada, esvazia com toda a força. A espirometria não alcança a CRF nem o VR: esses vêm da pletismografia.'],
  pleto: ['COMO SE MEDE', 'Paciente sentado, acordado, na cabine, sem CPAP. A cabine mede a CRF e a resistência das vias aéreas; CPT e VR saem das manobras de CI e de VRE.'],
  modelo: ['O QUE NENHUM APARELHO MOSTRA', 'Estes números existem no modelo e servem para entender a fisiologia. À beira do leito, ninguém os lê num aparelho; cada linha diz onde existiriam, quando existem.'],
};

/** o que os aparelhos leem do quadro */
export interface EstadoAparelhos {
  m: Reading;
  mode: Mode;
  caso: CasoKey;
  preox: boolean;
  surf: boolean;
  peep: number;
  age: number;
  fc: number;
}
/** uma manobra de capacidade vital lenta, como o espirômetro a registrou: [tempo, volume, fluxo] a cada quadro */
export interface Manobra {
  am: [number, number, number][];
  Vmax: number;
  Vmin: number;
  /** o volume no fim da expiração antes da manobra, de onde saem a CI e o VRE */
  V0: number;
  peep: number;
  /** quando acabou (ms desde 1970) */
  quando: number;
}
export const chaveDe = (caso: CasoKey, key: ScenarioKey) => `${caso}|${key}`;

/** O que precisa de memória entre os quadros: a variação da Pes numa respiração, a alça corrente dos últimos ~6 s e a
 *  última manobra de cada caso e cenário. A manobra só vale se for até o fim (as duas pausas, em cima e embaixo). */
export function criarLeitor() {
  const ciclo = {min: Infinity, max: -Infinity, t0: Number.NaN, dPes: 0};
  const man = {on: false, am: [] as [number, number, number][], V0: 0, peep: 0, chave: ''};
  const ultimas = new Map<string, Manobra>();
  const corrente: [number, number, number][] = [];
  // o fim da expiração só vale depois de um ciclo medido inteiro (o mesmo sinal do VT real). Antes disso, logo ao
  // abrir a página ou ao trocar de cenário, o modelo ainda caminha para a CRF, e a manobra parte da CRF estática.
  let fimExp: number | null = null;
  return {
    amostrar(s: {m: Reading; mode: Mode; peep: number}, chave: string, t: number, agora = Date.now()) {
      const {m} = s;
      ciclo.min = Math.min(ciclo.min, m.Ppl);
      ciclo.max = Math.max(ciclo.max, m.Ppl);
      if (!(t - ciclo.t0 <= 60 / m.p.RR)) {
        if (Number.isFinite(ciclo.t0)) ciclo.dPes = ciclo.max - ciclo.min;
        ciclo.t0 = t;
        ciclo.min = ciclo.max = m.Ppl;
      }
      if (s.mode === 'vc') {
        if (!man.on) Object.assign(man, {on: true, am: [], V0: fimExp ?? m.CRF, peep: s.peep, chave});
        man.am.push([m.vcT, m.V, m.Q]);
      } else if (man.on) {
        man.on = false;
        const fim = man.am[man.am.length - 1];
        if (man.am.length > 20 && fim[0] > 9) {
          const Vs = man.am.map((a) => a[1]);
          ultimas.set(man.chave, {am: man.am, Vmax: Math.max(...Vs), Vmin: Math.min(...Vs), V0: man.V0, peep: man.peep, quando: agora});
        }
      }
      if (s.mode === 'tidal') {
        fimExp = m.VTreal == null ? null : m.endExp;
        corrente.push([t, m.V, m.Q]);
        while (corrente.length && t - corrente[0][0] > 60 / m.p.RR + 0.4) corrente.shift();
      } else corrente.length = 0;
    },
    dPes: () => ciclo.dPes,
    manobra: (chave: string): Manobra | null => ultimas.get(chave) ?? null,
    corrente: (): readonly [number, number, number][] => corrente,
  };
}
export type Leitor = ReturnType<typeof criarLeitor>;

/** CVL, CI e VRE de uma manobra (L) */
export const medidasEspiro = (x: Manobra) => ({CVL: x.Vmax - x.Vmin, CI: x.Vmax - x.V0, VRE: x.V0 - x.Vmin});
/** o previsto dos laudos: o caso de referência no cenário NORMAL, sem PEEP (Lessa 2021). Não é equação de referência
 *  com limite inferior e escore z (DT-35). */
export const previsto = (caso: CasoKey, age: number) => volumes(TABELAS[caso].normal, 0, age);
/** o que o laboratório mede: o cenário sem CPAP, com a pessoa sentada na cabine */
export const noLaboratorio = (caso: CasoKey, key: ScenarioKey, age: number) => volumes(TABELAS[caso][key], 0, age);

const f0 = (x: number) => fmt(x, 0);
const f1 = (x: number) => fmt(x, 1);
const f2 = (x: number) => fmt(x, 2);
const VAZIO = '—';
const pct = (med: number | null, prev: number | null) => (med == null || !prev ? VAZIO : f0((med / prev) * 100));
export const casoTexto = (caso: CasoKey) => {
  const c = CASOS[caso];
  return `${caso === 'homem' ? 'Homem' : 'Mulher'}, ${c.idade} anos, ${f2(c.alturaCm / 100)} m, ${c.pesoKg} kg`;
};
export const cenarioTexto = (key: ScenarioKey) => SCEN_LABEL[key].charAt(0) + SCEN_LABEL[key].slice(1).toLowerCase();

/** uma linha de laudo: sigla, nome, previsto, medido e % do previsto, já em texto. Sem destaque de «fora da faixa»:
 *  o laudo não traz veredito (ADR-009 D-145). */
export interface LinhaLaudo {
  sigla: string;
  nome: string;
  prev: string;
  med: string;
  pct: string;
}
export function laudoPleto(caso: CasoKey, key: ScenarioKey, age: number): LinhaLaudo[] {
  const pr = previsto(caso, age);
  const me = noLaboratorio(caso, key, age);
  const l = (sigla: string, nome: string, a: number, b: number): LinhaLaudo => ({sigla, nome, prev: f2(a), med: f2(b), pct: pct(b, a)});
  return [
    l('CPT', 'capacidade pulmonar total', pr.TLC, me.TLC),
    l('CRF', 'capacidade residual funcional', pr.CRF, me.CRF),
    l('VR', 'volume residual', pr.RV, me.RV),
    {sigla: 'VR/CPT', nome: '(%)', prev: f0((pr.RV / pr.TLC) * 100), med: f0((me.RV / me.TLC) * 100), pct: VAZIO},
    l('CV', 'capacidade vital', pr.VC, me.VC),
    l('CI', 'capacidade inspiratória', pr.IC, me.IC),
    l('VRE', 'volume de reserva expiratório', pr.ERV, me.ERV),
    {sigla: 'Raw', nome: 'resistência das vias aéreas', prev: VAZIO, med: VAZIO, pct: VAZIO},
  ];
}
/** a espirometria: a parte lenta, medida na manobra; a forçada, sempre vazia, porque o modelo não tem limitação de
 *  fluxo expiratório (DT-34) */
export function laudoEspiro(caso: CasoKey, age: number, man: Manobra | null, m: Reading): {lenta: LinhaLaudo[]; forcada: LinhaLaudo[]} {
  const pr = previsto(caso, age);
  const me = man ? medidasEspiro(man) : null;
  const l = (sigla: string, nome: string, prev: number, med: number | null): LinhaLaudo => ({sigla, nome, prev: f2(prev), med: med == null ? VAZIO : f2(med), pct: pct(med, prev)});
  const s = (sigla: string, nome: string, med: string): LinhaLaudo => ({sigla, nome, prev: VAZIO, med, pct: VAZIO});
  const vt = m.VTreal;
  return {
    lenta: [
      l('CVL', 'capacidade vital lenta', pr.VC, me && me.CVL),
      l('CI', 'capacidade inspiratória', pr.IC, me && me.CI),
      l('VRE', 'volume de reserva expiratório', pr.ERV, me && me.VRE),
      s('VC', 'volume corrente (L)', vt == null ? VAZIO : f2(vt)),
      s('FR', 'frequência (rpm)', f0(m.p.RR)),
      s('VE', 'ventilação minuto (L/min)', vt == null ? VAZIO : f1(vt * m.p.RR)),
    ],
    forcada: [
      s('CVF', 'capacidade vital forçada', VAZIO),
      s('VEF1', 'volume expiratório forçado no 1º s', VAZIO),
      s('VEF1/CVF', '', VAZIO),
      s('PFE', 'pico de fluxo expiratório', VAZIO),
      s('FEF25–75', 'fluxo entre 25 e 75 % da CVF', VAZIO),
    ],
  };
}

/** [valor, unidade]; o valor é «—» quando o aparelho não mede */
export type VU = [string, string];
/** Os números de cada aparelho, já em texto. A estação os põe nas telas; o COPIAR, numa planilha. */
export function leituras(s: EstadoAparelhos, dPes: number) {
  const {m} = s;
  const p = m.p;
  const vt = m.VTreal;
  const ar = s.preox ? '1,00' : '0,21';
  return {
    ventilador: {
      // CPAP ideal: a pressão na via aérea é a PEEP, e o pico também
      modo: s.peep > 0.1 ? `CPAP ${f0(s.peep)}` : 'ESPONTÂNEA · CPAP 0',
      fio2: `FiO₂ ${s.preox ? 100 : 21} %`,
      ppico: [f0(s.peep), 'cmH₂O'] as VU,
      peep: [f0(s.peep), 'cmH₂O'] as VU,
      fr: [f0(p.RR), 'rpm'] as VU,
      vte: [vt == null ? VAZIO : f0(vt * 1000), 'mL'] as VU,
      ve: [vt == null ? VAZIO : f1(vt * p.RR), 'L/min'] as VU,
      modelo: `Crs ${f0(m.Crs * 1000)} mL/cmH₂O · R ${f1(p.R)} cmH₂O/L/s · auto-PEEP ${m.autoPeep == null ? VAZIO : f1(m.autoPeep)}`,
    },
    balao: {
      pes: [f1(m.Ppl), 'cmH₂O'] as VU,
      pl: [f1(s.peep - m.Ppl), 'cmH₂O'] as VU,
      dpes: [f1(dPes), 'cmH₂O'] as VU,
      pmus: [f1(m.pmus), 'cmH₂O'] as VU,
      modelo: `CL ${f0(p.CL * 1000)} · Ccw ${f0(p.Ccw * 1000)} mL/cmH₂O`,
    },
    monitor: {
      fc: [f0(s.fc), 'bpm'] as VU,
      spo2: [f0(m.SaO2 * 100), '%'] as VU,
      fr: [f0(p.RR), 'rpm'] as VU,
      paco2: `PACO₂ ${f0(m.PACO2)} mmHg`,
    },
    gaso: {
      fio2: ar,
      sao2: [f1(m.SaO2 * 100), '%'] as VU,
      pao2: [f0(m.PAO2), 'mmHg'] as VU,
      paco2: [f0(m.PACO2), 'mmHg'] as VU,
      shunt: [f0(m.shunt * 100), '%'] as VU,
    },
    // o que nenhum aparelho mostra, e onde existiria
    modelo: [
      ['', 'Surfactante no alvéolo', [s.surf ? 'ligado' : 'desligado', ''], 'Não se mede no leito; é a tensão superficial que o modelo usa no ácino.'],
      ['', 'O₂ guardado na CRF', [f0(m.FA * m.V * 1000), 'mL'], 'Conta (CRF × fração alveolar de O₂). É a reserva que a pré-oxigenação enche e a apneia gasta.'],
      ['CC', 'capacidade de fechamento', [f2(m.CC), 'L'], 'Existe em laboratório, pela lavagem de nitrogênio numa respiração única; é um exame raro.'],
      ['', 'Unidades fechadas', [f0(m.closed * 100), '%'], 'Não se mede no leito. A tomografia mostra tecido sem ar; a impedância mostra a distribuição.'],
      ['', 'Shunt', [f0(m.shunt * 100), '%'], 'Pede sangue venoso misto, colhido por cateter de artéria pulmonar.'],
      ['Palv', 'pressão alveolar', [f1(m.Palv), 'cmH₂O'], 'Só se estima com o fluxo e a resistência; nenhum aparelho a lê direto durante o fluxo.'],
      ['V0cw', 'volume de repouso da caixa', [f2(p.V0cw), 'L'], 'Parâmetro do modelo; só se estima em laboratório de fisiologia.'],
      ['VCO₂', 'produção de CO₂', [f0(p.VCO2), 'mL/min'], 'Entrada do cenário; à beira do leito, sai da calorimetria indireta.'],
      ['', 'CC aos 20 anos', [f2(p.CC20), 'L'], 'Parâmetro da equação da CC.'],
      ['', 'Aumento da CC por ano', [f0(p.CCk * 1000), 'mL/ano'], 'Parâmetro da equação da CC.'],
      ['', 'Acréscimo do cenário', [f2(p.CCadd), 'L'], 'Quanto o cenário soma à CC.'],
    ] as [string, string, VU, string][],
  };
}
export type Leituras = ReturnType<typeof leituras>;

/** As linhas do COPIAR: aparelho, parâmetro, valor e unidade. Sempre as mesmas, na mesma ordem; o vazio vai como «—». */
export function linhasAparelhos(s: EstadoAparelhos, dPes: number, man: Manobra | null): [string, string, string, string][] {
  const L = leituras(s, dPes);
  const r = (ap: string, par: string, [v, u]: VU): [string, string, string, string] => [ap, par, v, u];
  const vz = (ap: string, par: string, u: string): [string, string, string, string] => [ap, par, VAZIO, u];
  const me = man ? medidasEspiro(man) : null;
  const lab = noLaboratorio(s.caso, s.m.key, s.age);
  return [
    ['Ventilador', 'Modo', L.ventilador.modo, ''],
    ['Ventilador', 'FiO₂', L.gaso.fio2, ''],
    r('Ventilador', 'Pressão de pico', L.ventilador.ppico),
    r('Ventilador', 'PEEP', L.ventilador.peep),
    r('Ventilador', 'FR', L.ventilador.fr),
    r('Ventilador', 'Volume corrente expirado', L.ventilador.vte),
    r('Ventilador', 'Volume minuto', L.ventilador.ve),
    vz('Ventilador', 'Pressão de platô (pede pausa)', 'cmH₂O'),
    vz('Ventilador', 'Complacência (pede pausa)', 'mL/cmH₂O'),
    vz('Ventilador', 'Resistência (pede pausa)', 'cmH₂O/L/s'),
    vz('Ventilador', 'Auto-PEEP (pede pausa)', 'cmH₂O'),
    r('Balão esofágico', 'Pes ≈ Ppl', L.balao.pes),
    r('Balão esofágico', 'PL = Paw − Pes', L.balao.pl),
    r('Balão esofágico', 'ΔPes na respiração', L.balao.dpes),
    r('Balão esofágico', 'Pmus estimada', L.balao.pmus),
    r('Monitor', 'FC ilustrativa', L.monitor.fc),
    r('Monitor', 'SpO₂', L.monitor.spo2),
    r('Monitor', 'FR', L.monitor.fr),
    vz('Monitor', 'EtCO₂ (não modelado)', 'mmHg'),
    vz('Gasometria', 'pH (não modelado)', ''),
    vz('Gasometria', 'PaO₂ (não modelado)', 'mmHg'),
    vz('Gasometria', 'PaCO₂ (não modelado)', 'mmHg'),
    r('Gasometria', 'SaO₂', L.gaso.sao2),
    r('Gasometria', 'PAO₂ calculada', L.gaso.pao2),
    ['Espirometria', 'CVL', me ? f2(me.CVL) : VAZIO, 'L'],
    ['Espirometria', 'CI', me ? f2(me.CI) : VAZIO, 'L'],
    ['Espirometria', 'VRE', me ? f2(me.VRE) : VAZIO, 'L'],
    vz('Espirometria', 'CVF (não modelada)', 'L'),
    vz('Espirometria', 'VEF1 (não modelado)', 'L'),
    ['Pletismografia (sem CPAP)', 'CPT', f2(lab.TLC), 'L'],
    ['Pletismografia (sem CPAP)', 'CRF', f2(lab.CRF), 'L'],
    ['Pletismografia (sem CPAP)', 'VR', f2(lab.RV), 'L'],
    ['Pletismografia (sem CPAP)', 'CV', f2(lab.VC), 'L'],
    ['Pletismografia (sem CPAP)', 'CI', f2(lab.IC), 'L'],
    ['Pletismografia (sem CPAP)', 'VRE', f2(lab.ERV), 'L'],
    ...L.modelo.map(([sig, nome, vu]) => r('Só o modelo', sig ? `${sig}, ${nome}` : nome, vu)),
  ];
}
export const textoAparelhos = (L: [string, string, string, string][]): string => ['Aparelho\tParâmetro\tValor\tUnidade', ...L.map((l) => l.join('\t'))].join('\n');
