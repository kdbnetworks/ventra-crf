// Os valores de conferência do modelo. Cada número aqui é uma decisão registrada (docs/adrs/ADR-002.md e ADR-004.md)
// ou uma medição da revisão (docs/kb/KB-002-simulador.md): se um teste quebrar, a mudança no modelo precisa de ADR nova.
// Os cenários são os do homem de referência (30 anos, 1,75 m, sentado; Lessa 2021), salvo onde o teste diz outro.
import {describe, expect, it} from 'vitest';
import {TABELAS} from './cenarios.ts';
import {createLung, frcStatic, Pcw, volumes, type Command, type Lung, type ScenarioKey} from './lung.ts';

const T = TABELAS.homem;

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
const lungAt = (k: ScenarioKey, c: Command): Lung => {
  const L = createLung(T, k);
  L.S.V = volumes(L.S.p, c.peep, c.age).CRF;
  return L;
};
/** avança s segundos em quadros de 1/60 s, como a página; devolve o modo do último passo */
const run = (L: Lung, c: Command, s: number, each?: (t: number) => void) => {
  for (let i = 0; i < Math.round(s * 60); i++) {
    if (L.step(1 / 60, c) === 'done') c.mode = 'tidal';
    each?.(i / 60);
  }
};

describe('CRF estática de cada cenário (PEEP 0)', () => {
  const esperado: Record<'homem' | 'mulher', Record<ScenarioKey, number>> = {
    homem: {normal: 3.32, supino: 2.59, obeso: 2.42, gestante: 1.98, anestesia: 2.17, atelectasia: 2.2, dpoc: 5.45, sdra: 1.42},
    mulher: {normal: 2.4, supino: 1.87, obeso: 1.73, gestante: 1.98, anestesia: 1.57, atelectasia: 1.59, dpoc: 3.93, sdra: 1.42},
  };
  for (const caso of ['homem', 'mulher'] as const)
    for (const [k, crf] of Object.entries(esperado[caso])) it(`${caso}, ${k}: ${crf} L`, () => expect(frcStatic(TABELAS[caso][k as ScenarioKey], 0)).toBeCloseTo(crf, 2));
});

// A apneia saiu da tela (DT-17): com os volumes de referência, o modelo dá tempos acima dos medidos (Jense 1991:
// 364 ± 24 s pré-oxigenado). Os números abaixo são os do modelo, guardados para ver quando a correção os mover.
describe('apneia e reservatórios', () => {
  it('em ar, a SaO2 cai a 90 % em ~50 s', () => {
    const c = cmd();
    const L = lungAt('normal', c);
    run(L, c, 60);
    L.startApnea();
    c.mode = 'apneia';
    let t90: number | null = null;
    run(L, c, 120, (t) => {
      if (t90 === null && L.read(c).SaO2 < 0.9) t90 = t;
    });
    expect(t90).not.toBeNull();
    expect(t90!).toBeGreaterThan(48);
    expect(t90!).toBeLessThan(52);
  });

  it('pré-oxigenado por 3 min, a SaO2 cai a 90 % em ~11,1 min, e a PACO2 sobe ~3,3 mmHg/min depois do salto inicial', () => {
    const c = cmd({preox: true});
    const L = lungAt('normal', c);
    run(L, c, 180);
    L.startApnea();
    c.mode = 'apneia';
    let t90: number | null = null;
    const paco2: Record<number, number> = {};
    run(L, c, 1200, (t) => {
      const m = L.read(c);
      if (t90 === null && m.SaO2 < 0.9) t90 = t;
      if (Math.abs(t - 60) < 1e-6 || Math.abs(t - 300) < 1e-6) paco2[Math.round(t)] = m.PACO2;
    });
    expect(t90! / 60).toBeGreaterThan(10.8);
    expect(t90! / 60).toBeLessThan(11.5);
    const slope = (paco2[300] - paco2[60]) / 4;
    expect(slope).toBeGreaterThan(3.0);
    expect(slope).toBeLessThan(3.6);
  });
});

describe('capacidade vital', () => {
  it('chega à CPT e ao VR sem derrubar a SaO2 de um adulto normal (shunt atrasado)', () => {
    const c = cmd();
    const L = lungAt('normal', c);
    run(L, c, 60);
    L.startVC();
    c.mode = 'vc';
    let vmin = Infinity;
    let vmax = -Infinity;
    let sa = 1;
    run(L, c, 20, () => {
      const m = L.read(c);
      vmin = Math.min(vmin, m.V);
      vmax = Math.max(vmax, m.V);
      sa = Math.min(sa, m.SaO2);
    });
    expect(vmax).toBeGreaterThan(T.normal.TLC - 0.1);
    expect(vmin).toBeLessThan(T.normal.RV + 0.1);
    expect(sa).toBeGreaterThan(0.93);
  });
  // ADR-009 D-146: a espirometria mede a CVL na manobra; ela tem de ser a CV do modelo, sem passar da CPT nem do VR
  for (const caso of ['homem', 'mulher'] as const)
    for (const peep of [0, 10])
      it(`para na CPT e no VR em todos os cenários (${caso}, PEEP ${peep})`, () => {
        for (const k of Object.keys(TABELAS[caso]) as ScenarioKey[]) {
          const c = cmd({peep});
          const L = createLung(TABELAS[caso], k);
          L.S.V = volumes(L.S.p, peep, 30).CRF;
          run(L, c, 30);
          L.startVC();
          c.mode = 'vc';
          let vmin = Infinity;
          let vmax = -Infinity;
          run(L, c, 11, () => {
            const m = L.read(c);
            vmin = Math.min(vmin, m.V);
            vmax = Math.max(vmax, m.V);
          });
          expect(vmax, k).toBeLessThanOrEqual(L.S.p.TLC + 0.002);
          expect(vmax, k).toBeGreaterThan(L.S.p.TLC - 0.005);
          expect(vmin, k).toBeGreaterThanOrEqual(L.S.p.RV - 0.002);
          expect(vmin, k).toBeLessThan(L.S.p.RV + 0.005);
        }
      });
});

describe('pressão pleural', () => {
  it('na SDRA com PEEP 10, na pausa expiratória, é Pcw (~−4,8 cmH2O), não −PL', () => {
    const c = cmd({peep: 10});
    const L = lungAt('sdra', c);
    run(L, c, 30);
    while (L.S.phase < 60 / L.S.p.RR - 0.05) L.step(1 / 60, c);
    const m = L.read(c);
    // vale na equação; aqui difere em ~5e-6 porque o fluxo guardado é o do início do subpasso e o volume, o do fim
    expect(m.Ppl).toBeCloseTo(m.Pcw - m.pmus, 4);
    expect(m.Ppl).toBeCloseTo(Pcw(L.S.p, m.V), 0);
    expect(m.Ppl).toBeGreaterThan(-6);
    expect(m.Ppl).toBeLessThan(-3.5);
  });
});

describe('VT real e auto-PEEP só depois de um ciclo medido inteiro', () => {
  it('logo depois de trocar para a DPOC é null; depois de assentar, fica perto do alvo', () => {
    const c = cmd();
    const L = lungAt('gestante', c);
    run(L, c, 30);
    L.setScenario('dpoc');
    run(L, c, 0.5);
    expect(L.read(c).VTreal).toBeNull();
    expect(L.read(c).autoPeep).toBeNull();
    run(L, c, 30);
    const m = L.read(c);
    expect(m.VTreal).not.toBeNull();
    expect(m.VTreal!).toBeGreaterThan(0.35);
    expect(m.VTreal!).toBeLessThan(0.55);
    expect(m.autoPeep!).toBeGreaterThan(0);
    expect(m.autoPeep!).toBeLessThan(1);
  });

  it('mudar a PEEP também é transição', () => {
    const c = cmd();
    const L = lungAt('atelectasia', c);
    run(L, c, 30);
    expect(L.read(c).VTreal).not.toBeNull();
    c.peep = 10;
    run(L, c, 0.2);
    expect(L.read(c).VTreal).toBeNull();
  });
});

describe('atelectasia', () => {
  it('as bases ficam fechadas em repouso e a PEEP 10 as reabre', () => {
    const c = cmd();
    const L = lungAt('atelectasia', c);
    const v = volumes(L.S.p, 0, 30);
    expect(v.CRF).toBeLessThan(v.CC);
    run(L, c, 60);
    expect(L.read(c).closed).toBeGreaterThan(0.25);
    c.peep = 10;
    run(L, c, 30);
    expect(L.read(c).closed).toBeLessThan(0.02);
  });
});
