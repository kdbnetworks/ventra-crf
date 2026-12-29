// A grade dos cartões (ADR-009 D-140 e D-141). Os cartões ficam numa grade de 24 colunas por 20 linhas, na área
// entre a barra de cima, as bordas da janela e a estação de aparelhos. Cada cartão ocupa uma vaga
// [coluna, linha, largura, altura, dobrado]; dobrado, ele fica só com o cabeçalho e conta como uma linha.
// Tudo aqui é puro (contas sobre o tamanho da janela) e tem teste; console.ts põe os cartões na tela.

export const CARTOES = ['estado', 'espiro', 'gas', 'mola', 'cenario', 'controles', 'tela', 'pv'] as const;
export type Cartao = (typeof CARTOES)[number];
/** [coluna, linha, largura, altura, dobrado (1) ou não (0 ou ausente)] */
export type Vaga = [number, number, number, number, number?];
export type Arranjo = Record<Cartao, Vaga>;

export const PRESETS = ['estudo', 'aula', 'beira'] as const;
export type Preset = (typeof PRESETS)[number];
export const PRESET_LABEL: Record<Preset, string> = {estudo: 'ESTUDO', aula: 'AULA', beira: 'BEIRA DO LEITO'};
/** O que cada arranjo pronto mostra, com a estação de aparelhos fechada e aberta. A BEIRA DO LEITO abre com ela. */
export const ARRANJOS: Record<Preset, {estacao: boolean; fechada: Arranjo; aberta: Arranjo}> = {
  // o estudo: os números à esquerda, os controles à direita, a mola ao lado do 3D. A coluna dos controles desce
  // até o rodapé: numa janela de 768 px de altura, TELA E VISTA não cabe em cinco linhas sem esconder botões que o
  // tour usa. A barra P–V fica com a largura que sobra e mantém a altura. Com a estação aberta, TELA E VISTA ganha
  // oito linhas, porque traz também o órgão escolhido e as ações dele, e CONTROLES fica com cinco, que bastam.
  estudo: {
    estacao: false,
    fechada: {estado: [0, 0, 6, 5], espiro: [0, 5, 6, 5], gas: [0, 10, 6, 5], mola: [6, 10, 6, 5], cenario: [18, 0, 6, 7], controles: [18, 7, 6, 6], tela: [18, 13, 6, 7], pv: [0, 15, 18, 5]},
    aberta: {estado: [0, 0, 7, 6], gas: [0, 6, 7, 6], espiro: [0, 12, 7, 5, 1], mola: [7, 10, 7, 5], cenario: [17, 0, 7, 7], controles: [17, 7, 7, 5], tela: [17, 12, 7, 8], pv: [0, 15, 17, 5]},
  },
  // a aula: o 3D maior, a curva P–V mais alta, o que pouco se usa numa exposição dobrado
  aula: {
    estacao: false,
    fechada: {estado: [0, 0, 6, 6], mola: [0, 6, 6, 6], gas: [0, 12, 6, 5, 1], cenario: [18, 0, 6, 5], controles: [18, 5, 6, 5], tela: [18, 10, 6, 5, 1], espiro: [18, 12, 6, 5, 1], pv: [0, 14, 24, 6]},
    aberta: {estado: [0, 0, 7, 6], mola: [0, 6, 7, 6], gas: [0, 12, 7, 5, 1], cenario: [17, 0, 7, 5], controles: [17, 5, 7, 5], tela: [17, 10, 7, 5, 1], espiro: [17, 12, 7, 5, 1], pv: [0, 14, 24, 6]},
  },
  // a beira do leito: a estação aberta, os cartões que repetem os aparelhos dobrados
  beira: {
    estacao: true,
    fechada: {estado: [0, 0, 6, 6], mola: [0, 6, 6, 5], gas: [0, 11, 6, 5, 1], espiro: [0, 13, 6, 5, 1], cenario: [18, 0, 6, 6], controles: [18, 6, 6, 6], tela: [18, 12, 6, 5, 1], pv: [0, 15, 24, 5]},
    aberta: {estado: [0, 0, 7, 6], mola: [0, 6, 7, 5], gas: [0, 11, 7, 5, 1], espiro: [0, 13, 7, 5, 1], cenario: [17, 0, 7, 6], controles: [17, 6, 7, 6], tela: [17, 12, 7, 5, 1], pv: [0, 15, 24, 5]},
  },
};
/** o menor tamanho de cada cartão, em [colunas, linhas] */
export const MIN: Record<Cartao, [number, number]> = {estado: [4, 4], espiro: [4, 4], gas: [4, 3], mola: [3, 3], cenario: [4, 4], controles: [4, 4], tela: [4, 4], pv: [10, 3]};

/** a grade e as margens, em px da janela: o topo deixa a barra de cima; embaixo fica o rodapé */
export const G = {cols: 24, rows: 20, gap: 10, topo: 64, lado: 16, baixo: 26};
export interface Janela {
  w: number;
  h: number;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** a largura da estação de aparelhos: recolhida, é uma faixa de 36 px */
export const larguraEstacao = (j: Janela, aberta: boolean): number => (aberta ? (j.w >= 1500 ? 440 : 404) : 36);
/** a área da grade: entre as margens, à esquerda da estação, com 12 px de folga até ela */
export const area = (j: Janela, estacao: number): Rect => ({x: G.lado, y: G.topo, w: j.w - 2 * G.lado - estacao - 12, h: j.h - G.topo - G.baixo});
export const celula = (a: Rect) => ({cw: (a.w + G.gap) / G.cols, ch: (a.h + G.gap) / G.rows});
/** a altura de um cartão dobrado: só o cabeçalho, que é mais baixo em janelas de até 800 px de altura */
export const alturaDobrado = (j: Janela): number => (j.h <= 800 ? 32 : 36);
export const caixa = (v: Vaga, a: Rect, j: Janela): Rect => {
  const {cw, ch} = celula(a);
  return {x: a.x + v[0] * cw, y: a.y + v[1] * ch, w: v[2] * cw - G.gap, h: v[4] ? alturaDobrado(j) : v[3] * ch - G.gap};
};

/** O palco do 3D (ADR-009 D-149): o espaço livre entre as colunas de cartões e acima da barra de baixo, e o zoom
 *  que cabe nele. k = 1 é o tamanho do tórax num palco com metade da largura e 70 % da altura da janela. */
export interface Palco {
  esq: number;
  dir: number;
  topo: number;
  baixo: number;
  cx: number;
  cy: number;
  k: number;
}
export const palco = (arr: Arranjo, a: Rect, j: Janela): Palco => {
  let esq = a.x;
  let dir = a.x + a.w;
  let topo = a.y;
  let baixo = a.y + a.h;
  const meioX = a.x + a.w / 2;
  const meioY = a.y + a.h / 2;
  for (const id of CARTOES) {
    const v = arr[id];
    const R = caixa(v, a, j);
    if (v[2] >= G.cols / 2) {
      // um cartão largo é uma barra: embaixo, ela sobe o chão do palco; em cima, ela desce o teto
      if (R.y + R.h / 2 > meioY) baixo = Math.min(baixo, R.y);
      else topo = Math.max(topo, R.y + R.h);
      continue;
    }
    // só as colunas de cima limitam os lados; um cartão baixo fica ao lado do tórax, não o empurra
    if (R.y > a.y + a.h * 0.45) continue;
    if (R.x + R.w / 2 < meioX) esq = Math.max(esq, R.x + R.w);
    else dir = Math.min(dir, R.x);
  }
  // um arranjo livre pode fechar o palco; aí o 3D volta para a área inteira
  if (dir - esq < 160) [esq, dir] = [a.x, a.x + a.w];
  if (baixo - topo < 120) [topo, baixo] = [a.y, a.y + a.h];
  const k = Math.min(1.04, Math.max(0.6, Math.min((dir - esq) / (j.w * 0.5), (baixo - topo) / (j.h * 0.7))));
  return {esq, dir, topo, baixo, cx: (esq + dir) / 2, cy: (topo + baixo) / 2, k};
};

/** Um arranjo guardado no navegador, conferido: devolve null se faltar cartão, se algum sair da grade ou ficar
 *  abaixo do tamanho mínimo. Um arranjo de uma versão antiga da página não quebra a tela; volta o pronto. */
export const valida = (x: unknown): Arranjo | null => {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const arr = {} as Arranjo;
  for (const id of CARTOES) {
    const v = o[id];
    if (!Array.isArray(v) || v.length < 4 || v.length > 5 || !v.every((n) => Number.isInteger(n))) return null;
    const [c, l, w, h, d = 0] = v as number[];
    if (c < 0 || l < 0 || w < MIN[id][0] || h < MIN[id][1] || c + w > G.cols || l + (d ? 1 : h) > G.rows) return null;
    arr[id] = [c, l, w, h, d ? 1 : 0];
  }
  return arr;
};

/** duas vagas se sobrepõem na grade? (o dobrado conta como uma linha) */
export const sobrepoe = (a: Vaga, b: Vaga): boolean => {
  const ha = a[4] ? 1 : a[3];
  const hb = b[4] ? 1 : b[3];
  return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + hb && b[1] < a[1] + ha;
};
