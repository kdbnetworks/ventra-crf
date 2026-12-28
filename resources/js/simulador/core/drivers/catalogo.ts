// O catálogo de subsídios, tipado. O JSON vem da pesquisa (docs/kb/subsidios/) e entra aqui sem edição:
// versão nova do catálogo é arquivo novo, e os testes dizem o que mudou.
import bruto from './dados/crf-drivers-v0.2.json' with {type: 'json'};
import type {Catalogo, Driver, Fonte} from './tipos.ts';

export const CATALOGO = bruto as unknown as Catalogo;

export const driver = (key: string): Driver => {
  const d = CATALOGO.drivers.find(x => x.key === key);
  if (!d) throw new Error(`driver desconhecido: ${key}`);
  return d;
};

export const fonte = (key: string): Fonte => {
  const f = CATALOGO.fontes[key];
  if (!f) throw new Error(`fonte desconhecida: ${key}`);
  return f;
};

export const driversDoTipo = (tipo: Driver['tipo']): Driver[] => CATALOGO.drivers.filter(d => d.tipo === tipo);
