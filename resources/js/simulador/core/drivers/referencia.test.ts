// Os números de conferência vêm do próprio catálogo (casos_de_conferencia), calculados pela pesquisa a partir
// dos artigos. Se uma equação mudar no catálogo, estes testes dizem qual.
import {describe, expect, it} from 'vitest';
import {CATALOGO, driver} from './catalogo.ts';
import {calcularReferencia, referenciasDoCaso} from './referencia.ts';
import type {Caso} from './tipos.ts';

const homem30: Caso = {sexo: 'M', idade: 30, alturaCm: 175, pesoKg: 72};
const valor = (key: string, caso: Caso, grandeza: string) => {
  const v = calcularReferencia(driver(key), caso).find(x => x.grandeza === grandeza);
  if (!v) throw new Error(`${key} não dá ${grandeza}`);
  return v;
};

describe('casos de conferência do catálogo', () => {
  for (const c of CATALOGO.casos_de_conferencia) {
    const caso: Caso = {sexo: c.sexo, idade: c.idade, alturaCm: c.altura_cm, pesoKg: c.peso_kg};
    for (const [key, esperado] of Object.entries(c.esperado)) {
      it(`${key}: ${c.sexo}, ${c.idade} anos, ${c.altura_cm} cm`, () => {
        for (const [grandeza, numero] of Object.entries(esperado)) {
          const v = valor(key, caso, grandeza);
          expect(v.aplicavel, grandeza).toBe(true);
          expect(v.valor, grandeza).toBeCloseTo(numero, 2);
        }
      });
    }
  }
});

describe('regras da spec', () => {
  it('todo valor traz fonte, população, faixa e status', () => {
    const todos = referenciasDoCaso(homem30);
    // Lessa 6, Neder 4, GLI 3 (sem cálculo), DALFUMAT 3, Ibáñez 1
    expect(todos.length).toBe(17);
    for (const v of todos) {
      expect(v.fonte.cit, v.driver).not.toBe('sem fonte');
      expect(v.populacao, v.driver).not.toBe('');
      expect(Number.isFinite(v.idadeMin) && Number.isFinite(v.idadeMax), v.driver).toBe(true);
      expect(v.status).toBe('proposto');
    }
  });

  it('fora da faixa de idade não extrapola e diz o motivo', () => {
    const v = valor('crf_ref_lessa_2021', {...homem30, idade: 20}, 'CRF');
    expect(v.aplicavel).toBe(false);
    expect(v.valor).toBeNull();
    expect(v.motivoSeNao).toBe('fora da faixa: a equação vale de 25 a 88 anos para homens');
  });

  it('fora da faixa de altura e de IMC também', () => {
    expect(valor('crf_ref_neder_1999', {...homem30, alturaCm: 190}, 'CRF').motivoSeNao).toMatch(/155 a 185 cm/);
    expect(valor('crf_ref_lessa_2021', {...homem30, pesoKg: 110}, 'CRF').motivoSeNao).toMatch(/IMC de 18 a 30/);
  });

  it('equação com peso não se aplica sem o peso', () => {
    const {pesoKg: _, ...semPeso} = homem30;
    const v = valor('crf_ref_dalfumat_2026', semPeso, 'CRF');
    expect(v.aplicavel).toBe(false);
    expect(v.motivoSeNao).toBe('a equação pede o peso');
  });

  it('R² abaixo de 0,30 ganha o aviso', () => {
    expect(valor('crf_ref_lessa_2021', homem30, 'CRF').aviso).toBe('esta equação explica só 18 % da variação');
    expect(valor('crf_ref_neder_1999', homem30, 'CPT').aviso).toBeUndefined();
  });

  it('o GLI aparece, mas não se aplica sem as tabelas de spline', () => {
    const gli = calcularReferencia(driver('crf_ref_gli_2021'), homem30);
    expect(gli.map(v => v.grandeza).sort()).toEqual(['CPT', 'CRF', 'VR']);
    for (const v of gli) {
      expect(v.aplicavel).toBe(false);
      expect(v.motivoSeNao).toMatch(/spline/);
    }
  });

  it('Ibáñez dá a CRF deitado (equação de segunda mão, com alerta)', () => {
    const m = valor('crf_ref_ibanez_1982_supino', homem30, 'CRF');
    const f = valor('crf_ref_ibanez_1982_supino', {sexo: 'F', idade: 30, alturaCm: 162}, 'CRF');
    expect(m.valor).toBeCloseTo(2.54, 2);
    expect(f.valor).toBeCloseTo(1.83, 2);
    expect(m.alerta).toMatch(/segunda mão/);
  });

  it('a fórmula sai legível, com vírgula decimal', () => {
    expect(valor('crf_ref_lessa_2021', homem30, 'CRF').formula).toBe('−4,123 + 0,041·altura (cm) + 0,009·idade');
    expect(valor('crf_ref_dalfumat_2026', homem30, 'CRF').formula).toMatch(/^exp\(/);
  });
});
