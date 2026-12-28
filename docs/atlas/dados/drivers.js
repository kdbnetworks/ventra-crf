// Atlas do CRF: dados da folha «drivers». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("drivers", {
 "arquivo": "resources/js/simulador/core/drivers/dados/crf-drivers-v0.2.json",
 "versao": "0.2",
 "data": "2026-12-28",
 "aviso": "Material de estudo. Todo driver nasce «proposto»; só passa a «revisado» ou «validado» por especialista. Não serve para avaliar pacientes.",
 "substitui": "0.1",
 "status_possiveis": [
  "proposto",
  "revisado",
  "validado"
 ],
 "outras_versoes": [],
 "drivers": [
  {
   "key": "crf_ref_lessa_2021",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "Lessa · volumes por pletismografia",
   "fonte": "lessa-2021",
   "populacao": "Adultos brancos brasileiros, nunca fumantes (122 homens, 122 mulheres)",
   "metodo": "pletismografia, sentado",
   "idade": {
    "F": [
     21,
     92
    ],
    "M": [
     25,
     88
    ]
   },
   "altura_cm": {
    "F": [
     140,
     174
    ],
    "M": [
     156,
     189
    ]
   },
   "imc": [
    18,
    30
   ],
   "altura_em": "cm",
   "equacoes": [
    {
     "metrica": "CPT",
     "sexo": "F",
     "unidade": "L",
     "const": -4.205,
     "altura": 0.057,
     "idade": 0,
     "peso": 0,
     "r2": 0.38,
     "see": 0.5
    },
    {
     "metrica": "CPT",
     "sexo": "M",
     "unidade": "L",
     "const": -7.404,
     "altura": 0.081,
     "idade": 0,
     "peso": 0,
     "r2": 0.48,
     "see": 0.61
    },
    {
     "metrica": "CV",
     "sexo": "F",
     "unidade": "L",
     "const": -1.967,
     "altura": 0.038,
     "idade": -0.016,
     "peso": 0,
     "r2": 0.61,
     "see": 0.38
    },
    {
     "metrica": "CV",
     "sexo": "M",
     "unidade": "L",
     "const": -5.422,
     "altura": 0.064,
     "idade": -0.02,
     "peso": 0,
     "r2": 0.69,
     "see": 0.45
    },
    {
     "metrica": "VR",
     "sexo": "F",
     "unidade": "L",
     "const": -2.6,
     "altura": 0.021,
     "idade": 0.017,
     "peso": 0,
     "r2": 0.32,
     "see": 0.38
    },
    {
     "metrica": "VR",
     "sexo": "M",
     "unidade": "L",
     "const": -1.273,
     "altura": 0.014,
     "idade": 0.018,
     "peso": 0,
     "r2": 0.32,
     "see": 0.41
    },
    {
     "metrica": "CRF",
     "sexo": "F",
     "unidade": "L",
     "const": -3.381,
     "altura": 0.034,
     "idade": 0.009,
     "peso": 0,
     "r2": 0.17,
     "see": 0.45
    },
    {
     "metrica": "CRF",
     "sexo": "M",
     "unidade": "L",
     "const": -4.123,
     "altura": 0.041,
     "idade": 0.009,
     "peso": 0,
     "r2": 0.18,
     "see": 0.58
    },
    {
     "metrica": "VRE",
     "sexo": "F",
     "unidade": "L",
     "const": -0.693,
     "altura": 0.012,
     "idade": -0.007,
     "peso": 0,
     "r2": 0.26,
     "see": 0.32,
     "alerta": "Publicado como «RV without including weight». É VRE: ver armadilhas."
    },
    {
     "metrica": "VRE",
     "sexo": "M",
     "unidade": "L",
     "const": -2.16,
     "altura": 0.023,
     "idade": -0.01,
     "peso": 0,
     "r2": 0.18,
     "see": 0.55,
     "alerta": "Publicado como «RV without including weight». É VRE: ver armadilhas."
    },
    {
     "metrica": "CI",
     "sexo": "F",
     "unidade": "L",
     "const": -0.223,
     "altura": 0.014,
     "idade": -0.009,
     "peso": 0.013,
     "r2": 0.44,
     "see": 0.32
    },
    {
     "metrica": "CI",
     "sexo": "M",
     "unidade": "L",
     "const": -0.986,
     "altura": 0.018,
     "idade": -0.011,
     "peso": 0.02,
     "r2": 0.48,
     "see": 0.42,
     "alerta": "Publicado com constante +0,986. O sinal foi invertido aqui por consistência: confirmar com os autores."
    }
   ],
   "fonte_2": "lessa-2019",
   "nota": "O artigo de 2019 traz os percentis 5, 50 e 95 da mesma amostra e confirma a VRE."
  },
  {
   "key": "crf_ref_neder_1999",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "Neder · volumes estáticos",
   "fonte": "neder-1999",
   "populacao": "Adultos de São Paulo, não fumantes, amostra aleatória e multirracial (50 homens, 50 mulheres)",
   "metodo": "lavagem de nitrogênio, sentado",
   "idade": {
    "F": [
     20,
     80
    ],
    "M": [
     20,
     80
    ]
   },
   "altura_cm": {
    "F": [
     145,
     175
    ],
    "M": [
     155,
     185
    ]
   },
   "imc": null,
   "altura_em": "m",
   "equacoes": [
    {
     "metrica": "CPT",
     "sexo": "M",
     "unidade": "L",
     "const": -13.23,
     "altura": 11.8,
     "idade": 0,
     "peso": 0,
     "r2": 0.722,
     "see": 0.66
    },
    {
     "metrica": "CPT",
     "sexo": "F",
     "unidade": "L",
     "const": -4.48,
     "altura": 6.29,
     "idade": -0.0094,
     "peso": 0,
     "r2": 0.585,
     "see": 0.39
    },
    {
     "metrica": "CRF",
     "sexo": "M",
     "unidade": "L",
     "const": -1.83,
     "altura": 2.78,
     "idade": 0.0092,
     "peso": 0,
     "r2": 0.545,
     "see": 0.34
    },
    {
     "metrica": "CRF",
     "sexo": "F",
     "unidade": "L",
     "const": 0.21,
     "altura": 1.3,
     "idade": 0.0091,
     "peso": 0,
     "r2": 0.546,
     "see": 0.16
    },
    {
     "metrica": "CI",
     "sexo": "M",
     "unidade": "L",
     "const": -7.05,
     "altura": 6.46,
     "idade": -0.011,
     "peso": 0,
     "r2": 0.672,
     "see": 0.58
    },
    {
     "metrica": "CI",
     "sexo": "F",
     "unidade": "L",
     "const": -1,
     "altura": 1.71,
     "idade": -0.012,
     "peso": 0.019,
     "r2": 0.781,
     "see": 0.29
    },
    {
     "metrica": "VR",
     "sexo": "M",
     "unidade": "L",
     "const": -2.08,
     "altura": 1.97,
     "idade": 0.0141,
     "peso": 0,
     "r2": 0.569,
     "see": 0.37
    },
    {
     "metrica": "VR",
     "sexo": "F",
     "unidade": "L",
     "const": -3.15,
     "altura": 2.59,
     "idade": 0.0091,
     "peso": 0,
     "r2": 0.494,
     "see": 0.21
    }
   ]
  },
  {
   "key": "crf_ref_gli_2021",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "GLI · volumes estáticos com LIN e z",
   "fonte": "gli-2021",
   "populacao": "7.190 observações, ascendência europeia",
   "metodo": "pletismografia e diluição combinadas",
   "idade": {
    "F": [
     5,
     80
    ],
    "M": [
     5,
     80
    ]
   },
   "forma": "ln M = a + b·f(idade) + c·g(altura cm) + spline(idade). CRF e CPT: f e g são ln. VR: f e g lineares.",
   "coeficientes": {
    "CRF": {
     "M": [
      -13.4898,
      0.1111,
      2.7634
     ],
     "F": [
      -12.7674,
      0.1251,
      2.6049
     ]
    },
    "CPT": {
     "M": [
      -10.5861,
      0.1433,
      2.3155
     ],
     "F": [
      -10.1128,
      0.1062,
      2.2259
     ]
    },
    "VR": {
     "M": [
      -2.37211,
      0.01346,
      0.01307
     ],
     "F": [
      -2.50593,
      0.01307,
      0.01379
     ]
    }
   },
   "depende_de": "tabelas de spline do suplemento do artigo (ou o pacote R pft, licença MIT)",
   "caso_do_artigo": {
    "sexo": "M",
    "idade": 30,
    "altura_cm": 178,
    "CRF": 3.307587,
    "LIN": 2.251922
   }
  },
  {
   "key": "crf_cond_decubito",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Decúbito dorsal",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "soma",
     "valor": -0.73,
     "fonte": "watson-2005",
     "unidade": "L",
     "base": "sentado, IMC < 27, n = 13"
    },
    {
     "alvo": "CL",
     "operacao": "define",
     "valor": 0.16,
     "fonte": "behrakis-1983",
     "unidade": "L/cmH2O",
     "base": "0,21 sentado, n = 10"
    },
    {
     "alvo": "R",
     "operacao": "define",
     "valor": 2.5,
     "fonte": "behrakis-1983",
     "unidade": "cmH2O/L/s",
     "base": "1,78 sentado; medido em decúbito lateral, sem aumento adicional no dorsal"
    },
    {
     "alvo": "Ccw",
     "operacao": "mantem",
     "valor": null,
     "fonte": "estenne-1985",
     "base": "sem mudança significativa, n = 61"
    }
   ],
   "cenario": "supino"
  },
  {
   "key": "crf_cond_obesidade",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Obesidade",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.75,
     "fonte": "jones-2006",
     "base": "IMC 30 contra IMC 20, sentado, n = 373"
    },
    {
     "alvo": "VRE",
     "operacao": "multiplica",
     "valor": 0.47,
     "fonte": "jones-2006",
     "base": "idem"
    },
    {
     "alvo": "CRF_ao_deitar",
     "operacao": "soma",
     "valor": -0.07,
     "fonte": "watson-2005",
     "unidade": "L",
     "base": "IMC 44, n = 10"
    },
    {
     "alvo": "CL",
     "operacao": "define",
     "valor": 0.043,
     "fonte": "behazin-2010",
     "unidade": "L/cmH2O",
     "dp": 0.016,
     "base": "IMC 38 a 80,7, anestesiados; controle 0,084 ± 0,029"
    },
    {
     "alvo": "Ccw",
     "operacao": "mantem",
     "valor": null,
     "fonte": "behazin-2010",
     "base": "0,195 ± 0,109 contra 0,223 ± 0,132"
    },
    {
     "alvo": "Ccw",
     "operacao": "mantem",
     "valor": null,
     "fonte": "suratt-1984",
     "base": "sem correlação com o IMC, acordados"
    }
   ],
   "cenario": "obeso"
  },
  {
   "key": "crf_cond_gestacao_3t",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Gestação, 3º trimestre",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": [
      0.75,
      0.905
     ],
     "fonte": "lomauro-2015"
    },
    {
     "alvo": "VR",
     "operacao": "multiplica",
     "valor": [
      0.78,
      0.93
     ],
     "fonte": "lomauro-2015"
    },
    {
     "alvo": "CPT",
     "operacao": "mantem",
     "valor": null,
     "fonte": "lomauro-2015"
    },
    {
     "alvo": "CL",
     "operacao": "mantem",
     "valor": null,
     "fonte": "lomauro-2015"
    },
    {
     "alvo": "Ccw",
     "operacao": "diminui",
     "valor": null,
     "fonte": "lomauro-2015"
    },
    {
     "alvo": "VO2",
     "operacao": "multiplica",
     "valor": 1.21,
     "fonte": "lomauro-2015",
     "base": "até"
    },
    {
     "alvo": "VE",
     "operacao": "multiplica",
     "valor": 1.48,
     "fonte": "lomauro-2015",
     "base": "até; pelo VT, com frequência inalterada"
    },
    {
     "alvo": "CRF",
     "operacao": "confere",
     "valor": 1.95,
     "fonte": "garcia-rio-1997",
     "unidade": "L",
     "dp": 0.32,
     "base": "36 semanas, pletismografia, n = 23"
    }
   ],
   "cenario": "gestante"
  },
  {
   "key": "crf_cond_anestesia",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Anestesia geral",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.839,
     "fonte": "hewlett-1974-ii",
     "base": "respiração espontânea, n = 26 (-390 mL)"
    },
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.846,
     "fonte": "hewlett-1974-iii",
     "base": "paralisia e ventilação, n = 13 (-297 mL)"
    },
    {
     "alvo": "CRF",
     "operacao": "confere",
     "valor": [
      1.77,
      1.45
     ],
     "fonte": "gilmour-1976",
     "unidade": "L",
     "base": "antes e durante, n = 11"
    },
    {
     "alvo": "CC",
     "operacao": "mantem",
     "valor": null,
     "fonte": "gilmour-1976",
     "base": "1,89 antes, 1,84 durante"
    },
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.8,
     "fonte": "wahba-1991",
     "base": "revisão, aproximado"
    }
   ],
   "cenario": "anestesia"
  },
  {
   "key": "crf_cond_atelectasia",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Atelectasia dependente",
   "efeitos": [
    {
     "alvo": "fracao_colapsada",
     "operacao": "define",
     "valor": [
      0.15,
      0.2
     ],
     "fonte": "hedenstierna-2010",
     "base": "até; na base, em anestesia sem intercorrência"
    },
    {
     "alvo": "incidencia",
     "operacao": "informa",
     "valor": 0.87,
     "fonte": "gunnarsson-1991",
     "base": "39 de 45 anestesiados"
    },
    {
     "alvo": "PEEP_10",
     "operacao": "informa",
     "valor": "eliminou ou reduziu as densidades",
     "fonte": "brismar-1985"
    }
   ],
   "cenario": "atelectasia"
  },
  {
   "key": "crf_cond_dpoc",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "DPOC por gravidade",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "VEF1 62%": 144,
      "VEF1 49%": 151,
      "VEF1 39%": 164,
      "VEF1 27%": 185
     },
     "fonte": "odonnell-2012",
     "base": "n = 427, hiperinsuflados"
    },
    {
     "alvo": "CI_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "VEF1 62%": 86,
      "VEF1 49%": 81,
      "VEF1 39%": 69,
      "VEF1 27%": 60
     },
     "fonte": "odonnell-2012"
    },
    {
     "alvo": "GOLD_1",
     "operacao": "tabela",
     "valor": {
      "VR": 135,
      "CRF": 119,
      "sRaw": 250
     },
     "fonte": "deesomchok-2010",
     "base": "% do previsto; asma pode estar incluída"
    },
    {
     "alvo": "PEEPi_dinamica",
     "operacao": "confere",
     "valor": 2.9,
     "fonte": "odonoghue-2002",
     "unidade": "cmH2O",
     "ep": 0.6,
     "base": "DPOC grave estável, n = 8"
    }
   ],
   "cenario": "dpoc"
  },
  {
   "key": "crf_cond_sdra",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "SDRA",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.31,
     "fonte": "dellamonica-2011",
     "dp": 0.11,
     "base": "do previsto, n = 30"
    },
    {
     "alvo": "Crs",
     "operacao": "confere",
     "valor": 0.03,
     "fonte": "panwar-2020",
     "unidade": "L/cmH2O",
     "iiq": [
      0.023,
      0.04
     ],
     "base": "n = 1.117"
    },
    {
     "alvo": "CL",
     "operacao": "define",
     "valor": 0.05,
     "fonte": "gattinoni-1998",
     "unidade": "L/cmH2O",
     "base": "SDRA pulmonar (elastância 20,2)"
    },
    {
     "alvo": "Ccw",
     "operacao": "define",
     "valor": 0.192,
     "fonte": "gattinoni-1998",
     "unidade": "L/cmH2O",
     "base": "SDRA pulmonar (elastância 5,2)"
    },
    {
     "alvo": "CL",
     "operacao": "define",
     "valor": 0.072,
     "fonte": "gattinoni-1998",
     "unidade": "L/cmH2O",
     "base": "SDRA extrapulmonar (13,8)"
    },
    {
     "alvo": "Ccw",
     "operacao": "define",
     "valor": 0.083,
     "fonte": "gattinoni-1998",
     "unidade": "L/cmH2O",
     "base": "SDRA extrapulmonar (12,1)"
    }
   ],
   "cenario": "sdra"
  },
  {
   "key": "crf_mod_v0cw_derivado",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "V0cw calculado a partir da CRF de referência",
   "formula": "V0cw = CRF + Ccw·[PL(CRF) − 15·(1 − u)^10], u = (CRF − VR)/(CPT − VR)",
   "origem": "álgebra do modelo atual, com Prs(CRF) = 0"
  },
  {
   "key": "crf_mod_fechamento",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Idade em que CC alcança a CRF",
   "fonte": "ruff-1974",
   "alvo": {
    "sentado_anos": 65,
    "decubito_anos": 44
   }
  },
  {
   "key": "crf_mod_saturacao",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Curva de dissociação do O2",
   "fonte": "severinghaus-1979",
   "formula": "S = 1/(23400/(PO2^3 + 150·PO2) + 1)"
  },
  {
   "key": "crf_mod_pv_sigmoide",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Curva P-V sigmoide",
   "fonte": "venegas-1998",
   "formula": "V = a + b/(1 + e^(−(P − c)/d))",
   "base": "ajuste médio R² 0,997 em cães e em 10 pessoas com SDRA"
  },
  {
   "key": "crf_mod_surfactante",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Tensão superficial alveolar",
   "fonte": "schurch-1978",
   "pontos": {
    "CPT_mN_m": 29.7
   },
   "fonte_2": "bachofen-1987",
   "pontos_2": {
    "40%_CPT_deflacao_mN_m": 1
   },
   "base": "ratos e coelhos, pulmão excisado; há histerese"
  },
  {
   "key": "crf_mod_alveolo",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Número e tamanho dos alvéolos",
   "fonte": "ochs-2004",
   "numero_milhoes": 480,
   "faixa_milhoes": [
    274,
    790
   ],
   "volume_um3": 4200000,
   "raio_equivalente_um": 100,
   "base": "6 pulmões; o raio é conta própria, esfera de mesmo volume"
  },
  {
   "key": "crf_mod_apneia_preox",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Apneia após pré-oxigenação, até SpO2 90%",
   "fonte": "jense-1991",
   "alvo_s": {
    "normal": 364,
    "obeso": 247,
    "obesidade_morbida": 163
   },
   "ep_ou_dp": {
    "normal": 24,
    "obeso": 21,
    "obesidade_morbida": 15
   }
  },
  {
   "key": "crf_mod_apneia_co2",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Subida da PaCO2 na apneia",
   "fonte": "stock-1989",
   "alvo": {
    "primeiro_minuto_mmHg": 12,
    "depois_mmHg_min": 3.4
   }
  },
  {
   "key": "crf_mod_complacencia_pulmonar",
   "tipo": "modelo",
   "status": "proposto",
   "titulo": "Complacência estática do pulmão, homens",
   "fonte": "galetke-2007",
   "valor_L_cmH2O": 0.328,
   "dp": 0.102,
   "base": "208 homens, 20 a 69 anos; convertido de 3,34 ± 1,04 L/kPa",
   "conflito": "behrakis-1983 dá 0,21 em 10 jovens"
  },
  {
   "key": "crf_ref_ibanez_1982_supino",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "Ibáñez · CRF em decúbito dorsal",
   "fonte": "ibanez-1982",
   "fonte_2": "aguirre-2018",
   "populacao": "100 pessoas saudáveis (50 homens, 50 mulheres), 55 fumantes",
   "metodo": "diluição de hélio, decúbito dorsal",
   "idade": {
    "F": [
     20,
     63
    ],
    "M": [
     22,
     65
    ]
   },
   "altura_em": "m",
   "equacoes": [
    {
     "metrica": "CRF",
     "posicao": "decubito_dorsal",
     "sexo": "M",
     "unidade": "L",
     "const": -7.05,
     "altura": 5.48,
     "idade": 0,
     "peso": 0,
     "r2": null,
     "see": null
    },
    {
     "metrica": "CRF",
     "posicao": "decubito_dorsal",
     "sexo": "F",
     "unidade": "L",
     "const": -0.424,
     "altura": 1.39,
     "idade": 0,
     "peso": 0,
     "r2": null,
     "see": null
    }
   ],
   "alerta": "Equação de segunda mão. Conferir no artigo original antes de validar. R² e erro-padrão não estão no resumo."
  },
  {
   "key": "crf_ref_dalfumat_2026",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "DALFUMAT · volumes com ajuste por peso",
   "fonte": "dalfumat-2026",
   "populacao": "908 dinamarqueses não fumantes",
   "metodo": "pletismografia",
   "idade": {
    "F": [
     18,
     97
    ],
    "M": [
     18,
     97
    ]
   },
   "altura_em": "m",
   "forma": "valor = const + idade·I + idade2·I² + peso·P + altura·H; quando escala = ln, aplicar exp()",
   "equacoes": [
    {
     "metrica": "CRF",
     "sexo": "F",
     "unidade": "L",
     "escala": "ln",
     "const": -2.089,
     "idade": 0.00851,
     "idade2": -0.00005121,
     "peso": -0.0056,
     "altura": 2.00839,
     "r2": 0.36,
     "rsd": 0.175
    },
    {
     "metrica": "CRF",
     "sexo": "M",
     "unidade": "L",
     "escala": "ln",
     "const": -1.556,
     "idade": 0.00754,
     "idade2": -0.0000451,
     "peso": -0.00834,
     "altura": 1.866,
     "r2": 0.37,
     "rsd": 0.178
    },
    {
     "metrica": "CPT",
     "sexo": "F",
     "unidade": "L",
     "escala": "ln",
     "const": -0.817,
     "idade": 0.00777,
     "idade2": -0.00006934,
     "peso": -0.00123,
     "altura": 1.469,
     "r2": 0.49,
     "rsd": 0.115
    },
    {
     "metrica": "CPT",
     "sexo": "M",
     "unidade": "L",
     "escala": "ln",
     "const": -0.841,
     "idade": 0.00495,
     "idade2": -0.0000423,
     "peso": -0.00147,
     "altura": 1.584,
     "r2": 0.53,
     "rsd": 0.115
    },
    {
     "metrica": "VR",
     "sexo": "F",
     "unidade": "L",
     "escala": "linear",
     "const": -4.464,
     "idade": 0.0222,
     "idade2": 0.000001201,
     "peso": -0.00406,
     "altura": 3.348,
     "r2": 0.47,
     "rsd": 0.43
    },
    {
     "metrica": "VR",
     "sexo": "M",
     "unidade": "L",
     "escala": "linear",
     "const": -3.684,
     "idade": 0.023,
     "idade2": -0.00000632,
     "peso": -0.00802,
     "altura": 3.0808,
     "r2": 0.39,
     "rsd": 0.502
    }
   ]
  },
  {
   "key": "crf_ref_ajuste_gli",
   "tipo": "referencia",
   "status": "proposto",
   "titulo": "Quanto o GLI 2021 erra em outras populações",
   "fonte": "lead-2024",
   "fonte_2": "belgica-2022",
   "z_medio_CRF": {
    "Áustria, homens (2.397)": 0.36,
    "Áustria, mulheres (2.974)": 0.45,
    "Bélgica, homens (892)": -0.1,
    "Bélgica, mulheres (419)": 0.24
   },
   "nota": "z médio ideal: 0. Não há teste equivalente no Brasil entre os artigos encontrados."
  },
  {
   "key": "crf_cond_pos_covid",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Pós-COVID por gravidade da fase aguda",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "controle": [
       104,
       23
      ],
      "sem_internacao": [
       91,
       23
      ],
      "enfermaria": [
       78,
       20
      ],
      "UTI": [
       71,
       15
      ]
     },
     "fonte": "magor-elliott-2022",
     "base": "média e DP, ~6 meses, 103 pessoas analisadas"
    },
    {
     "alvo": "CRF_pct_previsto_ajustado",
     "operacao": "soma",
     "valor": {
      "sem_internacao": -6.4,
      "enfermaria": -15.8,
      "UTI": -21.6
     },
     "fonte": "magor-elliott-2022",
     "base": "pontos percentuais contra controles, ajustado por IMC; sem internação não é significativo (p = 0,235)"
    },
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": {
      "enfermaria": 87,
      "UTI": 76
     },
     "fonte": "pini-2023",
     "base": "4 a 6 meses, 40 e 48 pessoas"
    },
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": {
      "enfermaria": 70,
      "UTI": 72
     },
     "fonte": "stockley-2021",
     "base": "mediana, só 8 pessoas por grupo"
    },
    {
     "alvo": "CRF_z",
     "operacao": "confere",
     "valor": -1.38,
     "fonte": "konsberg-2023",
     "base": "6 meses após ventilação invasiva, 29 pessoas"
    },
    {
     "alvo": "CRF",
     "operacao": "confere",
     "valor": [
      2.21,
      3.22
     ],
     "fonte": "ecmo-2023",
     "unidade": "L",
     "base": "após ECMO contra controles, 9 e 9"
    },
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": [
      75,
      88
     ],
     "fonte": "mulheres-covid-2022",
     "base": "mulheres, ~3 meses após COVID leve a moderada, contra controles"
    }
   ],
   "conflitos": [
    "obesos-covid-2022: obesos com e sem COVID tiveram a mesma CRF (77 % e 76 % do previsto). Os sem COVID tinham IMC maior (41 contra 34).",
    "karolinska-2026: em 500 pessoas, só 20 % tinham CRF abaixo de 80 % do previsto.",
    "Nenhum estudo mediu a CRF antes da infecção."
   ],
   "mecanismo_no_modelo": "hipótese: reduzir CPT e VR e recalcular V0cw"
  },
  {
   "key": "crf_cond_covid_criancas",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "COVID longa em crianças",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": [
      70.95,
      93.45
     ],
     "fonte": "criancas-covid-2024",
     "base": "casos contra controles; DP de 42 e 43, dispersão muito alta"
    }
   ],
   "confianca": "baixa"
  },
  {
   "key": "crf_cond_sdra_covid",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "SDRA por COVID-19",
   "efeitos": [
    {
     "alvo": "EELV",
     "operacao": "confere",
     "valor": 2.1,
     "fonte": "sdra-covid-2020",
     "unidade": "L",
     "base": "mediana, com PEEP 16"
    },
    {
     "alvo": "Crs",
     "operacao": "confere",
     "valor": 0.0395,
     "fonte": "sdra-covid-2020",
     "unidade": "L/cmH2O"
    },
    {
     "alvo": "EELV",
     "operacao": "confere",
     "valor": [
      1.444,
      2.125
     ],
     "fonte": "dilken-2022",
     "unidade": "L",
     "base": "antes e após 16 h em prona"
    }
   ],
   "nota": "EELV é medido com PEEP; não é CRF."
  },
  {
   "key": "crf_cond_prona",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Posição prona na SDRA",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 1.18,
     "fonte": "aguirre-2018",
     "base": "965 para 1.140 mL, 20 pessoas"
    },
    {
     "alvo": "recrutamento_por_PEEP",
     "operacao": "mantem",
     "valor": null,
     "fonte": "aguirre-2018",
     "base": "269 e 324 mL, sem diferença significativa"
    }
   ]
  },
  {
   "key": "crf_cond_obesidade_por_imc",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Obesidade por faixa de IMC",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "20-24,9": 86.69,
      "25-29,9": 82.31,
      "30-34,9": 78.96,
      "35-39,9": 72.35,
      ">=40": 67.1
     },
     "fonte": "mehari-2015"
    },
    {
     "alvo": "CRF_pct_previsto_ajustado",
     "operacao": "soma",
     "valor": {
      "25-29,9": -4.66,
      "30-34,9": -8.79,
      "35-39,9": -16.24,
      ">=40": -19.76
     },
     "fonte": "mehari-2015",
     "base": "contra IMC 20-24,9, ajustado por idade e sexo"
    },
    {
     "alvo": "VRE_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "20-24,9": 73.64,
      "25-29,9": 58.74,
      "30-34,9": 44.87,
      "35-39,9": 35.28,
      ">=40": 33.42
     },
     "fonte": "mehari-2015"
    },
    {
     "alvo": "CPT",
     "operacao": "mantem",
     "valor": null,
     "fonte": "mehari-2015"
    },
    {
     "alvo": "VR",
     "operacao": "mantem",
     "valor": null,
     "fonte": "mehari-2015"
    }
   ],
   "populacao": "339 afro-americanos sem doença pulmonar aparente"
  },
  {
   "key": "crf_cond_dpoc_com_ic",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "DPOC com insuficiência cardíaca",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": {
      "DPOC": 132.4,
      "DPOC + IC": 104.4
     },
     "fonte": "souza-2016"
    },
    {
     "alvo": "CPT_pct_previsto",
     "operacao": "confere",
     "valor": {
      "DPOC": 108.9,
      "DPOC + IC": 89.3
     },
     "fonte": "souza-2016"
    },
    {
     "alvo": "CI",
     "operacao": "mantem",
     "valor": null,
     "fonte": "souza-2016",
     "base": "2,27 e 2,34 L"
    }
   ],
   "populacao": "56 brasileiros: 32 com DPOC, 24 com DPOC e IC",
   "ensino": "A CRF parece normal porque duas alterações opostas se compensam."
  },
  {
   "key": "crf_cond_ic_decubito",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Insuficiência cardíaca com Cheyne-Stokes",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "confere",
     "valor": 85,
     "fonte": "ic-cheyne-stokes-2023",
     "base": "sentado, 3,0 L"
    },
    {
     "alvo": "CRF_ao_deitar",
     "operacao": "multiplica",
     "valor": 0.79,
     "fonte": "ic-cheyne-stokes-2023",
     "base": "18 pessoas"
    }
   ]
  },
  {
   "key": "crf_cond_ascite",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Ascite tensa",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "confere",
     "valor": [
      2.46,
      2.99
     ],
     "fonte": "ascite-1994",
     "unidade": "L",
     "base": "antes e 2 h após retirar ~3,5 L; 9 pessoas"
    },
    {
     "alvo": "CPT",
     "operacao": "confere",
     "valor": [
      5.08,
      5.72
     ],
     "fonte": "ascite-1994",
     "unidade": "L"
    }
   ],
   "mecanismo_no_modelo": "hipótese: reduzir V0cw"
  },
  {
   "key": "crf_cond_lesao_medular",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Lesão medular cervical",
   "efeitos": [
    {
     "alvo": "pct_previsto",
     "operacao": "tabela",
     "valor": {
      "CRF": 98,
      "CPT": 77,
      "CV": 65,
      "CI": 65,
      "VRE": 67,
      "VR": 109
     },
     "fonte": "lesao-medular-2014"
    },
    {
     "alvo": "CRF_com_faixa_abdominal",
     "operacao": "multiplica",
     "valor": 0.81,
     "fonte": "lesao-medular-2014"
    }
   ],
   "populacao": "8 atletas com lesão crônica",
   "ensino": "CRF normal com capacidade vital baixa."
  },
  {
   "key": "crf_cond_neuromuscular",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Doença neuromuscular",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "doença do neurônio motor": 62,
      "outras neuromusculares": 37
     },
     "fonte": "neuromuscular-2022",
     "base": "19 e 44 pessoas"
    },
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "distrofia miotônica 1, IMC < 25": 86.6,
      "distrofia miotônica 1, IMC >= 25": 62.8
     },
     "fonte": "dm1-2016",
     "base": "39 e 59 pessoas"
    }
   ]
  },
  {
   "key": "crf_cond_escoliose",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Escoliose idiopática",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "multiplica",
     "valor": 0.85,
     "fonte": "escoliose-1982",
     "base": "22 pessoas, curva média de 66 graus"
    },
    {
     "alvo": "CPT",
     "operacao": "multiplica",
     "valor": 0.82,
     "fonte": "escoliose-1982"
    },
    {
     "alvo": "CRF_com_colete",
     "operacao": "multiplica",
     "valor": 0.78,
     "fonte": "colete-1989",
     "base": "escoliose leve"
    }
   ],
   "mecanismo_no_modelo": "hipótese: reduzir Ccw"
  },
  {
   "key": "crf_cond_asma_broncoespasmo",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Broncoespasmo na asma",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "soma",
     "valor": 0.729,
     "fonte": "asma-1990",
     "unidade": "L",
     "dp": 0.378,
     "base": "11 asmáticos leves, após metacolina"
    }
   ],
   "mecanismo_no_modelo": "hipótese: aumentar R e o tempo expiratório insuficiente"
  },
  {
   "key": "crf_cond_cirurgia_robotica",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Pneumoperitônio com Trendelenburg acentuado",
   "efeitos": [
    {
     "alvo": "volume_expiratorio_final",
     "operacao": "confere",
     "valor": [
      1.861,
      1.149
     ],
     "fonte": "hirabayashi-2022",
     "unidade": "L",
     "base": "supino antes, e durante com PEEP 5; 20 pessoas com obesidade"
    }
   ],
   "nota": "O artigo chama de CRF, mas o segundo valor foi medido com PEEP."
  },
  {
   "key": "crf_cond_pos_operatorio",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Pós-operatório de colecistectomia",
   "efeitos": [
    {
     "alvo": "CRF_pct_previsto",
     "operacao": "tabela",
     "valor": {
      "aberta, imediato": 80.4,
      "aberta, 24 h": 70.5,
      "laparoscópica, imediato": 80.8,
      "laparoscópica, 24 h": 91.3
     },
     "fonte": "colecistectomia-1998",
     "base": "26 mulheres"
    }
   ]
  },
  {
   "key": "crf_cond_altitude_bebes",
   "tipo": "condicao",
   "status": "proposto",
   "titulo": "Bebês em grande altitude",
   "efeitos": [
    {
     "alvo": "CRF",
     "operacao": "confere",
     "valor": [
      0.157,
      0.209
     ],
     "fonte": "altitude-bebes-2013",
     "unidade": "L",
     "base": "440 m e 3.440 m; 35 e 50 bebês"
    }
   ],
   "confianca": "só bebês: não extrapolar para adultos"
  }
 ],
 "fontes": [
  {
   "chave": "lessa-2021",
   "cit": "Lessa T, Pereira CAC, Soares MR. J Bras Pneumol 2021;47(1):e20200359",
   "doi": "10.36416/1806-3756/e20200359",
   "pmid": "33503134",
   "leitura": "texto completo",
   "acesso": "aberto",
   "rotulo": "Lessa 2021",
   "nivel": "texto completo",
   "usada_por": [
    "crf_ref_lessa_2021"
   ],
   "citada_em": []
  },
  {
   "chave": "lessa-2019",
   "cit": "Lessa T et al. J Bras Pneumol 2019;45(3):e20180065",
   "doi": "10.1590/1806-3713/e20180065",
   "pmid": "31166555",
   "leitura": "texto completo",
   "acesso": "aberto",
   "rotulo": "Lessa 2019",
   "nivel": "texto completo",
   "usada_por": [
    "crf_ref_lessa_2021"
   ],
   "citada_em": []
  },
  {
   "chave": "neder-1999",
   "cit": "Neder JA et al. Braz J Med Biol Res 1999;32:703-717",
   "doi": "10.1590/S0100-879X1999000600006",
   "pmid": "10412549",
   "leitura": "texto completo",
   "acesso": "aberto",
   "rotulo": "Neder 1999",
   "nivel": "texto completo",
   "usada_por": [
    "crf_ref_neder_1999"
   ],
   "citada_em": []
  },
  {
   "chave": "gli-2021",
   "cit": "Hall GL et al. Eur Respir J 2021;57(3):2000289",
   "doi": "10.1183/13993003.00289-2020",
   "pmid": "33707167",
   "leitura": "resumo; coeficientes lidos no pacote R pft (MIT)",
   "acesso": "editora",
   "rotulo": "Hall 2021",
   "nivel": "resumo",
   "usada_por": [
    "crf_ref_gli_2021"
   ],
   "citada_em": []
  },
  {
   "chave": "ruff-1974",
   "cit": "Ruff F. Scand J Respir Dis Suppl 1974;85:190-200",
   "doi": null,
   "pmid": "4534910",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Ruff 1974",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_fechamento"
   ],
   "citada_em": []
  },
  {
   "chave": "behrakis-1983",
   "cit": "Behrakis PK et al. Chest 1983;83:643-646",
   "doi": "10.1378/chest.83.4.643",
   "pmid": "6831953",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Behrakis 1983",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_decubito"
   ],
   "citada_em": [
    "crf_mod_complacencia_pulmonar"
   ]
  },
  {
   "chave": "watson-2005",
   "cit": "Watson RA, Pride NB. J Appl Physiol 2005;98:512-517",
   "doi": "10.1152/japplphysiol.00430.2004",
   "pmid": "15475605",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Watson 2005",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_decubito",
    "crf_cond_obesidade"
   ],
   "citada_em": []
  },
  {
   "chave": "estenne-1985",
   "cit": "Estenne M et al. J Appl Physiol 1985;59:1842-1848",
   "doi": "10.1152/jappl.1985.59.6.1842",
   "pmid": "4077793",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Estenne 1985",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_decubito"
   ],
   "citada_em": []
  },
  {
   "chave": "galetke-2007",
   "cit": "Galetke W et al. Respir Med 2007;101:1783-1789",
   "doi": "10.1016/j.rmed.2007.02.015",
   "pmid": "17419042",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Galetke 2007",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_complacencia_pulmonar"
   ],
   "citada_em": []
  },
  {
   "chave": "jones-2006",
   "cit": "Jones RL, Nzekwu MM. Chest 2006;130:827-833",
   "doi": "10.1378/chest.130.3.827",
   "pmid": "16963682",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Jones 2006",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_obesidade"
   ],
   "citada_em": []
  },
  {
   "chave": "behazin-2010",
   "cit": "Behazin N et al. J Appl Physiol 2010;108:212-218",
   "doi": "10.1152/japplphysiol.91356.2008",
   "pmid": "19910329",
   "leitura": "resumo",
   "acesso": "PMC2885073",
   "rotulo": "Behazin 2010",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_obesidade"
   ],
   "citada_em": []
  },
  {
   "chave": "suratt-1984",
   "cit": "Suratt PM et al. J Appl Physiol 1984;57:403-407",
   "doi": "10.1152/jappl.1984.57.2.403",
   "pmid": "6469810",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Suratt 1984",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_obesidade"
   ],
   "citada_em": []
  },
  {
   "chave": "lomauro-2015",
   "cit": "LoMauro A, Aliverti A. Breathe 2015;11:297-301",
   "doi": "10.1183/20734735.008615",
   "pmid": "27066123",
   "leitura": "texto completo",
   "acesso": "aberto",
   "rotulo": "LoMauro 2015",
   "nivel": "texto completo",
   "usada_por": [
    "crf_cond_gestacao_3t"
   ],
   "citada_em": []
  },
  {
   "chave": "garcia-rio-1997",
   "cit": "García-Río F et al. Eur Respir J 1997;10:2371-2375",
   "doi": "10.1183/09031936.97.10102371",
   "pmid": "9387967",
   "leitura": "resumo",
   "acesso": "editora",
   "rotulo": "García-Río 1997",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_gestacao_3t"
   ],
   "citada_em": []
  },
  {
   "chave": "hewlett-1974-ii",
   "cit": "Hewlett AM et al. Br J Anaesth 1974;46:486-494",
   "doi": "10.1093/bja/46.7.486",
   "pmid": "4617587",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Hewlett 1974 (II)",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_anestesia"
   ],
   "citada_em": []
  },
  {
   "chave": "hewlett-1974-iii",
   "cit": "Hewlett AM et al. Br J Anaesth 1974;46:495-503",
   "doi": "10.1093/bja/46.7.495",
   "pmid": "4617588",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Hewlett 1974 (III)",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_anestesia"
   ],
   "citada_em": []
  },
  {
   "chave": "gilmour-1976",
   "cit": "Gilmour I et al. Anesthesiology 1976;45:477-482",
   "doi": null,
   "pmid": "973703",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Gilmour 1976",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_anestesia"
   ],
   "citada_em": []
  },
  {
   "chave": "wahba-1991",
   "cit": "Wahba RW. Can J Anaesth 1991;38:384-400",
   "doi": "10.1007/bf03007630",
   "pmid": "2036700",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Wahba 1991",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_anestesia"
   ],
   "citada_em": []
  },
  {
   "chave": "hedenstierna-2010",
   "cit": "Hedenstierna G, Edmark L. Best Pract Res Clin Anaesthesiol 2010;24:157-169",
   "doi": "10.1016/j.bpa.2009.12.002",
   "pmid": "20608554",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Hedenstierna 2010",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_atelectasia"
   ],
   "citada_em": []
  },
  {
   "chave": "gunnarsson-1991",
   "cit": "Gunnarsson L et al. Br J Anaesth 1991;66:423-432",
   "doi": "10.1093/bja/66.4.423",
   "pmid": "2025468",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Gunnarsson 1991",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_atelectasia"
   ],
   "citada_em": []
  },
  {
   "chave": "brismar-1985",
   "cit": "Brismar B et al. Anesthesiology 1985;62:422-428",
   "doi": "10.1097/00000542-198504000-00009",
   "pmid": "3885791",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Brismar 1985",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_atelectasia"
   ],
   "citada_em": []
  },
  {
   "chave": "odonnell-2012",
   "cit": "O'Donnell DE et al. Chest 2012;141:753-762",
   "doi": "10.1378/chest.11-0787",
   "pmid": "21852298",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "O'Donnell 2012",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_dpoc"
   ],
   "citada_em": []
  },
  {
   "chave": "deesomchok-2010",
   "cit": "Deesomchok A et al. COPD 2010;7:428-437",
   "doi": "10.3109/15412555.2010.528087",
   "pmid": "21166631",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Deesomchok 2010",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_dpoc"
   ],
   "citada_em": []
  },
  {
   "chave": "odonoghue-2002",
   "cit": "O'Donoghue FJ et al. Thorax 2002;57:533-539",
   "doi": "10.1136/thorax.57.6.533",
   "pmid": "12037230",
   "leitura": "resumo",
   "acesso": "PMC1746360",
   "rotulo": "O'Donoghue 2002",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_dpoc"
   ],
   "citada_em": []
  },
  {
   "chave": "dellamonica-2011",
   "cit": "Dellamonica J et al. Intensive Care Med 2011;37:1595-1604",
   "doi": "10.1007/s00134-011-2333-y",
   "pmid": "21866369",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Dellamonica 2011",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_sdra"
   ],
   "citada_em": []
  },
  {
   "chave": "panwar-2020",
   "cit": "Panwar R et al. Am J Respir Crit Care Med 2020;202:1244-1252",
   "doi": "10.1164/rccm.202005-2046oc",
   "pmid": "32805143",
   "leitura": "texto completo",
   "acesso": "aberto",
   "rotulo": "Panwar 2020",
   "nivel": "texto completo",
   "usada_por": [
    "crf_cond_sdra"
   ],
   "citada_em": []
  },
  {
   "chave": "gattinoni-1998",
   "cit": "Gattinoni L et al. Am J Respir Crit Care Med 1998;158:3-11",
   "doi": "10.1164/ajrccm.158.1.9708031",
   "pmid": "9655699",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Gattinoni 1998",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_sdra"
   ],
   "citada_em": []
  },
  {
   "chave": "jense-1991",
   "cit": "Jense HG et al. Anesth Analg 1991;72:89-93",
   "doi": "10.1213/00000539-199101000-00016",
   "pmid": "1984382",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Jense 1991",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_apneia_preox"
   ],
   "citada_em": []
  },
  {
   "chave": "stock-1989",
   "cit": "Stock MC et al. J Clin Anesth 1989;1:328-332",
   "doi": "10.1016/0952-8180(89)90070-6",
   "pmid": "2516732",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Stock 1989",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_apneia_co2"
   ],
   "citada_em": []
  },
  {
   "chave": "severinghaus-1979",
   "cit": "Severinghaus JW. J Appl Physiol 1979;46:599-602",
   "doi": "10.1152/jappl.1979.46.3.599",
   "pmid": "35496",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Severinghaus 1979",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_saturacao"
   ],
   "citada_em": []
  },
  {
   "chave": "venegas-1998",
   "cit": "Venegas JG et al. J Appl Physiol 1998;84:389-395",
   "doi": "10.1152/jappl.1998.84.1.389",
   "pmid": "9451661",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Venegas 1998",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_pv_sigmoide"
   ],
   "citada_em": []
  },
  {
   "chave": "schurch-1978",
   "cit": "Schürch S et al. Proc Natl Acad Sci USA 1978;75:3417-3421",
   "doi": "10.1073/pnas.75.7.3417",
   "pmid": "277943",
   "leitura": "resumo",
   "acesso": "PMC392788",
   "rotulo": "Schürch 1978",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_surfactante"
   ],
   "citada_em": []
  },
  {
   "chave": "bachofen-1987",
   "cit": "Bachofen H et al. J Appl Physiol 1987;62:1878-1887",
   "doi": "10.1152/jappl.1987.62.5.1878",
   "pmid": "3597262",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Bachofen 1987",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_surfactante"
   ],
   "citada_em": []
  },
  {
   "chave": "ochs-2004",
   "cit": "Ochs M et al. Am J Respir Crit Care Med 2004;169:120-124",
   "doi": "10.1164/rccm.200308-1107oc",
   "pmid": "14512270",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Ochs 2004",
   "nivel": "resumo",
   "usada_por": [
    "crf_mod_alveolo"
   ],
   "citada_em": []
  },
  {
   "chave": "ibanez-1982",
   "cit": "Ibáñez J, Raurich JM. Intensive Care Med 1982;8:173-177",
   "titulo": "Normal values of functional residual capacity in the sitting and supine positions",
   "doi": null,
   "pmid": "7119270",
   "leitura": "resumo; equação lida em Aguirre-Bermeo 2018, que a cita",
   "acesso": "restrito",
   "rotulo": "Ibáñez 1982",
   "nivel": "resumo",
   "usada_por": [
    "crf_ref_ibanez_1982_supino"
   ],
   "citada_em": []
  },
  {
   "chave": "aguirre-2018",
   "cit": "Aguirre-Bermeo H et al. Ann Intensive Care 2018",
   "titulo": "Lung volumes and lung volume recruitment in ARDS: a comparison between supine and prone position.",
   "doi": "10.1186/s13613-018-0371-0",
   "pmid": "29445887",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Aguirre-Bermeo 2018",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_ref_ibanez_1982_supino",
    "crf_cond_prona"
   ],
   "citada_em": []
  },
  {
   "chave": "magor-elliott-2022",
   "cit": "Magor-Elliott SRM et al. J Appl Physiol (1985) 2022",
   "titulo": "Altered lung physiology in two cohorts after COVID-19 infection as assessed by computed cardiopulmonography.",
   "doi": "10.1152/japplphysiol.00436.2022",
   "pmid": "36173325",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Magor-Elliott 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "stockley-2021",
   "cit": "Stockley JA et al. Respir Res 2021",
   "titulo": "Lung function and breathing patterns in hospitalised COVID-19 survivors: a review of post-COVID-19 Clinics.",
   "doi": "10.1186/s12931-021-01834-5",
   "pmid": "34579722",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Stockley 2021",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "pini-2023",
   "cit": "Pini L et al. Intern Med J 2023",
   "titulo": "Assessment of respiratory function and exercise tolerance at 4-6 months after COVID-19 infection in patients with pneumonia of different severity.",
   "doi": "10.1111/imj.15935",
   "pmid": "36114661",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Pini 2023",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "konsberg-2023",
   "cit": "Konsberg Y et al. PLoS One 2023",
   "titulo": "Radiological appearance and lung function six months after invasive ventilation in ICU for COVID-19 pneumonia: An observational follow-up study.",
   "doi": "10.1371/journal.pone.0289603",
   "pmid": "37656699",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Konsberg 2023",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "ecmo-2023",
   "cit": "Pálfi A et al. Front Med (Lausanne) 2023",
   "titulo": "Post-COVID changes in lung function 6 months after veno-venous extracorporeal membrane oxygenation: a prospective observational clinical trial.",
   "doi": "10.3389/fmed.2023.1288679",
   "pmid": "38173937",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Pálfi 2023",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "mulheres-covid-2022",
   "cit": "Baranauskas MN et al. Exp Physiol 2022",
   "titulo": "Evidence for impaired chronotropic responses to and recovery from 6-minute walk test in women with post-acute COVID-19 syndrome.",
   "doi": "10.1113/ep089965",
   "pmid": "34761446",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Baranauskas 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_pos_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "obesos-covid-2022",
   "cit": "Lacavalerie MR et al. Future Cardiol 2022",
   "titulo": "Obese patients with long COVID-19 display abnormal hyperventilatory response and impaired gas exchange at peak exercise.",
   "doi": "10.2217/fca-2022-0017",
   "pmid": "35658540",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Lacavalerie 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [],
   "citada_em": [
    "crf_cond_pos_covid"
   ]
  },
  {
   "chave": "karolinska-2026",
   "cit": "Hallberg C et al. Respir Res 2026",
   "titulo": "Respiratory symptoms up to 18 months after COVID-19 - a longitudinal observational study.",
   "doi": "10.1186/s12931-026-03901-1",
   "pmid": "42717356",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Hallberg 2026",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [],
   "citada_em": [
    "crf_cond_pos_covid"
   ]
  },
  {
   "chave": "criancas-covid-2024",
   "cit": "Onay ZR et al. Medeni Med J 2024",
   "titulo": "Impact of Long COVID on Lung Function in Children.",
   "doi": "10.4274/mmj.galenos.2024.15853",
   "pmid": "38940402",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Onay 2024",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_covid_criancas"
   ],
   "citada_em": []
  },
  {
   "chave": "sdra-covid-2020",
   "cit": "Diehl JL et al. Ann Intensive Care 2020",
   "titulo": "Respiratory mechanics and gas exchanges in the early course of COVID-19 ARDS: a hypothesis-generating study.",
   "doi": "10.1186/s13613-020-00716-1",
   "pmid": "32676824",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Diehl 2020",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_sdra_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "dilken-2022",
   "cit": "Dilken O et al. Front Med (Lausanne) 2022",
   "titulo": "Effect of prone positioning on end-expiratory lung volume, strain and oxygenation change over time in COVID-19 acute respiratory distress syndrome: A prospective physiological study.",
   "doi": "10.3389/fmed.2022.1056766",
   "pmid": "36530873",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Dilken 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_sdra_covid"
   ],
   "citada_em": []
  },
  {
   "chave": "mehari-2015",
   "cit": "Mehari A et al. PLoS One 2015",
   "titulo": "Obesity and Pulmonary Function in African Americans.",
   "doi": "10.1371/journal.pone.0140610",
   "pmid": "26488406",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Mehari 2015",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_obesidade_por_imc"
   ],
   "citada_em": []
  },
  {
   "chave": "lead-2024",
   "cit": "Mraz T et al. Respir Res 2024",
   "titulo": "Updated reference values for static lung volumes from a healthy population in Austria.",
   "doi": "10.1186/s12931-024-02782-6",
   "pmid": "38570835",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Mraz 2024",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_ref_ajuste_gli"
   ],
   "citada_em": []
  },
  {
   "chave": "dalfumat-2026",
   "cit": "Mortensen J et al. Eur Clin Respir J 2026",
   "titulo": "Adult reference values for spirometry, body plethysmography and diffusing capacity adjusted for sex, age, weight, height or arm span - the Danish lung function material (DALFUMAT) study.",
   "doi": "10.1080/20018525.2025.2606556",
   "pmid": "41509077",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Mortensen 2026",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_ref_dalfumat_2026"
   ],
   "citada_em": []
  },
  {
   "chave": "belgica-2022",
   "cit": "De Soomer K et al. ERJ Open Res 2022",
   "titulo": "Evaluation of the Global Lung Function Initiative reference equations in Belgian adults.",
   "doi": "10.1183/23120541.00671-2021",
   "pmid": "35734771",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "De Soomer 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_ref_ajuste_gli"
   ],
   "citada_em": []
  },
  {
   "chave": "souza-2016",
   "cit": "Souza AS et al. J Bras Pneumol 2016",
   "titulo": "Influence of heart failure on resting lung volumes in patients with COPD.",
   "doi": "10.1590/s1806-37562015000000290",
   "pmid": "27832235",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Souza 2016",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_dpoc_com_ic"
   ],
   "citada_em": []
  },
  {
   "chave": "lesao-medular-2014",
   "cit": "West CR et al. J Appl Physiol (1985) 2014",
   "titulo": "Effect of abdominal binding on respiratory mechanics during exercise in athletes with cervical spinal cord injury.",
   "doi": "10.1152/japplphysiol.00218.2014",
   "pmid": "24855136",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "West 2014",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_lesao_medular"
   ],
   "citada_em": []
  },
  {
   "chave": "dm1-2016",
   "cit": "Seijger CG et al. PLoS One 2016",
   "titulo": "Overweight Is an Independent Risk Factor for Reduced Lung Volumes in Myotonic Dystrophy Type 1.",
   "doi": "10.1371/journal.pone.0152344",
   "pmid": "27015655",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Seijger 2016",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_neuromuscular"
   ],
   "citada_em": []
  },
  {
   "chave": "neuromuscular-2022",
   "cit": "Sheers NL et al. BMJ Open Respir Res 2022",
   "titulo": "Rapidly and slowly progressive neuromuscular disease: differences in pulmonary function, respiratory tract infections and response to lung volume recruitment therapy (LVR).",
   "doi": "10.1136/bmjresp-2022-001241",
   "pmid": "36600411",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Sheers 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_neuromuscular"
   ],
   "citada_em": []
  },
  {
   "chave": "hirabayashi-2022",
   "cit": "Hirabayashi G et al. BJA Open 2022",
   "titulo": "Effects of volume-targeted pressure-controlled inverse ratio ventilation on functional residual capacity and dead space in obese patients undergoing robot-assisted laparoscopic radical prostatectomy.",
   "doi": "10.1016/j.bjao.2022.100020",
   "pmid": "37588587",
   "leitura": "tabelas e métodos do texto aberto",
   "acesso": "aberto",
   "rotulo": "Hirabayashi 2022",
   "nivel": "tabelas e métodos do texto aberto",
   "usada_por": [
    "crf_cond_cirurgia_robotica"
   ],
   "citada_em": []
  },
  {
   "chave": "ascite-1994",
   "cit": "Angueira CE et al. Hepatology 1994",
   "titulo": "Effects of large-volume paracentesis on pulmonary function in patients with tense cirrhotic ascites.",
   "doi": "10.1002/hep.1840200409",
   "pmid": "7927222",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Angueira 1994",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_ascite"
   ],
   "citada_em": []
  },
  {
   "chave": "ic-cheyne-stokes-2023",
   "cit": "Pinna GD et al. Sleep Med 2023",
   "titulo": "Postural changes in lung volumes in patients with heart failure and Cheyne-Stokes respiration: Relationship with sleep apnea severity.",
   "doi": "10.1016/j.sleep.2022.10.026",
   "pmid": "36395720",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Pinna 2023",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_ic_decubito"
   ],
   "citada_em": []
  },
  {
   "chave": "escoliose-1982",
   "cit": "Olgiati R et al. Am Rev Respir Dis 1982",
   "titulo": "Diffusing capacity in idiopathic scoliosis and its interpretation regarding alveolar development.",
   "doi": "10.1164/arrd.1982.126.2.229",
   "pmid": "7103249",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Olgiati 1982",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_escoliose"
   ],
   "citada_em": []
  },
  {
   "chave": "colete-1989",
   "cit": "Kennedy JD et al. Thorax 1989",
   "titulo": "Effect of bracing on respiratory mechanics in mild idiopathic scoliosis.",
   "doi": "10.1136/thx.44.7.548",
   "pmid": "2772855",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Kennedy 1989",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_escoliose"
   ],
   "citada_em": []
  },
  {
   "chave": "asma-1990",
   "cit": "Cormier Y et al. Eur Respir J 1990",
   "titulo": "Mechanisms of hyperinflation in asthma.",
   "doi": "10.1183/09031936.93.03060619",
   "pmid": "2199206",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Cormier 1990",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_asma_broncoespasmo"
   ],
   "citada_em": []
  },
  {
   "chave": "colecistectomia-1998",
   "cit": "Ali J et al. Can Respir J 1998",
   "titulo": "Lung volumes 24 h after laparoscopic cholecystectomy--justification for early discharge.",
   "doi": "10.1155/1998/510160",
   "pmid": "9707453",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Ali 1998",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_pos_operatorio"
   ],
   "citada_em": []
  },
  {
   "chave": "altitude-bebes-2013",
   "cit": "Llapur CJ et al. Pediatr Pulmonol 2013",
   "titulo": "Increased lung volume in infants and toddlers at high compared to low altitude.",
   "doi": "10.1002/ppul.22764",
   "pmid": "23401418",
   "leitura": "resumo",
   "acesso": "restrito",
   "rotulo": "Llapur 2013",
   "nivel": "resumo",
   "usada_por": [
    "crf_cond_altitude_bebes"
   ],
   "citada_em": []
  }
 ],
 "fontes_do_driver": {
  "crf_ref_lessa_2021": [
   "lessa-2021",
   "lessa-2019"
  ],
  "crf_ref_neder_1999": [
   "neder-1999"
  ],
  "crf_ref_gli_2021": [
   "gli-2021"
  ],
  "crf_cond_decubito": [
   "watson-2005",
   "behrakis-1983",
   "estenne-1985"
  ],
  "crf_cond_obesidade": [
   "jones-2006",
   "watson-2005",
   "behazin-2010",
   "suratt-1984"
  ],
  "crf_cond_gestacao_3t": [
   "lomauro-2015",
   "garcia-rio-1997"
  ],
  "crf_cond_anestesia": [
   "hewlett-1974-ii",
   "hewlett-1974-iii",
   "gilmour-1976",
   "wahba-1991"
  ],
  "crf_cond_atelectasia": [
   "hedenstierna-2010",
   "gunnarsson-1991",
   "brismar-1985"
  ],
  "crf_cond_dpoc": [
   "odonnell-2012",
   "deesomchok-2010",
   "odonoghue-2002"
  ],
  "crf_cond_sdra": [
   "dellamonica-2011",
   "panwar-2020",
   "gattinoni-1998"
  ],
  "crf_mod_v0cw_derivado": [],
  "crf_mod_fechamento": [
   "ruff-1974"
  ],
  "crf_mod_saturacao": [
   "severinghaus-1979"
  ],
  "crf_mod_pv_sigmoide": [
   "venegas-1998"
  ],
  "crf_mod_surfactante": [
   "schurch-1978",
   "bachofen-1987"
  ],
  "crf_mod_alveolo": [
   "ochs-2004"
  ],
  "crf_mod_apneia_preox": [
   "jense-1991"
  ],
  "crf_mod_apneia_co2": [
   "stock-1989"
  ],
  "crf_mod_complacencia_pulmonar": [
   "galetke-2007"
  ],
  "crf_ref_ibanez_1982_supino": [
   "ibanez-1982",
   "aguirre-2018"
  ],
  "crf_ref_dalfumat_2026": [
   "dalfumat-2026"
  ],
  "crf_ref_ajuste_gli": [
   "lead-2024",
   "belgica-2022"
  ],
  "crf_cond_pos_covid": [
   "magor-elliott-2022",
   "pini-2023",
   "stockley-2021",
   "konsberg-2023",
   "ecmo-2023",
   "mulheres-covid-2022"
  ],
  "crf_cond_covid_criancas": [
   "criancas-covid-2024"
  ],
  "crf_cond_sdra_covid": [
   "sdra-covid-2020",
   "dilken-2022"
  ],
  "crf_cond_prona": [
   "aguirre-2018"
  ],
  "crf_cond_obesidade_por_imc": [
   "mehari-2015"
  ],
  "crf_cond_dpoc_com_ic": [
   "souza-2016"
  ],
  "crf_cond_ic_decubito": [
   "ic-cheyne-stokes-2023"
  ],
  "crf_cond_ascite": [
   "ascite-1994"
  ],
  "crf_cond_lesao_medular": [
   "lesao-medular-2014"
  ],
  "crf_cond_neuromuscular": [
   "neuromuscular-2022",
   "dm1-2016"
  ],
  "crf_cond_escoliose": [
   "escoliose-1982",
   "colete-1989"
  ],
  "crf_cond_asma_broncoespasmo": [
   "asma-1990"
  ],
  "crf_cond_cirurgia_robotica": [
   "hirabayashi-2022"
  ],
  "crf_cond_pos_operatorio": [
   "colecistectomia-1998"
  ],
  "crf_cond_altitude_bebes": [
   "altitude-bebes-2013"
  ]
 },
 "citadas_no_driver": {
  "crf_ref_lessa_2021": [],
  "crf_ref_neder_1999": [],
  "crf_ref_gli_2021": [],
  "crf_cond_decubito": [],
  "crf_cond_obesidade": [],
  "crf_cond_gestacao_3t": [],
  "crf_cond_anestesia": [],
  "crf_cond_atelectasia": [],
  "crf_cond_dpoc": [],
  "crf_cond_sdra": [],
  "crf_mod_v0cw_derivado": [],
  "crf_mod_fechamento": [],
  "crf_mod_saturacao": [],
  "crf_mod_pv_sigmoide": [],
  "crf_mod_surfactante": [],
  "crf_mod_alveolo": [],
  "crf_mod_apneia_preox": [],
  "crf_mod_apneia_co2": [],
  "crf_mod_complacencia_pulmonar": [
   "behrakis-1983"
  ],
  "crf_ref_ibanez_1982_supino": [],
  "crf_ref_dalfumat_2026": [],
  "crf_ref_ajuste_gli": [],
  "crf_cond_pos_covid": [
   "obesos-covid-2022",
   "karolinska-2026"
  ],
  "crf_cond_covid_criancas": [],
  "crf_cond_sdra_covid": [],
  "crf_cond_prona": [],
  "crf_cond_obesidade_por_imc": [],
  "crf_cond_dpoc_com_ic": [],
  "crf_cond_ic_decubito": [],
  "crf_cond_ascite": [],
  "crf_cond_lesao_medular": [],
  "crf_cond_neuromuscular": [],
  "crf_cond_escoliose": [],
  "crf_cond_asma_broncoespasmo": [],
  "crf_cond_cirurgia_robotica": [],
  "crf_cond_pos_operatorio": [],
  "crf_cond_altitude_bebes": []
 },
 "casos_de_conferencia": [
  {
   "sexo": "M",
   "idade": 30,
   "altura_cm": 175,
   "peso_kg": 72,
   "esperado": {
    "crf_ref_lessa_2021": {
     "CPT": 6.77,
     "CV": 5.18,
     "VR": 1.72,
     "CRF": 3.32,
     "VRE": 1.57,
     "CI": 3.27
    },
    "crf_ref_neder_1999": {
     "CPT": 7.42,
     "CRF": 3.31,
     "CI": 3.92,
     "VR": 1.79
    }
   }
  },
  {
   "sexo": "M",
   "idade": 65,
   "altura_cm": 175,
   "peso_kg": 72,
   "esperado": {
    "crf_ref_lessa_2021": {
     "CPT": 6.77,
     "CV": 4.48,
     "VR": 2.35,
     "CRF": 3.64,
     "VRE": 1.22,
     "CI": 2.89
    },
    "crf_ref_neder_1999": {
     "CPT": 7.42,
     "CRF": 3.63,
     "CI": 3.54,
     "VR": 2.28
    }
   }
  },
  {
   "sexo": "F",
   "idade": 30,
   "altura_cm": 162,
   "peso_kg": 60,
   "esperado": {
    "crf_ref_lessa_2021": {
     "CPT": 5.03,
     "CV": 3.71,
     "VR": 1.31,
     "CRF": 2.4,
     "VRE": 1.04,
     "CI": 2.56
    },
    "crf_ref_neder_1999": {
     "CPT": 5.43,
     "CRF": 2.59,
     "CI": 2.55,
     "VR": 1.32
    }
   }
  },
  {
   "sexo": "F",
   "idade": 65,
   "altura_cm": 162,
   "peso_kg": 60,
   "esperado": {
    "crf_ref_lessa_2021": {
     "CPT": 5.03,
     "CV": 3.15,
     "VR": 1.91,
     "CRF": 2.71,
     "VRE": 0.8,
     "CI": 2.24
    },
    "crf_ref_neder_1999": {
     "CPT": 5.1,
     "CRF": 2.91,
     "CI": 2.13,
     "VR": 1.64
    }
   }
  }
 ],
 "casos_volumes_medidos": [
  {
   "caso": "DPOC",
   "CPT": 6.71,
   "VR": 3.36,
   "CRF": 4.42,
   "fonte": "souza-2016"
  },
  {
   "caso": "DPOC + IC",
   "CPT": 5.91,
   "VR": 2.78,
   "CRF": 3.45,
   "fonte": "souza-2016"
  },
  {
   "caso": "lesão medular",
   "CPT": 5.4,
   "VR": 1.83,
   "CRF": 3.25,
   "fonte": "lesao-medular-2014"
  },
  {
   "caso": "lesão medular com faixa",
   "CPT": 5.38,
   "VR": 1.42,
   "CRF": 2.68,
   "fonte": "lesao-medular-2014"
  },
  {
   "caso": "neurônio motor",
   "CPT": 3.69,
   "VR": 1.48,
   "CRF": 2.1,
   "fonte": "neuromuscular-2022"
  },
  {
   "caso": "outras neuromusculares",
   "CPT": 2.19,
   "VR": 0.8,
   "CRF": 1.09,
   "fonte": "neuromuscular-2022"
  }
 ],
 "cenarios": {
  "normal": "Normal",
  "supino": "Decúbito",
  "obeso": "Obesidade",
  "gestante": "Gestante",
  "anestesia": "Anestesia",
  "atelectasia": "Atelectasia",
  "dpoc": "DPOC",
  "sdra": "SDRA"
 }
});
