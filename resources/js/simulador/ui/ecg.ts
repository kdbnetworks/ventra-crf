// O ECG ilustrativo e a batida do coração (ADR-007 D-114). P, QRS e T são curvas de Gauss somadas, num ciclo de
// 60/FC s, com a FC do controle. Não saem do modelo: a página não tem modelo cardíaco, e o traço não muda com os
// cenários (DT-31). O QRS marca o começo da sístole do coração 3D.

const gauss = (t: number, c: number, s: number) => Math.exp(-((t - c) ** 2) / (2 * s * s));

/** o intervalo QT (s): encurta com a FC pela raiz do ciclo (Bazett), com QTc de 0,4 s, para a onda T não invadir o
 *  ciclo seguinte em FC alta */
export const qt = (fc: number): number => 0.4 * Math.sqrt(60 / fc);

/** o tempo desde o último R (s) */
export const desdeR = (t: number, fc: number): number => {
  const rr = 60 / fc;
  return ((t % rr) + rr) % rr;
};

/** um batimento centrado no R (tr = 0), em unidades do R */
const batimento = (tr: number, q: number) =>
  0.15 * gauss(tr, -0.16, 0.025) - 0.1 * gauss(tr, -0.028, 0.008) + gauss(tr, 0, 0.011) - 0.22 * gauss(tr, 0.03, 0.01) + 0.3 * gauss(tr, q - 0.12, 0.045);

/** o traço no tempo t (s), em unidades do R; soma o batimento deste ciclo e o do seguinte, cuja onda P vem antes */
export const ecg = (t: number, fc: number): number => {
  const rr = 60 / fc;
  const tr = desdeR(t, fc);
  const q = qt(fc);
  return batimento(tr, q) + batimento(tr - rr, q);
};

/** a sístole, de 0 a 1: começa 40 ms depois do R, chega ao máximo no meio e acaba com o QT */
export const sistole = (t: number, fc: number): number => {
  const u = (desdeR(t, fc) - 0.04) / (qt(fc) - 0.04);
  return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 2 : 0;
};

/** a onda de pulso do oxímetro, de 0 a ~1, no monitor (ADR-009 D-148): chega 0,22 s depois do R, com a incisura
 *  dicrótica; ilustrativa como o ECG */
export const pulso = (t: number, fc: number): number => {
  const u = desdeR(t - 0.22, fc) / (60 / fc);
  return 0.95 * gauss(u, 0.18, 0.07) + 0.32 * gauss(u, 0.42, 0.08) + 0.08;
};
