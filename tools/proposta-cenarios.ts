// Proposta, não decisão: como cada cenário ficaria se nascesse de um caso de referência (Lessa 2021) com as
// condições do catálogo de subsídios aplicadas e o V0cw calculado. Imprime o antes e o depois, em Markdown.
// Rodar: node tools/proposta-cenarios.ts   (Node 24+, que lê TypeScript)
// Os números alimentam a ADR-004. Cada escolha sem fonte está marcada «sem fonte» na coluna de notas.
import {closingCap, createLung, Crs, frcStatic, SCEN, volumes, type Command, type Scenario, type ScenarioKey} from '../resources/js/simulador/core/lung.ts';
import {driver} from '../resources/js/simulador/core/drivers/catalogo.ts';
import {calcularReferencia} from '../resources/js/simulador/core/drivers/referencia.ts';
import type {Caso} from '../resources/js/simulador/core/drivers/tipos.ts';
import {v0cwPara} from '../resources/js/simulador/core/drivers/v0cw.ts';

const ref = (caso: Caso) => {
  const vs = calcularReferencia(driver('crf_ref_lessa_2021'), caso);
  const v = (g: string): number => vs.find(x => x.grandeza === g)?.valor ?? NaN;
  return {CPT: v('CPT'), VR: v('VR'), CRF: v('CRF'), CI: v('CI')};
};
const H = ref({sexo: 'M', idade: 30, alturaCm: 175, pesoKg: 72});
const M = ref({sexo: 'F', idade: 30, alturaCm: 162, pesoKg: 60});

/** Monta os parâmetros com a CRF pedida: o V0cw sai da conta, nunca da mão. */
const comCRF = (base: Scenario, o: Partial<Scenario>, crf: number): Scenario => {
  const p = {...base, ...o};
  p.V0cw = v0cwPara(p, crf);
  return p;
};

const normal = comCRF(SCEN.normal, {TLC: H.CPT, RV: H.VR, CL: 0.2, Ccw: 0.2}, H.CRF);
const supino = comCRF(normal, {CL: 0.16, R: 2.5}, H.CRF - 0.73);
const crfSupino = H.CRF - 0.73;
const proposta: Record<ScenarioKey, {p: Scenario; notas: string}> = {
  normal: {p: normal, notas: 'homem, 30 anos, 1,75 m, Lessa 2021 (sentado); CL e Ccw 0,20 como hoje'},
  supino: {p: supino, notas: 'CRF −0,73 L (Watson 2005); CL 0,16 e R 2,5 (Behrakis 1983); Ccw mantida (Estenne 1985)'},
  obeso: {
    p: comCRF(supino, {Ccw: 0.2, CL: 0.2 * (0.043 / 0.084), R: 3.0, RR: 16, VO2: 330, VCO2: 270}, H.CRF * 0.75 - 0.07),
    notas: 'CRF ×0,75 sentado (Jones 2006) e −0,07 L ao deitar (Watson 2005); CL pela razão de Behazin 2010 (medida sob anestesia); Ccw mantida; R, FR e VO₂ sem fonte',
  },
  gestante: {
    p: comCRF(SCEN.normal, {TLC: M.CPT, RV: M.VR * 0.855, CL: 0.2, Ccw: 0.15}, M.CRF * 0.8275),
    notas: 'mulher, 30 anos, 1,62 m; CRF ×0,83 e VR ×0,86 (meio das faixas de LoMauro 2015); CPT mantida; Ccw «diminui» sem valor: 0,15 de hoje, sem fonte',
  },
  anestesia: {
    p: comCRF(supino, {CCadd: 0, VT: 0.45, VO2: 220, VCO2: 180}, crfSupino * 0.839),
    notas: 'CRF ×0,839 sobre o decúbito (Hewlett 1974); CC mantida (Gilmour 1976): sai o CCadd 0,2; CL do decúbito, sem fonte própria',
  },
  atelectasia: {
    p: comCRF(supino, {TLC: H.CPT * 0.85, RV: H.VR * 0.85, CL: 0.16 * 0.85, CCadd: 0.85, VT: 0.45, RR: 16}, crfSupino * 0.85),
    notas: '15 % das unidades colapsadas (Hedenstierna 2010, faixa 15–20 %) tiram 15 % da CPT, do VR, da CL e da CRF do decúbito; CCadd 0,85 de hoje, sem fonte',
  },
  dpoc: {
    p: comCRF(SCEN.dpoc, {TLC: H.CRF * 1.64 + H.CI * 0.69}, H.CRF * 1.64),
    notas: 'VEF₁ 39 % (O’Donnell 2012): CRF 164 % e CI 69 % do previsto, CPT = CRF + CI; VR 3,0, CL 0,4 e R 12 de hoje, sem fonte por estágio',
  },
  sdra: {
    p: comCRF(SCEN.sdra, {CL: 0.05, Ccw: 0.192}, H.CRF * 0.31),
    notas: 'CRF 31 % do previsto (Dellamonica 2011); CL 0,05 e Ccw 0,192, SDRA pulmonar (Gattinoni 1998); CPT 3,5 e VR 1,0 de hoje, sem fonte',
  },
};

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
/** Segundos até a SaO2 cair a 90 % em apneia, depois de 60 s em ar ou 180 s pré-oxigenando. */
function t90(k: ScenarioKey, preox: boolean): number | null {
  const c = cmd({preox});
  const L = createLung(k);
  L.S.V = volumes(L.S.p, 0, 30).CRF;
  const passos = (s: number, cada?: (t: number) => boolean) => {
    for (let i = 0; i < Math.round(s * 60); i++) {
      if (L.step(1 / 60, c) === 'done') c.mode = 'tidal';
      if (cada?.(i / 60)) return i / 60;
    }
    return null;
  };
  passos(preox ? 180 : 60);
  L.startApnea();
  c.mode = 'apneia';
  return passos(900, () => L.read(c).SaO2 < 0.9);
}

function medir(k: ScenarioKey, p: Scenario) {
  const guardado = SCEN[k];
  SCEN[k] = p;
  try {
    const crf = frcStatic(p, 0);
    const idadeCC = 20 + (crf - closingCap(p, 20)) / 0.019;
    return {
      CPT: p.TLC, VR: p.RV, CRF: crf, CI: p.TLC - crf, VRE: crf - p.RV, Crs: Crs(p) * 1000, V0cw: p.V0cw,
      idadeCC, ar: t90(k, false), preox: t90(k, true),
    };
  } finally {
    SCEN[k] = guardado;
  }
}

const n = (x: number | null, d = 2): string => (x === null ? '—' : x.toFixed(d).replace('.', ',').replace('-', '−'));
const linhas: string[] = [];
linhas.push('| Cenário | | CPT | VR | CRF | CI | VRE | Crs (mL/cmH₂O) | V0cw | CC = CRF aos | SaO₂ 90 % em ar | pré-O₂ |');
linhas.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const k of Object.keys(proposta) as ScenarioKey[]) {
  for (const [rot, p] of [['hoje', SCEN[k]], ['proposta', proposta[k].p]] as const) {
    const m = medir(k, p);
    linhas.push(`| ${rot === 'hoje' ? `**${k}**` : ''} | ${rot} | ${n(m.CPT)} | ${n(m.VR)} | ${n(m.CRF)} | ${n(m.CI)} | ${n(m.VRE)} | ${n(m.Crs, 0)} | ${n(m.V0cw)} | ${n(m.idadeCC, 0)} anos | ${n(m.ar, 0)} s | ${n(m.preox, 0)} s |`);
  }
}
console.log(linhas.join('\n'));
console.log('\nNotas:');
for (const [k, v] of Object.entries(proposta)) console.log(`- **${k}:** ${v.notas}.`);
console.log(`\nReferência: homem CPT ${n(H.CPT)}, VR ${n(H.VR)}, CRF ${n(H.CRF)}, CI ${n(H.CI)} · mulher CPT ${n(M.CPT)}, VR ${n(M.VR)}, CRF ${n(M.CRF)}`);
