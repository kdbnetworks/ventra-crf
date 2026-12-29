// Atlas do CRF: dados da folha «debitos». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("debitos", {
 "arquivo": "docs/DEBITOS-TECNICOS.md",
 "itens": [
  {
   "id": "DT-01",
   "n": 1,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Pulmões do HRA encaixados no esqueleto do BodyParts3D com escala desigual (0,93 · 1,49 · 0,83)",
   "modo_md": "de lado, os pulmões ficam achatados e recuados; uma banca de anatomia percebe",
   "prioridade": "alta antes da banca",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-001](/docs/adrs/ADR-001.md) · [KB-001 §3](/docs/kb/KB-001-validacao-anatomia-3d.md)",
   "gatilho_md": "anatomia de um corpo só (`D-04`)",
   "gatilho_adr": "ADR-001",
   "extras": {},
   "citado_em": [
    "ADR-001",
    "ADR-006",
    "ADR-007",
    "KB-002"
   ]
  },
  {
   "id": "DT-02",
   "n": 2,
   "estado": "quitado",
   "quitacao": {
    "data": "28/12/2026",
    "commit": "9a55895"
   },
   "no_livro": true,
   "debito_md": "~~Na CPT, esterno e cartilagens se soltam das costelas e os pulmões passam da caixa~~ **Quitado em 28/12/2026** pela [ADR-006](/docs/adrs/ADR-006.md): cartilagens com pele, presas à costela e ao esterno; o teste de junção mede menos de 1 mm na CPT e no VR. Commit: `9a55895`",
   "modo_md": "a manobra de capacidade vital mostra peças desencaixadas",
   "prioridade": "alta antes da banca",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-001](/docs/adrs/ADR-001.md) · [KB-001 §5](/docs/kb/KB-001-validacao-anatomia-3d.md)",
   "gatilho_md": "esqueleto de animação com pesos (`D-05`)",
   "gatilho_adr": "ADR-001",
   "extras": {},
   "citado_em": [
    "ADR-001",
    "ADR-006",
    "ADR-008",
    "KB-002"
   ]
  },
  {
   "id": "DT-03",
   "n": 3,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O tour fica só ~6 s em cada cenário, e o VT real só aparece depois de um ciclo medido inteiro (2,5 a 5 s; DPOC 8 s)",
   "modo_md": "no trecho da DPOC (8,3 s) o tour quase não mostra VT nem auto-PEEP, que são o ponto desse cenário",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-002](/docs/adrs/ADR-002.md) `D-18` · `D-23`",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": [
    "ADR-003"
   ]
  },
  {
   "id": "DT-04",
   "n": 4,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Posições dos rótulos fixas em `LABELS` (`app/live.ts`), pensadas para a vista geral",
   "modo_md": "na vista lateral o guia da TRAQUEIA atravessa o tórax; na do diafragma, guias apontam para peças fora do quadro",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": []
  },
  {
   "id": "DT-05",
   "n": 5,
   "estado": "quitado",
   "quitacao": {
    "data": "29/12/2026",
    "commit": null
   },
   "no_livro": true,
   "debito_md": "~~No espirograma, «CC» e «CRF est.» se sobrepõem quando a CC fica logo acima da CRF~~ **Quitado em 29/12/2026** pela [ADR-009](/docs/adrs/ADR-009.md) §5: a CRF fica à esquerda e a CC à direita, e os dois rótulos ficam dentro do quadro. Commit: o da ADR-009",
   "modo_md": "rótulos ilegíveis na SDRA com PEEP 10 (tour, 72–78 s) e, com idade alta, em qualquer cenário",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "quitado aqui: a CRF fica à esquerda e a CC à direita, e os dois rótulos ficam dentro do quadro (§5)",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-06",
   "n": 6,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Nas vistas do diafragma e da árvore, a coluna e a traqueia passam por trás do título",
   "modo_md": "o 3D cobre o cabeçalho",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": []
  },
  {
   "id": "DT-07",
   "n": 7,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A nota de chão diz sempre «VISTA ANTERIOR · O PACIENTE OLHA PARA VOCÊ»",
   "modo_md": "texto errado nas vistas lateral e do alvéolo",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": []
  },
  {
   "id": "DT-08",
   "n": 8,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Não há gravação em vídeo (roteiro de câmera, trilha, captura)",
   "modo_md": "sem vídeo para divulgação; só a página interativa",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[KB-002 §4](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": [
    "ADR-006",
    "KB-002"
   ]
  },
  {
   "id": "DT-09",
   "n": 9,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Celular não testado; só existe o aviso «Gire o celular na horizontal…»",
   "modo_md": "comportamento desconhecido em tela de toque e GPU de celular",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-10",
   "n": 10,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A anestesia fica fora do tour",
   "modo_md": "quem só assiste ao tour não vê o cenário",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-002](/docs/adrs/ADR-002.md) `D-23`",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": []
  },
  {
   "id": "DT-11",
   "n": 11,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Um compartimento não mostra o lado nem a região de um colapso, nem a evolução no tempo",
   "modo_md": "na atelectasia, o desenho acinzenta as bases pela altura nos dois pulmões, igual; a evolução é instantânea",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-002](/docs/adrs/ADR-002.md) `D-10`",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": [
    "ADR-002",
    "ADR-006",
    "KB-002"
   ]
  },
  {
   "id": "DT-12",
   "n": 12,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O fps em tempo real nunca foi medido com o painel do navegador visível",
   "modo_md": "só há custo por quadro sincronizado; a fluidez percebida numa apresentação não foi conferida",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[KB-002 §2](/docs/kb/KB-002-simulador.md)",
   "gatilho_md": "",
   "gatilho_adr": null,
   "extras": {},
   "citado_em": [
    "ADR-003",
    "KB-002"
   ]
  },
  {
   "id": "DT-13",
   "n": 13,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "`tools/shot.mjs` precisa do Playwright, que não é dependência do projeto",
   "modo_md": "a revisão por quadros não roda sem instalar o Playwright à parte",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-003](/docs/adrs/ADR-003.md)",
   "gatilho_md": "quando a revisão por quadros entrar no CI",
   "gatilho_adr": "ADR-003",
   "extras": {},
   "citado_em": [
    "ADR-003",
    "KB-002"
   ]
  },
  {
   "id": "DT-14",
   "n": 14,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Não há o arquivo offline para baixar direto",
   "modo_md": "quem quer o HTML para apresentar sem rede precisa salvar a página do Pages",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-003](/docs/adrs/ADR-003.md)",
   "gatilho_md": "publicar o HTML como asset de release no CI",
   "gatilho_adr": "ADR-003",
   "extras": {},
   "citado_em": [
    "ADR-003"
   ]
  },
  {
   "id": "DT-15",
   "n": 15,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O GLI 2021 não calcula: faltam as tabelas de spline do suplemento",
   "modo_md": "a terceira equação de referência aparece na tela só como «não se aplica»",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "trazer as tabelas do pacote R `pft` (MIT), conferidas contra a calculadora oficial",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004",
    "ADR-009"
   ]
  },
  {
   "id": "DT-16",
   "n": 16,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Fontes a conferir no original (Ibáñez de segunda mão; duas correções inferidas na Tabela 1 da Lessa; Ruff 1974 lido só no resumo)",
   "modo_md": "se a inferência estiver errada, o VR, o VRE ou a CI da Lessa e a CRF deitado saem errados",
   "prioridade": "alta",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "conferir no artigo do Ibáñez e confirmar com os autores da Lessa",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-17",
   "n": 17,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A apneia após pré-oxigenação dura mais que na literatura: 669 s no homem e 497 s na mulher de referência, contra 364 ± 24 s (Jense 1991). Saiu da tela (`D-60`)",
   "modo_md": "a tela não mostra quanto tempo a reserva dura; quem religar a apneia no código vê tempos acima do medido",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "investigação própria, começando pela pré-oxigenação perfeita (PAO₂ ~665 mmHg)",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-18",
   "n": 18,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O `deploy/deploy.sh` não rodou no servidor. O Node do servidor foi conferido em 28/12/2026: é o 20.20.2, que atende ao Vite 8 (pede 20.19 ou mais)",
   "modo_md": "o primeiro deploy pode parar numa etapa que nunca rodou lá: o dono e o grupo das pastas no Plesk, o banco ou o `.env`",
   "prioridade": "alta",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-005](/docs/adrs/ADR-005.md)",
   "gatilho_md": "o primeiro deploy em crf.ventra.life; se o Node não servir, gerar os assets no CI",
   "gatilho_adr": "ADR-005",
   "extras": {},
   "citado_em": [
    "ADR-005",
    "ADR-008"
   ]
  },
  {
   "id": "DT-19",
   "n": 19,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Falta o link do Pages para crf.ventra.life e a nota de autoria no rodapé da aplicação",
   "modo_md": "quem usa a página offline não descobre a versão com conta",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-005](/docs/adrs/ADR-005.md)",
   "gatilho_md": "o site no ar, e as primeiras telas próprias da aplicação",
   "gatilho_adr": "ADR-005",
   "extras": {},
   "citado_em": [
    "ADR-005"
   ]
  },
  {
   "id": "DT-20",
   "n": 20,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O caso é fixo na página offline (homem ou mulher de 30 anos). O caso configurável, com o resultado de cada equação na tela, só existirá na versão com conta",
   "modo_md": "quem quer outra idade, altura ou sexo não vê os volumes mudarem",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "a área logada de crf.ventra.life no ar (ADR-005)",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004",
    "ADR-009"
   ]
  },
  {
   "id": "DT-21",
   "n": 21,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A SDRA guarda a geometria de antes (CPT 3,5, VR 1,0 e a capacidade de fechamento da `D-11`), sem fonte: com a CRF de Dellamonica 2011, o modelo encosta no VR. «Fechadas» junta via aérea fechada e alvéolo inundado: com PEEP 10, cai de 54 % para 23 %",
   "modo_md": "os volumes da SDRA não saem da referência e não mudam entre homem e mulher",
   "prioridade": "alta antes da banca",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "a especialista dizer o que são VR e CPT no pulmão da SDRA; decidir se a SDRA extrapulmonar entra (Gattinoni: CL 0,072, Ccw 0,083)",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-22",
   "n": 22,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A DPOC tem um estágio só (VEF₁ 39 %), com VR 175 % do previsto, CL 0,4, R 12 e acréscimo de 0,2 L na capacidade de fechamento sem fonte (e sem efeito: ela nunca alcança a CRF). A auto-PEEP em repouso dá 0,8 cmH₂O, contra 2,9 ± 0,6 em O'Donoghue 2002",
   "modo_md": "a banca pode pedir a fonte da mecânica da DPOC, e ela não existe por estágio",
   "prioridade": "alta antes da banca",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "valores por estágio revisados pela especialista",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-23",
   "n": 23,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Números sem fonte nos outros cenários: Ccw 0,15 e VT 0,65 L na gestação (com frequência 12, a PACO₂ fica em 39,5 mmHg; a ventilação da gestante pede fonte); R, frequência e VO₂ na obesidade; acréscimo de 0,6 L na capacidade de fechamento da atelectasia; queda de 22 % ao deitar aplicada à mulher por proporção. Na anestesia da mulher, o V0cw calculado (0,42 L) fica abaixo do VR",
   "modo_md": "a banca pode pedir a fonte de um número que não tem",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "fonte para cada um ou revisão da especialista",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-24",
   "n": 24,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A idade move só a capacidade de fechamento: CPT, VR e CRF ficam nos 30 anos do caso",
   "modo_md": "ao mover a idade, os volumes não envelhecem, e a Lessa daria outros",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "o caso configurável (`DT-20`) ou recalcular a Lessa com a idade também na página offline",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-25",
   "n": 25,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A DPOC não tem limitação de fluxo expiratório: com PEEP 10, o volume expiratório final sobe de 5,45 para 6,57 L, como num pulmão sem obstrução",
   "modo_md": "sem o efeito cachoeira, o cenário pode ensinar errado sobre PEEP, PEP e EPAP na DPOC",
   "prioridade": "alta antes da banca",
   "prioridade_classe": "alta",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "modelar a limitação de fluxo (efeito cachoeira) ou tirar a PEEP do cenário até lá",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004",
    "ADR-009"
   ]
  },
  {
   "id": "DT-26",
   "n": 26,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O registro de revisão da especialista (`D-53`) tem campo para os números, mas não para a didática (objetivo da cena, público, texto da tela)",
   "modo_md": "a revisão confere os números e deixa de fora o que o simulador ensina, num material de treinamento e educação continuada",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "campo de didática no registro: objetivo da cena, público e texto da tela",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-27",
   "n": 27,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A varredura de literatura não incluiu SciELO nem LILACS, e Gattinoni e Pesenti 2005 (*baby lung*) não está no catálogo",
   "modo_md": "fontes brasileiras e latino-americanas ficam de fora de um material apresentado no Brasil",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-004](/docs/adrs/ADR-004.md)",
   "gatilho_md": "nova varredura nas duas bases e catálogo v0.3",
   "gatilho_adr": "ADR-004",
   "extras": {},
   "citado_em": [
    "ADR-004"
   ]
  },
  {
   "id": "DT-28",
   "n": 28,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O corpo desenhado é o mesmo homem nos dois casos. Com a pose pela fração da CPT (`D-93`), a mulher de referência aparece com o tamanho do homem",
   "modo_md": "a diferença de volume entre homem e mulher aparece só nos números do console, não no desenho",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-006](/docs/adrs/ADR-006.md)",
   "gatilho_md": "anatomia de um corpo feminino (`D-04`) ou uma escala por caso, decidida em ADR",
   "gatilho_adr": "ADR-006",
   "extras": {},
   "citado_em": [
    "ADR-006",
    "ADR-007"
   ]
  },
  {
   "id": "DT-29",
   "n": 29,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A curva do diafragma e as amplitudes das costelas (`D-94`) não têm fonte conferida, e o rótulo «≈ 1,5 cm POR 0,5 L» também não. A fração que o centro tendíneo e o coração descem (0,4 da cúpula, ADR-006 §9) também não tem fonte. A candidata para a excursão é Boussuges 2009 (PMID 19017880), lida só no resumo",
   "modo_md": "a banca pode pedir a fonte da excursão desenhada",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-006](/docs/adrs/ADR-006.md)",
   "gatilho_md": "conferir o original e ajustar a curva e o rótulo",
   "gatilho_adr": "ADR-006",
   "extras": {},
   "citado_em": [
    "ADR-006"
   ]
  },
  {
   "id": "DT-30",
   "n": 30,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "As medidas dos colaterais divergem nas fontes secundárias: poros de Kohn com 3 a 13 µm; canais de Lambert com cerca de 30 µm numa fonte e 120 µm noutra; canais de Martin com 30 µm ou 80 a 150 µm. A candidata é Cetti, Moore e Geddes, Thorax 2006;61:371–373, ainda não lida. Os rótulos do ácino vão sem medida",
   "modo_md": "a banca pode pedir as medidas dos colaterais",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-007](/docs/adrs/ADR-007.md)",
   "gatilho_md": "conferir os originais e pôr as medidas nos rótulos",
   "gatilho_adr": "ADR-007",
   "extras": {},
   "citado_em": [
    "ADR-007"
   ]
  },
  {
   "id": "DT-31",
   "n": 31,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O ECG e a batida do coração são ilustrativos: a FC vem de um controle, e o traço não muda com os cenários. A página não tem modelo cardíaco",
   "modo_md": "quem estuda pode ler o ECG como saída do modelo",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-007](/docs/adrs/ADR-007.md)",
   "gatilho_md": "um modelo cardíaco decidido em ADR, com fonte",
   "gatilho_adr": "ADR-007",
   "extras": {},
   "citado_em": [
    "ADR-007",
    "ADR-008",
    "ADR-009",
    "KB-002"
   ]
  },
  {
   "id": "DT-32",
   "n": 32,
   "estado": "quitado",
   "quitacao": {
    "data": "29/12/2026",
    "commit": null
   },
   "no_livro": true,
   "debito_md": "~~O texto do console não cresce: o seletor de tamanho vale só para a tabela ao vivo. O console é um quadro fixo, e a letra 10 % maior dá 56 colisões de texto em 1600 × 900~~ **Quitado em 29/12/2026** pela [ADR-009](/docs/adrs/ADR-009.md) `D-147`: o console virou cartões em grade, e o seletor vale para a página inteira. Commit: o da ADR-009",
   "modo_md": "quem precisa de letra maior lê os números na tabela, não no console",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-008](/docs/adrs/ADR-008.md)",
   "gatilho_md": "um console com painéis que se rearranjam conforme a janela e o tamanho da letra",
   "gatilho_adr": "ADR-008",
   "extras": {},
   "citado_em": [
    "ADR-008",
    "ADR-009"
   ]
  },
  {
   "id": "DT-33",
   "n": 33,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A tabela ao vivo diz a origem de cada número (cenário, controle, calculado), não a fonte bibliográfica dele. As fontes dos cenários estão em comentários de `core/cenarios.ts` e no Atlas. Desde a [ADR-009](/docs/adrs/ADR-009.md), a tabela é o segundo bloco do COPIAR",
   "modo_md": "quem lê a tabela precisa ir ao Atlas para saber de onde vem um número",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-008](/docs/adrs/ADR-008.md)",
   "gatilho_md": "a fonte de cada parâmetro do cenário vir do catálogo de drivers, em vez de comentário em `core/cenarios.ts`",
   "gatilho_adr": "ADR-008",
   "extras": {},
   "citado_em": [
    "ADR-008",
    "ADR-009"
   ]
  },
  {
   "id": "DT-34",
   "n": 34,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A espirometria forçada não é modelada: CVF, VEF₁, VEF₁/CVF, PFE e FEF25–75 ficam vazios no laudo. O modelo tem um compartimento e uma resistência fixa, sem a compressão dinâmica das vias aéreas",
   "modo_md": "o laudo da espirometria mostra só a parte lenta, e a forçada é a que os estudantes mais leem; o mesmo limite do `DT-25`",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-145`",
   "gatilho_md": "um modelo com limitação de fluxo expiratório (ponto de igual pressão), que é o mesmo do `DT-25`",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-35",
   "n": 35,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O previsto dos laudos é o caso de referência no cenário NORMAL (Lessa 2021), sem equação de referência (GLI, Pereira 2007), limite inferior nem escore z",
   "modo_md": "o % do previsto do laudo simulado não é o de um laudo real; no NORMAL, ele dá sempre 100 %",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-145`",
   "gatilho_md": "o caso configurável da versão com conta (`DT-20`) e as equações de referência calculando (`DT-15`)",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-36",
   "n": 36,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "A gasometria arterial (pH, PaO₂, PaCO₂, HCO₃⁻) e o EtCO₂ não são modelados. A aba GASOMETRIA mostra o gás alveolar, a SaO₂ e o shunt do modelo, e o EtCO₂ do monitor fica vazio",
   "modo_md": "o elo entre a CRF e a gasometria, uma das perguntas da banca, aparece só pelo gás alveolar",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-144`",
   "gatilho_md": "um modelo do sangue arterial e do espaço morto",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-37",
   "n": 37,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O ventilador só tem modo espontâneo com CPAP. Pplat, Crs estática, R e auto-PEEP medidas em pausa ficam vazias",
   "modo_md": "a tela do ventilador não mostra a mecânica que se mede à beira do leito com o paciente passivo",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-144`",
   "gatilho_md": "um cenário de ventilação controlada, com pausa inspiratória e expiratória (a ideia está no KB-002 §4)",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-38",
   "n": 38,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "O custo do vidro (desfoque de 16 px atrás de cada cartão) na GPU não foi medido, e o contraste dele depende do que está atrás: sobre o pulmão, o texto laranja cai para 3,3:1",
   "modo_md": "numa GPU fraca, o desfoque pode pesar no quadro; um cartão arrastado para cima do 3D fica com texto abaixo de 4,5:1",
   "prioridade": "média",
   "prioridade_classe": "media",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-140` · §4",
   "gatilho_md": "medir o custo por quadro com e sem desfoque, e decidir a opacidade de um cartão sobre o 3D",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  },
  {
   "id": "DT-39",
   "n": 39,
   "estado": "aberto",
   "quitacao": null,
   "no_livro": true,
   "debito_md": "Os cartões só se arrastam, mudam de tamanho e se dobram com o ponteiro. O arranjo livre fica no navegador",
   "modo_md": "quem usa só o teclado não arruma os cartões; o arranjo não acompanha a pessoa em outro computador",
   "prioridade": "baixa",
   "prioridade_classe": "baixa",
   "origem_md": "[ADR-009](/docs/adrs/ADR-009.md) `D-140` · `D-141`",
   "gatilho_md": "atalhos de teclado para mover e redimensionar, e o arranjo guardado na conta, na versão com conta",
   "gatilho_adr": "ADR-009",
   "extras": {},
   "citado_em": [
    "ADR-009"
   ]
  }
 ],
 "notas_md": [
  "A anatomia esquemática (costelas regulares demais, pulmões cilíndricos, diafragma como cúpula única) não tem\nlinha própria: está decidida na [ADR-001](/docs/adrs/ADR-001.md) e entrou na página pela [ADR-006](/docs/adrs/ADR-006.md). O que\nfalta está no `DT-01`."
 ]
});
