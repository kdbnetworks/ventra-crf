# CRF: pós-COVID, demografia e casos atípicos

28/12/2026 · complementa `2026-12-28-crf-subsidios-dados-e-simuladores.md` · dados em `crf-drivers-v0.2.json`, que substitui a v0.1

Material de estudo. Não serve para avaliar pacientes. Todos os drivers estão como «proposto».

## 1. Resumo

- **Pós-COVID rende um driver por gravidade.** A CRF cai mais em quem passou pela UTI e quase não muda em quem não foi internado.
- **Dois casos ensinam que CRF normal não significa pulmão normal:** DPOC com insuficiência cardíaca e lesão medular cervical.
- **Há equação para a CRF deitado** (Ibáñez 1982). Ela apoia a correção do cenário de decúbito.
- **O Brasil continua com uma lacuna.** Não encontrei equação de CRF para pessoas negras ou indígenas brasileiras.

## 2. Pós-COVID

### O estudo principal

Magor-Elliott 2022, cerca de 6 meses após a infecção, 103 pessoas analisadas:

| Fase aguda | CRF (% do previsto) | Diferença contra controles, ajustada por IMC |
|---|---|---|
| Controles | 104 ± 23 | – |
| Sem internação | 91 ± 23 | −6 pontos (não significativo) |
| Enfermaria | 78 ± 20 | −16 pontos |
| UTI | 71 ± 15 | −22 pontos |

### Outros estudos

| Estudo | Grupo | CRF |
|---|---|---|
| Pini 2023 | enfermaria (40) e UTI (48), 4 a 6 meses | 87 % e 76 % |
| Stockley 2021 | enfermaria (8) e UTI (8) | 70 % e 72 % |
| Konsberg 2023 | após ventilação invasiva (29), 6 meses | z médio −1,38 |
| [Estudo com ECMO](https://doi.org/10.3389/fmed.2023.1288679), 2023 | 9 casos e 9 controles, 6 meses | 2,21 L contra 3,22 L |
| [Mulheres](https://doi.org/10.1113/EP089965), 2022 | COVID leve a moderada (29) e controles (16), 3 meses | 75 % contra 88 % |

### O que pesa contra

1. **O peso confunde.** Em um estudo, pessoas com obesidade tiveram a mesma CRF com e sem COVID: 77 % e 76 % do previsto. O grupo sem COVID, porém, tinha IMC maior (41 contra 34).
2. **Na maioria, a CRF fica acima de 80 %.** Em 500 pessoas acompanhadas na Suécia, 20 % estavam abaixo desse valor.
3. **Ninguém mediu a CRF antes da infecção.** Não dá para afirmar que a COVID causou toda a diferença.

**Como usar:** um seletor de gravidade com três níveis, sempre com o aviso do item 3. Dados em crianças existem, mas são dispersos demais para virar driver confiável.

## 3. Demografia

| População | O que há | Uso |
|---|---|---|
| Brasileiros brancos | Lessa 2021 | já no JSON |
| Paulistanos, amostra multirracial | Neder 1999 | já no JSON |
| Afro-americanos (339) | CRF por faixa de IMC, em % do previsto (Mehari 2015) | driver de obesidade |
| Dinamarqueses (908) | equação com peso, 18 a 97 anos (DALFUMAT) | driver de referência novo |
| Austríacos (5.371) | o GLI subestima a CRF: z médio +0,36 em homens e +0,45 em mulheres | alerta sobre o GLI |
| Belgas (1.311) | o GLI se ajusta bem: z médio −0,10 e +0,24 | alerta sobre o GLI |
| Indígenas australianos (129) | CPT 1,03 L menor que a de australianos brancos; sem CRF no resumo | só contexto |
| Bebês a 3.440 m | CRF média de 209 mL, contra 157 mL a 440 m | não extrapolar para adultos |

**Para a banca:** a pergunta «isso vale para a população brasileira?» tem resposta honesta: em parte. Há equação de espirometria para adultos negros no Brasil (2018), mas espirometria não mede CRF.

### Obesidade por IMC (Mehari 2015)

| IMC | 20–24,9 | 25–29,9 | 30–34,9 | 35–39,9 | ≥ 40 |
|---|---|---|---|---|---|
| CRF (% previsto) | 87 | 82 | 79 | 72 | 67 |
| VRE (% previsto) | 74 | 59 | 45 | 35 | 33 |

A CPT e o VR não mudaram de forma relevante. A queda se concentra na reserva expiratória, o que é um bom gráfico para o simulador.

### CRF deitado (Ibáñez 1982)

- Homens: `5,48 × altura (m) − 7,05`. Com 1,75 m: 2,54 L.
- Mulheres: `1,39 × altura (m) − 0,424`. Com 1,62 m: 1,83 L.

Para essas duas pessoas, aos 30 anos, isso fica 24 % abaixo da CRF sentada de Lessa. O simulador hoje cai 13 %. São populações e métodos diferentes, mas o resultado concorda com os 22 % de Watson 2005. A equação foi lida em um artigo que a cita e precisa ser conferida no original.

## 4. Casos atípicos

| Caso | Dado | Por que interessa | Fonte |
|---|---|---|---|
| **DPOC + insuficiência cardíaca** | CRF 132 % só com DPOC, 104 % com as duas | valor «normal» que esconde duas doenças | Souza 2016, 56 brasileiros |
| **Lesão medular cervical** | CRF 98 %, capacidade vital 65 % | CRF normal com pouca reserva; a faixa abdominal a reduz em 19 % | estudo com 8 atletas, 2014 |
| Ascite tensa | 2,46 para 2,99 L após retirar ~3,5 L | mostra o abdome empurrando o diafragma | 9 pessoas, 1994 * |
| Prona na SDRA | 965 para 1.140 mL (+18 %) | manobra com efeito visível | Aguirre-Bermeo 2018 |
| Cirurgia robótica, cabeça para baixo | 1.861 para 1.149 mL | o pior cenário de volume em anestesia; medido com PEEP 5 | Hirabayashi 2022 |
| Doença do neurônio motor | CRF 62 %; outras neuromusculares, 37 % | restrição por fraqueza e caixa rígida | estudo com 63 pessoas, 2022 |
| Distrofia miotônica | 87 % com IMC < 25; 63 % com IMC ≥ 25 | soma de fraqueza e peso | 98 pessoas, 2016 |
| Escoliose | −15 % (22 pessoas); em casos leves, o colete reduz mais 22 % (13 pessoas) | a caixa como limite | 1982 * e 1989 * |
| Broncoespasmo na asma | +0,73 ± 0,38 L | CRF que sobe em minutos | 11 pessoas, 1990 * |
| Pós-operatório de vesícula | 24 h depois: aberta 71 %, por vídeo 91 % | efeito da técnica cirúrgica | 26 mulheres, 1998 * |
| Insuficiência cardíaca, ao deitar | −21 % | liga CRF e sono | 18 pessoas, 2023 * |

\* Lido só no resumo.

**Por onde começar:** DPOC com insuficiência cardíaca, lesão medular, ascite e prona. Os quatro são didáticos. Os dois primeiros têm CPT, VR e CRF medidos nas mesmas pessoas.

### O que o teste no modelo prova, e o que não prova

O JSON traz seis casos com CPT, VR e CRF medidos. O modelo devolve a CRF nos seis, mas isso é quase uma identidade: o `V0cw` é calculado justamente para dar aquela CRF. Funciona para qualquer trio com VR < CRF < CPT. O teste prova que existe uma solução e que ela é única; não valida o cenário.

O que precisa de fonte em cada caso é o par `CL`/`Ccw`. Nos seis, ele foi herdado de um cenário do simulador:

| Caso | Medida publicada | Simulador, adulto normal | O que falta |
|---|---|---|---|
| Doença do neurônio motor | complacência total 0,047 ± 0,024 L/cmH₂O (23 pessoas) | 0,100 | como dividir entre pulmão e caixa |
| Outras neuromusculares | complacência total 0,033 ± 0,025 L/cmH₂O (49 pessoas) | 0,100 | como dividir entre pulmão e caixa |
| Lesão medular cervical | complacência dinâmica do pulmão 0,184 ± 0,047 L/cmH₂O, em repouso (7 atletas) | 0,20 | complacência da caixa |

Fontes: [estudo neuromuscular, 2022](https://doi.org/10.1136/bmjresp-2022-001241) e [estudo de lesão medular, 2014](https://doi.org/10.1152/japplphysiol.00218.2014), os mesmos da tabela acima. Nas doenças neuromusculares, usar a complacência do adulto normal erra por um fator de 2 a 3. Esses valores ainda não estão no JSON 0.2.

## 5. O alcance da busca

| Etapa | Artigos |
|---|---|
| Localizados no Europe PMC | 707 |
| Com texto aberto, processados | 211 |
| Destes, com CRF em alguma tabela | 46 |
| Só com número de CRF no resumo | 114 |

- A extração das tabelas foi automática. Os números deste documento foram conferidos nas tabelas ou nos resumos, mas os artigos não foram lidos por inteiro.
- A busca não cobriu Embase, Scopus, SciELO nem teses. É uma varredura ampla, não uma revisão sistemática.
- Um dado parece ter erro na fonte: na coorte sueca, o desvio-padrão da CRF é 89, maior do que o plausível. Usei só a proporção de 20 %.

## 6. A Elicit Pro resolveria o que falta?

**Em parte, e só com acesso institucional.** O que mais limita agora são os artigos fechados: ao menos 335 dos que não mostraram CRF estão nessa situação. A [ajuda da Elicit](https://support.elicit.com/en/articles/14758040-elicit-s-source-for-papers) diz que ela lê o texto completo quando o artigo é aberto ou quando a pessoa tem assinatura da revista e usa a extensão de navegador. Sem isso, trabalha com título e resumo, o mesmo limite que tive aqui com os fechados.

O caminho sugerido:

1. Conseguir pelo acesso de uma universidade os artigos fechados que mais importam (lista abaixo).
2. Assinar só se a decisão for fazer uma **revisão sistemática** com triagem e tabela de extração.

**Artigos fechados que mais fazem falta:**

| Artigo | Para quê | PMID |
|---|---|---|
| Ibáñez 1982 | equação da CRF deitado | 7119270 |
| Pelosi 1998 | CRF e mecânica na obesidade, na mesma amostra | 9728848 |
| O'Donnell 2012 | volumes da DPOC por gravidade | 21852298 |
| Dellamonica 2011 | CRF na SDRA | 21866369 |
| Watson e Pride 2005 | mudança de posição | 15475605 |
| Valores de 65 a 85 anos, 2009 | equação para idosos | 19745204 |
| Jense 1991 | apneia | 1984382 |
