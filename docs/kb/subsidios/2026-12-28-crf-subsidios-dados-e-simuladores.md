# CRF: subsídios para a coletânea de dados e os simuladores

28/12/2026 · versão 0.2 · acompanha `crf-drivers-v0.2.json`

Mudança da 0.1 para a 0.2: a seção 2 agora diz qual complacência foi usada no cálculo do `V0cw`. Pós-COVID, demografia e casos atípicos estão em `2026-12-28-crf-subsidios-2-covid-demografia-atipicos.md`.

Este documento compara os números do simulador `ventra-crf` com a literatura e propõe, para cada um, uma fonte. Os valores do simulador saíram do `lung.js` atual, executado em Node sobre uma cópia (idade 30, sem PEEP). É material de estudo e não serve para avaliar pacientes.

## 1. O que muda no simulador

A física se sustenta. O que diverge são os parâmetros de cinco cenários, a idade do fechamento e a apneia.

| # | Onde | Hoje | Literatura | Prioridade |
|---|---|---|---|---|
| 1 | Adulto normal, CRF | 2,38 L | 3,1 a 3,3 L (homem, 30 anos, 1,75 m) | alta |
| 2 | DPOC, capacidade inspiratória | 15 % **maior** que a do normal | 14 a 40 % **menor** que a prevista | alta |
| 3 | Obesidade, o que fica rígido | a caixa torácica | o pulmão; a caixa fica perto do normal | alta |
| 4 | SDRA, CRF | 60 % do normal do simulador | 31 ± 11 % do previsto | alta |
| 5 | Anestesia, queda da CRF além do decúbito | 7 % | 15 a 20 % | alta |
| 6 | Decúbito, queda da CRF | 0,30 L (13 %) | 0,73 L | média |
| 7 | Idade em que as vias aéreas fecham em repouso | 69 anos em pé, 53 deitado | 65 sentado, 44 deitado | média |
| 8 | Apneia após pré-oxigenação, até 90 % | 455 s (anestesia) | 364 ± 24 s | média |

Nos itens 4 e 5, o simulador também contradiz a própria legenda. Ela diz «CRF a um terço do normal» na SDRA e «−15 a 20 % além do decúbito» na anestesia.

**O que já confere:** gestação (CRF, VR e consumo de O₂), mecânica da SDRA de origem pulmonar, complacência do pulmão e da caixa no adulto jovem, subida da PaCO₂ depois do primeiro minuto, tensão superficial na CPT e reabertura das bases com PEEP 10.

## 2. Drivers de referência

Três equações, lado a lado e sem vencedora, como no Insights.

| Driver | População | Método | Faixa |
|---|---|---|---|
| **Lessa 2021** | 244 brasileiros brancos, nunca fumantes | pletismografia | M 25–88, F 21–92 anos |
| **Neder 1999** | 100 paulistanos, amostra aleatória e multirracial | lavagem de N₂ | 20–80 anos |
| **GLI 2021** | 7.190 observações, ascendência europeia | combinados | 5–80 anos |

Valores calculados, em litros:

| Caso | | Lessa | Neder | GLI | Simulador |
|---|---|---|---|---|---|
| Homem, 30 anos, 1,75 m | CPT | 6,77 | 7,42 | 6,83 | 5,80 |
| | **CRF** | **3,32** | **3,31** | **3,14** | **2,38** |
| | VR | 1,72 | 1,79 | 1,45 | 1,20 |
| Mulher, 30 anos, 1,62 m | CPT | 5,03 | 5,43 | 5,11 | – |
| | **CRF** | **2,40** | **2,59** | **2,54** | – |
| | VR | 1,31 | 1,32 | 1,15 | – |
| Homem, 65 anos, 1,75 m | CRF | 3,64 | 3,63 | 3,62 | – |

- O GLI foi calculado com o spline da idade mais próxima da grade de teste (31 e 67 anos). Pode variar na segunda casa.
- O adulto de hoje mistura dois corpos: a CRF é de uma mulher de 1,62 m, e a CPT é de um homem de 1,63 m.
- As três equações valem para a pessoa **sentada**. O cenário diz «em pé», posição em que a CRF tende a ser um pouco maior. A diferença real, portanto, não é menor que a da tabela.
- Nenhuma cobre bem a população brasileira. Lessa só tem pessoas brancas, o GLI só ascendência europeia, e o Neder é multirracial mas pequeno. Uma banca deve perguntar isso.

**Mudança de desenho sugerida.** Hoje a CRF resulta do `V0cw`, ajustado à mão. O caminho com fonte é o inverso: a equação de referência dá CPT, VR e CRF, e o `V0cw` é calculado.

```
V0cw = CRF + Ccw · [ PL(CRF) − 15·(1 − u)^10 ]      u = (CRF − VR)/(CPT − VR)
```

Testado no modelo com os volumes de Lessa (30 anos), ele devolve a CRF pedida. O resultado depende da complacência do pulmão:

| `CL` (L/cmH₂O) | Homem, 1,75 m | Mulher, 1,62 m |
|---|---|---|
| 0,20 (simulador atual) | `V0cw` 4,86 L | `V0cw` 3,39 L |
| 0,21 (Behrakis 1983, sentado) | `V0cw` 4,78 L | `V0cw` 3,34 L |

Os valores usam os volumes sem arredondar; com os volumes da tabela, a segunda casa pode mudar.

## 3. Drivers de condição

### Decúbito dorsal

| Parâmetro | Simulador | Literatura | Fonte |
|---|---|---|---|
| Queda da CRF | 0,30 L | 0,73 L (13 pessoas, IMC < 27) | Watson 2005 |
| Complacência do pulmão | 0,20 | cai de 0,21 para 0,16 L/cmH₂O | Behrakis 1983 |
| Resistência | 2,0 | sobe de 1,78 para 2,5 cmH₂O/L/s | Behrakis 1983 |
| Complacência da caixa | sem mudança | sem mudança significativa | Estenne 1985 ✓ |

### Obesidade

| Parâmetro | Simulador | Literatura | Fonte |
|---|---|---|---|
| CRF | 1,99 L, −16 % contra o normal | com IMC 30, 75 % da CRF de quem tem IMC 20 | Jones 2006 |
| Complacência do pulmão | 0,20 (normal) | 0,043, contra 0,084 nos controles | Behazin 2010 |
| Complacência da caixa | 0,10 (metade) | 0,195, contra 0,223 nos controles | Behazin 2010 |
| Queda ao deitar | – | só 0,07 L, com IMC 44 | Watson 2005 |

A ideia da caixa rígida vem de estudos antigos, e a literatura é dividida. Behazin mediu pessoas anestesiadas. Suratt 1984 mediu pessoas acordadas e também não achou relação entre IMC e complacência da caixa. O subtítulo «caixa pesada e rígida» precisa mudar: a caixa é pesada, mas o que endurece é o pulmão, por trabalhar em volume baixo. O driver deveria variar com o IMC.

### Gestação, 3º trimestre

| Parâmetro | Simulador | Literatura | Fonte |
|---|---|---|---|
| CRF | 1,89 L (−20 %) | −9,5 a −25 %; 1,95 ± 0,32 L com 36 semanas | LoMauro 2015, García-Río 1997 ✓ |
| VR | −17 % | −7 a −22 % | LoMauro 2015 ✓ |
| Consumo de O₂ | +20 % | até +21 % | LoMauro 2015 ✓ |
| Frequência | 14 (normal: 12) | não muda; o volume corrente é que sobe | LoMauro 2015 |
| Subida do diafragma | ~4 cm (legenda) | 5 cm | LoMauro 2015 |

### Anestesia geral

| Parâmetro | Simulador | Literatura | Fonte |
|---|---|---|---|
| Queda da CRF | 7 % | 16,1 % (n = 26), 15,4 % (n = 13), ~20 % (revisão) | Hewlett 1974, Wahba 1991 |
| Capacidade de fechamento | +0,2 L | não muda: 1,89 e 1,84 L | Gilmour 1976 |
| Atelectasia | nenhuma | 39 de 45 pessoas | Gunnarsson 1991 |

O erro se compensa em parte: o modelo sobe a CC para simular o que, na literatura, vem da queda da CRF.

### Atelectasia

O cenário tira 12 % das unidades. Hedenstierna 2010 descreve até 15 a 20 % do pulmão colapsado na base. Brismar 1985 viu PEEP 10 eliminar ou reduzir as densidades, como o simulador mostra. Está coerente.

### DPOC

| VEF₁ médio (% previsto) | 62 | 49 | 39 | 27 |
|---|---|---|---|---|
| CRF (% previsto) | 144 | 151 | 164 | 185 |
| Capacidade inspiratória (% previsto) | 86 | 81 | 69 | 60 |

Fonte: O'Donnell 2012, 427 pessoas hiperinsufladas.

- A CRF do simulador (155 % do normal) cai na faixa.
- A capacidade inspiratória está invertida: 3,92 L, contra 3,42 L no normal. A CPT de 7,6 L sobe demais para o VR escolhido. Isso apaga o que mais importa ensinar na DPOC, a falta de espaço para inspirar.
- A auto-PEEP dá 0,4 cmH₂O. Em DPOC grave estável, O'Donoghue 2002 mediu 2,9 ± 0,6 (média e erro-padrão).
- A tabela permite um driver por gravidade. Falta o VR por estágio, que o resumo só traz para o GOLD 1 (135 %, Deesomchok 2010).

### SDRA

| Parâmetro | Simulador | Literatura | Fonte |
|---|---|---|---|
| CRF | 1,42 L | 31 ± 11 % do previsto: ~1,0 L no homem de 1,75 m | Dellamonica 2011 |
| Complacência total | 0,040 | mediana 0,030 (0,023–0,040), n = 1.117 | Panwar 2020 |
| Pulmão / caixa, origem pulmonar | 0,050 / 0,20 | 0,050 / 0,19 | Gattinoni 1998 ✓ |
| Pulmão / caixa, origem extrapulmonar | – | 0,072 / 0,083 | Gattinoni 1998 |

Cabem dois drivers, pulmonar e extrapulmonar, porque respondem à PEEP de modo diferente.

## 4. Drivers de modelo

| Peça | Hoje | Sugestão | Fonte |
|---|---|---|---|
| Fechamento × idade | cruza a CRF aos 69 e 53 anos | recalibrar para 65 sentado e 44 deitado, depois de corrigir a CRF | Ruff 1974 |
| Efeito da idade | só muda a CC | CRF e VR também sobem (na Lessa, +0,009 e cerca de +0,018 L/ano); a caixa endurece: 0,196 aos 24–39 anos, 0,134 aos 55–75 | Lessa 2021, Estenne 1985 |
| Saturação | Hill, erro de até 3 pontos em PO₂ muito baixa | `S = 1/(23400/(PO₂³ + 150·PO₂) + 1)` | Severinghaus 1979 |
| Curva P-V | linear mais potência 10, ajustada à mão | testar a sigmoide `V = a + b/(1 + e^(−(P−c)/d))` | Venegas 1998 |
| Surfactante | 30 mN/m na CPT, 3,7 a 40 % | 29,7 na CPT ✓; ~1 a 40 % na deflação, com histerese | Schürch 1978, Bachofen 1987 |
| Raio do alvéolo | – | ~100 µm (volume de 4,2 × 10⁶ µm³; 480 milhões por pessoa) | Ochs 2004 |
| PaCO₂ na apneia | +6,4 no 1º minuto, depois +3,1/min (anestesia) | +12 no 1º minuto, depois +3,4/min | Stock 1989 |

Os valores 0,196 e 0,134 são soma minha das duas partes da caixa medidas por Estenne.

**A apneia é um problema separado.** Corrigir a CRF não resolve: com os volumes de referência, o homem anestesiado leva 522 s e a mulher 420 s, ainda acima dos 364 s de Jense. O modelo parte de uma pré-oxigenação perfeita (PAO₂ de ~665 mmHg), o que pode explicar parte da diferença. Não testei essa hipótese.

## 5. Simuladores e bases abertas

| Recurso | Para que serve no CRF | Licença |
|---|---|---|
| [Respiratory dataset, PEEP com oclusão](https://physionet.org/content/respiratory-dataset/1.0.0/) | 80 pessoas, PEEP de 4 a 12: pressão, fluxo, volume e tomografia por impedância. Serve para conferir curvas e efeito da PEEP | CC BY 4.0 · 18,3 GB |
| [Simulated Obstructive Disease](https://physionet.org/content/simulated-obstructive-disease/1.0.0/) | 20 saudáveis com obstrução simulada. Serve para a forma da curva obstrutiva, não como dado de DPOC | CC BY 4.0 · 153 MB |
| [CPAP Canterbury](https://physionet.org/content/cpap-data-canterbury/1.0.1/) | 30 adultos, vários ritmos respiratórios, CPAP 4 e 7 | **CC BY-SA 4.0** · 234 MB |
| [Pulse Physiology Engine](https://pulse.kitware.com/) | motor de fisiologia com DPOC e SDRA por gravidade, para comparar resultados | Apache 2.0 |
| [`pft` (R)](https://github.com/overdodactyl/pft) | implementação do GLI 2021 testada contra a calculadora oficial; serve de gabarito | MIT |

- A CC BY-SA obriga a manter a mesma licença nos dados derivados. Se entrar, fica em pasta separada do código MIT.
- Nada disso foi baixado. As licenças do PhysioNet foram lidas nas páginas; a do Pulse, só em resultado de busca.

## 6. Armadilhas nas fontes

1. **Lessa 2021, linhas trocadas.** A Tabela 1 traz «RV» duas vezes. As linhas «RV including/without weight» são, na verdade, o **volume de reserva expiratório**: batem com CRF − VR e com a mediana de 1,36 L do artigo de 2019. Quem copiar a tabela erra o VR.
2. **Lessa 2021, sinal da CI masculina.** A constante está como +0,986 e daria CI de 5,2 L. Com −0,986 dá 3,27 L, igual à mediana de 2019. O JSON usa o sinal corrigido, com alerta. Vale confirmar com os autores.
3. **Altura em unidades diferentes.** Lessa usa centímetros; Neder, metros.
4. **Porcentagem de quê.** «31 % do previsto» se aplica à equação de referência, não ao cenário normal do simulador.
5. **Efeitos que não se somam sozinhos.** Decúbito, obesidade e anestesia interagem: a pessoa com obesidade quase não perde CRF ao deitar. Aplicar os três em sequência exagera a queda.

## 7. O que ainda não está verificado

- **Só li o resumo** da maioria das fontes de condição. O JSON marca o nível de leitura de cada uma. Antes da banca, esses artigos precisam ser lidos na íntegra.
- **Leblanc 1970**, citado na proposta anterior, não tem resumo disponível. Usei Ruff 1974, coautor dele, sobre o mesmo tema.
- **Não achei fonte** para o tempo de apneia em ar ambiente (41 s no simulador).
- **Anestesia:** juntar a complacência de Behazin com a queda de Hewlett gera um `V0cw` abaixo do VR no caso feminino. Os parâmetros vêm de grupos diferentes e precisam de uma fonte única. Pelosi 1998 mediu tudo na mesma amostra e é a candidata.
- **Complacência do pulmão:** Behrakis dá 0,21 (10 jovens) e Galetke 2007 dá 0,33 ± 0,10 (208 homens). O simulador usa 0,20. É uma boa pergunta para especialista.

## 8. Ordem sugerida

1. Trocar o adulto normal por uma pessoa definida (sexo, idade, altura) com driver de referência.
2. Derivar o `V0cw` e refazer DPOC, SDRA, obesidade e anestesia sobre essa base.
3. Recalibrar o fechamento e, à parte, a apneia.
4. Transformar os casos de conferência do JSON em testes automáticos.
5. Levar as fichas aos especialistas. Todos os drivers estão como «proposto»; só eles mudam esse status.

## Fontes

As fontes, com DOI, PMID e nível de leitura, estão em `crf-drivers-v0.2.json`, campo `fontes`.
