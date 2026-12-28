// O formatador de números da tela: PT-BR, sinal de menos tipográfico e nada de «−0,0».
import {describe, expect, it} from 'vitest';
import {fmt} from './console.ts';

describe('fmt', () => {
  it('usa vírgula decimal', () => expect(fmt(2.384, 2)).toBe('2,38'));
  it('usa o sinal de menos tipográfico', () => expect(fmt(-4.8, 1)).toBe('−4,8'));
  it('não mostra «−0,0»', () => expect(fmt(-0.04, 1)).toBe('0,0'));
  it('inteiros negativos', () => expect(fmt(-20, 0)).toBe('−20'));
});
