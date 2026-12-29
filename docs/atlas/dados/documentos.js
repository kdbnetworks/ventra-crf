// Atlas do CRF: dados da folha «documentos». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("documentos", {
 "documentos": [
  {
   "id": "KB-001",
   "tipo": "KB",
   "titulo": "Validação do modelo anatômico 3D",
   "arquivo": "docs/kb/KB-001-validacao-anatomia-3d.md",
   "resumo_md": "O que foi medido no protótipo de anatomia real, para decidir se a stack de renderização precisa mudar. É estado, não decisão: a decisão que sai daqui está na [ADR-001](/docs/adrs/ADR-001.md).",
   "data": "2026-12-28",
   "secoes": [
    "§1 · Resposta curta",
    "§2 · Fontes avaliadas",
    "§3 · Montagem",
    "§4 · Custo do quadro",
    "§5 · Animação",
    "§6 · Ferramentas",
    "§7 · Como repetir"
   ],
   "cita": [
    "ADR-001",
    "ADR-006",
    "KB-002"
   ],
   "citado_por": [
    "ADR-001",
    "ADR-003",
    "ADR-006",
    "KB-002"
   ],
   "linhas": 111
  },
  {
   "id": "KB-002",
   "tipo": "KB",
   "titulo": "O simulador: o que existe, o que foi medido e como revisar",
   "arquivo": "docs/kb/KB-002-simulador.md",
   "resumo_md": "Estado do simulador da reserva funcional respiratória. Substitui o antigo `HANDOFF.md` (último commit dele: `cd6bac0`): as decisões de modelo foram para a [ADR-002](/docs/adrs/ADR-002.md), as pendências para o [livro de débitos](/docs/DEBITOS-TECNICOS.md), e o resto está aqui. A validação da anatomia 3D real é o [KB-001](/docs/kb/KB-001-validacao-anatomia-3d.md).",
   "data": "2026-12-28",
   "secoes": [
    "§1 · O que existe",
    "§2 · Revisões e medições",
    "§3 · Como revisar por quadros",
    "§4 · Próximos passos acordados em 08/11/2026",
    "§5 · Contexto didático"
   ],
   "cita": [
    "ADR-001",
    "ADR-002",
    "ADR-003",
    "ADR-004",
    "ADR-005",
    "ADR-006",
    "ADR-007",
    "ADR-008",
    "ADR-009",
    "D-13",
    "D-16",
    "D-18",
    "D-19",
    "D-20",
    "D-22",
    "D-55",
    "D-59",
    "D-62",
    "D-93",
    "D-94",
    "D-95",
    "D-96",
    "D-113",
    "D-114",
    "D-115",
    "D-116",
    "D-130",
    "D-133",
    "D-134",
    "D-140",
    "D-141",
    "D-143",
    "D-144",
    "D-145",
    "D-147",
    "D-148",
    "D-149",
    "DT-01",
    "DT-02",
    "DT-08",
    "DT-11",
    "DT-12",
    "DT-13",
    "DT-31",
    "KB-001"
   ],
   "citado_por": [
    "ADR-002",
    "ADR-003",
    "ADR-006",
    "ADR-007",
    "ADR-009",
    "KB-001"
   ],
   "linhas": 262
  },
  {
   "id": "spec-drivers",
   "tipo": "spec",
   "titulo": "Drivers do simulador (rascunho)",
   "arquivo": "docs/specs/spec-drivers.md",
   "resumo_md": "Rascunho de 28/12/2026. Descreve como os números do simulador passam a vir de peças com fonte, revisáveis uma a uma por especialistas. Ainda não é decisão: vira ADR quando a Julia ratificar.",
   "data": "2026-12-28",
   "secoes": [
    "1. Para que servem",
    "2. Os três tipos",
    "3. Contrato",
    "4. A ponte com o modelo de hoje",
    "5. Candidatas a referência (todas a conferir no artigo)",
    "6. Revisão por especialista",
    "7. Linguagem",
    "8. Fora deste rascunho"
   ],
   "cita": [
    "ADR-002",
    "ADR-003",
    "ADR-004",
    "D-09",
    "D-11"
   ],
   "citado_por": [
    "ADR-002",
    "ADR-004"
   ],
   "linhas": 180
  },
  {
   "id": "2026-12-28-crf-subsidios-2-covid-demografia-atipicos",
   "tipo": "subsídio",
   "titulo": "CRF: pós-COVID, demografia e casos atípicos",
   "arquivo": "docs/kb/subsidios/2026-12-28-crf-subsidios-2-covid-demografia-atipicos.md",
   "resumo_md": "28/12/2026 · complementa `2026-12-28-crf-subsidios-dados-e-simuladores.md` · dados em `crf-drivers-v0.2.json`, que substitui a v0.1\n\nMaterial de estudo. Não serve para avaliar pacientes. Todos os drivers estão como «proposto».",
   "data": "2026-12-28",
   "secoes": [
    "1. Resumo",
    "2. Pós-COVID",
    "3. Demografia",
    "4. Casos atípicos",
    "5. O alcance da busca",
    "6. A Elicit Pro resolveria o que falta?"
   ],
   "cita": [],
   "citado_por": [
    "2026-12-28-crf-subsidios-dados-e-simuladores"
   ],
   "linhas": 143
  },
  {
   "id": "2026-12-28-crf-subsidios-dados-e-simuladores",
   "tipo": "subsídio",
   "titulo": "CRF: subsídios para a coletânea de dados e os simuladores",
   "arquivo": "docs/kb/subsidios/2026-12-28-crf-subsidios-dados-e-simuladores.md",
   "resumo_md": "28/12/2026 · versão 0.2 · acompanha `crf-drivers-v0.2.json`\n\nMudança da 0.1 para a 0.2: a seção 2 agora diz qual complacência foi usada no cálculo do `V0cw`. Pós-COVID, demografia e casos atípicos estão em `2026-12-28-crf-subsidios-2-covid-demografia-atipicos.md`.\n\nEste documento compara os números do simulador `ventra-crf` com a literatura e propõe, para cada um, uma fonte. Os valores do simulador saíram do `lung.js` atual, executado em Node sobre uma cópia (idade 30, sem PEEP). É material de estudo e não serve para avaliar pacientes.",
   "data": "2026-12-28",
   "secoes": [
    "1. O que muda no simulador",
    "2. Drivers de referência",
    "3. Drivers de condição",
    "4. Drivers de modelo",
    "5. Simuladores e bases abertas",
    "6. Armadilhas nas fontes",
    "7. O que ainda não está verificado",
    "8. Ordem sugerida",
    "Fontes"
   ],
   "cita": [],
   "citado_por": [
    "2026-12-28-crf-subsidios-2-covid-demografia-atipicos"
   ],
   "linhas": 197
  }
 ]
});
