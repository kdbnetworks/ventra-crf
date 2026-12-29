// A tabela ao vivo (ADR-008): as linhas são sempre as mesmas, na mesma ordem, e os números saem em PT-BR.
import {describe, expect, it} from 'vitest';
import {CASO_KEYS, TABELAS} from '../core/cenarios.ts';
import {createLung, SCEN_KEYS, type Command} from '../core/lung.ts';
import {comoTexto, GRUPOS_TABELA, linhas, type TabelaEstado} from './tabela.ts';

const cmd = (o: Partial<Command> = {}): Command => ({peep: 0, age: 30, preox: false, surf: true, mode: 'tidal', ...o});
const estado = (caso: (typeof CASO_KEYS)[number], key: (typeof SCEN_KEYS)[number], c: Command, s = 12): TabelaEstado => {
  const L = createLung(TABELAS[caso], key);
  for (let i = 0; i < s * 60; i++) if (L.step(1 / 60, c) === 'done') c.mode = 'tidal';
  return {m: L.read(c), mode: c.mode, caso, preox: c.preox, surf: c.surf, peep: c.peep, age: c.age, fc: 70};
};

describe('linhas', () => {
  const base = linhas(estado('homem', 'normal', cmd()));

  it('têm os grupos na ordem da tabela', () => {
    expect([...new Set(base.map((l) => l.grupo))]).toEqual([...GRUPOS_TABELA]);
  });

  it('são as mesmas em todo caso, cenário e manobra', () => {
    const forma = (e: TabelaEstado) => linhas(e).map((l) => `${l.grupo}|${l.sigla}|${l.nome}|${l.unidade}|${l.origem}`);
    const ref = forma(estado('homem', 'normal', cmd()));
    for (const caso of CASO_KEYS)
      for (const key of SCEN_KEYS) {
        expect(forma(estado(caso, key, cmd({peep: 10, preox: true}), 6))).toEqual(ref);
      }
    // no meio da capacidade vital o VT medido é null e vira «—», sem mudar a linha
    const vc = estado('mulher', 'dpoc', cmd({mode: 'vc'}), 2);
    expect(forma(vc)).toEqual(ref);
  });

  it('escrevem os números com vírgula decimal e sem valor vazio', () => {
    for (const l of base) {
      expect(l.valor).not.toBe('');
      expect(l.valor).not.toMatch(/\d\.\d/);
    }
  });

  it('mostram o caso, o cenário e a CRF da referência', () => {
    const v = (nome: string) => base.find((l) => l.nome === nome)?.valor;
    expect(v('Caso de referência')).toBe('Homem, 30 anos, 1,75 m, 72 kg');
    expect(v('Cenário')).toBe('Normal');
    expect(v('capacidade residual funcional, estática')).toBe('3,32');
    expect(linhas(estado('mulher', 'normal', cmd())).find((l) => l.sigla === 'CRF')?.valor).toBe('2,40');
  });

  it('dão «—» para o VT medido durante a capacidade vital', () => {
    const vc = linhas(estado('homem', 'normal', cmd({mode: 'vc'}), 2));
    expect(vc.find((l) => l.nome === 'volume corrente, medido')?.valor).toBe('—');
  });
});

describe('comoTexto', () => {
  it('tem o cabeçalho e uma linha por parâmetro, separadas por tabulação', () => {
    const L = linhas(estado('homem', 'normal', cmd()));
    const t = comoTexto(L).split('\n');
    expect(t[0]).toBe('Grupo\tSigla\tParâmetro\tValor\tUnidade\tOrigem');
    expect(t).toHaveLength(L.length + 1);
    expect(t.every((x) => x.split('\t').length === 6)).toBe(true);
  });
});
