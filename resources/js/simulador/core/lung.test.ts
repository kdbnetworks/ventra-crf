// Os valores de conferência do modelo. Cada número aqui é uma decisão registrada (docs/adrs/ADR-002.md) ou uma
// medição da revisão (docs/kb/KB-002-simulador.md): se um teste quebrar, a mudança no modelo precisa de ADR nova.
import {describe, expect, it} from 'vitest';
import {createLung, frcStatic, Pcw, SCEN, volumes, type Command, type Lung, type ScenarioKey} from './lung.ts';

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
const lungAt = (k: ScenarioKey, c: Command): Lung => {
  const L = createLung(k);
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
  const esperado: Record<ScenarioKey, number> = {normal: 2.38, supino: 2.08, obeso: 1.99, gestante: 1.89, anestesia: 1.93, atelectasia: 1.84, dpoc: 3.68, sdra: 1.42};
  for (const [k, crf] of Object.entries(esperado)) it(`${k}: ${crf} L`, () => expect(frcStatic(SCEN[k as ScenarioKey], 0)).toBeCloseTo(crf, 2));
});

describe('apneia e reservatórios', () => {
  it('em ar, a SaO2 cai a 90 % em ~38 s', () => {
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
    expect(t90!).toBeGreaterThan(36);
    expect(t90!).toBeLessThan(40);
  });

  it('pré-oxigenado por 3 min, a SaO2 cai a 90 % em ~8,2 min, e a PACO2 sobe ~3,5 mmHg/min depois do salto inicial', () => {
    const c = cmd({preox: true});
    const L = lungAt('normal', c);
    run(L, c, 180);
    L.startApnea();
    c.mode = 'apneia';
    let t90: number | null = null;
    const paco2: Record<number, number> = {};
    run(L, c, 900, (t) => {
      const m = L.read(c);
      if (t90 === null && m.SaO2 < 0.9) t90 = t;
      if (Math.abs(t - 60) < 1e-6 || Math.abs(t - 300) < 1e-6) paco2[Math.round(t)] = m.PACO2;
    });
    expect(t90! / 60).toBeGreaterThan(7.9);
    expect(t90! / 60).toBeLessThan(8.5);
    const slope = (paco2[300] - paco2[60]) / 4;
    expect(slope).toBeGreaterThan(3.2);
    expect(slope).toBeLessThan(3.8);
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
    expect(vmax).toBeGreaterThan(SCEN.normal.TLC - 0.1);
    expect(vmin).toBeLessThan(SCEN.normal.RV + 0.1);
    expect(sa).toBeGreaterThan(0.93);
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
