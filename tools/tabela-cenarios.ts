// A tabela dos cenários como o simulador os monta (core/cenarios.ts), para os dois casos da página. Imprime em
// Markdown o que a ADR-004 e o KB-002 citam. Rodar: node tools/tabela-cenarios.ts   (Node 24+, que lê TypeScript)
// As colunas de SaO₂ medem a apneia que saiu da tela (DT-17): servem para ver quando a correção mover os números.
import {CASO_KEYS, CASOS, TABELAS, volumesDeReferencia, type CasoKey} from '../resources/js/simulador/core/cenarios.ts';
import {closedFrac, closingCap, createLung, Crs, frcStatic, SCEN_KEYS, volumes, type Command, type Scenario, type ScenarioKey} from '../resources/js/simulador/core/lung.ts';

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
/** Segundos até a SaO2 cair a 90 % em apneia, depois de 60 s em ar ou 180 s pré-oxigenando. */
function t90(caso: CasoKey, k: ScenarioKey, preox: boolean): number | null {
  const c = cmd({preox});
  const L = createLung(TABELAS[caso], k);
  L.S.V = volumes(L.S.p, 0, 30).CRF;
  const passos = (s: number, cada?: () => boolean) => {
    for (let i = 0; i < Math.round(s * 60); i++) {
      if (L.step(1 / 60, c) === 'done') c.mode = 'tidal';
      if (cada?.()) return i / 60;
    }
    return null;
  };
  passos(preox ? 180 : 60);
  L.startApnea();
  c.mode = 'apneia';
  return passos(900, () => L.read(c).SaO2 < 0.9);
}

function medir(caso: CasoKey, k: ScenarioKey, p: Scenario) {
  const crf = frcStatic(p, 0);
  return {
    CPT: p.TLC, VR: p.RV, CRF: crf, CI: p.TLC - crf, VRE: crf - p.RV, Crs: Crs(p) * 1000, V0cw: p.V0cw,
    CC: closingCap(p, 30), idadeCC: 20 + (crf - p.CC20 - p.CCadd) / p.CCk, fechadas: closedFrac(p, crf + 0.3 * p.VT, 30),
    ar: t90(caso, k, false), preox: t90(caso, k, true),
  };
}

const n = (x: number | null, d = 2): string => (x === null ? '—' : x.toFixed(d).replace('.', ',').replace('-', '−'));
for (const caso of CASO_KEYS) {
  const c = CASOS[caso];
  const r = volumesDeReferencia(c);
  console.log(`\n### ${caso === 'homem' ? 'Homem' : 'Mulher'}, ${c.idade} anos, ${n(c.alturaCm / 100)} m, sentado`);
  console.log(`\nLessa 2021: CPT ${n(r.CPT)}, VR ${n(r.VR)}, CRF ${n(r.CRF)}, CI ${n(r.CI)} L.\n`);
  console.log('| Cenário | CPT | VR | CRF | CI | VRE | Crs (mL/cmH₂O) | V0cw | CC aos 30 | CC = CRF aos | fechadas em repouso | SaO₂ 90 % em ar | pré-O₂ |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const k of SCEN_KEYS) {
    const m = medir(caso, k, TABELAS[caso][k]);
    console.log(`| ${k} | ${n(m.CPT)} | ${n(m.VR)} | ${n(m.CRF)} | ${n(m.CI)} | ${n(m.VRE)} | ${n(m.Crs, 0)} | ${n(m.V0cw)} | ${n(m.CC)} | ${n(m.idadeCC, 0)} anos | ${n(m.fechadas * 100, 0)} % | ${n(m.ar, 0)} s | ${n(m.preox, 0)} s |`);
  }
}
