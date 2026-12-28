# KB-001 — Validação do modelo anatômico 3D

> **Natureza.** O que foi medido no protótipo de anatomia real, para decidir se a stack de renderização precisa
> mudar. É estado, não decisão: a decisão que sai daqui está na [ADR-001](../adrs/ADR-001.md).
>
> **Aberto em:** 2026-12-28. **Base do código:** `d70c133` (com as mudanças de 16/11 ainda sem commit no
> `lung.js`, no `live.js`, no HTML, no README e no HANDOFF). **Máquina:** notebook com NVIDIA GeForce MX350
> (ANGLE / Direct3D 11), janela emulada de 1366×657.
>
> **Protótipo:** [`spikes/anatomia-3d/`](../../spikes/anatomia-3d/). A respiração dele é movida pelo próprio
> `src/pulmao-live/lung.js`.
>
> **Depois:** a anatomia entrou na página pela [ADR-006](../adrs/ADR-006.md). O pipeline da página é
> `tools/anatomia/montar-torax.mjs`, com esqueleto e pesos, e o estado dela está no
> [KB-002](KB-002-simulador.md). O protótipo fica como estava.

---

## §1 · Resposta curta

A stack atual aguenta anatomia real. O three.js desenha o tórax anatômico (239 mil triângulos, 50 peças) em
**8,2 ms por quadro**, mais barato que a cena procedural de hoje, que custa **14,5 ms** no tier 1 na mesma
sessão. O pipeline cabe em Node, sem Blender. O que falta não é motor: é a anatomia vir de um corpo só e o
esqueleto de animação tratar cartilagens e esterno.

## §2 · Fontes avaliadas

| Fonte | Licença | O que tem para o CRF | Testada |
| --- | --- | --- | --- |
| [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) (DBCLS), conjunto *part-of*, 99 % de redução, 61,8 MB | CC BY 4.0 desde 27/02/2025 | homem adulto; 24 costelas, cartilagens costais 1–7 dos dois lados, esterno (manúbrio, corpo, xifoide), T1–T12 e discos, diafragma, traqueia, brônquios principais, coração. **Não tem a superfície dos pulmões:** o «pulmão» é formado só por árvores brônquicas segmentares, artérias e veias | sim |
| [Human Reference Atlas](https://humanatlas.io/3d-reference-library), pulmão masculino v1.4 (HuBMAP), 10,4 MB | CC BY 4.0 | do Visible Human Male; pulmões divididos em segmentos broncopulmonares, árvore brônquica intrapulmonar até os segmentares, com cartilagens. Traqueia e brônquios principais saíram na v1.3. Sem esqueleto nem diafragma | sim |
| Z-Anatomy | CC BY-SA 4.0 (copyleft) | derivado do BodyParts3D, arquivo do Blender | não |
| TotalSegmentator | código Apache 2.0; tarefa `total` livre | segmenta tomografias: lobos pulmonares, traqueia e mais de 100 estruturas de **um mesmo corpo**; precisa de tomografia, Python e, de preferência, GPU | não |

Atribuição pedida pelas duas testadas: «BodyParts3D, © The Database Center for Life Science licensed under
CC Attribution 4.0 International» e «3D Reference Organ for Lung, Male v1.4, HuBMAP, CC BY 4.0,
doi:10.48539/HBM532.KLZD.394».

## §3 · Montagem

`ferramentas/scripts/montar-torax.mjs` escolhe as peças pelo nome do cabeçalho de cada OBJ, converte de
milímetros com z para cima para metros com y para cima (frente em +z, esquerda do corpo em +x, como no HRA),
encaixa os pulmões do HRA na caixa ocupada pela árvore brônquica e pelos vasos pulmonares do BodyParts3D e
grava um GLB com cada peça nomeada.

| | Bruto | Final (simplificar 0,35 · erro 0,0015 · quantizar · meshopt) |
| --- | --- | --- |
| Triângulos | 648.743 | 239.175 |
| Tamanho | 19,4 MB | 2,9 MB |
| Carga no navegador (local) | — | 50 a 72 ms |

**O encaixe distorce.** A caixa dos pulmões do HRA precisou de escala 0,93 na largura, **1,49 na altura** e
0,83 na profundidade para caber na do BodyParts3D: são dois corpos, e o pulmão do Visible Human é de cadáver. De
frente o resultado convence; de lado, os pulmões ficam achatados e um pouco recuados.

**Armadilha encontrada.** A quantização do glTF guarda as posições entre −1 e 1 e devolve a escala na matriz do
nó. Animar trocando a matriz apaga essa escala e a peça vira um objeto de 2 m. A animação tem de compor o
movimento com a matriz de base.

## §4 · Custo do quadro

Mesmo método da revisão de 08/11: o quadro inteiro cronometrado com a GPU sincronizada (leitura de um pixel do
framebuffer padrão), mediana e p95 de 3 s.

| Cena | Tela | Configuração | Mediana | p95 |
| --- | --- | --- | --- | --- |
| Tórax anatômico | 1707×822 | MSAA da tela, sombra VSM 2048 (≈ tier 1) | **8,2 ms** | 12,7 ms |
| Tórax anatômico | 1707×822 | sombra 4096 | 13,1 ms | 18,7 ms |
| Tórax anatômico | 1707×822 | sem sombra | 4,1 ms | 6,2 ms |
| CRF atual (`?q=1`) | 1462×822 | tier 1: EffectComposer com alvo MSAA 4× em meia precisão, sombra 2048 | **14,5 ms** | 25,9 ms |

O que pesa no CRF de hoje é a cadeia de pós-processamento, não a geometria. A GPU desta máquina varia com o
estado dela (em 09/11 o mesmo tier 1 deu entre 10 e 19 ms): compare só medições da mesma sessão.

## §5 · Animação

A respiração do protótipo é movida pelo volume do `lung.js` (V − CRF), só com matrizes por peça, sem ossos:

- **costelas:** cada uma gira em torno do eixo que vai da cabeça (junto da coluna) à ponta anterior, mais nas
  de baixo (alça de balde), e em torno de um eixo transversal, mais nas de cima (braço de bomba);
- **diafragma:** desce 3 cm por litro; o coração acompanha pela metade;
- **pulmões e árvore brônquica:** crescem a partir do ápice, mais na altura que na largura.

Na respiração corrente fica convincente. **Nos extremos aparece o limite da cinemática simples:** na CPT, o
esterno e as cartilagens se soltam das pontas das costelas (só se deslocam, não dobram) e os pulmões passam do
contorno da caixa. São problemas de esqueleto de animação, não de motor: o three.js tem malhas com ossos e alvos
de forma, e os pesos das cartilagens podem ser calculados no próprio pipeline em Node.

## §6 · Ferramentas

Node 26, `@gltf-transform/core`, `functions`, `extensions` e `cli` 4.5.1, `meshoptimizer` 1.3.0 e
`three` 0.186.1, instalados em `spikes/anatomia-3d/ferramentas/` com `--ignore-scripts`. O Blender **não está
instalado** e não foi necessário. Os downloads ficam em `spikes/anatomia-3d/fontes/`, fora do git.

## §7 · Como repetir

Na pasta `spikes/anatomia-3d/`:

```bash
cd ferramentas && npm install --ignore-scripts && node scripts/montar-torax.mjs ../fontes ../saida && node scripts/modelo-js.mjs
```

O `modelo-js.mjs` gera `saida/lung.js` a partir de `resources/js/simulador/core/lung.ts`, tirando só os tipos
(o navegador não executa TypeScript e o protótipo roda sem build).

Os quatro arquivos de `fontes/` vêm dos endereços da §2 (`partof_BP3D_4.0_obj_99.zip` extraído em
`fontes/bp3d/`, `partof_element_parts.txt`, `partof_parts_list_e.txt` e `3d-vh-m-lung.glb`). Para ver,
sirva a raiz do repositório (`python -m http.server 8092`) e abra `/spikes/anatomia-3d/index.html`. Teclas:
1, 2 e 3 trocam a vista, P esconde os pulmões e C faz uma capacidade vital. `window.SPIKE.sync = true` liga a
medição do quadro.
