// O modelo. Um compartimento: o pulmão e a caixa torácica como duas molas em série, um único input (a pressão
// muscular Pmus) e todo o resto — volume, fluxo, CRF, pressões, gases alveolares, fechamento de vias aéreas — como
// função dele. Sem three.js aqui. Unidades: L, cmH2O, s, mmHg. Os valores de cada cenário não moram aqui: saem
// de cenarios.ts, a partir da equação de referência de um caso (ADR-004).

export const PB = 760; // pressão barométrica, mmHg
export const PH2O = 47; // vapor d'água a 37 °C
export const VD = 0.15; // espaço morto anatômico, L

/** Os parâmetros de um cenário (o significado de cada um está no comentário abaixo de Command). */
export interface Scenario {
  name: string;
  sub: string;
  note: string;
  TLC: number;
  RV: number;
  CL: number;
  Ccw: number;
  V0cw: number;
  R: number;
  VT: number;
  RR: number;
  CC20: number;
  CCk: number;
  CCadd: number;
  VO2: number;
  VCO2: number;
}
export type ScenarioKey = 'normal' | 'supino' | 'obeso' | 'gestante' | 'anestesia' | 'atelectasia' | 'dpoc' | 'sdra';
/** 'done' só volta de step(): avisa que uma manobra acabou. */
export type Mode = 'tidal' | 'vc' | 'apneia' | 'done';
/** O que a página manda ao modelo a cada passo. */
export interface Command {
  peep: number;
  age: number;
  preox: boolean;
  surf: boolean;
  mode: Mode;
}

// Cada cenário muda só parâmetros. CRF, VT real, tau e tudo o mais saem da mesma equação.
//   TLC/RV: capacidade pulmonar total e volume residual (L)
//   CL/Ccw: complacência do pulmão e da caixa torácica (L/cmH2O)
//   V0cw: volume de repouso da caixa torácica (onde a caixa não puxa nem empurra)
//   R: resistência das vias aéreas (cmH2O/L/s)
//   VT/RR: volume corrente alvo (L) e frequência (rpm)
//   CC20/CCk: capacidade de fechamento aos 20 anos (L) e quanto ela sobe por ano (L/ano)
//   CCadd: deslocamento da capacidade de fechamento (L)
//   VO2/VCO2: consumo e produção (mL/min)
/** Os cenários, na ordem dos botões. Os valores de cada um vêm de cenariosDoCaso() (cenarios.ts). */
export const SCEN_KEYS: ScenarioKey[] = ['normal', 'supino', 'obeso', 'gestante', 'anestesia', 'atelectasia', 'dpoc', 'sdra'];
/** Uma tabela completa de cenários, a de um caso de referência. */
export type Cenarios = Record<ScenarioKey, Scenario>;

const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const pow10 = (x: number): number => {
  const u = clamp(x, 0, 1);
  const u2 = u * u;
  const u5 = u2 * u2 * u;
  return u5 * u5;
};

/** Pressão de retração elástica do pulmão (cmH2O) no volume V: linear, endurecendo perto da CPT. */
export const PL = (p: Scenario, V: number): number => (V - p.RV) / p.CL + 25 * pow10((V - p.RV) / (p.TLC - p.RV));
/** Pressão de relaxamento da caixa torácica: negativa abaixo de V0cw (quer expandir), rígida perto do VR. */
export const Pcw = (p: Scenario, V: number): number => (V - p.V0cw) / p.Ccw - 15 * pow10(1 - (V - p.RV) / (p.TLC - p.RV));
/** Pressão de relaxamento do sistema respiratório: zero na CRF estática (ou igual à PEEP, com PEEP). */
export const Prs = (p: Scenario, V: number): number => PL(p, V) + Pcw(p, V);
/** Complacência do sistema (L/cmH2O) e constante de tempo (s) na faixa linear. */
export const Crs = (p: Scenario): number => 1 / (1 / p.CL + 1 / p.Ccw);
export const tau = (p: Scenario): number => p.R * Crs(p);

/** CRF estática: o volume em que Prs = PEEP, por bissecção. */
export const frcStatic = (p: Scenario, peep = 0): number => {
  let a = p.RV;
  let b = p.TLC;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (Prs(p, m) - peep > 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
};
/** Capacidade de fechamento (L): sobe com a idade; vias aéreas das bases fecham abaixo dela (ADR-004). */
export const closingCap = (p: Scenario, age: number): number => p.CC20 + p.CCk * (age - 20) + p.CCadd;
/** Fração das unidades dependentes com vias aéreas fechadas no volume V. */
export const closedFrac = (p: Scenario, V: number, age: number): number => {
  const cc = closingCap(p, age);
  return clamp((cc - V) / Math.max(0.2, cc - p.RV), 0, 1);
};
/** Saturação da hemoglobina (Hill, P50 26,8 mmHg, n 2,7) para uma PO2 em mmHg. */
export const sat = (po2: number): number => {
  const x = Math.pow(Math.max(0, po2) / 26.8, 2.7);
  return x / (1 + x);
};
/** Lei de Laplace: pressão (cmH2O) para manter uma bolha de raio r (µm) com tensão T (mN/m). */
export const laplace = (T: number, r: number): number => (2 * T) / r * 10.2;
/** Tensão superficial da interface alveolar: com surfactante cai quase a zero quando o alvéolo encolhe. */
export const tension = (surf: boolean, rRel: number): number => (surf ? 2 + 28 * rRel * rRel : 70);

/** Volumes e capacidades de um cenário, com a CRF que o modelo dá. */
export const volumes = (p: Scenario, peep: number, age: number) => {
  const CRF = frcStatic(p, peep);
  const ERV = Math.max(0, CRF - p.RV);
  const IC = p.TLC - CRF;
  return {TLC: p.TLC, RV: p.RV, CRF, ERV, IC, VC: p.TLC - p.RV, IRV: Math.max(0, IC - p.VT), CC: closingCap(p, age)};
};

/**
 * O estado integrado da máquina. step(dt, cmd) avança o compartimento; cmd traz PEEP, idade, FiO2, as manobras
 * (modo 'tidal' | 'vc' | 'apneia') e o surfactante. Tudo o que a tela mostra sai de read().
 */
export function createLung(tabela: Cenarios, key: ScenarioKey = 'normal') {
  const S = {
    key,
    tabela,
    p: {...tabela[key]} as Scenario,
    t: 0,
    V: 2.3,
    Q: 0,
    phase: 0, // segundos no ciclo
    vi: 0, // volume inspirado neste ciclo (para o espaço morto)
    Vmin: 2.3,
    Vmax: 2.8,
    lastMin: 2.3,
    lastMax: 2.8,
    endExp: 2.3, // volume ao fim da última expiração (CRF dinâmica)
    FA: 0.137, // fração alveolar de O2
    FC: 0.056, // fração alveolar de CO2
    FCv: 0.0645, // CO2 "venoso": o reservatório corporal de CO2 que alimenta o alvéolo (≈ 46 mmHg)
    pmus: 0,
    closed: 0, // fração fechada, média móvel
    trapped: 0, // fração fechada há tempo bastante para o sangue ter esgotado o O2 dela: é a que conta como shunt
    syncTrapped: true, // no próximo passo, põe trapped no equilíbrio do cenário (o paciente novo já chega assim)
    blind: 0, // segundos de transição que ainda faltam: o volume neste trecho não entra em Vmin/Vmax
    peepPrev: 0, // a PEEP do passo anterior: mexer nela também é transição
    track0: 0, // fase (s) em que a medição do ciclo atual começou
    ok: false, // já houve um ciclo medido inteiro depois da última transição
    apneaT: 0,
    vcT: 0,
    instab: 0, // instabilidade alveolar sem surfactante, 0..1
    saPrev: 0.97,
    ampK: 1,
    trace: new Float32Array(1200), // 20 s a 60 Hz
    ti: 0,
  };
  // Recomeça o ciclo depois de uma troca de cenário ou de uma manobra. O volume dos primeiros 3 tau ainda é a
  // transição e fica fora da medição; o VT real e a auto-PEEP só voltam quando houver um ciclo medido inteiro.
  // Sem isto mostravam o salto de um cenário para o outro, ou a manobra que acabou, como respiração corrente.
  const restartCycle = () => {
    S.phase = 0;
    S.Vmin = S.V;
    S.Vmax = S.V;
    S.vi = 0;
    S.blind = 3 * tau(S.p);
    S.track0 = 0;
    S.ok = false;
  };
  const setScenario = (k: ScenarioKey) => {
    S.key = k;
    S.p = {...S.tabela[k]};
    S.vcT = 0;
    S.ampK = 1;
    S.syncTrapped = true;
    restartCycle();
  };
  const stepOnce = (dt: number, c: Command): Mode => {
    const p = S.p;
    const peep = c.peep || 0;
    const Tcyc = 60 / p.RR;
    const Ti = 0.4 * Tcyc;
    // o degrau de volume de uma PEEP nova não é respiração: sem isto o VT real mostrava o degrau (0,79 L na
    // atelectasia ao ir a PEEP 10) e o controle de esforço cortava a amplitude por ele. O ritmo segue; só a
    // medição recomeça, como numa troca de cenário.
    if (peep !== S.peepPrev) {
      S.peepPrev = peep;
      S.blind = 3 * tau(p);
      S.ok = false;
    }
    // a pressão muscular: um seno na inspiração, nada na expiração (passiva); as manobras se sobrepõem
    let pmus = 0;
    let mode = c.mode;
    if (mode === 'vc') {
      // capacidade vital lenta: até a CPT, pausa, até o VR, pausa, volta. Os alvos de pressão são os da CPT e do VR,
      // sem folga: o volume para neles, e a CV medida na manobra é a CPT menos o VR (ADR-009 D-146). Com a folga
      // de ±3 cmH₂O que havia, a manobra passava até 77 mL da CPT e até 60 mL do VR.
      S.vcT += dt;
      const u = S.vcT;
      const pTop = Prs(p, p.TLC) - peep;
      const pBot = Prs(p, p.RV) - peep;
      const sm = (a: number, b: number, x: number) => {
        const k = clamp((x - a) / (b - a), 0, 1);
        return k * k * (3 - 2 * k);
      };
      if (u < 3.0) pmus = pTop * sm(0, 2.2, u);
      else if (u < 4.0) pmus = pTop;
      else if (u < 8.0) pmus = pTop + (pBot - pTop) * sm(4.0, 6.5, u);
      else if (u < 9.0) pmus = pBot;
      else if (u < 10.5) pmus = pBot * (1 - sm(9.0, 10.5, u));
      else mode = 'done';
      restartCycle();
    } else if (mode === 'apneia') {
      pmus = 0;
      S.apneaT += dt;
      restartCycle();
    } else {
      S.phase += dt;
      if (S.phase >= Tcyc) {
        S.phase -= Tcyc;
        // só vale o ciclo cuja medição começou antes do pico da inspiração
        if (S.blind <= 0 && S.track0 <= 0.8 * Ti) {
          S.lastMin = S.Vmin;
          S.lastMax = S.Vmax;
          S.endExp = S.V;
          S.ok = true;
          // o centro respiratório corrige o esforço para manter o volume corrente alvo
          const vt = S.lastMax - S.lastMin;
          if (vt > 0.05) S.ampK = clamp(S.ampK * Math.sqrt(clamp(p.VT / vt, 0.7, 1.4)), 0.4, 3);
        }
        S.Vmin = S.V;
        S.Vmax = S.V;
        S.vi = 0;
        S.track0 = 0;
      }
      // amplitude que produz ~VT na dinâmica: VT/Crs com margem pela resistência
      const w = (Math.PI * tau(p)) / Ti;
      const amp = (p.VT / Crs(p)) * Math.sqrt(1 + w * w) * S.ampK;
      pmus = S.phase < Ti ? amp * Math.sin((Math.PI * S.phase) / Ti) : 0;
    }
    S.pmus = pmus;
    // a equação do compartimento: R·Q = Pmus + PEEP − Prs(V)
    const Q = (pmus + peep - Prs(p, S.V)) / p.R;
    S.Q = Q;
    S.V = clamp(S.V + Q * dt, p.RV * 0.98, p.TLC * 1.01);
    S.Vmin = Math.min(S.Vmin, S.V);
    S.Vmax = Math.max(S.Vmax, S.V);
    if (S.blind > 0) {
      S.blind -= dt;
      S.Vmin = S.V;
      S.Vmax = S.V;
      S.track0 = S.phase;
    }
    // gases alveolares: o ar novo só chega depois do espaço morto; O2 sai para o sangue, CO2 entra
    const fi = c.preox ? 1.0 : 0.21;
    const vo2 = p.VO2 / 60000;
    const vco2 = p.VCO2 / 60000;
    if (Q > 0) {
      S.vi += Q * dt;
      if (S.vi > VD) {
        S.FA += ((Q * (fi - S.FA)) / S.V) * dt;
        S.FC += ((Q * (0 - S.FC)) / S.V) * dt;
      }
    }
    // o sangue também é reservatório: ~1 L de O2 ligado à hemoglobina, liberado quando a saturação cai
    const saNow = sat(S.FA * (PB - PH2O) - 8);
    const release = (S.saPrev - saNow) * 1.0;
    S.saPrev = saNow;
    S.FA = clamp(S.FA - (vo2 * dt - release) / S.V, 0.0, 1.0);
    // o CO2 entra no alvéolo pelo gradiente venoso–alveolar; o corpo é um reservatório enorme (≈ 40 L
    // equivalentes), por isso na apneia a PACO2 sobe ~3 a 4 mmHg/min e não dispara
    const inflow = Math.max(0, 0.39 * (S.FCv - S.FC));
    S.FC = clamp(S.FC + (inflow / S.V) * dt, 0.0, 0.3);
    S.FCv = clamp(S.FCv + ((vco2 - inflow) / 40) * dt, 0.03, 0.3);
    // fechar não é ainda shunt: a unidade fechada guarda gás e o sangue leva ~40 s a esgotar o O2 dela; reabrir
    // devolve a ventilação em segundos. Por isso uma capacidade vital (3 s no VR) quase não mexe na SaO2, e a SDRA,
    // que já chega com as bases fechadas, entra com o shunt de equilíbrio (no volume médio do ciclo, ~CRF + 0,3·VT).
    if (S.syncTrapped) {
      S.closed = S.trapped = closedFrac(p, frcStatic(p, peep) + 0.3 * p.VT, c.age);
      S.syncTrapped = false;
    }
    // fechamento das vias aéreas dependentes, filtrado
    const cf = closedFrac(p, S.V, c.age);
    S.closed += (cf - S.closed) * (1 - Math.exp(-dt / 1.5));
    S.trapped += (S.closed - S.trapped) * (1 - Math.exp(-dt / (S.closed > S.trapped ? 40 : 3)));
    // sem surfactante, a instabilidade de Laplace cresce; com ele, resolve
    S.instab = clamp(S.instab + (c.surf ? -dt / 1.2 : dt / 2.5), 0, 1);
    S.t += dt;
    return mode;
  };
  /** Troca o caso de referência (outra tabela de cenários) e recarrega o cenário atual a partir dela. */
  const setTabela = (t: Cenarios, k: ScenarioKey = S.key) => {
    S.tabela = t;
    setScenario(k);
  };
  return {
    S,
    setScenario,
    setTabela,
    startVC() {
      S.vcT = 0;
    },
    startApnea() {
      S.apneaT = 0;
    },
    /** avança dt segundos em subpassos; devolve o modo ('done' quando uma manobra acabou) */
    step(dt: number, c: Command): Mode {
      const n = Math.max(1, Math.ceil(dt / 0.004));
      const h = dt / n;
      let mode = c.mode;
      for (let i = 0; i < n; i++) mode = stepOnce(h, c);
      S.trace[S.ti] = S.V;
      S.ti = (S.ti + 1) % S.trace.length;
      return mode;
    },
    /** tudo o que a página lê */
    read(c: Command) {
      const p = S.p;
      const vols = volumes(p, c.peep, c.age);
      const PAO2 = S.FA * (PB - PH2O);
      const PACO2 = S.FC * (PB - PH2O);
      const shunt = 0.03 + 0.45 * S.trapped;
      const Palv = (c.peep || 0) - p.R * S.Q; // pressão alveolar: a da boca menos a queda resistiva
      const steady = S.ok && c.mode !== 'vc' && c.mode !== 'apneia';
      const sa = (1 - shunt) * sat(PAO2 - 8) + shunt * 0.75;
      const rRel = clamp((S.V - p.RV) / (p.TLC - p.RV), 0.05, 1);
      return {
        ...vols,
        key: S.key,
        p,
        t: S.t,
        V: S.V,
        Q: S.Q,
        pmus: S.pmus,
        Palv,
        // pressão pleural: a alveolar menos a retração do pulmão (= Pcw − Pmus). Só é −PL sem PEEP e sem fluxo.
        Ppl: Palv - PL(p, S.V),
        PL: PL(p, S.V),
        Pcw: Pcw(p, S.V),
        Prs: Prs(p, S.V),
        Crs: Crs(p),
        tau: tau(p),
        // null enquanto a respiração ainda não assentou (troca de cenário, manobra, apneia): a tela mostra «—»
        VTreal: steady ? Math.max(0, S.lastMax - S.lastMin) : null,
        endExp: S.endExp,
        autoPeep: steady ? Math.max(0, Prs(p, S.endExp) - (c.peep || 0)) : null,
        FA: S.FA,
        FC: S.FC,
        PAO2,
        PACO2,
        SaO2: sa,
        shunt,
        closed: S.closed,
        apneaT: S.apneaT,
        vcT: S.vcT,
        instab: S.instab,
        rRel,
        inflate: (S.V - p.RV) / (p.TLC - p.RV),
        phaseName: c.mode === 'apneia' ? 'APNEIA' : c.mode === 'vc' ? (S.pmus > 0 ? 'INSPIRAÇÃO MÁXIMA' : 'EXPIRAÇÃO MÁXIMA') : S.Q > 0.02 ? 'INSPIRAÇÃO' : S.Q < -0.02 ? 'EXPIRAÇÃO PASSIVA' : 'PAUSA · NA CRF',
        trace: S.trace,
        ti: S.ti,
      };
    },
  };
}

/** O modelo integrado, como createLung o devolve. */
export type Lung = ReturnType<typeof createLung>;
/** Tudo o que a página lê do modelo num quadro. */
export type Reading = ReturnType<Lung['read']>;
