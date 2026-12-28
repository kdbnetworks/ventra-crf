# Ventra CRF — Livro dos Débitos Técnicos

> **Natureza.** Registro único do que se sabe que está torto e se decidiu não consertar agora. Débito
> registrado não é bug: é escolha com prazo em aberto. Mesmo formato do livro do Matrize.
>
> **Como entra.** Todo débito nasce numerado `DT-NN`, com o modo de falha e a origem. Número aposentado não
> volta.
>
> **Como sai.** Quitado, a linha vira `~~DT-NN~~` com a data e o commit; não se apaga.
>
> **Aberto em:** 2026-12-28.

---

## Quadro

| ID | Débito | Modo de falha | Prioridade | Origem |
| --- | --- | --- | --- | --- |
| `DT-01` | Pulmões do HRA encaixados no esqueleto do BodyParts3D com escala desigual (0,93 · 1,49 · 0,83) | de lado, os pulmões ficam achatados e recuados; uma banca de anatomia percebe | alta antes da banca | [ADR-001](adrs/ADR-001.md) · [KB-001 §3](kb/KB-001-validacao-anatomia-3d.md) |
| `DT-02` | Na CPT, esterno e cartilagens se soltam das costelas e os pulmões passam da caixa | a manobra de capacidade vital mostra peças desencaixadas | alta antes da banca | [ADR-001](adrs/ADR-001.md) · [KB-001 §5](kb/KB-001-validacao-anatomia-3d.md) |
| `DT-03` | O tour fica só ~6 s em cada cenário, e o VT real só aparece depois de um ciclo medido inteiro (2,5 a 5 s; DPOC 8 s) | no trecho da DPOC (8,3 s) o tour quase não mostra VT nem auto-PEEP, que são o ponto desse cenário | média | [ADR-002](adrs/ADR-002.md) `D-18` · `D-23` |
| `DT-04` | Posições dos rótulos fixas em `LABELS` (`app/live.ts`), pensadas para a vista geral | na vista lateral o guia da TRAQUEIA atravessa o tórax; na do diafragma, guias apontam para peças fora do quadro | média | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-05` | No espirograma, «CC» e «CRF est.» se sobrepõem quando a CC fica logo acima da CRF | rótulos ilegíveis na SDRA com PEEP 10 (tour, 72–78 s) e, com idade alta, em qualquer cenário | baixa | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-06` | Nas vistas do diafragma e da árvore, a coluna e a traqueia passam por trás do título | o 3D cobre o cabeçalho | baixa | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-07` | A nota de chão diz sempre «VISTA ANTERIOR · O PACIENTE OLHA PARA VOCÊ» | texto errado nas vistas lateral e do alvéolo | baixa | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-08` | Não há gravação em vídeo (roteiro de câmera, trilha, captura) | sem vídeo para divulgação; só a página interativa | baixa | [KB-002 §4](kb/KB-002-simulador.md) |
| `DT-09` | Celular não testado; só existe o aviso «Gire o celular na horizontal…» | comportamento desconhecido em tela de toque e GPU de celular | média | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-10` | A anestesia fica fora do tour | quem só assiste ao tour não vê o cenário | baixa | [ADR-002](adrs/ADR-002.md) `D-23` |
| `DT-11` | Um compartimento não mostra o lado nem a região de um colapso, nem a evolução no tempo | na atelectasia, o desenho acinzenta as bases pela altura nos dois pulmões, igual; a evolução é instantânea | média | [ADR-002](adrs/ADR-002.md) `D-10` |
| `DT-12` | O fps em tempo real nunca foi medido com o painel do navegador visível | só há custo por quadro sincronizado; a fluidez percebida numa apresentação não foi conferida | baixa | [KB-002 §2](kb/KB-002-simulador.md) |
| `DT-13` | `tools/shot.mjs` precisa do Playwright, que não é dependência do projeto | a revisão por quadros não roda sem instalar o Playwright à parte | baixa | [ADR-003](adrs/ADR-003.md) |
| `DT-14` | Não há o arquivo offline para baixar direto | quem quer o HTML para apresentar sem rede precisa salvar a página do Pages | baixa | [ADR-003](adrs/ADR-003.md) |
| `DT-15` | O GLI 2021 não calcula: faltam as tabelas de spline do suplemento | a terceira equação de referência aparece na tela só como «não se aplica» | média | [ADR-004](adrs/ADR-004.md) |
| `DT-16` | Equações a conferir no original (Ibáñez de segunda mão; duas correções inferidas na Tabela 1 da Lessa) | se a inferência estiver errada, o VR, o VRE ou a CI da Lessa e a CRF deitado saem errados | alta | [ADR-004](adrs/ADR-004.md) |
| `DT-17` | A apneia após pré-oxigenação dura mais que na literatura (493 s hoje, 669 s com a referência, contra 364 s) | o tempo de apneia da tela não pode ser citado como valor de referência | alta | [ADR-004](adrs/ADR-004.md) |
| `DT-18` | O `deploy/deploy.sh` não rodou no servidor, e o Node do servidor não foi conferido para o Vite 8 | o primeiro deploy pode parar no build dos assets | alta | [ADR-005](adrs/ADR-005.md) |
| `DT-19` | Falta o link do Pages para crf.ventra.life e a nota de autoria no rodapé da aplicação | quem usa a página offline não descobre a versão com conta | média | [ADR-005](adrs/ADR-005.md) |

A anatomia esquemática (costelas regulares demais, pulmões cilíndricos, diafragma como cúpula única) não tem
linha própria: está decidida na [ADR-001](adrs/ADR-001.md), com o que falta em `DT-01` e `DT-02`.
