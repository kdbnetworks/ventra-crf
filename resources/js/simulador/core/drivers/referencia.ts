// Drivers de referência: valores esperados de CPT, CRF, VR e afins para um caso (sexo, idade, altura, peso).
// Regras da spec (docs/specs/spec-drivers.md §3): nada sem fonte, população e faixa; fora da faixa não extrapola;
// mais de uma equação aparece lado a lado, sem vencedora; R² abaixo de 0,30 ganha aviso.
import {CATALOGO, driversDoTipo, fonte} from './catalogo.ts';
import type {Caso, Driver, Equacao, Fonte, ValorDeReferencia} from './tipos.ts';

const SEM_FONTE: Fonte = {cit: 'sem fonte', leitura: '—'};

const coef = (x: number): string => String(Math.abs(x)).replace('.', ',');

/** A equação em notação legível, como o artigo a escreve: constante primeiro, depois os termos. */
export function formula(e: Equacao, alturaEm: 'cm' | 'm'): string {
  const termos = [`${e.const < 0 ? '−' : ''}${coef(e.const)}`];
  const soma = (c: number | undefined, nome: string): void => {
    if (c) termos.push(`${c < 0 ? '−' : '+'} ${coef(c)}·${nome}`);
  };
  soma(e.altura, `altura (${alturaEm})`);
  soma(e.idade, 'idade');
  soma(e.idade2, 'idade²');
  soma(e.peso, 'peso (kg)');
  const linear = termos.join(' ');
  return e.escala === 'ln' ? `exp(${linear})` : linear;
}

/** O valor da equação para o caso, sem conferir faixa. */
export function avaliar(e: Equacao, alturaEm: 'cm' | 'm', caso: Caso): number {
  const h = alturaEm === 'm' ? caso.alturaCm / 100 : caso.alturaCm;
  const linear =
    e.const + e.altura * h + e.idade * caso.idade + (e.idade2 ?? 0) * caso.idade * caso.idade + e.peso * (caso.pesoKg ?? 0);
  return e.escala === 'ln' ? Math.exp(linear) : linear;
}

const quem = (caso: Caso): string => (caso.sexo === 'M' ? 'homens' : 'mulheres');

/** Por que a equação não vale para o caso, ou null se vale. */
function foraDaFaixa(d: Driver, e: Equacao | null, caso: Caso): string | null {
  const idade = d.idade?.[caso.sexo];
  if (idade && (caso.idade < idade[0] || caso.idade > idade[1]))
    return `fora da faixa: a equação vale de ${idade[0]} a ${idade[1]} anos para ${quem(caso)}`;
  const altura = d.altura_cm?.[caso.sexo];
  if (altura && (caso.alturaCm < altura[0] || caso.alturaCm > altura[1]))
    return `fora da faixa: a equação vale de ${altura[0]} a ${altura[1]} cm para ${quem(caso)}`;
  if (d.imc && caso.pesoKg !== undefined) {
    const imc = caso.pesoKg / (caso.alturaCm / 100) ** 2;
    if (imc < d.imc[0] || imc > d.imc[1]) return `fora da faixa: a equação vale para IMC de ${d.imc[0]} a ${d.imc[1]}`;
  }
  if (e && e.peso !== 0 && caso.pesoKg === undefined) return 'a equação pede o peso';
  return null;
}

function avisos(d: Driver, e: Equacao, caso: Caso): string | undefined {
  const lista: string[] = [];
  if (e.r2 !== null && e.r2 < 0.3) lista.push(`esta equação explica só ${Math.round(e.r2 * 100)} % da variação`);
  if (d.imc && caso.pesoKg === undefined) lista.push('IMC não conferido: falta o peso');
  return lista.length ? lista.join('; ') : undefined;
}

/** Todos os valores que um driver de referência dá para o caso, na ordem do catálogo. */
export function calcularReferencia(d: Driver, caso: Caso): ValorDeReferencia[] {
  if (d.tipo !== 'referencia') throw new Error(`${d.key} não é driver de referência`);
  const [idadeMin, idadeMax] = d.idade?.[caso.sexo] ?? [NaN, NaN];
  const comum = {
    driver: d.key,
    rotulo: d.titulo,
    unidade: 'L' as const,
    fonte: d.fonte ? fonte(d.fonte) : SEM_FONTE,
    populacao: d.populacao ?? '',
    metodo: d.metodo ?? '',
    idadeMin,
    idadeMax,
    status: d.status,
    versaoDoCatalogo: CATALOGO.versao,
  };

  // Driver com coeficientes mas sem a equação completa (o GLI, que depende das tabelas de spline).
  if (!d.equacoes) {
    if (!d.coeficientes) return [];
    return Object.keys(d.coeficientes).map(grandeza => ({
      ...comum,
      grandeza,
      valor: null,
      aplicavel: false,
      motivoSeNao: `o cálculo depende de ${d.depende_de ?? 'dados que o catálogo não traz'}`,
      formula: '',
      r2: null,
      erroPadrao: null,
      escalaDoErro: 'L' as const,
    }));
  }

  const alturaEm = d.altura_em ?? 'cm';
  return d.equacoes
    .filter(e => e.sexo === caso.sexo)
    .map(e => {
      const motivo = foraDaFaixa(d, e, caso);
      const v: ValorDeReferencia = {
        ...comum,
        grandeza: e.metrica,
        valor: motivo ? null : avaliar(e, alturaEm, caso),
        aplicavel: !motivo,
        formula: formula(e, alturaEm),
        r2: e.r2,
        erroPadrao: e.see ?? e.rsd ?? null,
        escalaDoErro: e.rsd !== undefined && e.escala === 'ln' ? 'ln' : 'L',
      };
      if (motivo) v.motivoSeNao = motivo;
      const aviso = avisos(d, e, caso);
      if (aviso) v.aviso = aviso;
      if (e.alerta ?? d.alerta) v.alerta = e.alerta ?? d.alerta;
      return v;
    });
}

/** Os valores de todas as equações de referência do catálogo, lado a lado. */
export const referenciasDoCaso = (caso: Caso): ValorDeReferencia[] =>
  driversDoTipo('referencia').flatMap(d => calcularReferencia(d, caso));
