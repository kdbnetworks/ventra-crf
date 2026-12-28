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
| `resources/js/simulador/render/body.ts` | Geometria procedural: coluna, esterno, 10 pares de costelas (tubos), 2 pulmões torneados, cúpula do diafragma, árvore brônquica recursiva (7 gerações), ácino ampliado em `x = 1,6 m`. `update(state)` posiciona tudo. O material do pulmão acinzenta as bases fechadas pela altura. |
| `resources/js/simulador/render/stage.ts` | Estúdio: fundo pêssego, chão com grelha, sombras VSM 4096, oclusão ambiente (GTAO, fora do chão), ambiente PMREM. Adaptado do `cessna-shared/stage.js` do teardown (MIT). |
| `resources/js/simulador/ui/console.ts` | Painéis em 1600×900: estado e coluna de volumes, espirograma de 20 s, gases, cenários, controles (homem ou mulher, 3 manobras e 2 controles deslizantes), vistas, exibição, nota do cenário, curva P-V e mola dupla, rótulos com guias, cursor do tour. |
| `resources/js/simulador/app/live.ts` | A página: integra o modelo em tempo real (`L.step(dt, cmd)`), câmera por vistas com órbita e zoom, tiers de qualidade (`?q=0..2`), tour automático de 116 s (`SCRIPT`), retomada após 25 s sem mexer, teclas, `window.LIVE` para automação. |
| `resources/js/simulador/main.ts` | Entrada: `runLive()`. |
| `resources/js/simulador/kit/` | As peças do kit do teardown que a página usa, trazidas para cá com a licença MIT: `warm.ts` (aquecimento dos shaders), o `rng` do `util.ts` e, em `base.css`, o trecho do `style.css` que a página usa. `fonts.ts` embute o subconjunto latino da JetBrains Mono e da Inter. |
| `dist/offline/index.html` | A página única e offline, gerada por `npm run build:offline` (Vite, arquivo único). É o que o GitHub Pages publica, por um fluxo do GitHub Actions. |
| `tools/shot.mjs` | Revisão por quadros: abre a página no Chrome via Playwright, executa passos e tira capturas (§3). |
| `deploy/deploy.sh` | O deploy em crf.ventra.life, no molde do Insights; pasta e dono do site vêm do ambiente ([ADR-005](../adrs/ADR-005.md)). Ainda não rodou no servidor. |
| `tools/tabela-cenarios.ts` | A tabela dos oito cenários nos dois casos (CPT, VR, CRF, CI, VRE, Crs, V0cw, capacidade de fechamento e os tempos da apneia fora da tela), em Markdown. `node tools/tabela-cenarios.ts`. |
| `docs/atlas/`, `tools/atlas/` | O Atlas do CRF: página estática (abre por `file://`) com panorama, débitos, decisões, documentos, drivers e glossário. `gerar.mjs` compila `docs/atlas/dados/` dos documentos e do catálogo; `textos.mjs` guarda os textos fixos; `fumaca.mjs` confere que nada ficou de fora, que os links resolvem e que os dados estão em dia. Sai no Pages em `/atlas/`. |
| `LICENSE`, `THIRD_PARTY_NOTICES.md` | MIT © 2026 Julia Rufino e KDB Networks; avisos do teardown, do three.js, das fontes e dos modelos anatômicos do protótipo. |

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
ações `cv preox surf` · vistas `hero frente lado arvore diafragma alveolo` (o botão de `hero` diz GERAL) ·
exibição `labels vidro corte costelas orbit`. `window.LIVE` expõe `L` (modelo), `cmd`, `cam`, `press()`,
`snap()`, `startTour()`, `takeOver()`, `tier`, `ceiling` e `cost`.

Duas lições das revisões:

- **Painel do navegador oculto.** Com a aba em segundo plano, o navegador quase não chama o
  `requestAnimationFrame`. Para revisar assim, troque-o por `setTimeout(16)` na aba e tire uma captura para
  destravar o primeiro quadro.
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
  Z-Anatomy; a ADR-001 fica com fontes CC BY e anatomia de um corpo só.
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
