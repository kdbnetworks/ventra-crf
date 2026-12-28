// Vendorizado do kit do teardown (sims/kit/util.js, MIT, ver THIRD_PARTY_NOTICES.md): só o que o simulador usa.

/** Gerador pseudoaleatório com semente (mulberry32): a mesma semente dá a mesma sequência. */
export const rng = (seed: number): (() => number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
