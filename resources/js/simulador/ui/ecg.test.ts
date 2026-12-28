// O ECG ilustrativo (ADR-007 D-114): o traço repete no ciclo 60/FC, o R é o pico, e a sístole vem depois do R.
import {describe, expect, it} from 'vitest';
import {desdeR, ecg, qt, sistole} from './ecg.ts';

describe.each([40, 70, 120, 180])('ECG a %i bpm', (fc) => {
  const rr = 60 / fc;
  const amostras = Array.from({length: 600}, (_, i) => (i / 600) * rr);

  it('repete no ciclo 60/FC', () => {
    for (const t of amostras) expect(ecg(t + 3 * rr, fc)).toBeCloseTo(ecg(t, fc), 9);
  });

  it('o R é o pico do ciclo', () => {
    const pico = amostras.reduce((a, t) => (ecg(t, fc) > ecg(a, fc) ? t : a), 0);
    expect(Math.min(desdeR(pico, fc), rr - desdeR(pico, fc))).toBeLessThan(0.005);
    expect(ecg(0, fc)).toBeGreaterThan(0.9);
  });

  it('a sístole fica entre o R e o fim do QT', () => {
    for (const t of amostras) {
      const s = sistole(t, fc);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
      if (desdeR(t, fc) < 0.04 || desdeR(t, fc) > qt(fc)) expect(s).toBe(0);
    }
    expect(Math.max(...amostras.map((t) => sistole(t, fc)))).toBeGreaterThan(0.99);
  });
});
