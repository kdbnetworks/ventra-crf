// A ponte entre a referência e o modelo (driver crf_mod_v0cw_derivado do catálogo).
// Hoje a CRF de cada cenário sai do V0cw ajustado à mão. Pelo caminho com fonte, a equação de referência dá CPT,
// VR e CRF, e o V0cw é calculado para que a CRF estática do modelo (Prs = 0) caia exatamente na CRF pedida:
//   Prs(CRF) = PL(CRF) + (CRF − V0cw)/Ccw − 15·(1 − u)^10 = 0,   u = (CRF − VR)/(CPT − VR)
//   ⇒ V0cw = CRF + Ccw·[PL(CRF) − 15·(1 − u)^10]
// A conta acerta qualquer CRF entre o VR e a CPT por construção: acertar não valida nada. O que pede fonte são as
// complacências (CL, Ccw) que entram nela.
import {PL, type Scenario} from '../lung.ts';

export type Mecanica = Pick<Scenario, 'TLC' | 'RV' | 'CL' | 'Ccw'>;

/** O volume de repouso da caixa (L) que põe a CRF estática do modelo em `crf`. */
export function v0cwPara(m: Mecanica, crf: number): number {
  if (!(crf > m.RV && crf < m.TLC))
    throw new RangeError(`a CRF (${crf} L) precisa ficar entre o VR (${m.RV} L) e a CPT (${m.TLC} L)`);
  const u = (crf - m.RV) / (m.TLC - m.RV);
  return crf + m.Ccw * (PL(m as Scenario, crf) - 15 * Math.pow(1 - u, 10));
}
