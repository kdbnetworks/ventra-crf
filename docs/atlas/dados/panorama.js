// Atlas do CRF: dados da folha «panorama». Gerado por tools/atlas/gerar.mjs a partir dos documentos do
// repositório; não edite à mão: mude a origem e rode `npm run atlas`.
ATLAS.registrar("panorama", {
 "titulo": "Atlas do CRF",
 "repositorio": "https://github.com/kdbnetworks/ventra-crf",
 "ramo": "main",
 "lede": "Mapa do Ventra CRF, o simulador da reserva funcional respiratória: o que ele é, como o código se organiza, o que foi decidido, o que ficou para depois e de onde vem cada número do modelo. A página é gerada a partir dos documentos do repositório e se atualiza junto com eles.",
 "o_que_e_md": "O Ventra CRF é um simulador 3D da reserva funcional respiratória, para estudo, treinamento, capacitação e educação continuada em fisiologia respiratória. Um modelo de um compartimento calcula, a cada passo, volume, fluxo, pressões, gases alveolares e o fechamento das vias aéreas. O tórax em 3D, os gráficos e os números da tela saem desse mesmo cálculo (ADR-002).\n\nOs cenários trocam só parâmetros. A CRF, o volume corrente real, a constante de tempo e a auto-PEEP resultam da equação; nenhum deles é escrito à mão. Desde a ADR-004, os cenários nascem de um caso de referência calculado pela equação de Lessa 2021 (`D-55`, `D-57`). Cada condição aplica o que a literatura mede, com a fonte e o quanto dela foi lido (folha [Drivers](#/drivers)). Onde ainda não há fonte, a falta está registrada como débito.\n\nO conteúdo vem acoplado à função e à didática: cada explicação fica junto do número, do gráfico ou do cenário que ela explica. O simulador não serve para avaliar pacientes nem para orientar condutas clínicas. A tela mostra valores de referência ao lado da fonte, sem conclusão sobre uma pessoa.",
 "portas_md": "O mesmo repositório publica o simulador em dois lugares (ADR-005).",
 "portas": [
  {
   "id": "pages",
   "nome": "Página offline",
   "endereco": "kdbnetworks.github.io/ventra-crf",
   "url": "https://kdbnetworks.github.io/ventra-crf/",
   "md": "Um arquivo HTML só, com o simulador, as fontes e as licenças embutidos. Abre sem rede e sem instalar nada, não pede conta e não guarda dado (`D-70`). O caso de referência é fixo: homem de 30 anos e 1,75 m ou mulher de 30 anos e 1,62 m (`D-56`). O GitHub Actions publica a página a cada push no `main` (`D-34`); este Atlas sai junto, em `/atlas/`.",
   "debitos": [
    "DT-14",
    "DT-20"
   ]
  },
  {
   "id": "aplicacao",
   "nome": "Aplicação com conta",
   "endereco": "crf.ventra.life",
   "url": null,
   "md": "A aplicação Laravel, com conta gratuita, login e as sessões de cada pessoa guardadas num banco próprio, num subdomínio do ventra.life (`D-71` a `D-73`). Nela o caso de estudo será configurável, com o resultado de cada equação na tela (`D-56`). Ainda não está no ar. A página offline só ganha o link para ela quando o endereço abrir, porque link quebrado não entra (`D-70`).",
   "debitos": [
    "DT-18",
    "DT-19"
   ]
  }
 ],
 "modelo": {
  "equacoes": [
   "R·Q = Pmus + PEEP − Prs(V)",
   "Prs(V) = PL(V) + Pcw(V)"
  ],
  "md": "Pulmão e caixa torácica funcionam como duas molas em série. O fluxo Q sai do saldo das pressões: a muscular (Pmus) mais a PEEP, menos a retração elástica do sistema (Prs), dividido pela resistência das vias aéreas (R). Prs é a soma da retração do pulmão (PL) com a da caixa (Pcw). A CRF é o volume em que Prs = PEEP, achado por bissecção (`D-07`); as duas curvas de retração estão na `D-08`."
 },
 "camadas_md": "O simulador fica em `resources/js/simulador/`, em TypeScript `strict`. As setas só descem: `app` usa `ui`, `render` e `core`. O `core` não importa nada de fora (`D-31`).",
 "camadas": [
  {
   "id": "core",
   "pasta": "resources/js/simulador/core/",
   "md": "A fisiologia: o compartimento, os gases, o fechamento das vias aéreas e os cenários. Sem three.js; roda no Node, onde os testes travam os números decididos (`D-33`).",
   "arquivos": [
    "cenarios.test.ts",
    "cenarios.ts",
    "lung.test.ts",
    "lung.ts"
   ],
   "pastas": [
    "drivers"
   ]
  },
  {
   "id": "drivers",
   "pasta": "resources/js/simulador/core/drivers/",
   "md": "Dentro do `core`: o catálogo de drivers, tipado, as equações de referência e o V0cw calculado a partir da CRF de referência (`D-50`, `D-54`).",
   "arquivos": [
    "catalogo.test.ts",
    "catalogo.ts",
    "referencia.test.ts",
    "referencia.ts",
    "tipos.ts",
    "v0cw.test.ts",
    "v0cw.ts"
   ],
   "pastas": [
    "dados"
   ]
  },
  {
   "id": "render",
   "pasta": "resources/js/simulador/render/",
   "md": "O tórax em three.js: geometria, estúdio, luz e sombra. Desenha o estado que o `core` calcula e nunca calcula fisiologia (`D-05`).",
   "arquivos": [
    "acino.ts",
    "estado.ts",
    "stage.ts",
    "torax.test.ts",
    "torax.ts"
   ],
   "pastas": [
    "modelos"
   ]
  },
  {
   "id": "ui",
   "pasta": "resources/js/simulador/ui/",
   "md": "Os cartões em grade (estado, espirograma, gases, mola, cenário, controles, tela e vista, curva P–V), a estação de aparelhos com os laudos e os rótulos (`D-140`–`D-149`). Todo número da tela passa por `fmt()`, com vírgula decimal (`D-22`).",
   "arquivos": [
    "aparelhos.test.ts",
    "aparelhos.ts",
    "console.test.ts",
    "console.ts",
    "ecg.test.ts",
    "ecg.ts",
    "estacao.ts",
    "grade.test.ts",
    "grade.ts",
    "tabela.test.ts",
    "tabela.ts"
   ],
   "pastas": []
  },
  {
   "id": "app",
   "pasta": "resources/js/simulador/app/",
   "md": "A página: o passo do modelo em tempo real, a câmera por vistas, os níveis de qualidade (`D-20`), o tour automático (`D-23`) e as teclas.",
   "arquivos": [
    "live.ts"
   ],
   "pastas": []
  },
  {
   "id": "kit",
   "pasta": "resources/js/simulador/kit/",
   "md": "As peças do teardown que a página usa, sob licença MIT, e as fontes embutidas (`D-32`).",
   "arquivos": [
    "base.css",
    "fonts.ts",
    "logo-crf.png",
    "util.ts",
    "warm.ts"
   ],
   "pastas": []
  }
 ],
 "compilacao_md": "`tools/atlas/gerar.mjs` lê os documentos de `docs/`, o catálogo de drivers e os textos fixos de `tools/atlas/textos.mjs`, e grava `docs/atlas/dados/`. Nada desta página se edita à mão: para mudar um texto, mude o documento de origem e rode `npm run atlas`. O `npm run atlas:check` confere que todo débito, ADR e driver do repositório está aqui, que os links abrem e que os dados estão em dia; o CI roda essa conferência a cada push.",
 "autoria_md": "**Idealização e desenvolvimento:** Julia Rufino, graduanda em Biomedicina. Projeto independente, com finalidade educativa e informativa na área da saúde. Código sob licença MIT, © 2026 Julia Rufino e KDB Networks ([LICENSE](/LICENSE)). As fontes JetBrains Mono e Inter vêm sob a SIL OFL 1.1 ([avisos de terceiros](/THIRD_PARTY_NOTICES.md)).",
 "intros": {
  "debitos": "O livro dos débitos técnicos registra o que se sabe que está torto e ficou para depois, com o modo de falha e a origem de cada um. Número aposentado não volta. Quitado, o débito continua na lista, riscado, com a data e o commit.",
  "decisoes": "As ADRs registram as decisões, numeradas `D-NN`. O estado de cada ADR é o da linha **Status** do próprio arquivo. A faixa de números de cada uma está no [índice de decisões](/docs/INDICE-DECISOES.md), e número aposentado não volta.",
  "documentos": "KB é estado e medição; spec é o que vai ser construído e como; os subsídios comparam o modelo com a literatura e acompanham o catálogo de drivers.",
  "drivers": "Um driver é a menor peça que um especialista consegue conferir sozinha: uma equação de referência, o efeito de uma condição ou uma peça do modelo físico (spec-drivers, §1). O catálogo entra como a pesquisa o entregou (`D-51`). Todo driver nasce «proposto» e só passa a «revisado» ou «validado» com revisão de especialista registrada (`D-53`), com um destes vereditos: «confere», «confere com ressalva» ou «não confere» (spec-drivers, §6). O registro de revisão ainda não tem campo para a didática da cena: objetivo, público e texto da tela (`DT-26`).\n\nPara cada fonte, o catálogo diz o quanto foi lido: texto completo, tabelas e métodos do texto aberto ou só o resumo. Antes da banca, os artigos lidos só no resumo precisam ser lidos na íntegra ([subsídios, §7](/docs/kb/subsidios/2026-12-28-crf-subsidios-dados-e-simuladores.md)). A varredura de literatura ainda não incluiu SciELO nem LILACS (`DT-27`).",
  "glossario": "Siglas e termos do simulador, definidos só com o que os documentos do repositório sustentam. Cada termo diz de onde vem."
 },
 "fontes_lidas": [
  "docs/DEBITOS-TECNICOS.md",
  "docs/INDICE-DECISOES.md",
  "docs/adrs/ADR-001.md",
  "docs/adrs/ADR-002.md",
  "docs/adrs/ADR-003.md",
  "docs/adrs/ADR-004.md",
  "docs/adrs/ADR-005.md",
  "docs/adrs/ADR-006.md",
  "docs/adrs/ADR-007.md",
  "docs/adrs/ADR-008.md",
  "docs/adrs/ADR-009.md",
  "docs/kb/KB-001-validacao-anatomia-3d.md",
  "docs/kb/KB-002-simulador.md",
  "docs/kb/subsidios/2026-12-28-crf-subsidios-2-covid-demografia-atipicos.md",
  "docs/kb/subsidios/2026-12-28-crf-subsidios-dados-e-simuladores.md",
  "docs/specs/spec-drivers.md",
  "resources/js/simulador/core/drivers/catalogo.ts",
  "resources/js/simulador/core/drivers/dados/crf-drivers-v0.2.json",
  "tools/atlas/textos.mjs"
 ]
});
