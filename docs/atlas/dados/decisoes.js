// Atlas do CRF: dados da folha «decisoes». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("decisoes", {
 "arquivo_indice": "docs/INDICE-DECISOES.md",
 "adrs": [
  {
   "id": "ADR-001",
   "n": 1,
   "titulo": "A anatomia real entra sem trocar de motor",
   "arquivo": "docs/adrs/ADR-001.md",
   "status_md": "**ratificada em 28/12/2026** pela Julia («Sim, seguir»), com a §5 respondida como proposto.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "O CRF parece artificial porque a geometria é procedural, não porque o motor seja fraco. Com anatomia real, o\nthree.js desenhou o tórax mais barato que a cena procedural de hoje (8,2 ms contra 14,5 ms por quadro na mesma\nsessão, KB-001 §4). Trocar de motor custaria a reescrita do que já funciona e não compraria realismo. O trabalho\nque falta está em três lugares: de onde vem a anatomia, como ela se mexe e quanto pós-processamento a cena\nmerece.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que não muda",
    "4. Débitos que nascem aqui",
    "5. Ratificação"
   ],
   "decisoes": [
    "D-01",
    "D-02",
    "D-03",
    "D-04",
    "D-05",
    "D-06"
   ],
   "debitos": [
    "DT-01",
    "DT-02"
   ],
   "faixas": [
    "D-01 a D-06"
   ],
   "cita": [
    "DT-01",
    "DT-02",
    "KB-001"
   ],
   "linhas": 60,
   "citado_por": [
    "ADR-002",
    "ADR-003",
    "KB-001",
    "KB-002"
   ]
  },
  {
   "id": "ADR-002",
   "n": 2,
   "titulo": "As decisões do modelo (herdadas de 08 a 16/11/2026)",
   "arquivo": "docs/adrs/ADR-002.md",
   "status_md": "**registro retroativo, 28/12/2026; as decisões valeram desde a data de cada uma.** Elas estavam na §3 do antigo `HANDOFF.md` (commit `cd6bac0`) e foram tomadas entre a entrega de 08/11 e a revisão de 16/11. Este registro não muda nenhuma: só dá número e lugar.",
   "status": "registro retroativo",
   "status_data": "28/12/2026",
   "tese_md": "Uma entrada move tudo. O tórax, os gráficos e os números saem da mesma equação de um compartimento, e cada\ncenário só troca parâmetros. A CRF, o VT real, τ e a auto-PEEP não são escritos à mão: são o que o modelo\ndevolve. Não refazer nenhuma das decisões abaixo sem motivo medido.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que esta ADR não decide"
   ],
   "decisoes": [
    "D-07",
    "D-08",
    "D-09",
    "D-10",
    "D-11",
    "D-12",
    "D-13",
    "D-14",
    "D-15",
    "D-16",
    "D-17",
    "D-18",
    "D-19",
    "D-20",
    "D-21",
    "D-22",
    "D-23"
   ],
   "debitos": [
    "DT-03",
    "DT-10",
    "DT-11"
   ],
   "faixas": [
    "D-07 a D-23"
   ],
   "cita": [
    "ADR-001",
    "ADR-004",
    "D-05",
    "D-24",
    "D-29",
    "D-59",
    "DT-11",
    "KB-002"
   ],
   "linhas": 110,
   "citado_por": [
    "ADR-003",
    "ADR-004",
    "KB-002",
    "spec-drivers"
   ]
  },
  {
   "id": "ADR-003",
   "n": 3,
   "titulo": "A plataforma no padrão da casa",
   "arquivo": "docs/adrs/ADR-003.md",
   "status_md": "**ratificada em 28/12/2026** pela Julia («Sim, ratificar»), com as escolhas de detalhe abaixo como propostas. Executa o pedido dela de 28/12: trocar a linguagem do simulador para TypeScript, organizar o repositório no padrão da casa, abrir `docs/` com KB, ADRs, specs e DTs, subir o scaffolding do Laravel e trocar as ferramentas que o simulador usava.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "O simulador nasceu como uma página única, gerada por uma ferramenta de terceiros a partir de JavaScript sem tipos\nnem testes. Para crescer (drivers com fonte, revisão de especialista, casos de estudo, login), ele precisa de três\ncoisas que não tinha: tipos que digam o que cada parte recebe, testes que travem os números decididos e um lugar\npara o servidor. A mudança troca a linguagem, o build e a casa, e não mexe em nada do que a tela mostra.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. Como foi conferido que nada mudou",
    "4. Débitos que nascem aqui"
   ],
   "decisoes": [
    "D-30",
    "D-31",
    "D-32",
    "D-33",
    "D-34",
    "D-35",
    "D-36",
    "D-37",
    "D-38"
   ],
   "debitos": [
    "DT-13",
    "DT-14"
   ],
   "faixas": [
    "D-30 a D-38"
   ],
   "cita": [
    "ADR-001",
    "ADR-002",
    "DT-03",
    "DT-12",
    "DT-13",
    "DT-14",
    "KB-001",
    "KB-002"
   ],
   "linhas": 73,
   "citado_por": [
    "ADR-004",
    "ADR-005",
    "KB-002",
    "spec-drivers"
   ]
  },
  {
   "id": "ADR-004",
   "n": 4,
   "titulo": "Os drivers entram pela referência",
   "arquivo": "docs/adrs/ADR-004.md",
   "status_md": "**ratificada em 28/12/2026** pela Julia, com a §4 respondida. `D-50` a `D-62` estão no código. As ressalvas da DPOC e da SDRA continuam abertas para a especialista (`DT-21`, `DT-22`, `DT-25`). A revisão de 28/12 trouxe as correções da §5.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "Até esta ADR, cada cenário trazia CPT, VR e um V0cw ajustado à mão para uma CRF didática, sem fonte número a\nnúmero. Os subsídios mostraram que a física se sustenta, mas cinco cenários divergiam da literatura. O mais grave\nera a DPOC: a capacidade inspiratória saía maior que a do adulto normal, quando a doença a reduz. O caminho com\nfonte é o inverso. A equação de referência dá CPT, VR e CRF para uma pessoa definida. Cada condição aplica o que a\nliteratura mede, e o V0cw sai da conta.",
   "secoes": [
    "1. Tese",
    "2. O módulo de drivers",
    "3. Os cenários nascem da referência",
    "4. As respostas da Julia (28/12/2026)",
    "5. A revisão de 28/12/2026",
    "6. Débitos"
   ],
   "decisoes": [
    "D-50",
    "D-51",
    "D-52",
    "D-53",
    "D-54",
    "D-55",
    "D-56",
    "D-57",
    "D-58",
    "D-59",
    "D-60",
    "D-61",
    "D-62"
   ],
   "debitos": [
    "DT-15",
    "DT-16",
    "DT-17",
    "DT-20",
    "DT-21",
    "DT-22",
    "DT-23",
    "DT-24",
    "DT-25",
    "DT-26",
    "DT-27"
   ],
   "faixas": [
    "D-50 a D-62"
   ],
   "cita": [
    "ADR-002",
    "ADR-003",
    "ADR-005",
    "D-11",
    "DT-15",
    "DT-16",
    "DT-17",
    "DT-20",
    "DT-21",
    "DT-22",
    "DT-23",
    "DT-24",
    "DT-25",
    "DT-26",
    "DT-27"
   ],
   "linhas": 208,
   "citado_por": [
    "ADR-002",
    "KB-002",
    "spec-drivers"
   ]
  },
  {
   "id": "ADR-005",
   "n": 5,
   "titulo": "Duas portas, um repositório: Pages e crf.ventra.life",
   "arquivo": "docs/adrs/ADR-005.md",
   "status_md": "**ratificada em 28/12/2026.** As decisões são da Julia, desta data: a página offline fica no Pages com um link para crf.ventra.life; a aplicação com login roda no ecossistema do ventra.life, com banco próprio no Plesk, publicada como o Insights; o repositório público leva tudo menos o que afeta o funcionamento seguro. A autoria e a licença vieram da mesma conversa.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "O GitHub Pages só serve arquivos estáticos: não roda PHP, não tem banco e não faz login. Por isso o projeto\ntem duas portas.\n- **O Pages** fica com o simulador offline, para quem só quer estudar, sem conta e sem dado guardado.\n- **crf.ventra.life** é a aplicação Laravel, com conta gratuita, login e sessões salvas.\n\nAs duas saem do mesmo repositório. O GitHub é onde o código mora; o servidor puxa o código de lá.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que fazer no Plesk",
    "4. Débitos que nascem aqui"
   ],
   "decisoes": [
    "D-70",
    "D-71",
    "D-72",
    "D-73",
    "D-74",
    "D-75"
   ],
   "debitos": [
    "DT-18",
    "DT-19"
   ],
   "faixas": [
    "D-70 a D-75"
   ],
   "cita": [
    "ADR-003",
    "D-34",
    "D-37",
    "DT-18",
    "DT-19"
   ],
   "linhas": 70,
   "citado_por": [
    "ADR-004",
    "KB-002"
   ]
  }
 ],
 "decisoes": [
  {
   "id": "D-01",
   "n": 1,
   "adr": "ADR-001",
   "titulo": "O motor 3D continua o three.js (WebGL 2), com modelos em glTF/GLB comprimidos com meshopt",
   "md": "Babylon,\nUnity e Unreal ficam fora: nada medido pede a troca. Revisitar só se a anatomia final passar de ~1 milhão de\ntriângulos ou se o WebGPU virar necessidade medida.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-02",
   "n": 2,
   "adr": "ADR-001",
   "titulo": "O pipeline dos modelos é um script em Node, reproduzível a partir das fontes declaradas",
   "md": "(glTF-Transform e meshoptimizer), como o `montar-torax.mjs` do protótipo. O Blender é opcional, para\nacabamento e esqueleto de animação, nunca obrigatório para gerar o modelo.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-03",
   "n": 3,
   "adr": "ADR-001",
   "titulo": "Só entra no repositório público modelo com licença CC BY ou mais livre, com a atribuição no `THIRD_PARTY_NOTICES.md` e no HTML",
   "md": "CC BY-SA (Z-Anatomy) só entra em pasta e licença separadas, se for o\ncaso; biblioteca comercial não entra no repositório público.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-04",
   "n": 4,
   "adr": "ADR-001",
   "titulo": "A anatomia final vem de um corpo só",
   "md": "O par BodyParts3D + HRA do protótipo é ponte: pulmões e\nesqueleto de pessoas diferentes precisaram de escala 1,49 na altura para se encaixar (`DT-01`). Caminho\ncandidato: segmentações de uma tomografia pública (o TotalSegmentator e o conjunto dele), com a licença do\nconjunto conferida antes.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-05",
   "n": 5,
   "adr": "ADR-001",
   "titulo": "A respiração é um esqueleto de animação movido pelo estado do modelo",
   "md": "Costelas são corpos rígidos\ngirando nos eixos costovertebrais; cartilagens e esterno dobram por pesos de osso; diafragma e pulmões se\ndeformam por alvos de forma ou deformação de vértice, contidos na caixa. O `core` (fisiologia) manda e o\n`render` obedece: o render nunca calcula fisiologia.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-06",
   "n": 6,
   "adr": "ADR-001",
   "titulo": "A cena nova nasce sem a cadeia de pós-processamento",
   "md": "MSAA do framebuffer e uma sombra; oclusão\nambiente ou outro passe só entra com ganho visual medido contra o custo, porque é o que hoje pesa mais no CRF.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-07",
   "n": 7,
   "adr": "ADR-002",
   "titulo": "Um compartimento, duas molas em série",
   "md": "`R·Q = Pmus + PEEP − Prs(V)`, com `Prs = PL + Pcw`. A\nCRF é o volume em que `Prs(V) = PEEP`, achado por bissecção.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-08",
   "n": 8,
   "adr": "ADR-002",
   "titulo": "As curvas de retração",
   "md": "`PL = (V−RV)/CL + 25·u¹⁰` e `Pcw = (V−V0cw)/Ccw − 15·(1−u)¹⁰`, com\n`u = (V−RV)/(TLC−RV)`. No cenário normal dão `Prs(TLC) ≈ +60` e `Prs(RV) ≈ −26` cmH₂O.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-09",
   "n": 9,
   "adr": "ADR-002",
   "titulo": "Cenários são parâmetros",
   "md": "Cada cenário em `SCEN` muda só TLC, RV, CL, Ccw, V0cw, R, VT, RR,\nCCadd, VO2 e VCO2. CRF resultante, em litros: normal 2,38 · decúbito 2,08 · obeso 1,99 · gestante 1,89 ·\nanestesia 1,93 · atelectasia 1,84 · DPOC 3,68 (τ 1,6 s, auto-PEEP ~0,5) · SDRA 1,42. Conferido no Node,\nimportando o modelo direto.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-10",
   "n": 10,
   "adr": "ADR-002",
   "titulo": "Atelectasia (16/11/2026)",
   "md": "Parte do decúbito. Tira 12 % das unidades, como na SDRA (TLC, RV e CL\n× 0,88), baixa a caixa (V0cw 2,4) e usa CCadd 0,85. Com idade 30: CC 2,34 > CRF 1,84, 35 % das bases\nfechadas, shunt 14 %, SaO₂ 94 %. PEEP 5 deixa 9 % fechadas (SaO₂ 96 %); PEEP 10, nenhuma. Apneia em ar chega\na SaO₂ 90 % em 28 s (decúbito: 32 s). As proporções vêm de uma tomografia de tórax medida (~12 % do pulmão\nsem ar, perda concentrada nas regiões posteriores, parte reabrindo com mais volume); nenhum dado de paciente\nentra no repositório. O modelo de um compartimento não mostra o lado nem a região do colapso, nem a evolução\nno tempo (`DT-11`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-11",
   "n": 11,
   "adr": "ADR-002",
   "titulo": "Capacidade de fechamento",
   "md": "`CC = RV + 0,25 + 0,019·(idade−20) + CCadd`. Abaixo dela, as vias\ndas bases fecham numa fração que cresce até o VR. *Substituída em 28/12/2026 pela `D-59` da\n[ADR-004](/docs/adrs/ADR-004.md); a fórmula continua só na SDRA, que guarda a geometria de antes.*",
   "secao": "2. Decisões"
  },
  {
   "id": "D-12",
   "n": 12,
   "adr": "ADR-002",
   "titulo": "Gases por balanço de massa",
   "md": "PAO₂ e PACO₂ saem do balanço de massa alveolar, com espaço morto de\n150 mL, reservatório de O₂ na hemoglobina (~1 L) e reservatório corporal de CO₂ (~40 L equivalentes). Com\neles, a apneia em ar leva a SaO₂ a 90 % em ~40 s; pré-oxigenada, em ~8 min; a PACO₂ sobe ~3,5 mmHg/min\ndepois do salto dos primeiros ~10 s. **Não remover os reservatórios**: os tempos dependem deles.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-13",
   "n": 13,
   "adr": "ADR-002",
   "titulo": "Shunt atrasado (09/11/2026)",
   "md": "`shunt = 0,03 + 0,45·trapped`, com `trapped` seguindo a fração\nfechada (`closed`) em τ 40 s ao fechar e 3 s ao reabrir. Uma unidade fechada ainda tem gás, e o sangue leva\n~40 s para esgotar o O₂ dela. Na troca de cenário, `closed` e `trapped` partem do equilíbrio em\n`CRF + 0,3·VT`. Antes, uma capacidade vital derrubava a SaO₂ para 87 %; agora o mínimo é ~94 %.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-14",
   "n": 14,
   "adr": "ADR-002",
   "titulo": "O músculo",
   "md": "Pmus inspiratório é um seno em 40 % do ciclo; a expiração é passiva. Um controlador\nde esforço (`ampK`) corrige a amplitude, ciclo a ciclo, para manter o VT alvo.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-15",
   "n": 15,
   "adr": "ADR-002",
   "titulo": "Capacidade vital",
   "md": "A manobra usa `Prs(TLC−0,03)+3` e `Prs(RV+0,03)−3` como alvos de pressão, e\npor isso chega de fato à CPT e ao VR.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-16",
   "n": 16,
   "adr": "ADR-002",
   "titulo": "Pressão pleural (09/11/2026)",
   "md": "`Ppl = Palv − PL` (= Pcw − Pmus), exposta pelo `read()` e usada\npelo rótulo PLEURA e pela mola dupla. `−PL` só vale sem PEEP e sem fluxo; com PEEP 10 na SDRA, errava por\n10 cmH₂O.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-17",
   "n": 17,
   "adr": "ADR-002",
   "titulo": "Laplace no ácino",
   "md": "A tensão da interface é `2 + 28·r²` mN/m com surfactante (`r` relativo ao\nraio máximo) e 70 mN/m sem; a pressão é `P = 2T/r`. Sem surfactante, o alvéolo pequeno exige mais pressão que\no grande e colapsa para dentro dele.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-18",
   "n": 18,
   "adr": "ADR-002",
   "titulo": "VT real e auto-PEEP só depois de um ciclo medido inteiro (09/11/2026)",
   "md": "`restartCycle()` (troca\nde cenário, capacidade vital, apneia) deixa 3τ fora de Vmin e Vmax e só aceita um ciclo cuja medição começou\nantes de 0,8·Ti. Até lá, `read()` devolve `null` e a tela mostra «—». O controlador de esforço também ignora\nesses ciclos. Antes, o painel mostrava a transição como respiração (2,15 L na DPOC, 4,68 L depois da\ncapacidade vital).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-19",
   "n": 19,
   "adr": "ADR-002",
   "titulo": "Mudar a PEEP é transição (16/11/2026)",
   "md": "`peepPrev` no `stepOnce`: o ritmo segue, mas os 3τ\ndepois da última mudança ficam fora da medida e o VT volta a «—» até um ciclo limpo. Antes, o degrau de\nvolume entrava como respiração: na atelectasia, ao ir a PEEP 10, o VT real ia a 0,79–0,83 L e o `ampK` caía\nde 1,13 para 0,73; na SDRA do tour acontecia o mesmo.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-20",
   "n": 20,
   "adr": "ADR-002",
   "titulo": "Qualidade pelo custo medido do quadro (09/11/2026)",
   "md": "O tier sai do custo do quadro (JS + GPU,\nsincronizando com a leitura de um pixel), não do intervalo entre quadros, que também sobe com limites\nalheios à GPU (30 Hz, economia de bateria, aba em segundo plano). Começa no tier 1 (celular: 2). Mede a cada\n0,2 s até juntar 7 amostras e depois a cada 2 s, pela mediana. Desce se o custo passa de 22 ms; sobe se\ncusto × `UP_RATIO` (×3,4 do 1 para o 0, ×1,5 do 2 para o 1, medidos na MX350) cabe em 14 ms. Um tier que\nfalhou vira teto e não é tentado de novo. `?q=` fixa o tier e desliga o ajuste. `window.LIVE` expõe `tier`,\n`ceiling` e `cost`. Testado com relógio escalado e carga artificial: 30 Hz fica no 1; GPU fraca desce do 1\npara o 2 em 1,2 s e não volta; GPU rápida sobe 2 → 1 → 0, e um tier 0 que não cabe volta para 1 com teto 1.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-21",
   "n": 21,
   "adr": "ADR-002",
   "titulo": "Escala, vidro e corte no desenho procedural",
   "md": "A árvore e os pulmões escalam em torno do ápice; a\ncaixa escala pelo volume absoluto, `(V−2,3)/2,3`. O vidro esmaece as costelas a 85 %. O corte é um plano de\nrecorte `z < 0` em pulmões, coração e ossos. Vale para o desenho de hoje; a anatomia real segue a\n[ADR-001](/docs/adrs/ADR-001.md) (`D-05`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-22",
   "n": 22,
   "adr": "ADR-002",
   "titulo": "A língua da tela (09/11/2026)",
   "md": "Interface, notas de cenário e comentários em português do Brasil.\nNúmeros na tela passam por `fmt()` (vírgula decimal, sinal de menos tipográfico, nunca «−0,0»). «Pausa · na\nCRF», com a sigla maiúscula. A vista `hero` aparece como GERAL: o nome em inglês coincidia com o do Ventra\nHero. Rodapé «UMA ÚNICA ENTRADA», não «UM INPUT».",
   "secao": "2. Decisões"
  },
  {
   "id": "D-23",
   "n": 23,
   "adr": "ADR-002",
   "titulo": "O tour (16/11/2026)",
   "md": "116 s e 36 passos; qualquer clique assume o controle e 25 s sem mexer o\ndevolvem, recomeçando no cenário normal. A atelectasia entra depois da gestante (47,2–60,4 s): liga os\nrótulos para o BASES mostrar fechadas e shunt, sobe a PEEP a 10 aos 50,3 s e volta a 0 aos 57,8 s. A PEEP\nsobe cedo de propósito: a transição acaba no começo do 2º ciclo (RR 16, ciclos de 3,75 s), esse ciclo vale,\ne o VT real com PEEP 10 (0,44 L) aparece de ~54,7 s a 57,8 s. A SDRA, logo depois, faz a mesma PEEP 10 e\nfica com ~20 % fechadas: o par mostra o que a PEEP reabre e o que não reabre. Cada controle deslizante do\ntour parte do valor que o passo anterior deixou, e os pontos do caminho do cursor ficam em ordem de tempo\n(antes, em 15 dos 28 cliques de botão o cursor não estava sobre o botão).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-30",
   "n": 30,
   "adr": "ADR-003",
   "titulo": "O Laravel fica na raiz do repositório",
   "md": ", como no ventra-insights: Laravel 13, PHP 8.4, SQLite em\ndesenvolvimento, idioma `pt_BR`. Por ora é só o esqueleto: a rota `/` serve o simulador e não há login nem\ntabela própria. O que entra depois (casos, sessões, revisão dos drivers) nasce em ADR própria.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-31",
   "n": 31,
   "adr": "ADR-003",
   "titulo": "O simulador é TypeScript em modo `strict`, em `resources/js/simulador/`, em camadas",
   "md": "`core`\n(fisiologia, sem three.js, roda no Node), `render` (three.js), `ui` (o console), `app` (a página: tour,\nqualidade, eventos) e `kit` (o que veio do teardown). As setas só descem: `app` usa `ui`, `render` e `core`;\n`core` não importa nada de fora. Os arquivos foram movidos com `git mv`, e o histórico de cada um continua.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-32",
   "n": 32,
   "adr": "ADR-003",
   "titulo": "O build sai do teardown e vai para o Vite",
   "md": "O Vite da aplicação (`vite.config.ts`, com o plugin do\nLaravel) serve o simulador em `/`. O `vite.offline.config.ts` gera a página offline num arquivo só, com as\nfontes embutidas (só o subconjunto latino, como antes) e a licença e os avisos de terceiros no fim do\n`<body>`. Do kit do teardown ficaram só as peças usadas, com a atribuição MIT.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-33",
   "n": 33,
   "adr": "ADR-003",
   "titulo": "Os números decididos viram teste",
   "md": "O Vitest roda no `core` os valores de conferência da ADR-002\n(CRF dos oito cenários, apneia, PaCO₂, capacidade vital, pressão pleural, VT depois de transição,\natelectasia) e o formatador de números da tela. Teste quebrado quer dizer mudança de modelo, e mudança de\nmodelo pede ADR. No Laravel, o PHPUnit confere que a raiz serve o simulador.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-34",
   "n": 34,
   "adr": "ADR-003",
   "titulo": "CI no GitHub Actions em todo push e pull request",
   "md": "tipos, testes do modelo, build offline e testes\ndo Laravel. No `main`, a página offline vai para o GitHub Pages pelo próprio fluxo. O HTML pronto deixa de ser\nversionado; o endereço antigo (`reserva-funcional-respiratoria.html`) continua servindo a mesma página.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-35",
   "n": 35,
   "adr": "ADR-003",
   "titulo": "Versões fixas onde o desenho depende delas",
   "md": "three.js 0.186.1 e as fontes 5.3.0 ficam fixas, porque\nsubir o motor ou as fontes muda o que se vê e pede revisão por quadros. TypeScript 7, Vite 8, Vitest 5 e o\nplugin do Laravel acompanham as versões menores (`^`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-36",
   "n": 36,
   "adr": "ADR-003",
   "titulo": "A documentação segue o padrão da casa",
   "md": "`docs/adrs` (intenção, `D-NN`), `docs/kb` (estado),\n`docs/specs`, `docs/DEBITOS-TECNICOS.md` (`DT-NN`) e `docs/INDICE-DECISOES.md`. O `HANDOFF.md` se aposenta: as\ndecisões foram para a ADR-002, o estado para o KB-002 e as pendências para os `DT-03` a `DT-12`.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-37",
   "n": 37,
   "adr": "ADR-003",
   "titulo": "Repositório público, dado nenhum de pessoa",
   "md": "O código é MIT e aberto. Avaliação, exame ou\nidentificação de paciente não entra no repositório nem nos testes; casos de estudo são fictícios ou de\nlivro. Quando o servidor passar a guardar casos e revisões, o dado fica só no banco. Se algum dia o servidor\nprecisar ser fechado, ele sai para um repositório privado; essa decisão fica para quando houver o primeiro\ndado.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-38",
   "n": 38,
   "adr": "ADR-003",
   "titulo": "Os protótipos ficam em `spikes/`",
   "md": "com os downloads fora do git e um KB para o resultado. O\nprimeiro é o da anatomia 3D (KB-001).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-50",
   "n": 50,
   "adr": "ADR-004",
   "titulo": "Os drivers moram em `resources/js/simulador/core/drivers/`, sem three.js e testados no Node",
   "md": "- `tipos.ts`: o formato do catálogo e de um valor de referência;\n- `catalogo.ts`: o JSON tipado;\n- `referencia.ts`: o cálculo das equações;\n- `v0cw.ts`: a ponte com o modelo.\n\nDesde a `D-55`, a página importa o catálogo por meio de `cenarios.ts`. A página offline passou de 807 kB para\n846 kB.",
   "secao": "2. O módulo de drivers"
  },
  {
   "id": "D-51",
   "n": 51,
   "adr": "ADR-004",
   "titulo": "O catálogo entra como a pesquisa o entregou",
   "md": "O JSON vai sem edição, com a versão no nome\n(`crf-drivers-v0.2.json`). Versão nova é arquivo novo, e os testes apontam o que mudou. Os dois dossiês que o\nexplicam ficam em [`kb/subsidios/`](/docs/kb/subsidios/), com a data no nome.",
   "secao": "2. O módulo de drivers"
  },
  {
   "id": "D-52",
   "n": 52,
   "adr": "ADR-004",
   "titulo": "As regras da spec valem no código e têm teste",
   "md": "- nenhum valor sem fonte, população e faixa;\n- fora da faixa de idade, altura ou IMC a equação não extrapola e diz o motivo;\n- equação que pede o peso não se aplica sem ele;\n- R² abaixo de 0,30 ganha o aviso «esta equação explica só N % da variação»;\n- as equações aparecem lado a lado, sem vencedora;\n- o GLI 2021 aparece, mas não calcula enquanto faltarem as tabelas de spline (`DT-15`).",
   "secao": "2. O módulo de drivers"
  },
  {
   "id": "D-53",
   "n": 53,
   "adr": "ADR-004",
   "titulo": "Nenhum driver passa de «proposto» sem revisão de especialista registrada",
   "md": "Um teste trava isso. Quando\na primeira revisão entrar, o teste muda junto com o registro dela.",
   "secao": "2. O módulo de drivers"
  },
  {
   "id": "D-54",
   "n": 54,
   "adr": "ADR-004",
   "titulo": "O V0cw é derivado",
   "md": "`V0cw = CRF + Ccw·[PL(CRF) − 15·(1 − u)^10]`, com `u = (CRF − VR)/(CPT − VR)`.\nA conta acerta qualquer CRF entre o VR e a CPT por construção, e acertar não valida nada. O que pede fonte são as\ncomplacências que entram nela.",
   "secao": "2. O módulo de drivers"
  },
  {
   "id": "D-55",
   "n": 55,
   "adr": "ADR-004",
   "titulo": "Cada cenário é um caso de referência mais as condições do catálogo",
   "md": "com o V0cw calculado. O código\nestá em `resources/js/simulador/core/cenarios.ts`. O comentário de cada cenário diz a fonte de cada número ou\n«sem fonte».",
   "secao": "3. Os cenários nascem da referência"
  },
  {
   "id": "D-56",
   "n": 56,
   "adr": "ADR-004",
   "titulo": "O caso de referência",
   "md": "A página offline traz dois casos fixos, escolhidos na tela: homem de 30 anos e\n1,75 m, e mulher de 30 anos e 1,62 m. A gestação usa sempre a mulher. Na versão com conta (crf.ventra.life,\n[ADR-005](/docs/adrs/ADR-005.md)), o caso será configurável, e a tela mostrará o resultado de cada equação (`DT-20`). A idade\ncontinua movendo só a capacidade de fechamento (`DT-24`).",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-57",
   "n": 57,
   "adr": "ADR-004",
   "titulo": "Lessa 2021 calibra o modelo",
   "md": "As outras equações aparecem lado a lado (`D-52`), mas não movem o modelo.\nAs correções inferidas na Tabela 1 da Lessa continuam a conferir (`DT-16`).",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-58",
   "n": 58,
   "adr": "ADR-004",
   "titulo": "O adulto normal está sentado",
   "md": "como nas equações. A tela dizia «em pé».",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-59",
   "n": 59,
   "adr": "ADR-004",
   "titulo": "A capacidade de fechamento é uma reta na idade, própria de cada caso",
   "md": "`CC = CC20 + CCk·(idade − 20) + CCadd`. CC20 e CCk são calculados para a reta cruzar a CRF sentado aos 65 anos e a\nCRF deitado aos 44 (Ruff 1974, lido só no resumo: `DT-16`). O cruzamento sai por construção, e quem o\nsustenta é a fonte, não o modelo. No homem, CCk = 0,035 L/ano; na mulher, 0,025 L/ano. Substitui a `D-11` da\nADR-002. O CCadd continua como deslocamento da condição: 0 na anestesia, 0,6 L na atelectasia e 0,2 L na DPOC.",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-60",
   "n": 60,
   "adr": "ADR-004",
   "titulo": "A apneia sai da tela",
   "md": "até o tempo de dessaturação conferir com o medido (`DT-17`). Saem o botão, a\nleitura, a tecla A e os passos do tour. No lugar da leitura de apneia, o painel de gases mostra o VO₂. O código\nda apneia e os testes dela ficam no modelo, como base para a correção.",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-61",
   "n": 61,
   "adr": "ADR-004",
   "titulo": "DPOC e SDRA entram com ressalvas abertas para a discussão com a especialista",
   "md": "A DPOC nasce da\nreferência; a SDRA guarda a geometria de antes. O que falta a cada uma está em `DT-21` e `DT-22`.",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-62",
   "n": 62,
   "adr": "ADR-004",
   "titulo": "Os textos dos cenários foram revistos",
   "md": "com a regra de texto de produto da casa: uma afirmação por\nfrase, verbo do que a coisa faz e nenhuma linguagem de diagnóstico ou de prescrição. A obesidade deixou de ser\n«caixa pesada e rígida»: o título agora é «pulmão em volume baixo», porque quem perde complacência é o pulmão. O\nrodapé troca «valores didáticos · adulto ~70 kg» por «volumes de Lessa 2021 · sentado».",
   "secao": "4. As respostas da Julia (28/12/2026)"
  },
  {
   "id": "D-70",
   "n": 70,
   "adr": "ADR-005",
   "titulo": "O Pages continua com a página offline",
   "md": "(`D-34` da ADR-003), sem dado e sem login. Ela ganha um link\npara crf.ventra.life quando o endereço estiver no ar, nunca antes: link quebrado não entra (`DT-19`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-71",
   "n": 71,
   "adr": "ADR-005",
   "titulo": "crf.ventra.life roda no ecossistema do ventra.life",
   "md": "o servidor Plesk da KDB, o mesmo do Insights,\nnum subdomínio próprio. A publicação segue o modelo do Insights: o servidor puxa o `main` do GitHub e roda\n`deploy/deploy.sh`, que põe o site em manutenção, instala as dependências, gera os assets, migra o banco e\ndevolve o site.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-72",
   "n": 72,
   "adr": "ADR-005",
   "titulo": "Banco próprio, criado no Plesk, separado do Insights",
   "md": "No desenvolvimento local continua o SQLite do\n`.env.example`. A produção usa o banco do Plesk, configurado só no `.env` do servidor.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-73",
   "n": 73,
   "adr": "ADR-005",
   "titulo": "Conta gratuita, com login e senha",
   "md": "As sessões e o que cada pessoa salvar ficam no banco do CRF.\nCaso de estudo continua sendo fictício ou de livro (`D-37`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-74",
   "n": 74,
   "adr": "ADR-005",
   "titulo": "No repositório público vai tudo o que não afeta o funcionamento seguro",
   "md": "- O `.env`, as senhas, as chaves e o banco ficam só no servidor.\n- O script de deploy não traz caminho, usuário nem grupo do servidor: recebe tudo por variáveis de ambiente.\n- Os documentos de pesquisa e de decisão ficam públicos.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-75",
   "n": 75,
   "adr": "ADR-005",
   "titulo": "Autoria e licença",
   "md": "- O código continua MIT, agora com a titularidade «© 2026 Julia Rufino e KDB Networks» (no `LICENSE`, no\n  README e na licença embutida na página).\n- A nota «Autoria e créditos» fica no README, numa linha do rodapé do console e no rodapé da aplicação quando\n  ela tiver telas próprias.\n- A linha do console leva à nota completa no README.\n- A nota não diz «todos os direitos reservados», porque isso contradiria a licença MIT.\n- Os commits seguem com a Julia como autora e o Claude como coautor.",
   "secao": "2. Decisões"
  }
 ],
 "faixas": [
  {
   "faixa_md": "`D-01`–`D-06`",
   "de": 1,
   "ate": 6,
   "assunto_md": "A anatomia real entra sem trocar de motor",
   "veiculo": "ADR-001",
   "estado_md": "**ratificada 28/12/2026**",
   "livre": false
  },
  {
   "faixa_md": "`D-07`–`D-23`",
   "de": 7,
   "ate": 23,
   "assunto_md": "As decisões do modelo, de 08 a 16/11/2026",
   "veiculo": "ADR-002",
   "estado_md": "**registro retroativo 28/12/2026**; cada decisão vale desde a data dela",
   "livre": false
  },
  {
   "faixa_md": "`D-24`–`D-29`",
   "de": 24,
   "ate": 29,
   "assunto_md": "—",
   "veiculo": "ADR-002",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-30`–`D-38`",
   "de": 30,
   "ate": 38,
   "assunto_md": "A plataforma no padrão da casa",
   "veiculo": "ADR-003",
   "estado_md": "**ratificada 28/12/2026**",
   "livre": false
  },
  {
   "faixa_md": "`D-39`–`D-49`",
   "de": 39,
   "ate": 49,
   "assunto_md": "—",
   "veiculo": "ADR-003",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-50`–`D-62`",
   "de": 50,
   "ate": 62,
   "assunto_md": "Os drivers entram pela referência; os cenários nascem do caso de referência",
   "veiculo": "ADR-004",
   "estado_md": "**ratificada 28/12/2026**; DPOC e SDRA com ressalvas abertas",
   "livre": false
  },
  {
   "faixa_md": "`D-63`–`D-69`",
   "de": 63,
   "ate": 69,
   "assunto_md": "—",
   "veiculo": "ADR-004",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-70`–`D-75`",
   "de": 70,
   "ate": 75,
   "assunto_md": "Duas portas, um repositório: Pages e crf.ventra.life; autoria e licença",
   "veiculo": "ADR-005",
   "estado_md": "**ratificada 28/12/2026**",
   "livre": false
  },
  {
   "faixa_md": "`D-76`–`D-89`",
   "de": 76,
   "ate": 89,
   "assunto_md": "—",
   "veiculo": "ADR-005",
   "estado_md": "livres; não usados",
   "livre": true
  }
 ],
 "revogadas_md": "Nenhuma."
});
