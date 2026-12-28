// Os tipos dos drivers: o formato do catálogo de subsídios (dados/crf-drivers-v*.json) e o que o código entrega.
// O catálogo é material de pesquisa: todo driver nasce «proposto» e só muda de status por revisão de especialista.
// Ver docs/specs/spec-drivers.md e docs/kb/subsidios/.

export type Sexo = 'M' | 'F';
export type Status = 'proposto' | 'revisado' | 'validado';

/** Quem é o caso de estudo. Nunca uma pessoa real identificada. */
export interface Caso {
  sexo: Sexo; // sexo biológico, como as equações pedem
  idade: number; // anos
  alturaCm: number;
  pesoKg?: number;
}

/** Uma fonte do catálogo, com o quanto dela foi lido. */
export interface Fonte {
  cit: string;
  titulo?: string;
  doi?: string | null;
  pmid?: string | null;
  leitura: string; // «texto completo», «resumo», «tabelas e métodos do texto aberto»…
  acesso?: string;
}

/** Uma equação de referência como o catálogo a traz: linear, ou linear em ln quando escala = 'ln'. */
export interface Equacao {
  metrica: string; // CPT, CRF, VR, CV, VRE, CI
  sexo: Sexo;
  unidade: 'L';
  posicao?: string;
  escala?: 'ln';
  const: number;
  altura: number; // coeficiente, na unidade de altura_em do driver
  idade: number;
  idade2?: number;
  peso: number;
  r2: number | null;
  see?: number | null; // erro-padrão da estimativa, em L
  rsd?: number; // desvio-padrão residual, na escala ln
  alerta?: string;
}

export interface Efeito {
  alvo: string;
  operacao: 'soma' | 'multiplica' | 'define' | 'mantem' | 'diminui' | 'confere' | 'tabela' | 'informa';
  valor?: unknown;
  fonte?: string;
  unidade?: string;
  base?: string;
}

export interface Driver {
  key: string;
  tipo: 'referencia' | 'condicao' | 'modelo';
  status: Status;
  titulo: string;
  fonte?: string;
  fonte_2?: string;
  populacao?: string;
  metodo?: string;
  idade?: Record<Sexo, [number, number]>;
  altura_cm?: Record<Sexo, [number, number]>;
  imc?: [number, number] | null;
  altura_em?: 'cm' | 'm';
  equacoes?: Equacao[];
  coeficientes?: Record<string, unknown>;
  depende_de?: string;
  efeitos?: Efeito[];
  cenario?: string;
  alerta?: string;
  nota?: string;
}

export interface CasoDeConferencia {
  sexo: Sexo;
  idade: number;
  altura_cm: number;
  peso_kg?: number;
  esperado: Record<string, Record<string, number>>;
}

export interface VolumesMedidos {
  caso: string;
  CPT: number;
  VR: number;
  CRF: number;
  fonte: string;
}

export interface Catalogo {
  versao: string;
  data: string;
  aviso: string;
  status_possiveis: Status[];
  substitui?: string;
  fontes: Record<string, Fonte>;
  drivers: Driver[];
  casos_de_conferencia: CasoDeConferencia[];
  casos_volumes_medidos: VolumesMedidos[];
}

/** Um valor de referência pronto para a tela. Sem fonte, população e faixa, ele não aparece. */
export interface ValorDeReferencia {
  driver: string;
  rotulo: string;
  grandeza: string;
  unidade: 'L';
  valor: number | null; // null quando não se aplica
  aplicavel: boolean;
  motivoSeNao?: string;
  formula: string;
  fonte: Fonte;
  populacao: string;
  metodo: string;
  idadeMin: number;
  idadeMax: number;
  r2: number | null;
  erroPadrao: number | null;
  escalaDoErro: 'L' | 'ln';
  aviso?: string; // R² baixo, IMC não conferido
  alerta?: string; // problema conhecido na fonte
  status: Status;
  versaoDoCatalogo: string;
}
