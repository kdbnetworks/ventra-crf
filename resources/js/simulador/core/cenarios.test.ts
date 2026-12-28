// Os cenários nascem do caso de referência (ADR-004). Estes testes conferem as regras, não só os números: a CRF do
// caso normal é a da equação, a capacidade de fechamento cruza a CRF nas idades de Ruff 1974, a gestação é sempre de
// uma mulher, e a DPOC tem a CI menor que a do normal (a inversão que havia antes).
import {describe, expect, it} from 'vitest';
import {CASO_KEYS, CASOS, cenariosDoCaso, DECUBITO, IDADE_FECHA_DEITADO, IDADE_FECHA_SENTADO, TABELAS, volumesDeReferencia} from './cenarios.ts';
import {closingCap, frcStatic, SCEN_KEYS} from './lung.ts';

describe('os casos da página offline', () => {
  it('homem de 30 anos e 1,75 m; mulher de 30 anos e 1,62 m', () => {
    expect(CASOS.homem).toMatchObject({sexo: 'M', idade: 30, alturaCm: 175});
    expect(CASOS.mulher).toMatchObject({sexo: 'F', idade: 30, alturaCm: 162});
  });

  it('Lessa 2021 dá os volumes do dossiê de subsídios', () => {
    const h = volumesDeReferencia(CASOS.homem);
    expect(h.CPT).toBeCloseTo(6.771, 3);
    expect(h.VR).toBeCloseTo(1.717, 3);
    expect(h.CRF).toBeCloseTo(3.322, 3);
    const m = volumesDeReferencia(CASOS.mulher);
    expect(m.CPT).toBeCloseTo(5.029, 3);
    expect(m.VR).toBeCloseTo(1.312, 3);
    expect(m.CRF).toBeCloseTo(2.397, 3);
  });
});

describe.each(CASO_KEYS)('cenários do caso %s', (caso) => {
  const t = TABELAS[caso];
  const ref = volumesDeReferencia(CASOS[caso]);

  it('todos os oito, na ordem dos botões', () => expect(Object.keys(t)).toEqual(SCEN_KEYS));

  it('a CRF do normal é a da equação, sentado', () => expect(frcStatic(t.normal, 0)).toBeCloseTo(ref.CRF, 6));

  it('deitado, a CRF cai 22 %', () => expect(frcStatic(t.supino, 0)).toBeCloseTo(ref.CRF * DECUBITO, 6));

  it(`a capacidade de fechamento alcança a CRF sentado aos ${IDADE_FECHA_SENTADO} anos e a deitado aos ${IDADE_FECHA_DEITADO}`, () => {
    expect(closingCap(t.normal, IDADE_FECHA_SENTADO)).toBeCloseTo(frcStatic(t.normal, 0), 6);
    expect(closingCap(t.supino, IDADE_FECHA_DEITADO)).toBeCloseTo(frcStatic(t.supino, 0), 6);
  });

  it('aos 30 anos, nem sentado nem deitado as vias aéreas fecham em repouso', () => {
    expect(closingCap(t.normal, 30)).toBeLessThan(frcStatic(t.normal, 0));
    expect(closingCap(t.supino, 30)).toBeLessThan(frcStatic(t.supino, 0));
  });

  it('a anestesia não muda a capacidade de fechamento (Gilmour 1976)', () => expect(closingCap(t.anestesia, 30)).toBeCloseTo(closingCap(t.supino, 30), 9));

  it('na DPOC, a CRF sobe e a capacidade inspiratória cai em relação ao normal', () => {
    expect(frcStatic(t.dpoc, 0)).toBeGreaterThan(frcStatic(t.normal, 0));
    expect(t.dpoc.TLC - frcStatic(t.dpoc, 0)).toBeLessThan(t.normal.TLC - frcStatic(t.normal, 0));
  });

  it('o V0cw de cada cenário fica abaixo da CPT', () => {
    for (const k of SCEN_KEYS) expect(t[k].V0cw, k).toBeLessThan(t[k].TLC);
  });
});

describe('a gestação é sempre de uma mulher', () => {
  it('o caso masculino usa a mulher de referência', () => expect(TABELAS.homem.gestante).toEqual(TABELAS.mulher.gestante));
});

describe('casos fora da faixa da equação', () => {
  it('recusa com a mensagem do driver', () => expect(() => cenariosDoCaso({sexo: 'M', idade: 15, alturaCm: 175})).toThrow(/fora da faixa/));
});
