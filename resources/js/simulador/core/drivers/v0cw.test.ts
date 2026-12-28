// O V0cw calculado põe a CRF estática do modelo onde a referência manda. Os números da Lessa conferem com o
// dossiê de subsídios (§2), que fixa a complacência do pulmão e usa os volumes sem arredondar.
import {describe, expect, it} from 'vitest';
import {TABELAS} from '../cenarios.ts';
import {frcStatic, type Scenario} from '../lung.ts';
import {CATALOGO, driver} from './catalogo.ts';
import {calcularReferencia} from './referencia.ts';
import type {Caso} from './tipos.ts';
import {v0cwPara} from './v0cw.ts';

const lessa = (caso: Caso) => {
  const vs = calcularReferencia(driver('crf_ref_lessa_2021'), caso);
  const v = (g: string) => vs.find(x => x.grandeza === g)?.valor ?? NaN;
  return {TLC: v('CPT'), RV: v('VR'), CRF: v('CRF')};
};
const homem = lessa({sexo: 'M', idade: 30, alturaCm: 175});
const mulher = lessa({sexo: 'F', idade: 30, alturaCm: 162});

describe('V0cw a partir da CRF de referência', () => {
  it('com CL 0,20 (o do simulador): 4,86 L no homem e 3,39 L na mulher', () => {
    expect(v0cwPara({...homem, CL: 0.2, Ccw: 0.2}, homem.CRF)).toBeCloseTo(4.86, 2);
    expect(v0cwPara({...mulher, CL: 0.2, Ccw: 0.2}, mulher.CRF)).toBeCloseTo(3.39, 2);
  });

  it('com CL 0,21 (Behrakis 1983, sentado): 4,78 L e 3,34 L', () => {
    expect(v0cwPara({...homem, CL: 0.21, Ccw: 0.2}, homem.CRF)).toBeCloseTo(4.78, 2);
    expect(v0cwPara({...mulher, CL: 0.21, Ccw: 0.2}, mulher.CRF)).toBeCloseTo(3.34, 2);
  });

  it('o modelo devolve a CRF pedida', () => {
    const p: Scenario = {...TABELAS.homem.normal, ...homem};
    p.V0cw = v0cwPara(p, homem.CRF);
    expect(frcStatic(p, 0)).toBeCloseTo(homem.CRF, 6);
  });

  it('os 6 casos com volumes medidos cabem no modelo (compatibilidade, não validação)', () => {
    for (const c of CATALOGO.casos_volumes_medidos) {
      const base = c.caso.startsWith('DPOC') ? TABELAS.homem.dpoc : TABELAS.homem.normal;
      const p: Scenario = {...base, TLC: c.CPT, RV: c.VR};
      p.V0cw = v0cwPara(p, c.CRF);
      expect(frcStatic(p, 0), c.caso).toBeCloseTo(c.CRF, 6);
    }
  });

  it('recusa CRF fora do intervalo entre o VR e a CPT', () => {
    expect(() => v0cwPara({TLC: 5.8, RV: 1.2, CL: 0.2, Ccw: 0.2}, 1.1)).toThrow(RangeError);
  });
});
