// O quadro inteiro do modelo como linhas (ADR-008 D-133): todos os parâmetros, agrupados, com a origem de cada um.
// A barra lateral que os mostrava saiu com a estação de aparelhos (ADR-009 D-144); as linhas ficam, puras e com teste,
// e vão inteiras no segundo bloco do COPIAR da estação.
import {CASOS, type CasoKey} from '../core/cenarios.ts';
import type {Mode, Reading} from '../core/lung.ts';
import {SCEN_LABEL, fmt} from './console.ts';

/** cenário: entrada do cenário escolhido; controle: o que se ajusta no console; calculado: sai do modelo a cada quadro */
export type Origem = 'cenário' | 'controle' | 'calculado';
export interface Linha {
  grupo: string;
  /** a sigla da tela (CPT, VR...), em mono; vazia quando não há */
  sigla: string;
  nome: string;
  valor: string;
  unidade: string;
  origem: Origem;
}
/** o que a tabela lê do quadro: o mesmo do console, menos o que é só da tela */
export interface TabelaEstado {
  m: Reading;
  mode: Mode;
  caso: CasoKey;
  preox: boolean;
  surf: boolean;
  peep: number;
  age: number;
  fc: number;
}
export const GRUPOS_TABELA = ['CASO E CENÁRIO', 'VOLUMES', 'CAPACIDADE DE FECHAMENTO', 'MECÂNICA', 'PRESSÕES AGORA', 'VENTILAÇÃO E GASES', 'CORAÇÃO'] as const;

const f0 = (x: number) => fmt(x, 0);
const f1 = (x: number) => fmt(x, 1);
const f2 = (x: number) => fmt(x, 2);
const ml = (litros: number) => f0(litros * 1000);
const capital = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** As linhas da tabela, sempre as mesmas e na mesma ordem; só os valores mudam de um quadro para outro. */
export function linhas(s: TabelaEstado): Linha[] {
  const {m} = s;
  const p = m.p;
  const caso = CASOS[s.caso];
  const L: Linha[] = [];
  let grupo: string = GRUPOS_TABELA[0];
  const add = (sigla: string, nome: string, valor: string, unidade: string, origem: Origem) => L.push({grupo, sigla, nome, valor, unidade, origem});

  add('', 'Caso de referência', `${s.caso === 'homem' ? 'Homem' : 'Mulher'}, ${caso.idade} anos, ${f2(caso.alturaCm / 100)} m, ${caso.pesoKg} kg`, '', 'controle');
  add('', 'Cenário', capital(SCEN_LABEL[m.key]), '', 'controle');
  add('', 'Volumes de referência', 'Lessa 2021', '', 'cenário');
  add('', 'Postura da medida de referência', 'sentada', '', 'cenário');
  add('', 'Idade (move só a CC)', f0(s.age), 'anos', 'controle');
  add('', 'PEEP · CPAP', f0(s.peep), 'cmH₂O', 'controle');
  add('FiO₂', 'fração inspirada de O₂', s.preox ? '1,00' : '0,21', '', 'controle');
  add('', 'Surfactante (no alvéolo)', s.surf ? 'ligado' : 'desligado', '', 'controle');
  add('', 'Manobra', s.mode === 'vc' ? 'capacidade vital' : 'respiração corrente', '', 'controle');
  add('', 'Fase', capital(m.phaseName).replace(/\bcrf\b/, 'CRF'), '', 'calculado');

  grupo = GRUPOS_TABELA[1];
  add('CPT', 'capacidade pulmonar total', f2(p.TLC), 'L', 'cenário');
  add('VR', 'volume residual', f2(p.RV), 'L', 'cenário');
  add('CV', 'capacidade vital', f2(m.VC), 'L', 'calculado');
  add('CRF', 'capacidade residual funcional, estática', f2(m.CRF), 'L', 'calculado');
  add('VRE', 'volume de reserva expiratório', f2(m.ERV), 'L', 'calculado');
  add('CI', 'capacidade inspiratória', f2(m.IC), 'L', 'calculado');
  add('VRI', 'volume de reserva inspiratório', f2(m.IRV), 'L', 'calculado');
  add('VC', 'volume corrente, alvo', f2(p.VT), 'L', 'cenário');
  add('VC', 'volume corrente, medido', m.VTreal == null ? '—' : f2(m.VTreal), 'L', 'calculado');
  add('V', 'volume agora', f2(m.V), 'L', 'calculado');
  add('', 'Volume no fim da expiração', f2(m.endExp), 'L', 'calculado');
  add('', 'O₂ na CRF', f0(m.FA * m.V * 1000), 'mL', 'calculado');

  grupo = GRUPOS_TABELA[2];
  add('CC', 'capacidade de fechamento', f2(m.CC), 'L', 'calculado');
  add('', 'CC aos 20 anos', f2(p.CC20), 'L', 'cenário');
  add('', 'Aumento da CC por ano', ml(p.CCk), 'mL/ano', 'cenário');
  add('', 'Acréscimo do cenário', f2(p.CCadd), 'L', 'cenário');
  add('', 'Unidades fechadas', f0(m.closed * 100), '%', 'calculado');
  add('', 'Shunt', f0(m.shunt * 100), '%', 'calculado');

  grupo = GRUPOS_TABELA[3];
  add('CL', 'complacência do pulmão', ml(p.CL), 'mL/cmH₂O', 'cenário');
  add('Ccw', 'complacência da caixa torácica', ml(p.Ccw), 'mL/cmH₂O', 'cenário');
  add('Crs', 'complacência do sistema', ml(m.Crs), 'mL/cmH₂O', 'calculado');
  add('V0cw', 'volume de repouso da caixa', f2(p.V0cw), 'L', 'cenário');
  add('R', 'resistência das vias aéreas', f1(p.R), 'cmH₂O/L/s', 'cenário');
  add('τ', 'constante de tempo, R·C', f2(m.tau), 's', 'calculado');
  add('', 'Auto-PEEP', m.autoPeep == null ? '—' : f1(m.autoPeep), 'cmH₂O', 'calculado');

  grupo = GRUPOS_TABELA[4];
  add('Pmus', 'pressão muscular', f1(m.pmus), 'cmH₂O', 'calculado');
  add('Palv', 'pressão alveolar', f1(m.Palv), 'cmH₂O', 'calculado');
  add('Ppl', 'pressão pleural', f1(m.Ppl), 'cmH₂O', 'calculado');
  add('PL', 'retração do pulmão', f1(m.PL), 'cmH₂O', 'calculado');
  add('Pcw', 'pressão da caixa torácica', f1(m.Pcw), 'cmH₂O', 'calculado');
  add('Prs', 'pressão do sistema', f1(m.Prs), 'cmH₂O', 'calculado');
  add('', 'Fluxo (+ entra, − sai)', f2(m.Q), 'L/s', 'calculado');

  grupo = GRUPOS_TABELA[5];
  add('FR', 'frequência respiratória', f0(p.RR), 'rpm', 'cenário');
  add('VO₂', 'consumo de O₂', f0(p.VO2), 'mL/min', 'cenário');
  add('VCO₂', 'produção de CO₂', f0(p.VCO2), 'mL/min', 'cenário');
  add('PAO₂', 'O₂ alveolar', f0(m.PAO2), 'mmHg', 'calculado');
  add('PACO₂', 'CO₂ alveolar', f0(m.PACO2), 'mmHg', 'calculado');
  add('SaO₂', 'saturação arterial', f1(m.SaO2 * 100), '%', 'calculado');

  grupo = GRUPOS_TABELA[6];
  add('FC', 'frequência cardíaca, ilustrativa', f0(s.fc), 'bpm', 'controle');
  return L;
}

/** A tabela como texto separado por tabulação, para colar numa planilha. */
export const comoTexto = (L: Linha[]): string =>
  ['Grupo\tSigla\tParâmetro\tValor\tUnidade\tOrigem', ...L.map((l) => [l.grupo, l.sigla, l.nome, l.valor, l.unidade, l.origem].join('\t'))].join('\n');
