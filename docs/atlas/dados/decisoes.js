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
    "ADR-006",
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
    "ADR-006",
    "ADR-007",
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
    "ADR-008",
    "D-11",
    "D-131",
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
   "linhas": 209,
   "citado_por": [
    "ADR-002",
    "ADR-006",
    "ADR-007",
    "ADR-008",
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
   "linhas": 72,
   "citado_por": [
    "ADR-004",
    "KB-002"
   ]
  },
  {
   "id": "ADR-006",
   "n": 6,
   "titulo": "A anatomia real entra na página",
   "arquivo": "docs/adrs/ADR-006.md",
   "status_md": "**ratificada em 28/12/2026** pela Julia («Ratificar como proposta»), com a §7 respondida como proposto.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "A página ainda desenha o tórax procedural, e só o protótipo carrega a anatomia real. A ADR-001 decidiu o motor, o\nformato, as licenças e o esqueleto de animação. Falta decidir como o modelo entra na página. A proposta tem três\npartes:\n- o pipeline do protótipo vira ferramenta do repositório e grava um GLB com esqueleto;\n- o render troca a geometria procedural pelo GLB e move o esqueleto com o estado do modelo;\n- o estúdio perde o pós-processamento, como pede a `D-06`.\n\nO modelo, os cenários, o console e o tour não mudam. A única exceção proposta é uma linha do rodapé (`D-98`).",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que muda em cada arquivo",
    "4. Como se confere",
    "5. Débitos",
    "6. Fora desta ADR",
    "7. Ratificação",
    "8. Conferência (28/12/2026)",
    "9. Correções depois do preview (28/12/2026)"
   ],
   "decisoes": [
    "D-90",
    "D-91",
    "D-92",
    "D-93",
    "D-94",
    "D-95",
    "D-96",
    "D-97",
    "D-98"
   ],
   "debitos": [
    "DT-01",
    "DT-02",
    "DT-28",
    "DT-29"
   ],
   "faixas": [
    "D-90 a D-98"
   ],
   "cita": [
    "ADR-001",
    "ADR-002",
    "ADR-004",
    "D-01",
    "D-04",
    "D-05",
    "D-06",
    "D-20",
    "D-62",
    "DT-01",
    "DT-02",
    "DT-08",
    "DT-11",
    "DT-28",
    "DT-29",
    "KB-001",
    "KB-002"
   ],
   "linhas": 231,
   "citado_por": [
    "ADR-007",
    "KB-001",
    "KB-002"
   ]
  },
  {
   "id": "ADR-007",
   "n": 7,
   "titulo": "O console na janela inteira: telas, vistas e ferramentas",
   "arquivo": "docs/adrs/ADR-007.md",
   "status_md": "**ratificada em 28/12/2026** pela Julia, com a §7 respondida como proposto, salvo a pergunta 2: a FC é ajustável por um controle, e não fixa.",
   "status": "ratificada",
   "status_data": "28/12/2026",
   "tese_md": "A ADR-006 trouxe a anatomia real e deixou o console como estava. A Julia viu o preview e pediu mudanças no console.\nOs defeitos do desenho (o coração que esticava e os órgãos que se atravessavam) já foram corrigidos na ADR-006 §9.\nO resto pede decisão:\n\n- a página fica num quadro de 16:9 com tarjas, e só usa a tela toda em tela cheia;\n- o grupo VISTAS mistura dois controles: a posição de onde se olha e a tela que se vê, como o alvéolo;\n- há controles que só têm efeito numa tela, como o SURFACTANTE, que só muda o ácino;\n- falta uma ferramenta de isolar órgão;\n- o coração fica parado, e não há ECG;\n- o alvéolo é esquemático, e a ventilação colateral aparece só num rótulo;\n- o painel 08, «O QUE MUDOU», parece um histórico de revisões. Na verdade, ele mostra a nota do cenário e a fonte.\n\nO modelo não muda. A frequência cardíaca é a única grandeza nova. Ela é ilustrativa e vem de um controle (§7,\npergunta 2).",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que muda em cada arquivo",
    "4. Como se confere",
    "5. Débitos",
    "6. Fora desta ADR",
    "7. Ratificação",
    "8. Conferência (28/12/2026)"
   ],
   "decisoes": [
    "D-110",
    "D-111",
    "D-112",
    "D-113",
    "D-114",
    "D-115",
    "D-116",
    "D-117",
    "D-118"
   ],
   "debitos": [
    "DT-30",
    "DT-31"
   ],
   "faixas": [
    "D-110 a D-118"
   ],
   "cita": [
    "ADR-002",
    "ADR-004",
    "ADR-006",
    "ADR-009",
    "D-62",
    "D-96",
    "DT-01",
    "DT-28",
    "DT-30",
    "DT-31",
    "KB-002"
   ],
   "linhas": 227,
   "citado_por": [
    "ADR-008",
    "ADR-009",
    "KB-002"
   ]
  },
  {
   "id": "ADR-008",
   "n": 8,
   "titulo": "Legibilidade: contraste, tabela ao vivo e tamanho do texto",
   "arquivo": "docs/adrs/ADR-008.md",
   "status_md": "**proposta em 28/12/2026**, implementada para revisão. O pedido é da Julia, desta data: aumentar o contraste dos valores e das legendas, que contra o fundo ficavam quase imperceptíveis; uma tabela ao vivo com todos os parâmetros numa barra lateral; um seletor de tamanho de fonte. Três acertos pequenos vieram no mesmo pedido (§5).",
   "status": "proposta",
   "status_data": "28/12/2026",
   "tese_md": "O console é um quadro fixo de 1600 × 900 que escala com a janela (`D-110`). As legendas têm de 7,4 a 9 px nesse\nquadro. Numa tela de 1366 × 768, a escala é 0,85. Ali, uma legenda de 7,6 px aparece com 6,5 px.\n\nO problema maior era a cor. O cinza das legendas e das unidades (`#9b8f80`) tinha contraste de 3,0:1 contra o\npainel e de 2,6:1 contra o fundo. O WCAG 2 pede 4,5:1 para texto pequeno. O laranja dos rótulos de CRF ficava em\n3,5:1. O texto branco do botão ligado ficava em 3,7:1.\n\nA letra do console não tem como crescer sem colidir, porque o quadro já está cheio (§2, `D-134`). Por isso os números\nganham um segundo lugar, a tabela ao vivo, onde o texto reflui e pode crescer.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que muda em cada arquivo",
    "4. Débitos",
    "5. Os três acertos do mesmo pedido",
    "6. Ratificação",
    "7. Conferência (28/12/2026)"
   ],
   "decisoes": [
    "D-130",
    "D-131",
    "D-132",
    "D-133",
    "D-134"
   ],
   "debitos": [
    "DT-32",
    "DT-33"
   ],
   "faixas": [
    "D-130 a D-134"
   ],
   "cita": [
    "ADR-004",
    "ADR-007",
    "ADR-009",
    "D-62",
    "D-110",
    "DT-02",
    "DT-18",
    "DT-31",
    "DT-32",
    "DT-33"
   ],
   "linhas": 120,
   "citado_por": [
    "ADR-004",
    "ADR-009",
    "KB-002"
   ]
  },
  {
   "id": "ADR-009",
   "n": 9,
   "titulo": "A estação de aparelhos e os cartões em grade",
   "arquivo": "docs/adrs/ADR-009.md",
   "status_md": "**proposta em 29/12/2026**, implementada para revisão. O pedido é da Julia, depois da ADR-008: trocar a tabela ao vivo por uma apresentação «device-like», como os aparelhos do hospital, para aproximar o estudante deles; e refazer o layout, com caixas em grade que mudam de tamanho, uma barra de cima que não interfere no fundo, vidro e sombra nas caixas e nos controles, a curva pressão-volume numa barra de baixo e a pleura com a mola num cartão próprio. Antes do código veio um mock, que ela aprovou. No caminho, ela pediu a logo só no canto superior direito e uma aba de espirometria com laudo no formato a que os estudantes estão acostumados (o da MIR).",
   "status": "proposta",
   "status_data": "29/12/2026",
   "tese_md": "A ADR-008 respondeu ao pedido de letra maior com uma tabela ao lado do console, porque o console era um quadro\nfixo de 1600 × 900 e não tinha onde crescer (`DT-32`). A tabela trazia os 49 números do quadro. Nenhum aparelho\nreal mostra uma tabela assim. O estudante encontra esses números em telas diferentes: no ventilador, no monitor,\nno gasômetro, no laudo do laboratório. Cada uma mostra uma parte deles, e algumas só mostram a parte delas numa\nsituação certa, como a pausa inspiratória.\n\nEsta ADR faz duas mudanças. A tabela vira uma estação de aparelhos, com uma aba por aparelho. Cada aba mostra o\nque aquele aparelho mede; o que ele não mede naquela situação fica vazio, com o motivo ao lado. O console deixa de\nser um quadro fixo e vira oito cartões numa grade, que se arrastam, mudam de tamanho e se dobram. Com isso, a letra\npode crescer no console inteiro.",
   "secoes": [
    "1. Tese",
    "2. Decisões",
    "3. O que muda em cada arquivo",
    "4. Débitos",
    "5. Acertos do mesmo trabalho",
    "6. Respostas à ADR-008 §6",
    "7. Ratificação",
    "8. Conferência (29/12/2026)"
   ],
   "decisoes": [
    "D-140",
    "D-141",
    "D-142",
    "D-143",
    "D-144",
    "D-145",
    "D-146",
    "D-147",
    "D-148",
    "D-149"
   ],
   "debitos": [
    "DT-05",
    "DT-32",
    "DT-34",
    "DT-35",
    "DT-36",
    "DT-37",
    "DT-38",
    "DT-39"
   ],
   "faixas": [
    "D-140 a D-149"
   ],
   "cita": [
    "ADR-007",
    "ADR-008",
    "D-110",
    "D-113",
    "D-114",
    "D-132",
    "D-133",
    "D-134",
    "DT-05",
    "DT-09",
    "DT-15",
    "DT-20",
    "DT-25",
    "DT-31",
    "DT-32",
    "DT-33",
    "DT-34",
    "DT-35",
    "DT-36",
    "DT-37",
    "DT-38",
    "DT-39",
    "KB-002"
   ],
   "linhas": 258,
   "citado_por": [
    "ADR-007",
    "ADR-008",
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
   "md": "com a regra de texto de produto da casa: uma afirmação por\nfrase, verbo do que a coisa faz e nenhuma linguagem de diagnóstico ou de prescrição. A obesidade deixou de ser\n«caixa pesada e rígida»: o título agora é «pulmão em volume baixo», porque quem perde complacência é o pulmão. O\nrodapé troca «valores didáticos · adulto ~70 kg» por «volumes de Lessa 2021 · sentado». (O rodapé mudou de novo na\n[ADR-008](/docs/adrs/ADR-008.md), `D-131`: agora diz «volumes de referência: Lessa 2021», sem a postura.)",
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
  },
  {
   "id": "D-90",
   "n": 90,
   "adr": "ADR-006",
   "titulo": "O tórax entra como um GLB com esqueleto, gerado por `tools/anatomia/montar-torax.mjs`",
   "md": "- O script do protótipo vai para `tools/anatomia/`, com `package.json` próprio e versões fixas (glTF-Transform e\n  meshoptimizer). O `npm ci` da raiz e o CI não instalam essas ferramentas.\n- A saída fica em `resources/js/simulador/render/modelos/torax.glb` e entra no git. Os downloads das fontes ficam\n  em `tools/anatomia/fontes/`, fora do git. Os endereços estão no KB-001 §2.\n- A página importa o GLB pelo Vite. No build offline, ele vai embutido no HTML em base64.\n- O protótipo de `spikes/anatomia-3d/` fica como está, porque é a base medida do KB-001.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-91",
   "n": 91,
   "adr": "ADR-006",
   "titulo": "O contrato entre o pipeline e o render são os nomes",
   "md": "- O render só conhece o que tem nome no GLB:\n  - as peças `costela_d_01` a `costela_e_12`, `cartilagem_*`, `esterno`, `clavicula_d`, `clavicula_e`,\n    `vertebras_t`, `discos_t`, `diafragma`, `coracao`, `traqueia`, `bronquio_principal_*`, `pulmao_d`,\n    `pulmao_e`, `arvore_d` e `arvore_e`;\n  - os ossos `osso_*`;\n  - os pontos dos rótulos, nos `extras`.\n- O pipeline grava o tórax no referencial da página: metros, y para cima, frente em +z, esquerda da pessoa em +x e\n  ápice pulmonar perto de y = 0,2. Assim as vistas, o chão e a sombra continuam servindo.\n- Trocar a fonte da anatomia (`D-04`, `DT-01`) muda só o pipeline.\n- Um teste no Vitest abre o GLB do repositório e confere o contrato.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-92",
   "n": 92,
   "adr": "ADR-006",
   "titulo": "Costelas, esterno e diafragma são ossos. Cartilagens e tecidos moles seguem por pesos calculados no pipeline",
   "md": "- Cada costela é rígida no seu osso e gira na cabeça, em alça de balde e em braço de bomba, como no protótipo.\n- O osso do esterno segue as pontas anteriores das costelas 1 a 7.\n- Cada cartilagem pesa no osso da costela na ponta lateral e no osso do esterno na ponta medial, com transição\n  ao longo do comprimento. Ela dobra em vez de se soltar (`DT-02`).\n- No diafragma, o centro segue o osso do diafragma e a borda segue as costelas onde ele se insere. A cúpula achata\n  quando desce.\n- Pulmões e árvore brônquica pesam pela proximidade da parede (costelas, cartilagens, esterno e\n  diafragma) e do mediastino, que fica parado. O coração é rígido e desce com o centro tendíneo (§9). O pulmão acompanha a parede, como a pleura visceral acompanha a\n  parietal. Ele não tem escala própria, por isso não sai da caixa (`DT-02`).\n- A deformação é por ossos, com o skinning linear do three.js. Alvos de forma só entram se um quadro mostrar\n  que fazem falta.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-93",
   "n": 93,
   "adr": "ADR-006",
   "titulo": "A pose sai da fração da CPT: `x = V / CPT`, com `V` e `CPT` lidos do modelo a cada quadro",
   "md": "- O GLB, como vem, é o homem de referência na CRF, sentado: 3,32 L de 6,77 L, ou seja, `x₀ = 0,49`.\n- O esqueleto recebe `ΔV = (x − x₀) × 6,77 L`, em litros do corpo desenhado.\n- O render não calcula fisiologia (`D-05`): ele lê `V` e `CPT` e devolve geometria.\n\n**Por que nem o volume absoluto nem o `inflate`:**\n- Com o volume absoluto, a mulher de referência (CRF 2,40 L) apareceria como o homem expirado. A SDRA (1,42 L de\n  gás) apareceria com a caixa no VR. Na SDRA, o que se perde é o volume aerado, não o tórax.\n- Com o `inflate`, que é a fração da capacidade vital, a DPOC no fim de uma expiração máxima voltaria à pose do VR\n  normal. Com `V / CPT`, a caixa hiperinsuflada continua aberta mesmo no VR.\n\nPela conta, em repouso, a DPOC fica com `ΔV` de +1,47 L, a SDRA com −0,57 L, a gestante com −0,66 L e a anestesia\ncom −1,15 L. Na CPT, todo cenário chega à mesma pose, a da CPT do homem normal.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-94",
   "n": 94,
   "adr": "ADR-006",
   "titulo": "O diafragma desce numa curva que satura, e as costelas fazem o resto",
   "md": "- Perto da CRF, a descida é de 3 cm por litro. É o número que o rótulo DIAFRAGMA já mostra («≈ 1,5 cm POR 0,5 L»).\n- Da CRF à CPT, a excursão total fica dentro do que o ultrassom mede em respiração profunda. Boussuges e\n  colaboradores (*Chest*, 2009; PMID 19017880) dão o limite inferior do normal: 4,7 cm no homem e 3,7 cm na\n  mulher. A média está no original, que ainda não foi conferido (`DT-29`).\n- Abaixo da CRF, a inclinação continua em 3 cm por litro, sem fonte (`DT-29`).\n- As costelas partem das amplitudes do protótipo, que se ajustam por quadros. Os números finais ficam no KB.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-95",
   "n": 95,
   "adr": "ADR-006",
   "titulo": "Do `body.ts`, fica o ácino. A árvore brônquica real substitui a procedural, e o fechamento aparece no pulmão",
   "md": "- Ficam o ácino ampliado da vista ALVÉOLO e a lógica de cor do pulmão: hipóxia, pré-oxigenação, vidro, corte e\n  bases fechadas. Não há modelo real naquela escala, e o ácino é uma ampliação didática. Ele vai para\n  `render/acino.ts`.\n- Saem a coluna, o esterno, as costelas, as cartilagens e as clavículas em tubo, os pulmões torneados, a cúpula,\n  a esfera do coração e a árvore recursiva de sete gerações com os anéis da traqueia.\n- A árvore real junta a traqueia e os brônquios principais do BodyParts3D à árvore intrapulmonar do HRA, até os\n  brônquios segmentares. Ela aparece no vidro e no corte, como hoje.\n- Hoje, a árvore procedural acinzenta e afina os ramos das bases quando eles fecham. A árvore real termina nos\n  segmentares, que têm cartilagem e não fecham. As vias que fecham ficam abaixo da resolução do modelo. Por isso\n  o cinza das bases fica só no pulmão, como região, e acompanha o tecido quando ele se move.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-96",
   "n": 96,
   "adr": "ADR-006",
   "titulo": "O estúdio desenha sem pós-processamento",
   "md": "- Saem o EffectComposer, o GTAO e o passe de saída. Fica o MSAA do próprio canvas.\n- Os três níveis de qualidade (`?q=0..2`) mudam só a resolução e o tamanho da sombra: 4096, 2048 e 1024.\n- Os fatores de subida entre níveis (`UP_RATIO`, `D-20`) são medidos de novo, na mesma sessão que o `main`, e vão\n  para o KB.\n- O aquecimento dos shaders passa a usar o `warmUp` do kit, sem o composer.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-97",
   "n": 97,
   "adr": "ADR-006",
   "titulo": "Os pontos dos rótulos vêm do GLB",
   "md": "O pipeline grava para onde aponta cada rótulo do tórax: traqueia,\npulmão, pleura, costelas, diafragma e bases. As caixas de texto do console ficam onde estão. Os rótulos do ácino\nnão mudam.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-98",
   "n": 98,
   "adr": "ADR-006",
   "titulo": "O rodapé troca «MODELO PROCEDURAL» pelo crédito da anatomia",
   "md": "- A geometria deixa de ser procedural, e a licença CC BY pede atribuição visível.\n- Texto proposto: «ESTUDO DIRIGIDO · ANATOMIA BODYPARTS3D E HRA, CC BY 4.0 · UMA ÚNICA ENTRADA: A PRESSÃO\n  MUSCULAR». O texto final se confere por quadros a 1600×900, sem encostar na linha de autoria.\n- O README e o `THIRD_PARTY_NOTICES.md` passam a citar o GLB da página, não só o do protótipo.\n- O decodificador meshopt entra no HTML, e o aviso MIT do meshoptimizer vai para o `THIRD_PARTY_NOTICES.md`.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-110",
   "n": 110,
   "adr": "ADR-007",
   "titulo": "A página ocupa a janela inteira, sem tarjas",
   "md": "- O 3D preenche a janela. A sobra de largura ou de altura vai para ele.\n- Os painéis mantêm o desenho de 1600×900 e a escala de hoje, a menor das duas razões. O que muda é a âncora.\n  A coluna da esquerda se prende à borda esquerda, e a da direita à borda direita. O cabeçalho fica em cima e a\n  faixa da curva P–V embaixo, no centro.\n- A câmera desloca o centro da imagem para o meio do vão entre as colunas, como hoje faz com `sx` e `sy`.\n- Os rótulos se prendem à coluna do lado deles. Assim não entram nos painéis em nenhuma proporção de janela.\n- Em retrato estreito, a mensagem de girar o aparelho continua.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-111",
   "n": 111,
   "adr": "ADR-007",
   "titulo": "Três controles onde hoje há VISTAS e EXIBIÇÃO: TELA, VISTA e NESTA TELA",
   "md": "- **TELA** é o que se vê: TÓRAX, ÁRVORE e ALVÉOLO. A ÁRVORE é o tórax em vidro com a árvore em destaque. O\n  ALVÉOLO é o ácino ampliado.\n- **VISTA** é de onde se olha, com pictogramas: GERAL (¾), FRENTE, LADO e DE BAIXO. A vista DE BAIXO é a antiga\n  DIAFRAGMA. Cada pictograma é o contorno do tronco visto daquele lado, com o nome embaixo.\n- **NESTA TELA** reúne os controles que só valem na tela aberta (`D-112`).\n- RÓTULOS e ÓRBITA ficam no grupo NESTA TELA, porque valem em todas as telas.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-112",
   "n": 112,
   "adr": "ADR-007",
   "titulo": "Cada controle aparece só onde tem efeito",
   "md": "| controle | TÓRAX | ÁRVORE | ALVÉOLO |\n| --- | --- | --- | --- |\n| cenário, caso, CAP. VITAL, PRÉ-O₂, PEEP, IDADE | sim | sim | sim |\n| VISTA | sim | sim | não: no ácino, arrastar gira |\n| VIDRO, CORTE, COSTELAS | sim | CORTE e COSTELAS (o vidro fica ligado) | não |\n| ISOLAR (`D-113`) | sim | sim | não |\n| SURFACTANTE | não | não | sim |\n| COLATERAIS (`D-116`) | não | não | sim |\n| FC (`D-114`) | sim | sim | não |\n| RÓTULOS, ÓRBITA | sim | sim | sim |\n\nO modelo usa o surfactante só na tensão e na instabilidade do ácino (`core/lung.ts`). Por isso o botão sai do\npainel CONTROLES e vai para o grupo NESTA TELA do ALVÉOLO. Os painéis mantêm o tamanho ao trocar de tela, para\nnada pular.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-113",
   "n": 113,
   "adr": "ADR-007",
   "titulo": "Um clique no 3D escolhe o órgão. ISOLAR, OCULTAR e MOSTRAR TUDO agem sobre ele",
   "md": "- Os órgãos são grupos de peças do GLB: PULMÃO DIREITO, PULMÃO ESQUERDO, CORAÇÃO, DIAFRAGMA, VIAS AÉREAS\n  (traqueia, brônquios e árvores), CAIXA (costelas, cartilagens, esterno e clavículas) e COLUNA.\n- O clique usa o raio do three.js sobre as malhas com esqueleto, na pose do quadro.\n- O órgão escolhido ganha contorno e o nome num rótulo.\n- Isolado, o órgão fica opaco e o resto passa a um vidro quase transparente, para não perder a posição. Oculto,\n  o órgão some.\n- A escolha vale até MOSTRAR TUDO ou até trocar de tela. O tour começa com tudo à mostra.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-114",
   "n": 114,
   "adr": "ADR-007",
   "titulo": "O coração bate na frequência da página, e um ECG corre junto",
   "md": "- O coração já é rígido (ADR-006 §9). A batida é uma pulsação da peça inteira em torno do pivô, encolhendo na\n  sístole. Não é a contração das câmaras, e o texto não diz que é.\n- O ECG é um traço desenhado, com P, QRS e T somados de curvas suaves, a 25 mm/s. O QRS marca o começo da\n  sístole do coração 3D.\n- Ele fica numa faixa sem painel, no canto direito do 3D, acima da curva P–V, como as notas de chão. Só aparece\n  nas telas TÓRAX e ÁRVORE.\n- A frequência vem de um controle deslizante FC, de 40 a 180 bpm, que começa em 70. Ele fica no grupo NESTA\n  TELA do TÓRAX e da ÁRVORE, onde o coração aparece. O tour não mexe nele.\n- O rótulo diz o que o traço é: «ECG ILUSTRATIVO · 70 bpm», com o número do controle.\n- Sem modelo cardíaco, o ECG não muda de forma com os cenários. O `DT-31` registra isso.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-115",
   "n": 115,
   "adr": "ADR-007",
   "titulo": "O ácino ampliado passa a ser uma espuma de alvéolos com paredes em comum",
   "md": "- O bronquíolo respiratório se abre no ducto alveolar, e o ducto termina em sacos alveolares.\n- Os alvéolos são células poliédricas que dividem os septos com os vizinhos. Isso substitui as esferas soltas.\n- A rede capilar corre nos septos, com sangue venoso entrando e arterial saindo.\n- O par de Laplace (o alvéolo pequeno e o grande) continua, com o surfactante e a instabilidade de hoje.\n- Tudo é gerado em código, em escala didática, como na ADR-006. O custo entra na conferência por nível.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-116",
   "n": 116,
   "adr": "ADR-007",
   "titulo": "Os três caminhos colaterais aparecem desenhados, com um controle COLATERAIS no ALVÉOLO",
   "md": "- Os poros de Kohn são furos nos septos entre alvéolos vizinhos.\n- Os canais de Lambert ligam um bronquíolo aos alvéolos ao lado dele.\n- Os canais de Martin ligam bronquíolos vizinhos.\n- Ligado, o controle destaca os três caminhos e mostra um rótulo para cada.\n- Os rótulos não levam medidas enquanto o `DT-30` estiver aberto. Por exemplo: «POROS DE KOHN · ENTRE ALVÉOLOS\n  VIZINHOS».",
   "secao": "2. Decisões"
  },
  {
   "id": "D-117",
   "n": 117,
   "adr": "ADR-007",
   "titulo": "O painel 08 passa a se chamar «SOBRE O CENÁRIO»",
   "md": "Ele mostra a nota do cenário (`m.p.note`) e a fonte\ndela, como «REFERÊNCIA · LESSA 2021». Não é um histórico de revisões. É o único lugar da tela que explica o\ncenário e cita a fonte.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-118",
   "n": 118,
   "adr": "ADR-007",
   "titulo": "O tour aperta os botões nos lugares novos, com o mesmo roteiro e a mesma duração (116 s)",
   "md": "Cada\npasso que hoje troca de vista passa a trocar a tela ou a vista. O passo do surfactante passa a acontecer dentro do\nALVÉOLO.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-130",
   "n": 130,
   "adr": "ADR-008",
   "titulo": "Todo texto do console tem contraste de 4,5:1 ou mais",
   "md": "contra o painel e, quando fica solto sobre o\n3D, contra o fundo. As cores de traço e de preenchimento não mudam; o texto ganha versões próprias.\n\n| Papel | Antes | Agora | Painel | Fundo |\n| --- | --- | --- | --- | --- |\n| legenda, unidade, número do painel, nota de chão | `#9b8f80` | `#645a4d` | 3,0 → 6,4 | 2,6 → 5,5 |\n| texto laranja (CRF, PEEP, PLEURA) | `#e3562a` | `#b8441d` | 3,5 → 5,1 | — |\n| texto azul (CC, Pcw, caixa) | `#3c79a8` | `#2b5f86` | 4,4 → 6,4 | — |\n| fundo do botão ligado, com texto branco | `#e3562a` | `#c94a22` | 3,7 → 4,7 | — |\n\nO painel efetivo é `#fcf8f2`: o branco a 95 % sobre o fundo `#f2e6d2`. O traço das escalas continua em\n`#9b8f80`, agora como `tick`. O vermelho de texto (`#c0392b`) já passava, com 5,1:1, e fica como estava. O laranja da marca\nno cabeçalho também não muda.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-131",
   "n": 131,
   "adr": "ADR-008",
   "titulo": "O rodapé diz «VOLUMES DE REFERÊNCIA: LESSA 2021», sem a postura",
   "md": "Nos cenários deitados, o rodapé\ndizia «SENTADO» e o painel 01 dizia «DEITADO». As duas palavras estavam certas: o rodapé falava da medida de\nreferência, e o painel, do cenário. Lidas lado a lado, pareciam uma contradição. A postura do cenário fica no\npainel 01. A da medida de referência fica na tabela, na linha «Postura da medida de referência». Esta decisão\nsubstitui o trecho do rodapé da `D-62`.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-132",
   "n": 132,
   "adr": "ADR-008",
   "titulo": "A tabela ao vivo é uma barra lateral à direita, colapsável",
   "md": "A Julia pediu a barra colapsável na\nrevisão do mesmo dia.\n- Recolhida, ela fica numa faixa de 30 px na borda, com o nome na vertical. É assim que a página abre.\n- Ela abre por um clique na faixa, pelo botão TABELA AO VIVO, no cabeçalho, pela tecla P ou com `?tabela` na URL.\n  O botão › recolhe a barra de volta.\n- Aberta, ela tira a largura dela da janela. O console se refaz no que sobra. Se sobrarem menos de 480 px, ela\n  cobre o console.\n- Cada grupo da tabela abre e fecha pelo título dele.\n- Abrir, rolar e mudar o tamanho do texto não assumem o tour: ler os números não mexe no simulador.\n- O botão não é um `ButtonKey`. O tour não passa por ele.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-133",
   "n": 133,
   "adr": "ADR-008",
   "titulo": "A tabela traz todos os parâmetros do quadro, em 49 linhas e sete grupos",
   "md": "caso e cenário, volumes,\ncapacidade de fechamento, mecânica, pressões agora, ventilação e gases, e coração.\n- Cada linha tem a sigla da tela, o nome por extenso, o valor com a unidade e a origem.\n- A origem é uma de três: **cenário**, a entrada do cenário escolhido; **controle**, o que se ajusta no console;\n  **calculado**, o que sai do modelo a cada quadro.\n- Os números passam por `fmt()` e são os mesmos do console.\n- Aberta, a tabela se atualiza cinco vezes por segundo. Recolhida, ela não escreve nada.\n- O botão COPIAR põe a tabela na área de transferência como texto separado por tabulação, para colar numa\n  planilha.\n- A FC aparece como «ilustrativa», porque a página não tem modelo cardíaco (`DT-31`).\n- As linhas são sempre as mesmas, na mesma ordem, em todo caso, cenário e manobra. `ui/tabela.test.ts` confere\n  isso.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-134",
   "n": 134,
   "adr": "ADR-008",
   "titulo": "O seletor de tamanho do texto vale para a tabela",
   "md": "São três tamanhos: A, A+ e A++, com 100, 125 e\n150 % da letra e a barra com 360, 410 e 460 px. O navegador guarda a escolha.\n- O console não muda de tamanho. Com a letra 10 % maior, a varredura do DOM em 1600 × 900 achou 56 colisões de\n  texto. Com 20 %, achou 74. Exemplos: o título do painel 01 com o número dele, τ com a PAO₂, o botão da tabela\n  com a marca.\n- Para o console crescer, ele precisa de outro desenho, com painéis que se rearranjam (`DT-32`).",
   "secao": "2. Decisões"
  },
  {
   "id": "D-140",
   "n": 140,
   "adr": "ADR-009",
   "titulo": "O console vira oito cartões de vidro numa grade de 24 colunas por 20 linhas",
   "md": "Esta decisão\nsubstitui o quadro fixo da `D-110`. O 3D continua na janela inteira.\n- Os cartões são ESTADO DO SISTEMA, ESPIROGRAMA, GÁS ALVEOLAR E SANGUE, PLEURA E MOLA DUPLA, CENÁRIO, CONTROLES,\n  TELA E VISTA e CURVA PRESSÃO-VOLUME.\n- A grade ocupa a janela entre a barra de cima (64 px), as bordas (16 px), o rodapé (26 px) e a estação de\n  aparelhos, com 10 px entre as células. Os cartões são medidos em px da janela, fora do quadro do 3D, e não\n  escalam com ele.\n- Cada cartão se arrasta pelo cabeçalho e muda de tamanho pelo canto. A seta do cabeçalho o dobra: dobrado, ele\n  fica só com o cabeçalho. Ao soltar, ele encaixa na grade, com um tamanho mínimo por cartão\n  (`MIN`, em `ui/grade.ts`). A grade é livre: um cartão pode ficar sobre outro, e o último mexido fica por cima.\n- O vidro é um painel claro a 68 % de opacidade, com desfoque de 16 px, borda clara e sombra. O custo do\n  desfoque na GPU não foi medido (`DT-38`).\n- Arrumar os cartões não assume o tour. Os botões e os controles deslizantes dentro deles assumem, como antes.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-141",
   "n": 141,
   "adr": "ADR-009",
   "titulo": "Três arranjos prontos, ESTUDO, AULA e BEIRA DO LEITO, e um botão que desfaz o arranjo livre",
   "md": "- **ESTUDO**, o de abertura: os números à esquerda, os controles à direita, a mola ao lado do 3D. A coluna da\n  direita desce até o rodapé, e a barra P–V fica com as 18 colunas que sobram (17 com a estação aberta). O mock\n  tinha a barra na largura toda e a coluna da direita acima dela. Numa janela de 768 px de altura, TELA E VISTA\n  não cabia em cinco linhas sem esconder botões que o tour aperta.\n- **AULA**: o 3D maior, a barra P–V mais alta e na largura toda, e dobrados os cartões que pouco servem numa\n  exposição (gás, espirograma, tela e vista).\n- **BEIRA DO LEITO**: abre a estação de aparelhos e dobra os cartões que repetem o que os aparelhos mostram.\n- Cada arranjo tem uma versão com a estação fechada e outra com ela aberta. O que a pessoa muda fica guardado no\n  navegador, por arranjo e por estado da estação. O botão ↺ volta ao arranjo pronto.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-142",
   "n": 142,
   "adr": "ADR-009",
   "titulo": "A barra de cima não tem faixa, e a logo aparece uma vez só, no canto superior direito",
   "md": "- O título e a linha de baixo dele ficam direto sobre o fundo do 3D, sem faixa.\n- À direita ficam três controles de vidro: ARRANJO (os três arranjos e o ↺), TEXTO (A, A+ e A++, `D-147`) e\n  APARELHOS, com a tecla P. Depois deles vem a marca: a logo do CRF (`kit/logo-crf.png`) e, em janelas de\n  1500 px ou mais, as três palavras ao lado dela (RESERVA, EQUILÍBRIO, TAMPÃO). A página não repete a logo em\n  outro lugar.\n- O rodapé guarda os créditos: anatomia BodyParts3D e HRA (CC BY 4.0), volumes de referência de Lessa 2021,\n  entrada única Pmus e a autoria.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-143",
   "n": 143,
   "adr": "ADR-009",
   "titulo": "A curva pressão-volume vira uma barra embaixo, e a pleura com a mola dupla ganha cartão próprio",
   "md": "- A barra P–V traz a curva maior, com os eixos, a Prs do sistema, a PL do pulmão e a Pcw da caixa, as marcas de\n  VR, CC, CRF e CPT e o ponto de agora. À direita ficam os números: V agora, CRF, Prs, Crs, PL e Pcw. A fórmula\n  `R·Q = Pmus + PEEP − Prs(V)` vai no cabeçalho, com um botão de informação.\n- O cartão PLEURA E MOLA DUPLA mostra a mola do pulmão, que retrai, e a da caixa, que expande, com a pleura\n  entre elas, a marca da CRF, a Ppl e se o volume está acima ou abaixo da CRF.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-144",
   "n": 144,
   "adr": "ADR-009",
   "titulo": "A estação de aparelhos substitui a tabela ao vivo",
   "md": "Esta decisão substitui a `D-132` e a\n`D-133`. As 49 linhas da `D-133` continuam no COPIAR.\n- Ela fica à direita e recolhe numa faixa de 36 px, com APARELHOS na vertical. Abre pela faixa, pelo botão\n  APARELHOS, pela tecla P ou com `?aparelhos` na URL. O link antigo, `?tabela`, também abre. Aberta, tem 440 px\n  de largura em janelas de 1500 px ou mais e 404 px nas menores. A grade dos cartões se refaz no que sobra, e o\n  3D se reenquadra (`D-149`).\n- São sete abas, em duas fileiras. Em cima, os aparelhos de beira do leito: VENTILADOR, BALÃO ESOF., MONITOR e\n  GASOMETRIA. Embaixo, o laboratório e o modelo: ESPIROMETRIA, PLETISMOGRAFIA e SÓ O MODELO. As setas do teclado\n  trocam de aba. O navegador guarda a aba e se a estação está aberta.\n- Os aparelhos de beira do leito têm tela escura, curvas que varrem a tela e números em caixas. O que o\n  aparelho real não mede naquela situação aparece como «—», com o motivo. No ventilador, por exemplo, Pplat,\n  Crs, R e auto-PEEP ficam sob «PEDEM PAUSA E PACIENTE PASSIVO» (`DT-37`). No monitor, o EtCO₂ fica vazio\n  (`DT-36`).\n- O ventilador do modelo é um CPAP ideal: a pressão na via aérea é a PEEP. O modo diz «ESPONTÂNEA · CPAP 0»\n  sem PEEP e «CPAP n» com ela.\n- SÓ O MODELO lista o que nenhum aparelho mostra: surfactante, O₂ guardado na CRF, capacidade de fechamento,\n  unidades fechadas, shunt, pressão alveolar, volume de repouso da caixa, VCO₂ e os parâmetros da equação da\n  capacidade de fechamento. Cada linha diz onde o número existiria, quando existe.\n- Cada aba termina num rodapé COMO SE MEDE, que conta como o aparelho real mede.\n- As curvas se redesenham a cada quadro, e os números quatro vezes por segundo. Só a aba aberta se atualiza.\n  Recolhida, a estação não escreve nada.\n- Abrir, trocar de aba e ler não assumem o tour. FAZER A MANOBRA assume e roda a capacidade vital.\n- O COPIAR põe na área de transferência dois blocos separados por uma linha em branco: as linhas dos aparelhos\n  (aparelho, parâmetro, valor, unidade) e, depois, a tabela da `D-133`, com a origem de cada número. As linhas\n  são sempre as mesmas, na mesma ordem, em todo caso e cenário. `ui/aparelhos.test.ts` confere isso.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-145",
   "n": 145,
   "adr": "ADR-009",
   "titulo": "A espirometria e a pletismografia saem como laudo de laboratório, sem interpretação e sem destaque",
   "md": "- O laudo segue o formato que os estudantes conhecem, sem marca de fabricante: cabeçalho «LABORATÓRIO DE FUNÇÃO\n  PULMONAR · LAUDO SIMULADO», o caso (sexo, idade, altura e peso), o cenário, a manobra e uma tabela com\n  parâmetro, previsto, medido e % do previsto.\n- **Espirometria.** Duas curvas, fluxo × volume e volume × tempo. A parte lenta traz a CVL, a CI e o VRE da\n  última capacidade vital completa no mesmo caso e cenário. A manobra vem de FAZER A MANOBRA ou de CAP. VITAL;\n  uma manobra interrompida não conta. A CI e o VRE saem do volume no fim da expiração antes da manobra. Antes do\n  primeiro ciclo medido inteiro (logo ao abrir a página ou ao trocar de cenário), o modelo ainda caminha para a\n  CRF, e a manobra parte da CRF estática. A parte\n  lenta traz também o volume corrente, a frequência e a ventilação minuto da respiração em curso.\n- A parte forçada (CVF, VEF₁, VEF₁/CVF, PFE e FEF25–75) fica vazia, com o título «MANOBRA FORÇADA · NÃO\n  MODELADA» e o motivo: o modelo tem um compartimento e uma resistência fixa, sem a compressão dinâmica das vias\n  aéreas (`DT-34`).\n- **Pletismografia.** CPT, CRF, VR, VR/CPT, CV, CI e VRE do cenário escolhido, como o laboratório os mede: a\n  pessoa sentada, acordada e sem CPAP, na idade do controle. A Raw fica vazia.\n- **O previsto** é o caso de referência no cenário NORMAL, sem PEEP (Lessa 2021). Não é uma equação de\n  referência e não traz limite inferior nem escore z (`DT-35`). O laudo diz isso.\n- **Sem destaque.** O mock pintava de laranja o valor fora de uma faixa. A implementação tirou a cor: valor de\n  referência vai ao lado do medido, sem veredito, como manda a regra 5 do `CLAUDE.md`. O laudo diz que não traz\n  interpretação.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-146",
   "n": 146,
   "adr": "ADR-009",
   "titulo": "A manobra de capacidade vital para exatamente na CPT e no VR",
   "md": "É uma mudança no modelo\n(`core/lung.ts`).\n- Os alvos de pressão da manobra tinham uma folga de ±3 cmH₂O além da CPT e do VR. Com ela, a manobra passava\n  da CPT em até 77 mL e do VR em até 60 mL. A CVL medida saía maior que a CV do modelo.\n- Agora os alvos são `Prs(CPT) − PEEP` e `Prs(VR) − PEEP`, sem folga. A CVL medida é a CPT menos o VR, com\n  diferença menor que 1 mL.\n- `core/lung.test.ts` confere que a manobra para na CPT e no VR no homem e na mulher, com PEEP 0 e 10.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-147",
   "n": 147,
   "adr": "ADR-009",
   "titulo": "O seletor de tamanho do texto vale para a página inteira",
   "md": "Esta decisão substitui a `D-134` e\nquita o `DT-32`.\n- São três tamanhos: A, A+ e A++, com 100, 125 e 150 %.\n- **Crescem:** o conteúdo dos cartões, o papel dos laudos, as notas da estação e os textos dos gráficos.\n- **Não crescem:** os cabeçalhos dos cartões, a barra de cima, as abas da estação e as telas dos aparelhos.\n  Os cabeçalhos e as abas são a moldura, e uma tela de aparelho real não muda de letra.\n- Com a letra maior, o cartão rola por dentro. Num cartão estreito (menos de 17 rem), os números passam para\n  duas colunas; abaixo de 14 rem, cada controle deslizante ocupa a linha toda.\n- O navegador guarda a escolha. Quem já tinha escolhido um tamanho para a tabela fica com ele.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-148",
   "n": 148,
   "adr": "ADR-009",
   "titulo": "O ECG e a FC vão para a aba MONITOR",
   "md": "Esta decisão muda o lugar que a `D-114` deu a eles.\n- O monitor mostra o ECG (derivação II, marcado ILUSTRATIVO), a pletismografia de pulso, que acompanha a FC, e a\n  curva respiratória, que é o volume. Ao lado, FC, SpO₂ e FR.\n- O controle FC ILUSTRATIVA, de 40 a 180 bpm, fica embaixo das curvas. O coração do 3D continua batendo nessa\n  frequência.\n- O ECG e o pulso correm no relógio da página, como o coração. O ECG continua ilustrativo (`DT-31`).\n- A faixa do ECG sobre o 3D, com o controle FC, sai.",
   "secao": "2. Decisões"
  },
  {
   "id": "D-149",
   "n": 149,
   "adr": "ADR-009",
   "titulo": "O 3D se enquadra no palco livre, e os rótulos ficam na borda do palco, fora dos cartões",
   "md": "Esta\ndecisão substitui, na `D-110`, o centro da câmera e os rótulos presos às colunas.\n- O palco é o maior vão livre entre as colunas de cartões e acima da barra de baixo (`palco()`, em\n  `ui/grade.ts`). A câmera desloca o centro e ajusta o zoom para o sujeito caber nele (`setPalco()`, em\n  `render/stage.ts`). O zoom 1 é o tamanho do tórax num palco com metade da largura e 70 % da altura da\n  janela.\n- Cada rótulo vai para a borda do palco do lado dele, na altura do ponto que ele aponta. Ele desvia dos\n  cartões que entram no palco e da nota da vista. As alturas dos rótulos são medidas na página. Se uma coluna\n  de rótulos não cabe, aquele lado mostra só os nomes.\n- A chamada do tour fica no alto do palco. A nota da vista fica embaixo, no maior vão livre da faixa de baixo;\n  num vão com menos de 200 px, ela sai.\n- ISOLAR, OCULTAR e VER TUDO saem da pílula que flutuava sobre o 3D e entram no cartão TELA E VISTA, sob\n  «ESCOLHIDO · órgão». O comportamento da `D-113` não muda. A pílula colidia com os cartões que entram no\n  palco, como a mola no arranjo ESTUDO.",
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
  },
  {
   "faixa_md": "`D-90`–`D-98`",
   "de": 90,
   "ate": 98,
   "assunto_md": "A anatomia real entra na página",
   "veiculo": "ADR-006",
   "estado_md": "**ratificada 28/12/2026**",
   "livre": false
  },
  {
   "faixa_md": "`D-99`–`D-109`",
   "de": 99,
   "ate": 109,
   "assunto_md": "—",
   "veiculo": "ADR-006",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-110`–`D-118`",
   "de": 110,
   "ate": 118,
   "assunto_md": "O console na janela inteira: telas, vistas e ferramentas",
   "veiculo": "ADR-007",
   "estado_md": "**ratificada 28/12/2026**; a ADR-009 muda em parte a `D-110` e o lugar dos controles da `D-113` e da `D-114`",
   "livre": false
  },
  {
   "faixa_md": "`D-119`–`D-129`",
   "de": 119,
   "ate": 129,
   "assunto_md": "—",
   "veiculo": "ADR-007",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-130`–`D-134`",
   "de": 130,
   "ate": 134,
   "assunto_md": "Legibilidade: contraste, tabela ao vivo e tamanho do texto",
   "veiculo": "ADR-008",
   "estado_md": "**proposta 28/12/2026**, implementada para revisão; a `D-132`, a `D-133` e a `D-134` substituídas pela ADR-009",
   "livre": false
  },
  {
   "faixa_md": "`D-135`–`D-139`",
   "de": 135,
   "ate": 139,
   "assunto_md": "—",
   "veiculo": "ADR-008",
   "estado_md": "livres; não usados",
   "livre": true
  },
  {
   "faixa_md": "`D-140`–`D-149`",
   "de": 140,
   "ate": 149,
   "assunto_md": "A estação de aparelhos e os cartões em grade",
   "veiculo": "ADR-009",
   "estado_md": "**proposta 29/12/2026**, implementada para revisão",
   "livre": false
  }
 ],
 "revogadas_md": "Nenhuma."
});
