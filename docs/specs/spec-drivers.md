# Spec — Drivers do simulador (rascunho)

> **Natureza.** Rascunho de 28/12/2026. Descreve como os números do simulador passam a vir de peças com fonte,
> revisáveis uma a uma por especialistas. Ainda não é decisão: vira ADR quando a Julia ratificar.
> **Andamento:** os drivers de referência e o V0cw derivado já estão em `resources/js/simulador/core/drivers/`, com
> as regras do §3 testadas ([ADR-004](../adrs/ADR-004.md) §2). As candidatas do §5 viraram o catálogo de
> subsídios ([`kb/subsidios/`](../kb/subsidios/)). Os nomes do contrato abaixo seguem como proposta; o código usa
> os do catálogo.
> **Contexto:** hoje cada cenário traz valores didáticos fixos de um adulto de ~70 kg, sem fonte número a número
> ([ADR-002](../adrs/ADR-002.md) `D-09`, §3). **Onde mora:** `resources/js/simulador/core/`.
> **Molde:** o catálogo de equações de referência do Ventra Insights, em que nenhum valor aparece sem fonte,
> população, faixa de idade e qualidade da equação.

---

## 1. Para que servem

Um driver é a menor peça que um especialista consegue conferir sozinha: uma equação de referência, o efeito de
uma condição ou um modelo físico. Cada um diz de onde vem, para quem vale, o que entra e o que sai. O simulador
monta o caso de estudo juntando drivers, e a tela mostra de onde veio cada número.

## 2. Os três tipos

| Tipo | O que faz | Exemplo |
| --- | --- | --- |
| **Referência** | Calcula valores esperados a partir de sexo, idade e altura (e peso, quando a equação usa) | CPT, CRF e VR esperados para mulher, 45 anos, 1,62 m |
| **Condição** | Diz o que um estado muda sobre a referência, parâmetro por parâmetro, com fonte e status | DPOC por estágio GOLD; obesidade por IMC; gestação por trimestre; decúbito; anestesia; atelectasia; SDRA por gravidade |
| **Modelo** | A física: recebe parâmetros e comandos, devolve o estado a cada passo e declara o que não modela | o compartimento único de hoje; depois dois compartimentos, o ácino, a ventilação mecânica |

O caminho de um caso: referência → condições aplicadas em ordem → parâmetros do modelo → modelo em tempo real.

## 3. Contrato

Em TypeScript, para `resources/js/simulador/core/drivers/`. Os nomes são proposta.

```ts
export type Sexo = 'M' | 'F';
export type Posicao = 'em-pe' | 'sentado' | 'decubito-dorsal';
export type Status = 'proposto' | 'revisado' | 'validado';

/** Quem é o caso de estudo. Nunca uma pessoa real identificada. */
export interface Caso {
  idade: number; // anos completos
  sexo: Sexo; // sexo biológico, como as equações pedem
  alturaCm: number;
  pesoKg?: number;
  posicao?: Posicao;
}

export interface Fonte {
  referencia: string; // «Autor et al. Revista Ano;vol:páginas»
  doi?: string;
  ano?: number;
  aConferir: boolean; // true até alguém conferir no artigo
}

/** O formato de todo valor de referência. Valor sem fonte, população, faixa e qualidade não vai para a tela. */
export interface ValorDeReferencia {
  chave: string; // 'cpt_neder_1999'
  rotulo: string; // 'Neder 1999'
  grandeza: 'CPT' | 'CRF' | 'VR' | 'CV' | 'VEF1' | 'CC';
  unidade: 'L';
  valor: number | null; // null quando não se aplica
  aplicavel: boolean;
  motivoSeNao?: string; // «fora da faixa: a equação vale de 20 a 80 anos»
  formula: string; // como está no artigo, em notação legível
  fonte: Fonte;
  populacao: string; // «adultos saudáveis de São Paulo (n = …)»
  idadeMin: number;
  idadeMax: number;
  r2?: number;
  erroPadrao?: number; // na unidade da grandeza
  status: Status;
  versao: string; // '1.0'; versão nova não reescreve sessão antiga
}

export interface DriverDeReferencia {
  chave: string;
  titulo: string;
  entradas: (keyof Caso)[];
  calcular(caso: Caso): ValorDeReferencia[];
}

/** Os parâmetros que o modelo de hoje recebe (ADR-002 D-09). */
export interface ParametrosDoModelo {
  TLC: number; RV: number; CL: number; Ccw: number; V0cw: number; R: number;
  VT: number; RR: number; CCadd: number; VO2: number; VCO2: number;
}

export interface Modificador {
  parametro: keyof ParametrosDoModelo;
  operacao: 'multiplicar' | 'somar' | 'definir';
  valor: number;
  justificativa: string; // em uma frase, para a ficha do especialista
  fonte: Fonte;
}

export interface DriverDeCondicao {
  chave: string; // 'dpoc'
  titulo: string; // 'DPOC'
  gravidade?: string; // 'GOLD 3'
  notaDeTela: string; // o texto do painel «O que mudou»
  modificadores: Modificador[];
  status: Status;
  versao: string;
  revisoes: Revisao[];
}

export interface DriverDeModelo<Estado, Comando, Leitura> {
  chave: string;
  titulo: string;
  entradas: (keyof ParametrosDoModelo)[];
  saidas: (keyof Leitura)[];
  naoModela: string[]; // «o lado do colapso», «a camada líquida»
  criar(p: ParametrosDoModelo): Estado;
  passo(estado: Estado, dt: number, comando: Comando): void;
  ler(estado: Estado, comando: Comando): Leitura;
}

export interface Revisao {
  data: string; // ISO
  revisor: string; // identificação combinada com quem revisa
  veredito: 'confere' | 'confere-com-ressalva' | 'nao-confere';
  comentario: string;
  versao: string; // a versão do driver revisada
}
```

### Regras do contrato

1. Nenhum valor de referência aparece sem fonte, população, faixa de idade e, quando a equação publica, R² e
   erro-padrão.
2. Fora da faixa, o driver não extrapola: devolve `aplicavel: false` e o motivo em palavras.
3. Com mais de uma equação para a mesma grandeza, a tela mostra todas lado a lado, sem eleger uma.
4. R² abaixo de 0,30 ganha o aviso «esta equação explica só N % da variação».
5. Versão nova de um driver não recalcula o que já foi salvo com a versão anterior.
6. Todo driver tem casos de conferência nos testes (`*.test.ts`), com os números do artigo.

## 4. A ponte com o modelo de hoje

O modelo recebe TLC, RV, complacências e o volume de repouso da caixa (V0cw). Proposta: o driver de referência
entrega CPT, VR e a CRF esperada; o V0cw é ajustado para que a CRF do modelo bata com a esperada, e esse ajuste
fica registrado na tela («CRF calibrada pela equação X»). As condições aplicam os modificadores depois. Os
cenários de hoje viram condições com `status: 'proposto'` e a fonte «valor didático, sem fonte», até alguém
achar a fonte ou trocar o número.

## 5. Candidatas a referência (todas a conferir no artigo)

| Grandeza | Candidata | Observação |
| --- | --- | --- |
| Volumes estáticos (CPT, CRF, VR) | Neder JA et al. 1999, volumes estáticos em adultos brasileiros | a conferir no artigo |
| Volumes estáticos | GLI 2021, volumes estáticos | a conferir no artigo; população de ascendência europeia |
| Espirometria (CVF, VEF₁) | GLI 2012 e GLI Global | a conferir no artigo |
| Capacidade de fechamento | Leblanc et al. 1970, idade e posição | a conferir no artigo; hoje a fórmula da ADR-002 `D-11` não tem fonte |
| Efeito do IMC sobre os volumes | Jones RL, Nzekwu MM 2006 | a conferir no artigo |
| Estágios da DPOC | relatório GOLD vigente | a conferir no documento |

Nenhuma delas entra no código antes de alguém conferir fórmula, coeficientes, faixa e população no artigo
original e registrar os números de conferência nos testes.

## 6. Revisão por especialista

Cada driver ganha uma ficha para quem revisa, gerada do próprio código: fonte, fórmula, faixa, população,
modificadores com justificativa, os números de conferência e o que o modelo não faz. Quem revisa marca
«confere», «confere com ressalva» ou «não confere», com comentário. O status anda de `proposto` para `revisado`
(uma revisão) e para `validado` (o critério de quantas revisões e de quem é decisão a tomar). A banca vê, para
cada número da tela, de onde ele vem e em que status está.

## 7. Linguagem

O simulador é material de estudo e divulgação, não ferramenta clínica. A tela fala em «valor de referência» e
no que o modelo devolve. Nunca «diagnóstico», «recomenda», «prescreve» ou «vai melhorar». Casos são de estudo:
fictícios ou de livro. Dado de pessoa real, identificado ou não, não entra no repositório nem no caso de estudo
salvo.

## 8. Fora deste rascunho

Onde os drivers ficam guardados no Laravel, quem pode revisar, e a interface da ficha. Isso depende da ADR-003
(plataforma) e de uma ADR própria quando esta spec for ratificada.
