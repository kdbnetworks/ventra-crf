// A grade dos cartões (ADR-009 D-140, D-141 e D-149): os arranjos prontos cabem na grade sem sobrepor, e o palco
// do 3D fica entre as colunas, nos tamanhos de janela conferidos.
import {describe, expect, it} from 'vitest';
import {ARRANJOS, area, caixa, CARTOES, G, larguraEstacao, MIN, palco, PRESETS, sobrepoe, valida, type Arranjo} from './grade.ts';

const JANELAS = [
  {w: 1366, h: 768},
  {w: 1600, h: 900},
  {w: 1920, h: 1080},
];
const variantes = PRESETS.flatMap((p) => (['fechada', 'aberta'] as const).map((e) => ({nome: `${p}.${e}`, arr: ARRANJOS[p][e], aberta: e === 'aberta'})));

describe('arranjos prontos', () => {
  for (const {nome, arr} of variantes)
    it(`${nome}: todos os cartões, dentro da grade, sem sobrepor, no tamanho mínimo`, () => {
      expect(Object.keys(arr).sort()).toEqual([...CARTOES].sort());
      for (const id of CARTOES) {
        const [c, l, w, h, d] = arr[id];
        expect(c + w, id).toBeLessThanOrEqual(G.cols);
        expect(l + (d ? 1 : h), id).toBeLessThanOrEqual(G.rows);
        expect(w, id).toBeGreaterThanOrEqual(MIN[id][0]);
        expect(h, id).toBeGreaterThanOrEqual(MIN[id][1]);
      }
      for (let i = 0; i < CARTOES.length; i++)
        for (let k = i + 1; k < CARTOES.length; k++) expect(sobrepoe(arr[CARTOES[i]], arr[CARTOES[k]]), `${CARTOES[i]} × ${CARTOES[k]}`).toBe(false);
      expect(valida(arr)).toEqual(Object.fromEntries(CARTOES.map((id) => [id, [...arr[id].slice(0, 4), arr[id][4] ? 1 : 0]])));
    });
});

describe('caixas na janela', () => {
  for (const j of JANELAS)
    for (const {nome, arr, aberta} of variantes)
      it(`${j.w}×${j.h}, ${nome}: dentro da janela e à esquerda da estação`, () => {
        const est = larguraEstacao(j, aberta);
        const a = area(j, est);
        for (const id of CARTOES) {
          const R = caixa(arr[id], a, j);
          expect(R.x, id).toBeGreaterThanOrEqual(G.lado);
          expect(R.y, id).toBeGreaterThanOrEqual(G.topo);
          expect(R.x + R.w, id).toBeLessThanOrEqual(j.w - G.lado - est - 12 + 0.01);
          expect(R.y + R.h, id).toBeLessThanOrEqual(j.h - G.baixo + 0.01);
        }
      });
});

describe('palco do 3D', () => {
  for (const j of JANELAS)
    for (const {nome, arr, aberta} of variantes)
      it(`${j.w}×${j.h}, ${nome}: entre as colunas, acima da barra`, () => {
        const a = area(j, larguraEstacao(j, aberta));
        const P = palco(arr, a, j);
        expect(P.dir - P.esq).toBeGreaterThan(300);
        expect(P.baixo - P.topo).toBeGreaterThan(300);
        expect(P.k).toBeGreaterThanOrEqual(0.6);
        expect(P.k).toBeLessThanOrEqual(1.04);
        // nenhum cartão de cima entra no palco pelos lados
        for (const id of CARTOES) {
          const R = caixa(arr[id], a, j);
          if (arr[id][2] >= G.cols / 2 || R.y > a.y + a.h * 0.45) continue;
          expect(R.x + R.w <= P.esq + 0.01 || R.x >= P.dir - 0.01, id).toBe(true);
        }
        const pv = caixa(arr.pv, a, j);
        expect(P.baixo).toBeLessThanOrEqual(pv.y + 0.01);
      });
  it('um arranjo livre que fecha o palco devolve a área inteira', () => {
    const j = {w: 1366, h: 768};
    const a = area(j, 36);
    const arr: Arranjo = {...ARRANJOS.estudo.fechada, cenario: [5, 0, 6, 5], tela: [11, 0, 6, 5]};
    const P = palco(arr, a, j);
    expect(P.esq).toBe(a.x);
    expect(P.dir).toBe(a.x + a.w);
  });
});

describe('valida', () => {
  const ok = ARRANJOS.estudo.fechada;
  it('recusa o que não é arranjo', () => {
    expect(valida(null)).toBeNull();
    expect(valida('x')).toBeNull();
    expect(valida({})).toBeNull();
  });
  it('recusa cartão faltando, fora da grade, pequeno demais ou com número quebrado', () => {
    const {pv: _, ...sem} = ok;
    expect(valida(sem)).toBeNull();
    expect(valida({...ok, pv: [0, 16, 24, 5]})).toBeNull();
    expect(valida({...ok, estado: [0, 0, 2, 5]})).toBeNull();
    expect(valida({...ok, estado: [0, 0, 6.5, 5]})).toBeNull();
  });
  it('aceita um cartão dobrado na última linha', () => {
    expect(valida({...ok, pv: [0, 19, 24, 5, 1]})?.pv).toEqual([0, 19, 24, 5, 1]);
  });
});
