// Os cenários nascem de um caso de referência (ADR-004, D-55 e §4 ratificada em 28/12/2026).
// A equação de Lessa 2021 dá CPT, VR, CRF e CI para a pessoa sentada; cada condição aplica o que a fonte mede; o
// V0cw sai da conta (drivers/v0cw.ts), nunca da mão. Onde não há fonte, o número é o de antes e está marcado
// «sem fonte» no comentário. DPOC e SDRA têm ressalvas em discussão com a especialista (ADR-004 §4).
import {driver} from './drivers/catalogo.ts';
import {calcularReferencia} from './drivers/referencia.ts';
import type {Caso} from './drivers/tipos.ts';
import {v0cwPara} from './drivers/v0cw.ts';
import type {Cenarios, Scenario} from './lung.ts';

export type CasoKey = 'homem' | 'mulher';
/** Os dois casos da página offline: adultos de 30 anos, sentados. Na versão com conta, o caso é configurável. */
export const CASOS: Record<CasoKey, Caso> = {
  homem: {sexo: 'M', idade: 30, alturaCm: 175, pesoKg: 72},
  mulher: {sexo: 'F', idade: 30, alturaCm: 162, pesoKg: 60},
};
export const CASO_KEYS: CasoKey[] = ['homem', 'mulher'];
export const REFERENCIA = 'crf_ref_lessa_2021';

/** CPT, VR, CRF e CI da equação de referência para o caso (L). */
export function volumesDeReferencia(caso: Caso) {
  const vs = calcularReferencia(driver(REFERENCIA), caso);
  const v = (g: string): number => {
    const x = vs.find(r => r.grandeza === g);
    if (!x?.aplicavel || x.valor === null) throw new RangeError(`${REFERENCIA} não dá ${g} para o caso: ${x?.motivoSeNao ?? 'sem equação'}`);
    return x.valor;
  };
  return {CPT: v('CPT'), VR: v('VR'), CRF: v('CRF'), CI: v('CI')};
}

/**
 * Ao deitar, a CRF cai 0,73 L em Watson 2005: 22 % da CRF do homem de referência. Para a mulher, vale a mesma
 * proporção (inferência, sem fonte própria). O Ibáñez 1982 deitado dá 2,54 L, 24 % abaixo da Lessa sentado.
 */
export const DECUBITO = 0.78;
/** A capacidade de fechamento alcança a CRF sentado aos 65 anos e a CRF deitado aos 44 (Ruff 1974). */
export const IDADE_FECHA_SENTADO = 65;
export const IDADE_FECHA_DEITADO = 44;

/**
 * A capacidade de fechamento do caso, como reta na idade: CC = CC20 + CCk·(idade − 20). Ela é da pessoa, não da
 * posição: a mesma reta cruza a CRF sentado aos 65 anos e a CRF deitado aos 44.
 */
export function fechamento(ref: {VR: number; CRF: number}) {
  const deitado = ref.CRF * DECUBITO;
  const CCk = (ref.CRF - deitado) / (IDADE_FECHA_SENTADO - IDADE_FECHA_DEITADO);
  const CC20 = ref.CRF - CCk * (IDADE_FECHA_SENTADO - 20);
  return {CC20, CCk};
}

/** Monta um cenário com a CRF pedida: o V0cw é calculado. */
const comCRF = (p: Omit<Scenario, 'V0cw'>, crf: number): Scenario => ({...p, V0cw: v0cwPara(p, crf)});

export function cenariosDoCaso(caso: Caso): Cenarios {
  const ref = volumesDeReferencia(caso);
  const cc = fechamento(ref);
  const homem = caso.sexo === 'M';
  const base = {TLC: ref.CPT, RV: ref.VR, CL: 0.2, Ccw: 0.2, R: 2.0, VT: 0.5, RR: 12, ...cc, CCadd: 0, VO2: 250, VCO2: 200};
  const crfDeitado = ref.CRF * DECUBITO;
  const decubito = {...base, CL: 0.16, R: 2.5}; // Behrakis 1983; a Ccw não muda (Estenne 1985)

  // A gestação é sempre de uma mulher: com o caso masculino, usa a mulher de referência.
  const gest = homem ? CASOS.mulher : caso;
  const refG = volumesDeReferencia(gest);

  return {
    normal: comCRF(
      {
        ...base,
        name: `${homem ? 'Homem' : 'Mulher'} · sentado`,
        sub: 'REFERÊNCIA · LESSA 2021',
        note: 'Sentado, o pulmão e a caixa torácica se equilibram perto da metade da CPT. Os volumes vêm de Lessa 2021. A CRF fica acima da capacidade de fechamento.',
      },
      ref.CRF,
    ),
    supino: comCRF(
      {
        ...decubito,
        name: 'Decúbito dorsal',
        sub: 'VÍSCERAS SOBRE O DIAFRAGMA',
        note: 'Deitado, o conteúdo abdominal empurra o diafragma para cima. Com a caixa em repouso num volume menor, a CRF cai cerca de 22 %.',
      },
      crfDeitado,
    ),
    // CRF ×0,75 sentado com IMC 30 (Jones 2006) e só −0,07 L ao deitar (Watson 2005). Quem endurece é o pulmão:
    // CL pela razão obeso/controle de Behazin 2010 (medida sob anestesia); a Ccw fica (Behazin 2010, Suratt 1984).
    // R, frequência e VO2: sem fonte.
    obeso: comCRF(
      {
        ...decubito,
        CL: 0.2 * (0.043 / 0.084),
        R: 3.0,
        RR: 16,
        VO2: 330,
        VCO2: 270,
        name: 'Obesidade · deitado',
        sub: 'PULMÃO EM VOLUME BAIXO',
        note: 'A CRF já é menor sentado e cai pouco ao deitar. O pulmão, trabalhando em volume baixo, perde complacência; a da caixa torácica fica perto do normal.',
      },
      ref.CRF * 0.75 - 0.07,
    ),
    // CRF ×0,83 e VR ×0,86, o meio das faixas de LoMauro 2015; CPT mantida. A Ccw «diminui» sem valor na fonte:
    // fica 0,15, sem fonte. VO2 +20 % (LoMauro 2015: até +21 %). A frequência não muda e o volume corrente sobe
    // (LoMauro 2015); o VT de 0,65 L é sem fonte.
    gestante: comCRF(
      {
        ...base,
        TLC: refG.CPT,
        RV: refG.VR * 0.855,
        ...fechamento(refG),
        Ccw: 0.15,
        VT: 0.65,
        RR: 12,
        VO2: 300,
        VCO2: 240,
        name: 'Gestação · 3º trimestre',
        sub: 'ÚTERO ELEVA O DIAFRAGMA',
        note: 'Com o útero elevando o diafragma, a CRF cai cerca de 17 % e a CPT se mantém. O consumo de O₂ sobe cerca de 20 %. Os volumes partem da mulher de referência.',
      },
      refG.CRF * 0.8275,
    ),
    // CRF ×0,839 sobre o decúbito (Hewlett 1974). A capacidade de fechamento não muda (Gilmour 1976).
    anestesia: comCRF(
      {
        ...decubito,
        VT: 0.45,
        VO2: 220,
        VCO2: 180,
        name: 'Anestesia geral',
        sub: 'SEM TÔNUS · DEITADO',
        note: 'Sem tônus muscular, a CRF cai cerca de 16 % além do decúbito. Como a capacidade de fechamento não muda, a CRF chega perto dela.',
      },
      crfDeitado * 0.839,
    ),
    // 15 % das unidades colapsadas (Hedenstierna 2010: 15 a 20 % na base) saem da CPT, do VR, da CL e da CRF do
    // decúbito. O CCadd fecha as bases em repouso e reabre com PEEP 10: valor didático, sem fonte.
    atelectasia: comCRF(
      {
        ...decubito,
        TLC: ref.CPT * 0.85,
        RV: ref.VR * 0.85,
        CL: 0.16 * 0.85,
        RR: 16,
        VT: 0.45,
        CCadd: 0.6,
        name: 'Atelectasia · deitado',
        sub: 'BASES FECHADAS EM REPOUSO',
        note: 'Com a CRF abaixo da capacidade de fechamento, unidades das bases fecham em repouso e fazem shunt. A PEEP as reabre; as colapsadas seguem sem ar.',
      },
      crfDeitado * 0.85,
    ),
    // Ressalva em discussão. VEF1 39 % (O'Donnell 2012): CRF 164 % e CI 69 % do previsto, CPT = CRF + CI. VR 175 %
    // do previsto, CL 0,4 e R 12: sem fonte por estágio.
    dpoc: comCRF(
      {
        ...base,
        TLC: ref.CRF * 1.64 + ref.CI * 0.69,
        RV: ref.VR * 1.75,
        CL: 0.4,
        R: 12,
        VT: 0.45,
        RR: 15,
        CCadd: 0.2,
        VO2: 260,
        VCO2: 210,
        name: 'DPOC · enfisema',
        sub: 'PERDA DE RETRAÇÃO',
        note: 'Com a perda de retração elástica e as vias aéreas estreitas, a expiração não termina antes da inspiração seguinte. A CRF sobe à custa da capacidade inspiratória.',
      },
      ref.CRF * 1.64,
    ),
    // Ressalva em discussão. Com a CRF em 31 % do previsto (Dellamonica 2011), o modelo quebra: ela encosta no VR.
    // Até a especialista dizer o que VR e CPT são no pulmão da SDRA, ficam os valores de antes, também os da
    // capacidade de fechamento (VR + 0,25 + 0,019 por ano), sem fonte.
    sdra: {
      TLC: 3.5,
      RV: 1.0,
      CL: 0.05,
      Ccw: 0.2,
      V0cw: 2.6,
      R: 4.0,
      VT: 0.4,
      RR: 24,
      CC20: 1.25,
      CCk: 0.019,
      CCadd: 0.6,
      VO2: 300,
      VCO2: 240,
      name: 'SDRA',
      sub: '"BABY LUNG"',
      note: 'Com alvéolos inundados ou colapsados, a complacência cai porque sobra pouco pulmão aerado. Parte do sangue passa sem trocar gás (shunt).',
    },
  };
}

/** As tabelas prontas dos dois casos da página. */
export const TABELAS: Record<CasoKey, Cenarios> = {homem: cenariosDoCaso(CASOS.homem), mulher: cenariosDoCaso(CASOS.mulher)};
