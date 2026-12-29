// Os textos fixos do Atlas do CRF: o panorama, as introduções das folhas e o glossário. O resto do Atlas se compila
// dos documentos do repositório (tools/atlas/gerar.mjs). Mudou um texto daqui, rode `npm run atlas`.
//
// Escreva como num documento do repositório: português do Brasil, vírgula decimal, sem travessão de pausa. O
// simulador é material de estudo, treinamento, capacitação e educação continuada, sem uso clínico: nada de
// «diagnóstico», «recomenda», «prescreve» ou «vai melhorar» (o fumaca.mjs confere).
// Links para arquivos: [texto](/caminho/a/partir/da/raiz). IDs como ADR-005, `D-70` e `DT-18` viram links sozinhos.
// Toda definição do glossário diz de onde vem em `fontes`: um ID (D-07, DT-16, ADR-004, KB-002, spec-drivers), um
// caminho do repositório, `driver:<chave>` ou `fonte:<chave>` do catálogo, ou {ref, rotulo}. O gerador recusa
// referência que não existe. Termo sem fonte no repositório fica fora.

const SUB1 = 'docs/kb/subsidios/2026-12-28-crf-subsidios-dados-e-simuladores.md';
const SUB2 = 'docs/kb/subsidios/2026-12-28-crf-subsidios-2-covid-demografia-atipicos.md';
const LUNG = 'resources/js/simulador/core/lung.ts';

export const TEXTOS = {
  titulo: 'Atlas do CRF',
  repositorio: 'https://github.com/kdbnetworks/ventra-crf',
  ramo: 'main',

  panorama: {
    lede: 'Mapa do Ventra CRF, o simulador da reserva funcional respiratória: o que ele é, como o código se ' +
      'organiza, o que foi decidido, o que ficou para depois e de onde vem cada número do modelo. A página é gerada a ' +
      'partir dos documentos do repositório e se atualiza junto com eles.',

    oQueE: [
      'O Ventra CRF é um simulador 3D da reserva funcional respiratória, para estudo, treinamento, capacitação e ' +
        'educação continuada em fisiologia respiratória. Um modelo de um compartimento calcula, a cada passo, volume, ' +
        'fluxo, pressões, gases alveolares e o fechamento das vias aéreas. O tórax em 3D, os gráficos e os números da ' +
        'tela saem desse mesmo cálculo (ADR-002).',
      'Os cenários trocam só parâmetros. A CRF, o volume corrente real, a constante de tempo e a auto-PEEP resultam da ' +
        'equação; nenhum deles é escrito à mão. Desde a ADR-004, os cenários nascem de um caso de referência calculado ' +
        'pela equação de Lessa 2021 (`D-55`, `D-57`). Cada condição aplica o que a literatura mede, com a fonte e o ' +
        'quanto dela foi lido (folha [Drivers](#/drivers)). Onde ainda não há fonte, a falta está registrada como débito.',
      'O conteúdo vem acoplado à função e à didática: cada explicação fica junto do número, do gráfico ou do cenário que ' +
        'ela explica. O simulador não serve para avaliar pacientes nem para orientar condutas clínicas. A tela mostra ' +
        'valores de referência ao lado da fonte, sem conclusão sobre uma pessoa.',
    ].join('\n\n'),

    portasIntro: 'O mesmo repositório publica o simulador em dois lugares (ADR-005).',
    portas: [
      {
        id: 'pages',
        nome: 'Página offline',
        endereco: 'kdbnetworks.github.io/ventra-crf',
        url: 'https://kdbnetworks.github.io/ventra-crf/',
        md: 'Um arquivo HTML só, com o simulador, as fontes e as licenças embutidos. Abre sem rede e sem instalar nada, ' +
          'não pede conta e não guarda dado (`D-70`). O caso de referência é fixo: homem de 30 anos e 1,75 m ou mulher de ' +
          '30 anos e 1,62 m (`D-56`). O GitHub Actions publica a página a cada push no `main` (`D-34`); este Atlas ' +
          'sai junto, em `/atlas/`.',
        debitos: ['DT-14', 'DT-20'],
      },
      {
        id: 'aplicacao',
        nome: 'Aplicação com conta',
        endereco: 'crf.ventra.life',
        // sem link: o endereço ainda não abre, e link quebrado não entra (D-70)
        url: null,
        md: 'A aplicação Laravel, com conta gratuita, login e as sessões de cada pessoa guardadas num banco próprio, num ' +
          'subdomínio do ventra.life (`D-71` a `D-73`). Nela o caso de estudo será configurável, com o resultado de cada ' +
          'equação na tela (`D-56`). Ainda não está no ar. A página offline só ganha o link para ela quando o endereço ' +
          'abrir, porque link quebrado não entra (`D-70`).',
        debitos: ['DT-18', 'DT-19'],
      },
    ],

    modelo: {
      equacoes: ['R·Q = Pmus + PEEP − Prs(V)', 'Prs(V) = PL(V) + Pcw(V)'],
      md: 'Pulmão e caixa torácica funcionam como duas molas em série. O fluxo Q sai do saldo das pressões: a muscular ' +
        '(Pmus) mais a PEEP, menos a retração elástica do sistema (Prs), dividido pela resistência das vias aéreas (R). ' +
        'Prs é a soma da retração do pulmão (PL) com a da caixa (Pcw). A CRF é o volume em que Prs = PEEP, achado por ' +
        'bissecção (`D-07`); as duas curvas de retração estão na `D-08`.',
    },

    camadasIntro: 'O simulador fica em `resources/js/simulador/`, em TypeScript `strict`. As setas só descem: `app` usa ' +
      '`ui`, `render` e `core`. O `core` não importa nada de fora (`D-31`).',
    camadas: [
      {
        id: 'core',
        pasta: 'resources/js/simulador/core',
        md: 'A fisiologia: o compartimento, os gases, o fechamento das vias aéreas e os cenários. Sem three.js; roda no ' +
          'Node, onde os testes travam os números decididos (`D-33`).',
      },
      {
        id: 'drivers',
        pasta: 'resources/js/simulador/core/drivers',
        md: 'Dentro do `core`: o catálogo de drivers, tipado, as equações de referência e o V0cw calculado a partir da ' +
          'CRF de referência (`D-50`, `D-54`).',
      },
      {
        id: 'render',
        pasta: 'resources/js/simulador/render',
        md: 'O tórax em three.js: geometria, estúdio, luz e sombra. Desenha o estado que o `core` calcula e nunca calcula ' +
          'fisiologia (`D-05`).',
      },
      {
        id: 'ui',
        pasta: 'resources/js/simulador/ui',
        md: 'Os cartões em grade (estado, espirograma, gases, mola, cenário, controles, tela e vista, curva P–V), a ' +
          'estação de aparelhos com os laudos e os rótulos (`D-140`–`D-149`). Todo número da tela passa por `fmt()`, ' +
          'com vírgula decimal (`D-22`).',
      },
      {
        id: 'app',
        pasta: 'resources/js/simulador/app',
        md: 'A página: o passo do modelo em tempo real, a câmera por vistas, os níveis de qualidade (`D-20`), o tour ' +
          'automático (`D-23`) e as teclas.',
      },
      {
        id: 'kit',
        pasta: 'resources/js/simulador/kit',
        md: 'As peças do teardown que a página usa, sob licença MIT, e as fontes embutidas (`D-32`).',
      },
    ],

    compilacao: '`tools/atlas/gerar.mjs` lê os documentos de `docs/`, o catálogo de drivers e os textos fixos de ' +
      '`tools/atlas/textos.mjs`, e grava `docs/atlas/dados/`. Nada desta página se edita à mão: para mudar um texto, ' +
      'mude o documento de origem e rode `npm run atlas`. O `npm run atlas:check` confere que todo débito, ADR e ' +
      'driver do repositório está aqui, que os links abrem e que os dados estão em dia; o CI roda essa conferência a ' +
      'cada push.',

    autoria: '**Idealização e desenvolvimento:** Julia Rufino, graduanda em Biomedicina. Projeto independente, com ' +
      'finalidade educativa e informativa na área da saúde. Código sob licença MIT, © 2026 Julia Rufino e KDB ' +
      'Networks ([LICENSE](/LICENSE)). As fontes JetBrains Mono e Inter vêm sob a SIL OFL 1.1 ' +
      '([avisos de terceiros](/THIRD_PARTY_NOTICES.md)).',
  },

  folhas: {
    debitos: 'O livro dos débitos técnicos registra o que se sabe que está torto e ficou para depois, com o modo de ' +
      'falha e a origem de cada um. Número aposentado não volta. Quitado, o débito continua na lista, riscado, com a ' +
      'data e o commit.',
    decisoes: 'As ADRs registram as decisões, numeradas `D-NN`. O estado de cada ADR é o da linha **Status** do ' +
      'próprio arquivo. A faixa de números de cada uma está no [índice de decisões](/docs/INDICE-DECISOES.md), e ' +
      'número aposentado não volta.',
    documentos: 'KB é estado e medição; spec é o que vai ser construído e como; os subsídios comparam o modelo com a ' +
      'literatura e acompanham o catálogo de drivers.',
    drivers: [
      'Um driver é a menor peça que um especialista consegue conferir sozinha: uma equação de referência, o efeito de ' +
        'uma condição ou uma peça do modelo físico (spec-drivers, §1). O catálogo entra como a pesquisa o entregou ' +
        '(`D-51`). Todo driver nasce «proposto» e só passa a «revisado» ou «validado» com revisão de especialista ' +
        'registrada (`D-53`), com um destes vereditos: «confere», «confere com ressalva» ou «não confere» ' +
        '(spec-drivers, §6). O registro de revisão ainda não tem campo para a didática da cena: objetivo, público e ' +
        'texto da tela (`DT-26`).',
      'Para cada fonte, o catálogo diz o quanto foi lido: texto completo, tabelas e métodos do texto aberto ou só o ' +
        'resumo. Antes da banca, os artigos lidos só no resumo precisam ser lidos na íntegra ([subsídios, §7](/' + SUB1 + ')). ' +
        'A varredura de literatura ainda não incluiu SciELO nem LILACS (`DT-27`).',
    ].join('\n\n'),
    glossario: 'Siglas e termos do simulador, definidos só com o que os documentos do repositório sustentam. Cada termo ' +
      'diz de onde vem.',
  },

  // Os rótulos dos cenários do simulador, para a ligação driver de condição → cenário (campo `cenario` do catálogo).
  cenarios: {
    normal: 'Normal',
    supino: 'Decúbito',
    obeso: 'Obesidade',
    gestante: 'Gestante',
    anestesia: 'Anestesia',
    atelectasia: 'Atelectasia',
    dpoc: 'DPOC',
    sdra: 'SDRA',
  },

  glossario: [
    {
      id: 'crf', termo: 'CRF', porExtenso: 'capacidade residual funcional',
      md: 'Volume de gás no pulmão no repouso, na pausa entre a expiração passiva e a inspiração seguinte. No modelo, é o ' +
        'volume em que a pressão de relaxamento do sistema respiratório (Prs) se iguala à PEEP: sem PEEP, o ponto em que ' +
        'a retração do pulmão e a da caixa torácica se anulam. É achada por bissecção (`D-07`). O nome do projeto lê a ' +
        'mesma sigla como reserva funcional respiratória.',
      fontes: ['D-07', 'D-22', 'README.md', LUNG],
      ver: ['prs', 'peep', 'mola-dupla'],
    },
    {
      id: 'cpt', termo: 'CPT', porExtenso: 'capacidade pulmonar total',
      md: 'O maior volume do compartimento (TLC no código), que a manobra de capacidade vital alcança na inspiração ' +
        'máxima (`D-15`). Perto dela o pulmão endurece: a retração do pulmão ganha o termo 25·u¹⁰ (`D-08`).',
      fontes: ['D-08', 'D-15', LUNG],
      ver: ['vr', 'cv', 'pl'],
    },
    {
      id: 'vr', termo: 'VR', porExtenso: 'volume residual',
      md: 'O menor volume do compartimento (RV no código), que a manobra de capacidade vital alcança na expiração máxima ' +
        '(`D-15`). Perto dele a caixa torácica endurece: a retração da caixa ganha o termo −15·(1 − u)¹⁰ (`D-08`).',
      fontes: ['D-08', 'D-15', LUNG],
      ver: ['cpt', 'vre', 'pcw'],
    },
    {
      id: 'vre', termo: 'VRE', porExtenso: 'volume de reserva expiratório',
      md: 'CRF − VR: o volume que ainda sai numa expiração máxima a partir do repouso. Na obesidade é o volume que mais ' +
        'cai, de 74 % para 33 % do previsto entre o IMC de 20 a 24,9 e o IMC de 40 ou mais, enquanto a CPT e o VR quase ' +
        'não mudam (Mehari 2015). Na Tabela 1 de Lessa 2021, as linhas publicadas como «RV» são VRE (`DT-16`).',
      fontes: [LUNG, 'driver:crf_cond_obesidade_por_imc', {ref: SUB2, rotulo: 'Subsídios 2, §3'}, {ref: SUB1, rotulo: 'Subsídios, §6'}],
      ver: ['crf', 'vr'],
    },
    {
      id: 'ci', termo: 'CI', porExtenso: 'capacidade inspiratória',
      md: 'CPT − CRF: o volume que cabe numa inspiração máxima a partir do repouso. Na DPOC, a literatura a mede menor que ' +
        'a prevista (O\'Donnell 2012: de 86 % a 60 % do previsto, conforme a gravidade). No modelo da ADR-002 ela saía ' +
        'maior que a do adulto normal, a divergência mais grave que os subsídios apontaram (ADR-004, §1).',
      fontes: ['ADR-004', 'driver:crf_cond_dpoc', LUNG],
      ver: ['cpt', 'crf'],
    },
    {
      id: 'cv', termo: 'CV', porExtenso: 'capacidade vital',
      md: 'CPT − VR. Na tela, CAP. VITAL é também a manobra que leva o volume até a CPT e depois até o VR, com alvos de ' +
        'pressão logo além dos dois extremos para alcançá-los de fato (`D-15`).',
      fontes: ['D-15', 'README.md', LUNG],
      ver: ['cpt', 'vr'],
    },
    {
      id: 'vt', termo: 'VT', porExtenso: 'volume corrente',
      md: 'O volume de cada respiração. Todo cenário fixa um VT alvo, que um controlador de esforço mantém ajustando a amplitude da ' +
        'pressão muscular, ciclo a ciclo (`D-14`). O VT real é o que a tela mede. Ele só aparece depois de ' +
        'um ciclo medido inteiro; até lá, a tela mostra «—» (`D-18`, `D-19`).',
      fontes: ['D-14', 'D-18', 'D-19'],
      ver: ['pmus', 'tau'],
    },
    {
      id: 'cc', termo: 'CC', porExtenso: 'capacidade de fechamento',
      md: 'Volume abaixo do qual as vias aéreas das bases começam a fechar; a fração fechada cresce até o VR. Sobe com a ' +
        'idade. Quando a CRF fica abaixo da CC, bases fecham em repouso e aparece shunt (cenário atelectasia, `D-10`). ' +
        'Na ADR-002 a fórmula era CC = VR + 0,25 + 0,019·(idade − 20) + CCadd, em litros, sem fonte (`D-11`). A ' +
        '`D-59` a substituiu por uma reta própria de cada caso, CC = CC20 + CCk·(idade − 20) + CCadd, calculada para ' +
        'cruzar a CRF sentado aos 65 anos e a CRF deitado aos 44 (Ruff 1974). O CCadd continua como o deslocamento de ' +
        'cada condição.',
      fontes: ['D-10', 'D-11', 'D-59', 'spec-drivers', 'driver:crf_mod_fechamento'],
      ver: ['crf', 'shunt', 'atelectasia'],
    },
    {
      id: 'v0cw', termo: 'V0cw', porExtenso: 'volume de repouso da caixa torácica',
      md: 'O volume em que a caixa torácica não puxa nem empurra; abaixo dele, a caixa tende a expandir. Na ADR-002, cada ' +
        'cenário trazia um V0cw ajustado à mão para dar uma CRF didática (ADR-004, §1). Desde a ADR-004, ele sai da CRF ' +
        'de referência: V0cw = CRF + Ccw·[PL(CRF) − 15·(1 − u)¹⁰], com u = (CRF − VR)/(CPT − VR) (`D-54`, `D-55`). A conta ' +
        'acerta qualquer CRF entre o VR e a CPT por construção, por isso acertar não valida nada: o que pede fonte são as ' +
        'complacências que entram nela.',
      fontes: ['D-54', 'D-55', LUNG, 'driver:crf_mod_v0cw_derivado'],
      ver: ['ccw', 'pcw', 'crf'],
    },
    {
      id: 'cl', termo: 'CL', porExtenso: 'complacência do pulmão',
      md: 'Em L/cmH₂O. Na faixa linear, a retração do pulmão é PL = (V − VR)/CL (`D-08`): cada cmH₂O de retração ' +
        'corresponde a CL litros acima do VR. Os subsídios registram o valor do simulador (0,20) ao lado de 0,21 em 10 ' +
        'jovens (Behrakis 1983) e de 0,33 ± 0,10 em 208 homens (Galetke 2007), e deixam a escolha para especialista.',
      fontes: ['D-08', {ref: SUB1, rotulo: 'Subsídios, §7'}, 'driver:crf_mod_complacencia_pulmonar', 'fonte:behrakis-1983'],
      ver: ['ccw', 'crs', 'pl'],
    },
    {
      id: 'ccw', termo: 'Ccw', porExtenso: 'complacência da caixa torácica',
      md: 'Em L/cmH₂O. Na faixa linear, a retração da caixa é Pcw = (V − V0cw)/Ccw (`D-08`). Na obesidade, os estudos do ' +
        'catálogo mediram a caixa perto do normal (Behazin 2010, sob anestesia; Suratt 1984, acordados): a caixa é ' +
        'pesada, e quem endurece é o pulmão, por trabalhar em volume baixo (subsídios, §3).',
      fontes: ['D-08', {ref: SUB1, rotulo: 'Subsídios, §3'}, 'driver:crf_cond_obesidade'],
      ver: ['cl', 'crs', 'pcw', 'v0cw'],
    },
    {
      id: 'crs', termo: 'Crs', porExtenso: 'complacência do sistema respiratório',
      md: 'Pulmão e caixa em série: 1/Crs = 1/CL + 1/Ccw. Com CL e Ccw de 0,2 L/cmH₂O, Crs = 0,1 L/cmH₂O (100 mL/cmH₂O). ' +
        'Na SDRA, o catálogo traz a mediana de 0,030 L/cmH₂O em 1.117 pessoas (Panwar 2020).',
      fontes: [LUNG, 'driver:crf_cond_sdra'],
      ver: ['cl', 'ccw', 'tau'],
    },
    {
      id: 'tau', termo: 'τ', porExtenso: 'constante de tempo',
      md: 'τ = R·Crs, em segundos, na faixa linear. Com τ longo, a expiração fica incompleta e a CRF dinâmica fica acima ' +
        'da estática; na DPOC do modelo da ADR-002, τ = 1,6 s (`D-09`). Depois de uma troca de cenário, de uma manobra ' +
        'ou de uma mudança de PEEP, a tela deixa 3τ fora da medida (`D-18`, `D-19`).',
      fontes: ['D-09', 'D-18', 'D-19', LUNG],
      ver: ['r', 'crs', 'auto-peep'],
    },
    {
      id: 'r', termo: 'R', porExtenso: 'resistência das vias aéreas',
      md: 'Em cmH₂O/L/s. Na equação do modelo, R·Q é a queda de pressão que o fluxo Q causa nas vias aéreas: a pressão ' +
        'alveolar é a da boca menos R·Q (`D-07`).',
      fontes: ['D-07', LUNG],
      ver: ['tau'],
    },
    {
      id: 'peep', termo: 'PEEP',
      md: 'No modelo, a pressão na boca: entra somada à pressão muscular na equação (`D-07`), e a CRF passa a ser o ' +
        'volume em que Prs = PEEP. A tela vai de 0 a 15 cmH₂O. A PEEP reabre as bases que fecham em repouso; as ' +
        'unidades já colapsadas continuam fechadas (cenário atelectasia, `D-10`). Brismar 1985 viu PEEP 10 eliminar ou ' +
        'reduzir as densidades da atelectasia. Mudar a PEEP conta como transição, fora da medida do VT (`D-19`).',
      fontes: ['D-07', 'D-10', 'D-19', 'README.md', 'driver:crf_cond_atelectasia'],
      ver: ['auto-peep', 'crf', 'atelectasia'],
    },
    {
      id: 'auto-peep', termo: 'auto-PEEP',
      md: 'A pressão de retração que sobra no fim da expiração quando o volume não volta à CRF antes da inspiração ' +
        'seguinte. O modelo a calcula como Prs no volume do fim da expiração menos a PEEP, só depois de um ciclo ' +
        'medido inteiro (`D-18`). Na DPOC do modelo da ADR-002, ficava em cerca de 0,5 cmH₂O (`D-09`); na DPOC ' +
        'refeita pela ADR-004, dá 0,8 cmH₂O em repouso. Em DPOC grave estável, O\'Donoghue 2002 mediu 2,9 ± 0,6 cmH₂O ' +
        '(média e erro-padrão), e a diferença está registrada no `DT-22`.',
      fontes: ['D-09', 'D-18', 'DT-22', LUNG, 'driver:crf_cond_dpoc'],
      ver: ['peep', 'tau'],
    },
    {
      id: 'pmus', termo: 'Pmus', porExtenso: 'pressão muscular',
      md: 'A única entrada do modelo. Na respiração tranquila, a inspiração é um seno em 40 % do ciclo e a expiração é ' +
        'passiva; um controlador de esforço corrige a amplitude, ciclo a ciclo, para manter o VT alvo (`D-14`).',
      fontes: ['D-14', LUNG],
      ver: ['vt'],
    },
    {
      id: 'pl', termo: 'PL', porExtenso: 'pressão de retração elástica do pulmão',
      md: 'PL = (V − VR)/CL + 25·u¹⁰, com u = (V − VR)/(CPT − VR): linear e endurecendo perto da CPT (`D-08`).',
      fontes: ['D-08', LUNG],
      ver: ['pcw', 'prs', 'cl'],
    },
    {
      id: 'pcw', termo: 'Pcw', porExtenso: 'pressão de relaxamento da caixa torácica',
      md: 'Pcw = (V − V0cw)/Ccw − 15·(1 − u)¹⁰: negativa abaixo do V0cw, quando a caixa tende a expandir, e rígida perto ' +
        'do VR (`D-08`).',
      fontes: ['D-08', LUNG],
      ver: ['pl', 'prs', 'v0cw'],
    },
    {
      id: 'prs', termo: 'Prs', porExtenso: 'pressão de relaxamento do sistema respiratório',
      md: 'Prs = PL + Pcw. É zero na CRF estática, ou igual à PEEP quando há PEEP. No adulto normal da ADR-002, ' +
        'Prs(CPT) ≈ +60 e Prs(VR) ≈ −26 cmH₂O (`D-08`).',
      fontes: ['D-07', 'D-08', LUNG],
      ver: ['pl', 'pcw', 'crf'],
    },
    {
      id: 'ppl', termo: 'Ppl', porExtenso: 'pressão pleural',
      md: 'Ppl = Palv − PL, o mesmo que Pcw − Pmus (`D-16`). A forma −PL só vale sem PEEP e sem fluxo: com PEEP 10 na ' +
        'SDRA, errava por 10 cmH₂O.',
      fontes: ['D-16', LUNG],
      ver: ['pl', 'pcw'],
    },
    {
      id: 'mola-dupla', termo: 'Mola dupla',
      md: 'A imagem do modelo: pulmão e caixa torácica como duas molas em série, cada uma com a sua curva de retração. A ' +
        'CRF é o volume em que as duas se equilibram (`D-07`, `D-08`). Na tela, um painel mostra a curva P-V e a mola ' +
        'dupla.',
      fontes: ['D-07', 'D-08', 'README.md', 'KB-002'],
      ver: ['pl', 'pcw', 'crf'],
    },
    {
      id: 'sao2', termo: 'SaO₂',
      md: 'Saturação de O₂ da hemoglobina. No modelo, mistura o sangue que passa por unidades ventiladas, saturado pela ' +
        'curva de Hill (P50 de 26,8 mmHg) a partir da PAO₂, com o sangue do shunt. O catálogo propõe trocar a curva de ' +
        'Hill pela de Severinghaus 1979, porque a de Hill erra até 3 pontos em PO₂ muito baixa (subsídios, §4).',
      fontes: [LUNG, 'driver:crf_mod_saturacao', {ref: SUB1, rotulo: 'Subsídios, §4'}],
      ver: ['pao2', 'shunt'],
    },
    {
      id: 'pao2', termo: 'PAO₂ e PACO₂',
      md: 'Pressões parciais de O₂ e de CO₂ no gás alveolar: a fração de cada gás vezes a pressão barométrica menos o ' +
        'vapor d\'água. Saem de um balanço de massa: o ar novo só chega depois do espaço morto, o O₂ sai para o sangue e ' +
        'o CO₂ entra. Os reservatórios de O₂ na hemoglobina (~1 L) e de CO₂ no corpo (~40 L equivalentes) dão os tempos ' +
        'da apneia, e por isso não se removem (`D-12`).',
      fontes: ['D-12', LUNG],
      ver: ['espaco-morto', 'sao2', 'apneia'],
    },
    {
      id: 'espaco-morto', termo: 'Espaço morto anatômico',
      md: 'O volume das vias aéreas que o ar novo atravessa antes de chegar aos alvéolos. No modelo, 150 mL (`D-12`): o ' +
        'gás alveolar só se renova com o que passa disso.',
      fontes: ['D-12', LUNG],
      ver: ['pao2'],
    },
    {
      id: 'shunt', termo: 'Shunt',
      md: 'No modelo, a fração do sangue que conta como vinda de unidades fechadas há tempo bastante para o sangue ter ' +
        'esgotado o O₂ delas: shunt = 0,03 + 0,45·trapped. A fração trapped segue a das bases fechadas com atraso, τ de ' +
        '40 s ao fechar (uma unidade fechada ainda tem gás) e de 3 s ao reabrir (`D-13`). Por isso uma capacidade vital ' +
        'quase não mexe na SaO₂.',
      fontes: ['D-13', 'README.md', LUNG],
      ver: ['cc', 'sao2', 'atelectasia'],
    },
    {
      id: 'laplace', termo: 'Lei de Laplace',
      md: 'A pressão para manter uma bolha de raio r com tensão T é P = 2T/r. Sem surfactante, o alvéolo pequeno exige ' +
        'mais pressão que o grande e colapsa para dentro dele (`D-17`). A vista ALVÉOLO mostra um ácino ampliado com ' +
        'dois alvéolos de Laplace.',
      fontes: ['D-17', 'README.md', LUNG],
      ver: ['surfactante'],
    },
    {
      id: 'surfactante', termo: 'Surfactante',
      md: 'Baixa a tensão da interface alveolar quando o alvéolo encolhe. No modelo, a tensão é 2 + 28·r² mN/m com ' +
        'surfactante (r relativo ao raio máximo) e 70 mN/m sem ele (`D-17`); o controle SURFACTANTE liga e desliga essa ' +
        'instabilidade. O catálogo traz 29,7 mN/m na CPT (Schürch 1978) e cerca de 1 mN/m a 40 % da CPT na deflação, ' +
        'com histerese (Bachofen 1987).',
      fontes: ['D-17', 'README.md', 'driver:crf_mod_surfactante'],
      ver: ['laplace'],
    },
    {
      id: 'atelectasia', termo: 'Atelectasia',
      md: 'Unidades do pulmão sem ar. No cenário do simulador, deitado, parte das unidades já está colapsada e outras ' +
        'bases fecham em repouso, porque a CRF fica abaixo da CC; aparece shunt. A PEEP reabre as que fecham e não as ' +
        'colapsadas (`D-10`). As proporções vêm de uma tomografia de tórax, sem dado de paciente no repositório. Um ' +
        'compartimento não mostra o lado nem a região do colapso (`DT-11`).',
      fontes: ['D-10', 'DT-11', 'README.md', 'driver:crf_cond_atelectasia'],
      ver: ['cc', 'shunt', 'peep'],
    },
    {
      id: 'apneia', termo: 'Apneia',
      md: 'Na ADR-002, a apneia em ar levava a SaO₂ a 90 % em cerca de 40 s e, depois de pré-oxigenação, em cerca de 8 min ' +
        '(`D-12`). Com os volumes de referência, o tempo com pré-oxigenação vai a 669 s no homem e a 497 s na mulher, ' +
        'contra 364 ± 24 s medidos por Jense 1991. Por isso a apneia saiu da tela até o tempo conferir com o medido; o ' +
        'código e os testes dela continuam no modelo (`D-60`, `DT-17`).',
      fontes: ['D-12', 'D-60', 'DT-17', 'driver:crf_mod_apneia_preox'],
      ver: ['preox', 'pao2', 'sao2'],
    },
    {
      id: 'preox', termo: 'Pré-oxigenação',
      md: 'Respirar O₂ a 100 % antes da apneia. O modelo parte de uma pré-oxigenação perfeita, com PAO₂ de cerca de ' +
        '665 mmHg, uma explicação possível para a apneia mais longa que a da literatura, ainda não testada (`DT-17`; ' +
        'subsídios, §4).',
      fontes: ['DT-17', 'ADR-004', {ref: SUB1, rotulo: 'Subsídios, §4'}],
      ver: ['apneia'],
    },
    {
      id: 'driver', termo: 'Driver',
      md: 'A menor peça que um especialista consegue conferir sozinha: uma equação de referência, o efeito de uma ' +
        'condição ou uma peça do modelo físico. Cada driver diz de onde vem, para quem vale, o que entra e o que sai ' +
        '(spec-drivers, §1). Os três tipos são referência, condição e modelo (§2).',
      fontes: ['spec-drivers', 'ADR-004'],
      ver: ['status-driver', 'eq-ref'],
    },
    {
      id: 'status-driver', termo: 'Status de um driver',
      md: 'Proposto, revisado ou validado. Todo driver nasce proposto e só muda com revisão de especialista registrada ' +
        '(`D-53`). Uma revisão leva a revisado; quantas revisões, e de quem, levam a validado é decisão a tomar ' +
        '(spec-drivers, §6).',
      fontes: ['D-53', 'spec-drivers'],
      ver: ['driver'],
    },
    {
      id: 'eq-ref', termo: 'Equação de referência',
      md: 'Calcula o valor esperado de um volume a partir de sexo, idade e altura, e do peso quando a equação o usa, para ' +
        'a população em que foi medida. Fora da faixa de idade, altura ou IMC, ela não extrapola e diz o motivo; com ' +
        'mais de uma equação para a mesma grandeza, a tela mostra todas lado a lado, sem eleger uma (`D-52`).',
      fontes: ['D-52', 'spec-drivers'],
      ver: ['pct-previsto', 'r2', 'caso'],
    },
    {
      id: 'pct-previsto', termo: '% do previsto',
      md: 'Um valor dividido pelo que a equação de referência dá para a mesma pessoa. «31 % do previsto», na SDRA, se ' +
        'aplica à equação de referência, e não ao cenário normal do simulador (subsídios, §6).',
      fontes: [{ref: SUB1, rotulo: 'Subsídios, §6'}, 'driver:crf_cond_sdra'],
      ver: ['eq-ref'],
    },
    {
      id: 'r2', termo: 'R²',
      md: 'A fração da variação que a equação de referência explica. Abaixo de 0,30, a tela mostra o aviso «esta equação ' +
        'explica só N % da variação» (`D-52`). As equações de CRF da Lessa 2021 têm R² de 0,17 e 0,18.',
      fontes: ['D-52', 'driver:crf_ref_lessa_2021'],
      ver: ['eq-ref'],
    },
    {
      id: 'caso', termo: 'Caso de estudo',
      md: 'A pessoa definida para a qual as equações calculam os volumes: sexo, idade, altura e, quando a equação pede, ' +
        'peso. Nunca é uma pessoa real identificada; casos de estudo são fictícios ou de livro (`D-37`; spec-drivers, §3).',
      fontes: ['D-37', 'spec-drivers'],
      ver: ['eq-ref'],
    },
    {
      id: 'adr', termo: 'ADR',
      md: 'Registro de decisão. Cada ADR traz a tese, as decisões numeradas `D-NN` e os débitos que nascem dela; o estado ' +
        'fica na linha Status do cabeçalho.',
      fontes: ['docs/README.md', 'docs/INDICE-DECISOES.md'],
      ver: ['d-nn', 'dt'],
    },
    {
      id: 'd-nn', termo: 'D-NN',
      md: 'O número de uma decisão. A faixa de cada ADR fica no índice de decisões; os números não precisam ser ' +
        'seguidos e nunca se reutilizam.',
      fontes: ['docs/INDICE-DECISOES.md'],
      ver: ['adr'],
    },
    {
      id: 'kb', termo: 'KB',
      md: 'Documento de estado e medição: o que existe e o que foi medido.',
      fontes: ['docs/README.md'],
      ver: ['spec', 'adr'],
    },
    {
      id: 'spec', termo: 'Spec', porExtenso: 'especificação',
      md: 'O que vai ser construído e como.',
      fontes: ['docs/README.md', 'spec-drivers'],
      ver: ['kb'],
    },
    {
      id: 'dt', termo: 'DT', porExtenso: 'débito técnico',
      md: 'O que se sabe que está torto e se decidiu não consertar agora, com o modo de falha e a origem. Número ' +
        'aposentado não volta; quitado, a linha fica riscada, com a data e o commit.',
      fontes: ['docs/DEBITOS-TECNICOS.md', 'docs/README.md'],
      ver: ['adr'],
    },
  ],
};
