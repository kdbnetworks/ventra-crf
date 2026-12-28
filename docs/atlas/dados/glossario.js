// Atlas do CRF: dados da folha «glossario». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("glossario", {
 "termos": [
  {
   "id": "pct-previsto",
   "termo": "% do previsto",
   "por_extenso": "",
   "md": "Um valor dividido pelo que a equação de referência dá para a mesma pessoa. «31 % do previsto», na SDRA, se aplica à equação de referência, e não ao cenário normal do simulador (subsídios, §6).",
   "fontes": [
    {
     "rotulo": "Subsídios, §6",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    },
    {
     "rotulo": "driver crf_cond_sdra",
     "alvo": "#/drivers/crf_cond_sdra"
    }
   ],
   "ver": [
    "eq-ref"
   ]
  },
  {
   "id": "adr",
   "termo": "ADR",
   "por_extenso": "",
   "md": "Registro de decisão. Cada ADR traz a tese, as decisões numeradas `D-NN` e os débitos que nascem dela; o estado fica na linha Status do cabeçalho.",
   "fontes": [
    {
     "rotulo": "docs/README.md",
     "alvo": "/docs/README.md"
    },
    {
     "rotulo": "INDICE-DECISOES.md",
     "alvo": "/docs/INDICE-DECISOES.md"
    }
   ],
   "ver": [
    "d-nn",
    "dt"
   ]
  },
  {
   "id": "apneia",
   "termo": "Apneia",
   "por_extenso": "",
   "md": "Na ADR-002, a apneia em ar levava a SaO₂ a 90 % em cerca de 40 s e, depois de pré-oxigenação, em cerca de 8 min (`D-12`). Com os volumes de referência, o tempo com pré-oxigenação vai a 669 s no homem e a 497 s na mulher, contra 364 ± 24 s medidos por Jense 1991. Por isso a apneia saiu da tela até o tempo conferir com o medido; o código e os testes dela continuam no modelo (`D-60`, `DT-17`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-12",
     "alvo": "#/decisoes/D-12"
    },
    {
     "rotulo": "ADR-004 · D-60",
     "alvo": "#/decisoes/D-60"
    },
    {
     "rotulo": "DT-17",
     "alvo": "#/debitos/DT-17"
    },
    {
     "rotulo": "driver crf_mod_apneia_preox",
     "alvo": "#/drivers/crf_mod_apneia_preox"
    }
   ],
   "ver": [
    "preox",
    "pao2",
    "sao2"
   ]
  },
  {
   "id": "atelectasia",
   "termo": "Atelectasia",
   "por_extenso": "",
   "md": "Unidades do pulmão sem ar. No cenário do simulador, deitado, parte das unidades já está colapsada e outras bases fecham em repouso, porque a CRF fica abaixo da CC; aparece shunt. A PEEP reabre as que fecham e não as colapsadas (`D-10`). As proporções vêm de uma tomografia de tórax, sem dado de paciente no repositório. Um compartimento não mostra o lado nem a região do colapso (`DT-11`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-10",
     "alvo": "#/decisoes/D-10"
    },
    {
     "rotulo": "DT-11",
     "alvo": "#/debitos/DT-11"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "driver crf_cond_atelectasia",
     "alvo": "#/drivers/crf_cond_atelectasia"
    }
   ],
   "ver": [
    "cc",
    "shunt",
    "peep"
   ]
  },
  {
   "id": "auto-peep",
   "termo": "auto-PEEP",
   "por_extenso": "",
   "md": "A pressão de retração que sobra no fim da expiração quando o volume não volta à CRF antes da inspiração seguinte. O modelo a calcula como Prs no volume do fim da expiração menos a PEEP, só depois de um ciclo medido inteiro (`D-18`). Na DPOC do modelo da ADR-002, ficava em cerca de 0,5 cmH₂O (`D-09`); na DPOC refeita pela ADR-004, dá 0,8 cmH₂O em repouso. Em DPOC grave estável, O'Donoghue 2002 mediu 2,9 ± 0,6 cmH₂O (média e erro-padrão), e a diferença está registrada no `DT-22`.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-09",
     "alvo": "#/decisoes/D-09"
    },
    {
     "rotulo": "ADR-002 · D-18",
     "alvo": "#/decisoes/D-18"
    },
    {
     "rotulo": "DT-22",
     "alvo": "#/debitos/DT-22"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    },
    {
     "rotulo": "driver crf_cond_dpoc",
     "alvo": "#/drivers/crf_cond_dpoc"
    }
   ],
   "ver": [
    "peep",
    "tau"
   ]
  },
  {
   "id": "caso",
   "termo": "Caso de estudo",
   "por_extenso": "",
   "md": "A pessoa definida para a qual as equações calculam os volumes: sexo, idade, altura e, quando a equação pede, peso. Nunca é uma pessoa real identificada; casos de estudo são fictícios ou de livro (`D-37`; spec-drivers, §3).",
   "fontes": [
    {
     "rotulo": "ADR-003 · D-37",
     "alvo": "#/decisoes/D-37"
    },
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    }
   ],
   "ver": [
    "eq-ref"
   ]
  },
  {
   "id": "cc",
   "termo": "CC",
   "por_extenso": "capacidade de fechamento",
   "md": "Volume abaixo do qual as vias aéreas das bases começam a fechar; a fração fechada cresce até o VR. Sobe com a idade. Quando a CRF fica abaixo da CC, bases fecham em repouso e aparece shunt (cenário atelectasia, `D-10`). Na ADR-002 a fórmula era CC = VR + 0,25 + 0,019·(idade − 20) + CCadd, em litros, sem fonte (`D-11`). A `D-59` a substituiu por uma reta própria de cada caso, CC = CC20 + CCk·(idade − 20) + CCadd, calculada para cruzar a CRF sentado aos 65 anos e a CRF deitado aos 44 (Ruff 1974). O CCadd continua como o deslocamento de cada condição.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-10",
     "alvo": "#/decisoes/D-10"
    },
    {
     "rotulo": "ADR-002 · D-11",
     "alvo": "#/decisoes/D-11"
    },
    {
     "rotulo": "ADR-004 · D-59",
     "alvo": "#/decisoes/D-59"
    },
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    },
    {
     "rotulo": "driver crf_mod_fechamento",
     "alvo": "#/drivers/crf_mod_fechamento"
    }
   ],
   "ver": [
    "crf",
    "shunt",
    "atelectasia"
   ]
  },
  {
   "id": "ccw",
   "termo": "Ccw",
   "por_extenso": "complacência da caixa torácica",
   "md": "Em L/cmH₂O. Na faixa linear, a retração da caixa é Pcw = (V − V0cw)/Ccw (`D-08`). Na obesidade, os estudos do catálogo mediram a caixa perto do normal (Behazin 2010, sob anestesia; Suratt 1984, acordados): a caixa é pesada, e quem endurece é o pulmão, por trabalhar em volume baixo (subsídios, §3).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "Subsídios, §3",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    },
    {
     "rotulo": "driver crf_cond_obesidade",
     "alvo": "#/drivers/crf_cond_obesidade"
    }
   ],
   "ver": [
    "cl",
    "crs",
    "pcw",
    "v0cw"
   ]
  },
  {
   "id": "ci",
   "termo": "CI",
   "por_extenso": "capacidade inspiratória",
   "md": "CPT − CRF: o volume que cabe numa inspiração máxima a partir do repouso. Na DPOC, a literatura a mede menor que a prevista (O'Donnell 2012: de 86 % a 60 % do previsto, conforme a gravidade). No modelo da ADR-002 ela saía maior que a do adulto normal, a divergência mais grave que os subsídios apontaram (ADR-004, §1).",
   "fontes": [
    {
     "rotulo": "ADR-004",
     "alvo": "#/decisoes/ADR-004"
    },
    {
     "rotulo": "driver crf_cond_dpoc",
     "alvo": "#/drivers/crf_cond_dpoc"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "cpt",
    "crf"
   ]
  },
  {
   "id": "cl",
   "termo": "CL",
   "por_extenso": "complacência do pulmão",
   "md": "Em L/cmH₂O. Na faixa linear, a retração do pulmão é PL = (V − VR)/CL (`D-08`): cada cmH₂O de retração corresponde a CL litros acima do VR. Os subsídios registram o valor do simulador (0,20) ao lado de 0,21 em 10 jovens (Behrakis 1983) e de 0,33 ± 0,10 em 208 homens (Galetke 2007), e deixam a escolha para especialista.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "Subsídios, §7",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    },
    {
     "rotulo": "driver crf_mod_complacencia_pulmonar",
     "alvo": "#/drivers/crf_mod_complacencia_pulmonar"
    },
    {
     "rotulo": "Behrakis 1983",
     "alvo": "#/drivers/fonte/behrakis-1983"
    }
   ],
   "ver": [
    "ccw",
    "crs",
    "pl"
   ]
  },
  {
   "id": "cpt",
   "termo": "CPT",
   "por_extenso": "capacidade pulmonar total",
   "md": "O maior volume do compartimento (TLC no código), que a manobra de capacidade vital alcança na inspiração máxima (`D-15`). Perto dela o pulmão endurece: a retração do pulmão ganha o termo 25·u¹⁰ (`D-08`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "ADR-002 · D-15",
     "alvo": "#/decisoes/D-15"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "vr",
    "cv",
    "pl"
   ]
  },
  {
   "id": "crf",
   "termo": "CRF",
   "por_extenso": "capacidade residual funcional",
   "md": "Volume de gás no pulmão no repouso, na pausa entre a expiração passiva e a inspiração seguinte. No modelo, é o volume em que a pressão de relaxamento do sistema respiratório (Prs) se iguala à PEEP: sem PEEP, o ponto em que a retração do pulmão e a da caixa torácica se anulam. É achada por bissecção (`D-07`). O nome do projeto lê a mesma sigla como reserva funcional respiratória.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-07",
     "alvo": "#/decisoes/D-07"
    },
    {
     "rotulo": "ADR-002 · D-22",
     "alvo": "#/decisoes/D-22"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "prs",
    "peep",
    "mola-dupla"
   ]
  },
  {
   "id": "crs",
   "termo": "Crs",
   "por_extenso": "complacência do sistema respiratório",
   "md": "Pulmão e caixa em série: 1/Crs = 1/CL + 1/Ccw. Com CL e Ccw de 0,2 L/cmH₂O, Crs = 0,1 L/cmH₂O (100 mL/cmH₂O). Na SDRA, o catálogo traz a mediana de 0,030 L/cmH₂O em 1.117 pessoas (Panwar 2020).",
   "fontes": [
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    },
    {
     "rotulo": "driver crf_cond_sdra",
     "alvo": "#/drivers/crf_cond_sdra"
    }
   ],
   "ver": [
    "cl",
    "ccw",
    "tau"
   ]
  },
  {
   "id": "cv",
   "termo": "CV",
   "por_extenso": "capacidade vital",
   "md": "CPT − VR. Na tela, CAP. VITAL é também a manobra que leva o volume até a CPT e depois até o VR, com alvos de pressão logo além dos dois extremos para alcançá-los de fato (`D-15`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-15",
     "alvo": "#/decisoes/D-15"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "cpt",
    "vr"
   ]
  },
  {
   "id": "d-nn",
   "termo": "D-NN",
   "por_extenso": "",
   "md": "O número de uma decisão. A faixa de cada ADR fica no índice de decisões; os números não precisam ser seguidos e nunca se reutilizam.",
   "fontes": [
    {
     "rotulo": "INDICE-DECISOES.md",
     "alvo": "/docs/INDICE-DECISOES.md"
    }
   ],
   "ver": [
    "adr"
   ]
  },
  {
   "id": "driver",
   "termo": "Driver",
   "por_extenso": "",
   "md": "A menor peça que um especialista consegue conferir sozinha: uma equação de referência, o efeito de uma condição ou uma peça do modelo físico. Cada driver diz de onde vem, para quem vale, o que entra e o que sai (spec-drivers, §1). Os três tipos são referência, condição e modelo (§2).",
   "fontes": [
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    },
    {
     "rotulo": "ADR-004",
     "alvo": "#/decisoes/ADR-004"
    }
   ],
   "ver": [
    "status-driver",
    "eq-ref"
   ]
  },
  {
   "id": "dt",
   "termo": "DT",
   "por_extenso": "débito técnico",
   "md": "O que se sabe que está torto e se decidiu não consertar agora, com o modo de falha e a origem. Número aposentado não volta; quitado, a linha fica riscada, com a data e o commit.",
   "fontes": [
    {
     "rotulo": "DEBITOS-TECNICOS.md",
     "alvo": "/docs/DEBITOS-TECNICOS.md"
    },
    {
     "rotulo": "docs/README.md",
     "alvo": "/docs/README.md"
    }
   ],
   "ver": [
    "adr"
   ]
  },
  {
   "id": "eq-ref",
   "termo": "Equação de referência",
   "por_extenso": "",
   "md": "Calcula o valor esperado de um volume a partir de sexo, idade e altura, e do peso quando a equação o usa, para a população em que foi medida. Fora da faixa de idade, altura ou IMC, ela não extrapola e diz o motivo; com mais de uma equação para a mesma grandeza, a tela mostra todas lado a lado, sem eleger uma (`D-52`).",
   "fontes": [
    {
     "rotulo": "ADR-004 · D-52",
     "alvo": "#/decisoes/D-52"
    },
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    }
   ],
   "ver": [
    "pct-previsto",
    "r2",
    "caso"
   ]
  },
  {
   "id": "espaco-morto",
   "termo": "Espaço morto anatômico",
   "por_extenso": "",
   "md": "O volume das vias aéreas que o ar novo atravessa antes de chegar aos alvéolos. No modelo, 150 mL (`D-12`): o gás alveolar só se renova com o que passa disso.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-12",
     "alvo": "#/decisoes/D-12"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "pao2"
   ]
  },
  {
   "id": "kb",
   "termo": "KB",
   "por_extenso": "",
   "md": "Documento de estado e medição: o que existe e o que foi medido.",
   "fontes": [
    {
     "rotulo": "docs/README.md",
     "alvo": "/docs/README.md"
    }
   ],
   "ver": [
    "spec",
    "adr"
   ]
  },
  {
   "id": "laplace",
   "termo": "Lei de Laplace",
   "por_extenso": "",
   "md": "A pressão para manter uma bolha de raio r com tensão T é P = 2T/r. Sem surfactante, o alvéolo pequeno exige mais pressão que o grande e colapsa para dentro dele (`D-17`). A vista ALVÉOLO mostra um ácino ampliado com dois alvéolos de Laplace.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-17",
     "alvo": "#/decisoes/D-17"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "surfactante"
   ]
  },
  {
   "id": "mola-dupla",
   "termo": "Mola dupla",
   "por_extenso": "",
   "md": "A imagem do modelo: pulmão e caixa torácica como duas molas em série, cada uma com a sua curva de retração. A CRF é o volume em que as duas se equilibram (`D-07`, `D-08`). Na tela, um painel mostra a curva P-V e a mola dupla.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-07",
     "alvo": "#/decisoes/D-07"
    },
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "KB-002",
     "alvo": "#/documentos/KB-002"
    }
   ],
   "ver": [
    "pl",
    "pcw",
    "crf"
   ]
  },
  {
   "id": "pao2",
   "termo": "PAO₂ e PACO₂",
   "por_extenso": "",
   "md": "Pressões parciais de O₂ e de CO₂ no gás alveolar: a fração de cada gás vezes a pressão barométrica menos o vapor d'água. Saem de um balanço de massa: o ar novo só chega depois do espaço morto, o O₂ sai para o sangue e o CO₂ entra. Os reservatórios de O₂ na hemoglobina (~1 L) e de CO₂ no corpo (~40 L equivalentes) dão os tempos da apneia, e por isso não se removem (`D-12`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-12",
     "alvo": "#/decisoes/D-12"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "espaco-morto",
    "sao2",
    "apneia"
   ]
  },
  {
   "id": "pcw",
   "termo": "Pcw",
   "por_extenso": "pressão de relaxamento da caixa torácica",
   "md": "Pcw = (V − V0cw)/Ccw − 15·(1 − u)¹⁰: negativa abaixo do V0cw, quando a caixa tende a expandir, e rígida perto do VR (`D-08`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "pl",
    "prs",
    "v0cw"
   ]
  },
  {
   "id": "peep",
   "termo": "PEEP",
   "por_extenso": "",
   "md": "No modelo, a pressão na boca: entra somada à pressão muscular na equação (`D-07`), e a CRF passa a ser o volume em que Prs = PEEP. A tela vai de 0 a 15 cmH₂O. A PEEP reabre as bases que fecham em repouso; as unidades já colapsadas continuam fechadas (cenário atelectasia, `D-10`). Brismar 1985 viu PEEP 10 eliminar ou reduzir as densidades da atelectasia. Mudar a PEEP conta como transição, fora da medida do VT (`D-19`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-07",
     "alvo": "#/decisoes/D-07"
    },
    {
     "rotulo": "ADR-002 · D-10",
     "alvo": "#/decisoes/D-10"
    },
    {
     "rotulo": "ADR-002 · D-19",
     "alvo": "#/decisoes/D-19"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "driver crf_cond_atelectasia",
     "alvo": "#/drivers/crf_cond_atelectasia"
    }
   ],
   "ver": [
    "auto-peep",
    "crf",
    "atelectasia"
   ]
  },
  {
   "id": "pl",
   "termo": "PL",
   "por_extenso": "pressão de retração elástica do pulmão",
   "md": "PL = (V − VR)/CL + 25·u¹⁰, com u = (V − VR)/(CPT − VR): linear e endurecendo perto da CPT (`D-08`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "pcw",
    "prs",
    "cl"
   ]
  },
  {
   "id": "pmus",
   "termo": "Pmus",
   "por_extenso": "pressão muscular",
   "md": "A única entrada do modelo. Na respiração tranquila, a inspiração é um seno em 40 % do ciclo e a expiração é passiva; um controlador de esforço corrige a amplitude, ciclo a ciclo, para manter o VT alvo (`D-14`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-14",
     "alvo": "#/decisoes/D-14"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "vt"
   ]
  },
  {
   "id": "ppl",
   "termo": "Ppl",
   "por_extenso": "pressão pleural",
   "md": "Ppl = Palv − PL, o mesmo que Pcw − Pmus (`D-16`). A forma −PL só vale sem PEEP e sem fluxo: com PEEP 10 na SDRA, errava por 10 cmH₂O.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-16",
     "alvo": "#/decisoes/D-16"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "pl",
    "pcw"
   ]
  },
  {
   "id": "preox",
   "termo": "Pré-oxigenação",
   "por_extenso": "",
   "md": "Respirar O₂ a 100 % antes da apneia. O modelo parte de uma pré-oxigenação perfeita, com PAO₂ de cerca de 665 mmHg, uma explicação possível para a apneia mais longa que a da literatura, ainda não testada (`DT-17`; subsídios, §4).",
   "fontes": [
    {
     "rotulo": "DT-17",
     "alvo": "#/debitos/DT-17"
    },
    {
     "rotulo": "ADR-004",
     "alvo": "#/decisoes/ADR-004"
    },
    {
     "rotulo": "Subsídios, §4",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    }
   ],
   "ver": [
    "apneia"
   ]
  },
  {
   "id": "prs",
   "termo": "Prs",
   "por_extenso": "pressão de relaxamento do sistema respiratório",
   "md": "Prs = PL + Pcw. É zero na CRF estática, ou igual à PEEP quando há PEEP. No adulto normal da ADR-002, Prs(CPT) ≈ +60 e Prs(VR) ≈ −26 cmH₂O (`D-08`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-07",
     "alvo": "#/decisoes/D-07"
    },
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "pl",
    "pcw",
    "crf"
   ]
  },
  {
   "id": "r",
   "termo": "R",
   "por_extenso": "resistência das vias aéreas",
   "md": "Em cmH₂O/L/s. Na equação do modelo, R·Q é a queda de pressão que o fluxo Q causa nas vias aéreas: a pressão alveolar é a da boca menos R·Q (`D-07`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-07",
     "alvo": "#/decisoes/D-07"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "tau"
   ]
  },
  {
   "id": "r2",
   "termo": "R²",
   "por_extenso": "",
   "md": "A fração da variação que a equação de referência explica. Abaixo de 0,30, a tela mostra o aviso «esta equação explica só N % da variação» (`D-52`). As equações de CRF da Lessa 2021 têm R² de 0,17 e 0,18.",
   "fontes": [
    {
     "rotulo": "ADR-004 · D-52",
     "alvo": "#/decisoes/D-52"
    },
    {
     "rotulo": "driver crf_ref_lessa_2021",
     "alvo": "#/drivers/crf_ref_lessa_2021"
    }
   ],
   "ver": [
    "eq-ref"
   ]
  },
  {
   "id": "sao2",
   "termo": "SaO₂",
   "por_extenso": "",
   "md": "Saturação de O₂ da hemoglobina. No modelo, mistura o sangue que passa por unidades ventiladas, saturado pela curva de Hill (P50 de 26,8 mmHg) a partir da PAO₂, com o sangue do shunt. O catálogo propõe trocar a curva de Hill pela de Severinghaus 1979, porque a de Hill erra até 3 pontos em PO₂ muito baixa (subsídios, §4).",
   "fontes": [
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    },
    {
     "rotulo": "driver crf_mod_saturacao",
     "alvo": "#/drivers/crf_mod_saturacao"
    },
    {
     "rotulo": "Subsídios, §4",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    }
   ],
   "ver": [
    "pao2",
    "shunt"
   ]
  },
  {
   "id": "shunt",
   "termo": "Shunt",
   "por_extenso": "",
   "md": "No modelo, a fração do sangue que conta como vinda de unidades fechadas há tempo bastante para o sangue ter esgotado o O₂ delas: shunt = 0,03 + 0,45·trapped. A fração trapped segue a das bases fechadas com atraso, τ de 40 s ao fechar (uma unidade fechada ainda tem gás) e de 3 s ao reabrir (`D-13`). Por isso uma capacidade vital quase não mexe na SaO₂.",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-13",
     "alvo": "#/decisoes/D-13"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "cc",
    "sao2",
    "atelectasia"
   ]
  },
  {
   "id": "spec",
   "termo": "Spec",
   "por_extenso": "especificação",
   "md": "O que vai ser construído e como.",
   "fontes": [
    {
     "rotulo": "docs/README.md",
     "alvo": "/docs/README.md"
    },
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    }
   ],
   "ver": [
    "kb"
   ]
  },
  {
   "id": "status-driver",
   "termo": "Status de um driver",
   "por_extenso": "",
   "md": "Proposto, revisado ou validado. Todo driver nasce proposto e só muda com revisão de especialista registrada (`D-53`). Uma revisão leva a revisado; quantas revisões, e de quem, levam a validado é decisão a tomar (spec-drivers, §6).",
   "fontes": [
    {
     "rotulo": "ADR-004 · D-53",
     "alvo": "#/decisoes/D-53"
    },
    {
     "rotulo": "spec-drivers",
     "alvo": "#/documentos/spec-drivers"
    }
   ],
   "ver": [
    "driver"
   ]
  },
  {
   "id": "surfactante",
   "termo": "Surfactante",
   "por_extenso": "",
   "md": "Baixa a tensão da interface alveolar quando o alvéolo encolhe. No modelo, a tensão é 2 + 28·r² mN/m com surfactante (r relativo ao raio máximo) e 70 mN/m sem ele (`D-17`); o controle SURFACTANTE liga e desliga essa instabilidade. O catálogo traz 29,7 mN/m na CPT (Schürch 1978) e cerca de 1 mN/m a 40 % da CPT na deflação, com histerese (Bachofen 1987).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-17",
     "alvo": "#/decisoes/D-17"
    },
    {
     "rotulo": "README.md",
     "alvo": "/README.md"
    },
    {
     "rotulo": "driver crf_mod_surfactante",
     "alvo": "#/drivers/crf_mod_surfactante"
    }
   ],
   "ver": [
    "laplace"
   ]
  },
  {
   "id": "v0cw",
   "termo": "V0cw",
   "por_extenso": "volume de repouso da caixa torácica",
   "md": "O volume em que a caixa torácica não puxa nem empurra; abaixo dele, a caixa tende a expandir. Na ADR-002, cada cenário trazia um V0cw ajustado à mão para dar uma CRF didática (ADR-004, §1). Desde a ADR-004, ele sai da CRF de referência: V0cw = CRF + Ccw·[PL(CRF) − 15·(1 − u)¹⁰], com u = (CRF − VR)/(CPT − VR) (`D-54`, `D-55`). A conta acerta qualquer CRF entre o VR e a CPT por construção, por isso acertar não valida nada: o que pede fonte são as complacências que entram nela.",
   "fontes": [
    {
     "rotulo": "ADR-004 · D-54",
     "alvo": "#/decisoes/D-54"
    },
    {
     "rotulo": "ADR-004 · D-55",
     "alvo": "#/decisoes/D-55"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    },
    {
     "rotulo": "driver crf_mod_v0cw_derivado",
     "alvo": "#/drivers/crf_mod_v0cw_derivado"
    }
   ],
   "ver": [
    "ccw",
    "pcw",
    "crf"
   ]
  },
  {
   "id": "vr",
   "termo": "VR",
   "por_extenso": "volume residual",
   "md": "O menor volume do compartimento (RV no código), que a manobra de capacidade vital alcança na expiração máxima (`D-15`). Perto dele a caixa torácica endurece: a retração da caixa ganha o termo −15·(1 − u)¹⁰ (`D-08`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-08",
     "alvo": "#/decisoes/D-08"
    },
    {
     "rotulo": "ADR-002 · D-15",
     "alvo": "#/decisoes/D-15"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "cpt",
    "vre",
    "pcw"
   ]
  },
  {
   "id": "vre",
   "termo": "VRE",
   "por_extenso": "volume de reserva expiratório",
   "md": "CRF − VR: o volume que ainda sai numa expiração máxima a partir do repouso. Na obesidade é o volume que mais cai, de 74 % para 33 % do previsto entre o IMC de 20 a 24,9 e o IMC de 40 ou mais, enquanto a CPT e o VR quase não mudam (Mehari 2015). Na Tabela 1 de Lessa 2021, as linhas publicadas como «RV» são VRE (`DT-16`).",
   "fontes": [
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    },
    {
     "rotulo": "driver crf_cond_obesidade_por_imc",
     "alvo": "#/drivers/crf_cond_obesidade_por_imc"
    },
    {
     "rotulo": "Subsídios 2, §3",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-2-covid-demografia-atipicos"
    },
    {
     "rotulo": "Subsídios, §6",
     "alvo": "#/documentos/2026-12-28-crf-subsidios-dados-e-simuladores"
    }
   ],
   "ver": [
    "crf",
    "vr"
   ]
  },
  {
   "id": "vt",
   "termo": "VT",
   "por_extenso": "volume corrente",
   "md": "O volume de cada respiração. Todo cenário fixa um VT alvo, que um controlador de esforço mantém ajustando a amplitude da pressão muscular, ciclo a ciclo (`D-14`). O VT real é o que a tela mede. Ele só aparece depois de um ciclo medido inteiro; até lá, a tela mostra «—» (`D-18`, `D-19`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-14",
     "alvo": "#/decisoes/D-14"
    },
    {
     "rotulo": "ADR-002 · D-18",
     "alvo": "#/decisoes/D-18"
    },
    {
     "rotulo": "ADR-002 · D-19",
     "alvo": "#/decisoes/D-19"
    }
   ],
   "ver": [
    "pmus",
    "tau"
   ]
  },
  {
   "id": "tau",
   "termo": "τ",
   "por_extenso": "constante de tempo",
   "md": "τ = R·Crs, em segundos, na faixa linear. Com τ longo, a expiração fica incompleta e a CRF dinâmica fica acima da estática; na DPOC do modelo da ADR-002, τ = 1,6 s (`D-09`). Depois de uma troca de cenário, de uma manobra ou de uma mudança de PEEP, a tela deixa 3τ fora da medida (`D-18`, `D-19`).",
   "fontes": [
    {
     "rotulo": "ADR-002 · D-09",
     "alvo": "#/decisoes/D-09"
    },
    {
     "rotulo": "ADR-002 · D-18",
     "alvo": "#/decisoes/D-18"
    },
    {
     "rotulo": "ADR-002 · D-19",
     "alvo": "#/decisoes/D-19"
    },
    {
     "rotulo": "lung.ts",
     "alvo": "/resources/js/simulador/core/lung.ts"
    }
   ],
   "ver": [
    "r",
    "crs",
    "auto-peep"
   ]
  }
 ]
});
