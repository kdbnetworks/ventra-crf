// Os aparelhos da estação (ADR-009 D-144 a D-146): o espirômetro mede a CV do modelo, os laudos trazem o previsto do
// caso de referência sem veredito, e as linhas do COPIAR são sempre as mesmas.
import {describe, expect, it} from 'vitest';
import {CASO_KEYS, TABELAS, type CasoKey} from '../core/cenarios.ts';
import {createLung, SCEN_KEYS, volumes, type Command, type ScenarioKey} from '../core/lung.ts';
import {chaveDe, criarLeitor, laudoEspiro, laudoPleto, linhasAparelhos, medidasEspiro, textoAparelhos, type EstadoAparelhos} from './aparelhos.ts';

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
/** o modelo e o leitor avançando juntos, como na página */
const sessao = (caso: CasoKey, key: ScenarioKey, c: Command, naCRF = true) => {
  const L = createLung(TABELAS[caso], key);
  if (naCRF) L.S.V = volumes(L.S.p, c.peep, c.age).CRF;
  const leitor = criarLeitor();
  let t = 0;
  const run = (s: number) => {
    for (let i = 0; i < Math.round(s * 60); i++) {
      if (L.step(1 / 60, c) === 'done') c.mode = 'tidal';
      t += 1 / 60;
      leitor.amostrar({m: L.read(c), mode: c.mode, peep: c.peep}, chaveDe(caso, key), t, 0);
    }
  };
  const estado = (): EstadoAparelhos => ({m: L.read(c), mode: c.mode, caso, preox: c.preox, surf: c.surf, peep: c.peep, age: c.age, fc: 70});
  return {L, leitor, run, estado};
};

describe('espirômetro', () => {
  for (const caso of CASO_KEYS)
    for (const key of ['normal', 'dpoc', 'sdra'] as ScenarioKey[])
      it(`${caso}, ${key}: a CVL da manobra é a CV do modelo, e CI + VRE = CVL`, () => {
        const c = cmd();
        const S = sessao(caso, key, c);
        S.run(30);
        expect(S.leitor.manobra(chaveDe(caso, key))).toBeNull();
        S.L.startVC();
        c.mode = 'vc';
        S.run(12);
        const man = S.leitor.manobra(chaveDe(caso, key));
        expect(man).not.toBeNull();
        const me = medidasEspiro(man!);
        const p = TABELAS[caso][key];
        expect(me.CVL).toBeCloseTo(p.TLC - p.RV, 2);
        expect(me.CI + me.VRE).toBeCloseTo(me.CVL, 6);
        // o ponto de partida é o fim da expiração: perto da CRF, ou acima dela na DPOC, que não esvazia até a CRF
        // estática antes da inspiração seguinte (a hiperinsuflação dinâmica, que encolhe a CI medida)
        const crf = volumes(p, 0, 30).CRF;
        if (key === 'dpoc') expect(man!.V0 - crf).toBeGreaterThan(0.05);
        else expect(Math.abs(man!.V0 - crf)).toBeLessThan(0.05);
      });
  it('a manobra logo ao abrir a página, antes de um ciclo inteiro, parte da CRF e não do volume inicial', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c, false);
    S.run(0.4);
    S.L.startVC();
    c.mode = 'vc';
    S.run(12);
    const man = S.leitor.manobra(chaveDe('homem', 'normal'));
    expect(man).not.toBeNull();
    const v = volumes(TABELAS.homem.normal, 0, 30);
    expect(man!.V0).toBeCloseTo(v.CRF, 3);
    expect(medidasEspiro(man!).CI).toBeCloseTo(v.IC, 2);
  });
  it('uma manobra interrompida não vale', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c);
    S.run(20);
    S.L.startVC();
    c.mode = 'vc';
    S.run(5);
    c.mode = 'tidal';
    S.run(2);
    expect(S.leitor.manobra(chaveDe('homem', 'normal'))).toBeNull();
  });
  it('a alça corrente guarda cerca de uma respiração e zera na manobra', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c);
    S.run(20);
    const n = S.leitor.corrente().length;
    expect(n).toBeGreaterThan(60 * 5);
    expect(n).toBeLessThan(60 * 6);
    S.L.startVC();
    c.mode = 'vc';
    S.run(1);
    expect(S.leitor.corrente().length).toBe(0);
  });
  it('a ΔPes de uma respiração tranquila fica entre 2 e 10 cmH₂O', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c);
    S.run(20);
    expect(S.leitor.dPes()).toBeGreaterThan(2);
    expect(S.leitor.dPes()).toBeLessThan(10);
  });
});

describe('laudos', () => {
  it('pletismografia no NORMAL: medido igual ao previsto, 100 %', () => {
    for (const l of laudoPleto('homem', 'normal', 30)) {
      expect(l.med, l.sigla).toBe(l.prev);
      if (l.pct !== '—') expect(l.pct, l.sigla).toBe('100');
    }
  });
  it('pletismografia com vírgula decimal e o Raw vazio', () => {
    const L = laudoPleto('mulher', 'dpoc', 30);
    expect(L.map((l) => l.sigla)).toEqual(['CPT', 'CRF', 'VR', 'VR/CPT', 'CV', 'CI', 'VRE', 'Raw']);
    expect(L[0].med).toMatch(/^\d,\d\d$/);
    expect(L[7]).toMatchObject({prev: '—', med: '—', pct: '—'});
  });
  it('espirometria: sem manobra, a parte lenta fica vazia; a forçada fica sempre vazia', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c);
    S.run(15);
    const {lenta, forcada} = laudoEspiro('homem', 30, null, S.estado().m);
    expect(lenta.slice(0, 3).map((l) => l.med)).toEqual(['—', '—', '—']);
    expect(lenta[0].prev).toBe('5,05');
    for (const l of forcada) expect([l.prev, l.med, l.pct]).toEqual(['—', '—', '—']);
  });
});

describe('COPIAR', () => {
  const nomes = (caso: CasoKey, key: ScenarioKey, c: Command) => {
    const S = sessao(caso, key, c);
    S.run(12);
    return linhasAparelhos(S.estado(), S.leitor.dPes(), null).map((l) => `${l[0]}|${l[1]}|${l[3]}`);
  };
  it('as mesmas linhas, na mesma ordem, em todo caso, cenário e PEEP', () => {
    const base = nomes('homem', 'normal', cmd());
    for (const caso of CASO_KEYS) for (const key of SCEN_KEYS) expect(nomes(caso, key, cmd({peep: key === 'sdra' ? 10 : 0}))).toEqual(base);
  });
  it('o texto tem o cabeçalho e uma linha por parâmetro, separados por tabulação', () => {
    const c = cmd();
    const S = sessao('homem', 'normal', c);
    S.run(12);
    const L = linhasAparelhos(S.estado(), S.leitor.dPes(), null);
    const txt = textoAparelhos(L).split('\n');
    expect(txt[0]).toBe('Aparelho\tParâmetro\tValor\tUnidade');
    expect(txt.length).toBe(L.length + 1);
    for (const l of txt) expect(l.split('\t').length).toBe(4);
    expect(L.find((l) => l[1] === 'CPT')?.[2]).toBe(TABELAS.homem.normal.TLC.toFixed(2).replace('.', ','));
  });
});
