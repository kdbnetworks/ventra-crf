// O que o render recebe a cada quadro e a paleta das peças. Metros; y para cima, +z é anterior, +x é a esquerda da
// pessoa (a direita de quem a encara).

export const COL = {
  bone: '#efe4d2',
  cartilage: '#dfe6e6',
  disc: '#cdd4d6',
  lung: '#e39a8c',
  lungGlass: '#f0b4a6',
  lungLow: '#9fb0bd',
  lungO2: '#ffd2a8',
  grey: '#a39a92',
  muscle: '#b4584a',
  heart: '#b87070',
  airway: '#d9b48c',
  accent: '#e3562a',
  cap: '#c84a4a',
  vein: '#5a6fb0',
};

/** Os órgãos que se escolhem, isolam e ocultam no 3D (ADR-007 D-113): grupos das peças do GLB. */
export const ORGAOS = ['pulmao_d', 'pulmao_e', 'coracao', 'diafragma', 'vias', 'caixa', 'coluna'] as const;
export type Orgao = (typeof ORGAOS)[number];
export const ORGAO_NOME: Record<Orgao, string> = {
  pulmao_d: 'PULMÃO DIREITO',
  pulmao_e: 'PULMÃO ESQUERDO',
  coracao: 'CORAÇÃO',
  diafragma: 'DIAFRAGMA',
  vias: 'VIAS AÉREAS',
  caixa: 'CAIXA TORÁCICA',
  coluna: 'COLUNA',
};
/** o órgão de uma peça do GLB, pelo nome e pela categoria que o pipeline grava */
export const orgaoDe = (nome: string, categoria: string): Orgao => {
  if (nome === 'pulmao_d' || nome === 'pulmao_e') return nome;
  if (categoria === 'coracao') return 'coracao';
  if (categoria === 'musculo') return 'diafragma';
  if (categoria === 'via') return 'vias';
  if (categoria === 'disco' || nome.startsWith('vertebras')) return 'coluna';
  return 'caixa';
};

/** O que o corpo recebe a cada quadro: o volume e os gases do modelo e o estado da exibição. */
export interface BodyState {
  V: number;
  /** a CPT do cenário: a pose sai de V / CPT (ADR-006 D-93) */
  TLC: number;
  inflate: number;
  rRel: number;
  FA: number;
  closed: number;
  /** vidro, de 0 (opaco) a 1 */
  glass: number;
  /** corte coronal ligado */
  section: boolean;
  /** visibilidade do esqueleto, de 0 a 1 */
  cage: number;
  instab: number;
  acinus: boolean;
  t: number;
  /** a opacidade de cada órgão, de 0 (oculto) a 1; sem valor, 1 (ADR-007 D-113) */
  orgaos?: Partial<Record<Orgao, number>>;
  /** o órgão isolado: a árvore intrapulmonar aparece quando são as vias aéreas */
  foco?: Orgao | null;
  /** o órgão escolhido, que ganha um realce */
  escolhido?: Orgao | null;
  /** a sístole do coração, de 0 a 1 (ADR-007 D-114) */
  sistole?: number;
  /** o destaque dos colaterais no ácino, de 0 a 1 (ADR-007 D-116) */
  colaterais?: number;
}
