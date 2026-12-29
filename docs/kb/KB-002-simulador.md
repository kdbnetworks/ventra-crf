# KB-002 — O simulador: o que existe, o que foi medido e como revisar

> **Natureza.** Estado do simulador da reserva funcional respiratória. Substitui o antigo `HANDOFF.md`
> (último commit dele: `cd6bac0`): as decisões de modelo foram para a [ADR-002](../adrs/ADR-002.md), as
> pendências para o [livro de débitos](../DEBITOS-TECNICOS.md), e o resto está aqui. A validação da anatomia
> 3D real é o [KB-001](KB-001-validacao-anatomia-3d.md).
>
> **Aberto em:** 2026-12-28. **Base do código:** `cd6bac0`, antes da mudança para a estrutura nova.

---

## §1 · O que existe

A estrutura de pastas abaixo é a da plataforma no padrão da casa (ADR-003). Antes dela, o código ficava em
`src/pulmao-live/` e o build passava pelo teardown, ao lado deste repositório.

| Onde | O que é |
| --- | --- |
| `resources/js/simulador/core/lung.ts` | **O modelo.** Sem three.js. Um compartimento: `R·Q = Pmus + PEEP − Prs(V)`, `Prs = PL + Pcw`. CRF por bissecção de `Prs(V) = PEEP`. Cenários como parâmetros. Gases alveolares (balanço de massa, espaço morto 150 mL, reservatório de O₂ na Hb ~1 L, reservatório corporal de CO₂ ~40 L eq.). Capacidade de fechamento `CC = CC20 + CCk·(idade − 20) + CCadd`, com a reta de cada caso em `cenarios.ts` (`D-59`). `createLung(tabela, cenário)` recebe a tabela do caso; `setTabela()` troca de caso. Laplace e tensão com e sem surfactante. Controlador de esforço (`ampK`) que mantém o VT alvo. |
| `resources/js/simulador/core/lung.test.ts` | Testes do modelo (Vitest), com os números de conferência da §2, nos cenários do homem de referência. |
| `resources/js/simulador/core/cenarios.ts` | **Os cenários** ([ADR-004](../adrs/ADR-004.md), `D-55`–`D-62`). Os dois casos da página (homem 30 anos e 1,75 m; mulher 30 anos e 1,62 m), os volumes de Lessa 2021, a reta da capacidade de fechamento (65 anos sentado, 44 deitado) e `cenariosDoCaso()`, que monta os oito cenários com o V0cw calculado. O comentário de cada cenário diz a fonte de cada número ou «sem fonte». `cenarios.test.ts` confere as regras. |
| `resources/js/simulador/core/drivers/` | **Os drivers** ([ADR-004](../adrs/ADR-004.md)). O catálogo de subsídios (`dados/crf-drivers-v0.2.json`), tipado; as equações de referência (Lessa, Neder, DALFUMAT, Ibáñez; o GLI aparece sem calcular) com faixa, R² e motivo quando não se aplicam; o V0cw derivado da CRF de referência. Testados; a página usa a Lessa e o V0cw por meio de `cenarios.ts`. |
| `resources/js/simulador/render/torax.ts` | **O tórax anatômico** ([ADR-006](../adrs/ADR-006.md)). Carrega `modelos/torax.glb` (meshopt), troca os materiais por categoria e move o esqueleto pela fração da CPT (`D-93`): costelas em alça de balde e de bomba, esterno pelas pontas das costelas 1 a 7, cúpula do diafragma (`D-94`). O pulmão acinzenta, de baixo para cima, a fração do volume que o modelo dá como fechada (`D-95`). A árvore intrapulmonar aparece no vidro e no corte. Agrupa as peças em sete órgãos, que se isolam ou se ocultam ([ADR-007](../adrs/ADR-007.md) `D-113`), e o coração pulsa com a sístole do ECG (`D-114`). |
| `resources/js/simulador/render/modelos/torax.glb` | O GLB da página: 52 peças, 27 ossos, 253 mil triângulos, 3,72 MB. Gerado por `tools/anatomia/`; os pontos dos rótulos e o volume por altura vêm nos extras da cena. |
| `resources/js/simulador/render/acino.ts`, `estado.ts` | O ácino ampliado em `x = 1,6 m` ([ADR-007](../adrs/ADR-007.md) `D-115` e `D-116`): o par de Laplace, o saco alveolar em espuma, com a rede capilar e o corte, e os três colaterais. `estado.ts` tem a paleta, os órgãos e o estado do corpo que o tórax e o ácino leem. |
| `resources/js/simulador/render/torax.test.ts` | O contrato do GLB (nomes, ossos, peças com pele, rótulos, volume por altura), a pose e a junção das cartilagens na CPT e no VR (`DT-02`). |
| `resources/js/simulador/render/stage.ts` | Estúdio: fundo pêssego, chão com grelha, sombras VSM (4096, 2048 ou 1024 pelo nível), ambiente PMREM, MSAA do canvas, sem pós-processamento (`D-96`). Espera o tórax carregar. `pick()` diz o órgão sob um ponto, num quadro de 1×1 pixel com uma cor por órgão. Leva cerca de 2 ms. Adaptado do `cessna-shared/stage.js` do teardown (MIT). |
| `tools/anatomia/` | O pipeline da página: `montar-torax.mjs <fontes> <glb>` monta o tórax do BodyParts3D e do HRA, com ossos, pesos, rótulos e volume por altura, e grava `relatorio.json`. Dependências próprias, com versões fixas; as fontes ficam fora do git, em `tools/anatomia/fontes/`. |
| `resources/js/simulador/ui/console.ts` | Os cartões em grade ([ADR-009](../adrs/ADR-009.md) `D-140`–`D-143`): a barra de cima com ARRANJO, TEXTO, APARELHOS e a logo; os oito cartões de vidro (estado e coluna de volumes, espirograma de 20 s, gases, pleura e mola dupla, cenário, controles, tela e vista com o órgão escolhido, curva P–V), com arrasto, redimensionamento e dobra; o seletor de texto (`D-147`); o enquadramento do palco, os rótulos na borda dele e as notas (`D-149`); o cursor do tour e o rodapé. As cores de texto seguem a [ADR-008](../adrs/ADR-008.md) `D-130`. |
| `resources/js/simulador/ui/grade.ts` | A grade de 24 × 20, os três arranjos prontos com a estação fechada e aberta, os tamanhos mínimos, a largura da estação e o palco do 3D (`D-140`, `D-141`, `D-149`). Pura; `grade.test.ts` confere os arranjos, as caixas, o palco e a validação do arranjo guardado. |
| `resources/js/simulador/ui/estacao.ts` | A estação de aparelhos (`D-144`, `D-145`, `D-148`): a faixa recolhida, as sete abas, as telas com curvas que varrem, os laudos de espirometria e pletismografia com os dois gráficos, o monitor com o ECG e a FC, o COPIAR. |
| `resources/js/simulador/ui/aparelhos.ts` | O que cada aparelho lê do quadro, o leitor que guarda a última capacidade vital completa e o ΔPes do último ciclo, os laudos e as linhas do COPIAR. Puro; `aparelhos.test.ts` confere que a CVL da manobra é a CV do modelo e que as linhas do COPIAR não mudam entre casos e cenários. |
| `resources/js/simulador/ui/tabela.ts` | As 49 linhas do quadro em sete grupos, com a origem de cada uma ([ADR-008](../adrs/ADR-008.md) `D-133`). A barra lateral saiu na ADR-009; `linhas()` e `comoTexto()` ficaram para o segundo bloco do COPIAR. `tabela.test.ts` confere que as linhas são as mesmas em todo caso, cenário e manobra. |
| `resources/js/simulador/ui/ecg.ts` | O ECG ilustrativo (`D-114`, `DT-31`): P, QRS e T somados de gaussianas, o QT pela FC e a sístole; `pulso()` dá a onda da pletismografia de pulso do monitor (`D-148`). `ecg.test.ts` confere o período, o pico do R e os limites da sístole de 40 a 180 bpm. |
| `resources/js/simulador/app/live.ts` | A página: integra o modelo em tempo real (`L.step(dt, cmd)`), ocupa a janela inteira (`fit()`), câmera pela tela e pela vista com órbita e zoom, a escolha de órgão por clique, tiers de qualidade (`?q=0..2`), tour automático de 116 s (`SCRIPT`), retomada após 25 s sem mexer, teclas, `window.LIVE` para automação. |
| `resources/js/simulador/main.ts` | Entrada: `runLive()`. |
| `resources/js/simulador/kit/` | As peças do kit do teardown que a página usa, trazidas para cá com a licença MIT: `warm.ts` (aquecimento dos shaders), o `rng` do `util.ts` e, em `base.css`, o trecho do `style.css` que a página usa. `fonts.ts` embute o subconjunto latino da JetBrains Mono e da Inter. |
| `dist/offline/index.html` | A página única e offline, gerada por `npm run build:offline` (Vite, arquivo único). É o que o GitHub Pages publica, por um fluxo do GitHub Actions. |
| `tools/shot.mjs` | Revisão por quadros: abre a página no Chrome via Playwright, executa passos e tira capturas (§3). |
| `deploy/deploy.sh` | O deploy em crf.ventra.life, no molde do Insights; pasta e dono do site vêm do ambiente ([ADR-005](../adrs/ADR-005.md)). Ainda não rodou no servidor. |
| `tools/tabela-cenarios.ts` | A tabela dos oito cenários nos dois casos (CPT, VR, CRF, CI, VRE, Crs, V0cw, capacidade de fechamento e os tempos da apneia fora da tela), em Markdown. `node tools/tabela-cenarios.ts`. |
| `docs/atlas/`, `tools/atlas/` | O Atlas do CRF: página estática (abre por `file://`) com panorama, débitos, decisões, documentos, drivers e glossário. `gerar.mjs` compila `docs/atlas/dados/` dos documentos e do catálogo; `textos.mjs` guarda os textos fixos; `fumaca.mjs` confere que nada ficou de fora, que os links resolvem e que os dados estão em dia. Sai no Pages em `/atlas/`. |
| `LICENSE`, `THIRD_PARTY_NOTICES.md` | MIT © 2026 Julia Rufino e KDB Networks; avisos do teardown, do three.js, do meshoptimizer, das fontes e dos modelos anatômicos da página e do protótipo. |

Na raiz fica a aplicação Laravel 13; a rota `/` serve o simulador pelo Vite.

## §2 · Revisões e medições

### 08/11/2026 · quadros em renderizador de software

Vistos em capturas: geral, frente, lado, árvore (vidro), diafragma, alvéolo (com e sem surfactante), corte na
SDRA com PEEP, apneia pré-oxigenada. Tudo desenha, e os números batem com o modelo.

### 08–09/11/2026 · GPU real

Aberto no navegador do app (NVIDIA GeForce MX350, ANGLE D3D11), servido por `python -m http.server` (o
navegador do app não abre `file://`). O tour inteiro rodava: os 31 passos de então disparavam na ordem, voltava
ao início aos 103 s, o clique assumia e 25 s parados devolviam (recomeçando no normal). Sem erros no console.

Custo por quadro com a GPU sincronizada (leitura de um pixel do framebuffer padrão):

| tier | 1200×675 (notebook 1366×768) | 1680×945 (monitor 1080p) |
| --- | --- | --- |
| 0 (GTAO, MSAA 8, sombra 4096) | 35 ms | 43 ms |
| 1 | 10 ms | 14 ms |
| 2 | 7 ms | 9 ms |

O fps em tempo real não foi medido: o painel do navegador do app ficou oculto e limitava a página a 1, 30 ou
60 fps (`DT-12`). O custo medido varia com o estado da máquina: em 09/11 a mesma MX350, na tomada e na mesma
resolução, deu tier 1 em 19 ms e tier 2 em 15 ms, uns 40 % acima da véspera. Por isso a qualidade é medida na
hora (`D-20`). Em 28/12, na mesma máquina, o tier 1 deu 14,5 ms (KB-001 §4).

Corrigido em 09/11: o rótulo da pleura com PEEP (`D-16`), o VT real e a auto-PEEP depois de trocas e manobras
(`D-18`), a queda de SaO₂ na capacidade vital (`D-13`), a escolha de qualidade (`D-20`) e a língua da tela
(`D-22`; de passagem, o botão ALVÉOLO, que saía 8 px do painel VISTAS, passou a caber na 2ª linha). O estado
original é o primeiro commit do repositório (`179b9ff`).

Conferido no Node em 09/11, antes e depois das correções, sem mudança: as CRF dos sete cenários de então; apneia
em ar, SaO₂ 90 % aos 38 s; pré-oxigenada, 8,2 min; PACO₂ +3,4 a 3,5 mmHg/min depois do salto dos primeiros
~10 s. SaO₂ de equilíbrio igual, exceto na SDRA (91,2 → 91,9 %).

### 16/11/2026 · atelectasia no modelo e no tour

Conferido no Node depois de acrescentar a atelectasia: as CRF dos sete cenários anteriores não mudaram (normal
2,38 … SDRA 1,42). Revisado por quadros (SwiftShader, tier 1): botões em três linhas, «ATELECTASIA · DEITADO ·
V 1,84 L», CC acima da CRF, bases acinzentadas, SaO₂ 93,8 %, fechadas 31 %; com PEEP 10, «BASES ABERTAS · CRF
2,63 > CC 2,34» e SaO₂ 96,8 %.

Tour revisado por quadros depois de pôr a atelectasia nele: Chrome headless com `--use-angle=d3d11` (usa a GPU,
ali uma Intel UHD) e `requestAnimationFrame` trocado por um passo fixo de 0,1 s, parando nos instantes pedidos.
Anda a ~70 quadros/s; com SwiftShader, os trechos com vidro levam segundos por quadro e o tour não passa dos
10 s. Vistos: o cursor sobre ATELECTASIA no clique (47,25 s); «BASES 30 % FECHADAS · SHUNT 15 %» com VT «—»
(49,6 s); o arrasto da PEEP (50,8 s); «BASES ABERTAS · CRF 2,63 > CC 2,34», VT real 0,44 L, SaO₂ 95,8 %,
fechadas 1 % (56 s); SDRA com PEEP 10, VT 0,40 L e 19 % fechadas (77,5 s); o cursor sobre CORTE no clique
(79,6 s); a volta ao início em NORMAL (116,5 s). As CRF dos oito cenários não mudaram com a regra da PEEP
(`D-19`). O cursor está sobre o botão em todos os 31 cliques de botão do tour (conferido no Node com a mesma
conta do `cursorAt`).

### 28/12/2026 · cenários pela referência, homem e mulher, sem apneia na tela

Conferido no Node (`node tools/tabela-cenarios.ts`, tabelas na [ADR-004](../adrs/ADR-004.md) §3): no homem, a CRF
dos oito cenários vai de 3,32 L (normal) a 5,45 L (DPOC) e 1,42 L (SDRA). A capacidade de fechamento cruza a CRF
aos 65 anos sentado e aos 44 deitado, nos dois casos. A DPOC fica com CI 2,26 L, menor que a do normal. Em
repouso, a atelectasia tem 29 % das unidades fechadas no homem e 39 % na mulher; com PEEP 10, nenhuma.

Revisado no navegador, a 1600×900, na página offline:
- os oito cenários nos dois casos;
- as notas, que ocupam quatro linhas no painel 08;
- o rodapé, com a autoria centrada no vão (80 e 93 px antes do ajuste para 955 px);
- o tour inteiro, com MULHER aos 99 s e HOMEM aos 104,5 s, sob pré-O₂.

A troca de caso faz o volume saltar junto com a CRF (3,33 → 2,41 L), com a PaCO₂ em 37,5 mmHg e o VT real em
0,48 L depois de assentar. O console não registrou erro.

### 28/12/2026 · a anatomia real na página (ADR-006)

Na worktree `anatomia-real`, a partir do `d83e8a9`. A mesma MX350, no navegador do app, com o painel oculto (a
página rodava a cerca de 15 quadros por segundo; o custo de cada quadro se mede igual).

- **Tamanho.** O HTML offline passou de 846 kB para 5,74 MB; o GLB tem 3,55 MB. A página carregou em 0,5 s,
  servida localmente.
- **Testes.** `render/torax.test.ts` lê o GLB no Node. Na junção das cartilagens, o maior afastamento foi de
  0,02 mm na CPT e no VR. Um controle rígido solta 1,97 mm.
- **Quadros, a 1600×900.** O tour inteiro, sem erro no console. Os oito cenários nos dois casos: a pose ficou
  entre −0,65 e +3,02 L do repouso (o limite é −2,2 a +3,6). A capacidade vital de frente e de lado, na CRF e na
  CPT. O vidro com a árvore, o corte na SDRA, o alvéolo, a atelectasia com as bases em cinza (23 % fechadas) e a
  órbita.
- **Ajustes da revisão.** O rodapé encurtou, porque encostava na autoria. O diafragma passou a mover só a
  cúpula. Ele e o coração ficam translúcidos no vidro. O cinza segue a fração do volume, e não mais a da altura.
  Detalhes na [ADR-006](../adrs/ADR-006.md) §8.
- **Correções do preview.** O coração ficou rígido e desce com o centro tendíneo. Os pulmões não atravessam
  mais o diafragma: o teste mede 0 mm na CPT e no VR, com limite de 3 mm. Os textos do console não saem dos
  painéis nem se sobrepõem, nos 16 cenários, na capacidade vital, no alvéolo e com PEEP 15. Com os pulmões sem
  simplificar, o GLB foi para 3,72 MB e o HTML para 5,98 MB. Detalhes na [ADR-006](../adrs/ADR-006.md) §9.

Custo por quadro com a GPU sincronizada (KB-001 §4), tela de 1600×900 com DPR 1,25 (canvas de 2000×1125 nos
níveis 0 e 1). A página nova, com o tour parado e os níveis alternados na mesma carga (quatro amostras de 2,5 s
por nível):

| nível | configuração | mediana |
| --- | --- | --- |
| 0 | sombra 4096, canvas 2000×1125 | 27 a 34 ms |
| 1 | sombra 2048, canvas 2000×1125 | 13 a 16 ms |
| 2 | sombra 1024, canvas 1600×900 | 10 a 11 ms |

Contra o `main`, carga a carga, com o tour rodando (duas rodadas, mediana de 4 s): nível 0, 24 e 40 ms contra 50 e
54 ms; nível 1, 13 e 15 ms contra 15 e 17 ms; nível 2, 15 e 12 ms contra 9 e 17 ms. A variação entre cargas é da
mesma ordem que a diferença entre as páginas. No nível 0, a página nova custa cerca de metade. Os fatores de
subida passaram a `UP_RATIO = [0, 2,1, 1,4]`.

### 28/12/2026 · contraste, tabela ao vivo e tamanho do texto (ADR-008)

No navegador do app, com a página offline gerada.

- **Contraste.** O cinza das legendas passou de 3,0:1 para 6,4:1 contra o painel e de 2,6:1 para 5,5:1 contra o
  fundo. A tabela de cores está na [ADR-008](../adrs/ADR-008.md) `D-130`.
- **Varredura do DOM.** Em 1024×768, 1280×720, 1366×768, 1440×900, 1600×900, 1920×1080 e 2560×1080, com a tabela
  recolhida e aberta nos três tamanhos: nenhum texto encosta em outro, sai da janela ou fica sob a tabela, e nenhuma
  célula da tabela transborda.
- **Letra maior no console.** Medida para decidir a `D-134`: com 10 % a mais, 56 colisões de texto em 1600×900;
  com 20 %, 74.

### 28/12/2026 · o console na janela inteira (ADR-007)

Na mesma worktree, a mesma MX350, no navegador do app com o painel oculto.

- **Varredura do DOM.** Em 1600×900, 1920×1080, 1440×900, 1280×720, 2560×1080 e 1024×768, nenhum texto sai de um
  painel, entra noutro ou encosta em outro texto. A lista do que ela cobre está na [ADR-007](../adrs/ADR-007.md)
  §8.
- **Escolha.** O raio do three.js levava cerca de 200 ms por clique no tórax com pele. O quadro de 1×1 pixel
  leva cerca de 2 ms. O primeiro clique leva mais, porque compila o material.
- **Quadros, a 1600×900.** As três telas e as quatro vistas. Um pulmão isolado, com o resto em vidro. O ECG ao
  lado do coração. O ácino com e sem COLATERAIS, de perto e na câmera da tela.
- **Testes.** 97, com os do ECG.
- **Tour.** Os 116 s inteiros, sem erro no console e sem texto sobreposto, conferido a cada segundo.

Custo por quadro com a GPU sincronizada (KB-001 §4), tela de 1600×900, 3 s por cena, com o tour parado:

| nível | tórax (mediana · p95) | alvéolo (mediana · p95) |
| --- | --- | --- |
| 0 | 26,6 · 33,4 ms | 24,2 · 30,9 ms |
| 1 | 11,2 · 15,6 ms | 11,7 · 16,8 ms |
| 2 | 7,9 · 11,5 ms | 8,7 · 16,8 ms |

Os números ficam na faixa da ADR-006: o ácino novo, a batida e o ECG não pesam no quadro.

### 29/12/2026 · a estação de aparelhos e os cartões em grade (ADR-009)

No navegador do app, com o painel oculto, e no Chrome sem janela, pelo protocolo de depuração, para as capturas em
resolução cheia. A lista completa está na [ADR-009](../adrs/ADR-009.md) §8.

- **Varredura do DOM.** Em 1366 × 768, 1600 × 900 e 1920 × 1080, nos três arranjos, com a estação fechada e
  aberta, no TÓRAX com rótulos e no ALVÉOLO com os colaterais: nenhum cartão encosta em outro ou sai da área dele,
  nenhum texto é cortado e nenhum rótulo sai do palco ou entra num cartão. Com A+ e A++ em 1366 × 768, os cartões
  rolam por dentro, sem texto cortado. A nota do cenário rola dentro dela na AULA e na BEIRA DO LEITO em
  1366 × 768; a varredura antiga media só o corpo do cartão e não pegava esse caso.
- **Tour.** O cursor cai dentro de cada botão que aperta, nos três arranjos, com a estação fechada e aberta.
- **Manobra.** A CVL medida no laudo é a CV do modelo: 5,05 L no homem NORMAL, 100 % do previsto.
- **Testes.** 168, com os da grade e dos aparelhos.
- **Lição.** Com o painel oculto, o modelo andou a 0,19 do tempo real; no Chrome sem janela com SwiftShader, a
  cerca de 0,15. Uma capacidade vital inteira leva perto de um minuto de relógio. As animações dos cartões também
  atrasam: espere mais de um segundo entre mudar o arranjo e medir.

## §3 · Como revisar por quadros

A regra herdada do teardown: revisar olhando quadros, nunca declarar pronto sem ler as capturas.

`tools/shot.mjs` roda com o Chromium do Playwright (ou `CHROMIUM=/caminho/chrome`). O Playwright não é
dependência do projeto: `npm i --no-save playwright && npx playwright install chromium` antes (`DT-13`). Passos: `wait:s`,
`press:<botão>`, `set:peep=10`, `sim:s` (avança o modelo `s` segundos sem esperar), `snap` (câmera direto no
alvo), `shot:nome`. Exemplo:

```bash
Q=0 node tools/shot.mjs dist/offline/index.html out/rev wait:3 press:labels sim:10 snap wait:1 shot:hero \
  press:vidro press:arvore sim:5 snap wait:1 shot:arvore press:sdra press:corte set:peep=10 sim:30 snap wait:1 shot:sdra
```

Chaves de botão: cenários `normal supino obeso gestante anestesia atelectasia dpoc sdra` · casos `homem mulher` ·
ações `cv preox` · telas `torax arvore alveolo` · vistas `geral frente lado baixo` · nesta tela `labels vidro
corte costelas orbit surf colaterais` · órgão `isolar ocultar tudo` (o botão de `tudo` diz VER TUDO).
`window.LIVE` expõe `L` (modelo), `cmd`, `cam`, `st` (com `pick(x, y)`), `ui` (com `spot()`, `palco()` e
`aplicar()`), `estacao` (com `abrir()` e `aberta()`), `leitor`, `press()`, `snap()`, `startTour()`, `takeOver()`,
`tier`, `ceiling`, `cost` e `T`.

Três lições das revisões:

- **Painel do navegador oculto.** Com a aba em segundo plano, o navegador quase não chama o
  `requestAnimationFrame`. Para revisar assim, troque-o na aba por um laço de `MessageChannel` com 16 ms entre
  quadros: os timers também ficam presos a um por segundo. Tire uma captura para destravar o primeiro quadro.
- **O tour volta sozinho.** `press()` não conta como mexer: 25 s depois do último `takeOver()`, o tour recomeça e
  aperta os próprios botões. Numa automação que dura mais que isso, chame `takeOver()` antes de cada passo.
- **SwiftShader é lento demais para o vidro.** Para o tour inteiro, use o Chrome com `--use-angle=d3d11` (ou
  outro backend de GPU) e um passo fixo de tempo.

## §4 · Próximos passos acordados em 08/11/2026

- **Módulo do ácino (prioridade de então).** Uma cena própria ou uma segunda cena nesta. Espuma de 20 a 40
  alvéolos como polígonos com paredes partilhadas (treliça de molas de elastina e colágeno), tensão superficial
  dinâmica com histerese; bronquíolo terminal embutido, com o calibre vindo da tração dos septos; Fick na
  membrana, com capilar e hemácias em trânsito de 0,75 s e curva de dissociação; atelectasia de absorção a
  partir do balanço de massa que já existe. Saídas: pressão de abertura, laço P-V, contador de colapso e
  reabertura, tensão local nos septos (Mead, ~140 cmH₂O), limitação por difusão contra perfusão. Acoplamento:
  recebe a Ppl local e o fluxo do modelo grande e devolve a complacência regional. Fora: a dinâmica de fluidos
  da camada líquida e a biologia celular.
- **Anatomia real.** Decidida na [ADR-001](../adrs/ADR-001.md), com base no KB-001. A ideia de 08/11 era o
  Z-Anatomy; a ADR-001 fica com fontes CC BY e anatomia de um corpo só. Entrou na página pela
  [ADR-006](../adrs/ADR-006.md); falta a troca do corpo (`DT-01`).
- **Depois:** juntar o ácino à anatomia; vídeo com trilha (`DT-08`); cenário de ventilação mecânica com Ti/Te
  ajustável, para mostrar a hiperinsuflação dinâmica ao vivo; dois compartimentos, para o lado e a região de um
  colapso (`DT-11`).

## §5 · Contexto didático

A página acompanha um estudo escrito e uma conversa que construiu a analogia: a CRF como reserva técnica entre
fluxos; pulmão e caixa como mola dupla; «meio cheio» como ponto de projeto; religar uma adutora seca como o
atelectrauma; a PEEP como ancoragem; Laplace e surfactante; Poiseuille (R ∝ 1/r⁴, 80 % da resistência nas vias
grandes); constantes de tempo e pendelluft; vasoconstrição hipóxica e broncoconstrição hipocápnica como
válvulas locais; o ponto de igual pressão como válvula de alívio.

Textos da tela em português do Brasil, tom técnico, sem bajulação. É material de estudo: a tela mostra valores
de referência e o que o modelo devolve, nunca uma conclusão sobre uma pessoa.
