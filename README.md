# Reserva Funcional Respiratória — simulador interativo

**Abrir no navegador: https://kdbnetworks.github.io/ventra-crf/**

Uma página única que funciona sem rede (~800 KB): abra pelo link acima, ou salve a página e abra o arquivo no
navegador, sem instalar nada. Nasceu com o [teardown](https://github.com/elvarofficial/teardown) (three.js, console
de painéis e tour automático) e hoje é TypeScript dentro de uma aplicação Laravel.

É material de estudo de fisiologia respiratória: não serve para avaliar pacientes nem para orientar condutas clínicas.

## O que a página faz

Um único modelo move tudo: o tórax 3D, os gráficos e os números saem da mesma equação de um compartimento,

    R·Q = Pmus + PEEP − Prs(V)        Prs(V) = PL(V) + Pcw(V)

- **Mola dupla**: PL é a retração do pulmão, Pcw a da caixa torácica. A CRF é o volume em que Prs = PEEP (bissecção).
- **Caso de referência**: homem de 30 anos e 1,75 m ou mulher de 30 anos e 1,62 m, sentados. CPT, VR e CRF vêm da
  equação de Lessa 2021; cada cenário aplica sobre eles o que a literatura mede ([ADR-004](docs/adrs/ADR-004.md)).
- **Cenários** (só mudam parâmetros; a CRF, o VT real, τ e a auto-PEEP saem da equação): normal sentado, decúbito,
  obesidade, gestante, anestesia, atelectasia, DPOC, SDRA. A atelectasia (deitado) junta unidades já sem ar com bases que fecham
  em repouso: a CRF fica abaixo da capacidade de fechamento e aparece shunt; PEEP reabre o que fecha, não o que já
  colapsou. As proporções vêm de uma TC de tórax, sem nenhum dado de paciente.
- **Controles**: homem ou mulher, capacidade vital (manobra até a CPT e o VR), pré-O₂ 100 %, surfactante (liga/desliga a instabilidade de Laplace no ácino), PEEP 0–15 cmH₂O, idade 20–80 (move a capacidade de
  fechamento).
- **Gases**: PAO₂/PACO₂ por balanço de massa alveolar com espaço morto de 150 mL; reservatório de O₂ na hemoglobina
  (~1 L) e de CO₂ corporal (~40 L equivalentes); shunt pela fração de bases fechadas (CRF < CC) há tempo bastante
  para o sangue esgotar o O₂ delas (~40 s); reabrir devolve a ventilação em segundos.
- **Vistas**: geral, frente, lado, árvore (vidro), diafragma, alvéolo (ácino ampliado com dois alvéolos de Laplace).
- **Exibição**: rótulos com guias, vidro, corte coronal, costelas, órbita.
- **Tour automático** de 116 s com cursor. Um clique no 3D, num botão ou num controle assume o controle, e 25 s
  parados o devolvem ao tour.
- **Cartões em grade**: oito cartões de vidro que se arrastam, mudam de tamanho e se dobram, com três arranjos
  prontos (ESTUDO, AULA e BEIRA DO LEITO) e um botão que volta ao arranjo pronto. A curva pressão-volume fica numa
  barra embaixo, e a pleura com a mola dupla num cartão próprio. O seletor A, A+ e A++ aumenta o texto da página.
- **Estação de aparelhos**: uma barra à direita, recolhida na borda, com uma aba por aparelho: ventilador, balão
  esofágico, monitor, gasometria, espirometria e pletismografia, com laudo de laboratório, e o que só o modelo
  mostra. Cada aba mostra o que aquele aparelho mede; o que ele não mede fica vazio, com o motivo. Ela abre pela
  faixa, pelo botão APARELHOS ou pela tecla P; `?aparelhos` na URL abre a página com ela aberta. O botão COPIAR copia
  os aparelhos e todos os parâmetros do quadro para colar numa planilha. Ler não assume o tour.

Teclas: 1–6 vistas · N normal · T atelectasia · D DPOC · H homem · M mulher · V cap. vital · O pré-O₂ · S surfactante ·
R rótulos · G vidro · C corte · K costelas · B órbita · P aparelhos.
A qualidade se ajusta sozinha pelo custo medido de cada quadro. `?q=0`, `?q=1` ou `?q=2` na URL fixa um nível
(0 é o mais alto) e desliga o ajuste.

## Valores

Os volumes do caso normal são os de Lessa 2021 para a pessoa sentada; as condições vêm do catálogo de subsídios, com a
fonte de cada número na [ADR-004](docs/adrs/ADR-004.md). Onde não há fonte, o número está marcado como tal e tem
débito aberto. A mecânica, os gases e os tempos seguem didáticos (West, Nunn, Lumb). A apneia saiu da tela até o
tempo de dessaturação conferir com o medido (`DT-17`).

## Desenvolver

Precisa de PHP 8.4 com Composer (o [Laravel Herd](https://herd.laravel.com) traz os dois) e de Node 24 ou mais novo.

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
composer run dev
```

O `composer run dev` sobe o Laravel e o Vite juntos; o simulador fica na raiz da aplicação (`/`). Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run check` | verifica os tipos (TypeScript em modo `strict`) e roda os testes do modelo (Vitest) |
| `php artisan test` | testes da aplicação Laravel |
| `npm run build:offline` | gera a página offline num arquivo só em `dist/offline/index.html`, com fontes e licenças embutidas |
| `npm run build` | build dos assets da aplicação Laravel |

A cada push, o GitHub Actions roda os tipos, os testes e o build; no `main`, publica a página offline no GitHub
Pages.

O simulador fica em `resources/js/simulador/`, em camadas: `core/` (a fisiologia, sem three.js, testada no Node),
`render/` (o tórax em three.js), `ui/` (o console), `app/` (a página: tour, qualidade, eventos) e `kit/` (peças
vindas do teardown). As setas só descem: o `core` não importa nada de fora. Números na tela passam por `fmt()`
(vírgula decimal, sinal de menos tipográfico).

## Documentação

Está em [`docs/`](docs/README.md), no padrão da casa: **ADR** é decisão, **KB** é estado e medição, **spec** é o
que vai ser construído e **DT** é débito registrado. Antes de mexer no modelo, leia o
[KB-002](docs/kb/KB-002-simulador.md) e as ADRs [002](docs/adrs/ADR-002.md) e [004](docs/adrs/ADR-004.md): cada
número do modelo tem teste, e mudar um deles pede ADR nova.

O **Atlas do CRF** ([`docs/atlas/`](docs/atlas/index.html), no ar em https://kdbnetworks.github.io/ventra-crf/atlas/)
reúne numa página o panorama, os débitos, as decisões, os documentos, os drivers com as fontes e o glossário. Abre
direto no navegador, sem build. `npm run atlas` o compila a partir dos documentos, e `npm run atlas:check` confere
que está em dia; o CI roda a conferência a cada push.

## Autoria e créditos

**Idealização e desenvolvimento:** Julia Rufino  
**Formação acadêmica:** Graduanda em Biomedicina.

Projeto independente desenvolvido com finalidade educativa e informativa na área da saúde.

© 2026 Julia Rufino e KDB Networks. Código sob licença MIT.

## Licença

MIT © 2026 Julia Rufino e KDB Networks ([LICENSE](LICENSE)). A página embute three.js, o decodificador do
meshoptimizer e o kit do teardown (MIT), as fontes JetBrains Mono e Inter (SIL OFL 1.1) e o tórax anatômico montado
com modelos do BodyParts3D e do Human Reference Atlas (CC BY 4.0), os mesmos do protótipo. Os avisos estão em
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e no fim do próprio HTML.
