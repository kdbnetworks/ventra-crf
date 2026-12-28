// A integridade do catálogo de subsídios: chaves únicas, toda fonte citada existe e nada passa de «proposto» sem
// revisão de especialista.
import {describe, expect, it} from 'vitest';
import {CATALOGO} from './catalogo.ts';

describe('catálogo de subsídios', () => {
  it('é a versão 0.2, com os três tipos de driver', () => {
    expect(CATALOGO.versao).toBe('0.2');
    const tipos = new Set(CATALOGO.drivers.map(d => d.tipo));
    expect([...tipos].sort()).toEqual(['condicao', 'modelo', 'referencia']);
  });

  it('as chaves dos drivers são únicas', () => {
    const chaves = CATALOGO.drivers.map(d => d.key);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  it('toda fonte citada existe', () => {
    const citadas = new Set<string>();
    for (const d of CATALOGO.drivers) {
      if (d.fonte) citadas.add(d.fonte);
      if (d.fonte_2) citadas.add(d.fonte_2);
      for (const e of d.efeitos ?? []) if (e.fonte) citadas.add(e.fonte);
    }
    for (const c of CATALOGO.casos_volumes_medidos) citadas.add(c.fonte);
    const faltam = [...citadas].filter(k => !CATALOGO.fontes[k]);
    expect(faltam).toEqual([]);
  });

  it('nenhum driver foi revisado ainda: todos estão «proposto»', () => {
    // Quando a primeira revisão de especialista entrar, este teste muda junto com o registro dela.
    const fora = CATALOGO.drivers.filter(d => d.status !== 'proposto').map(d => d.key);
    expect(fora).toEqual([]);
  });

  it('todo driver de referência com equação diz a unidade da altura e a faixa de idade', () => {
    for (const d of CATALOGO.drivers.filter(x => x.tipo === 'referencia' && x.equacoes)) {
      expect(d.altura_em, d.key).toMatch(/^(cm|m)$/);
      expect(d.idade?.M ?? d.idade?.F, d.key).toBeDefined();
    }
  });
});
