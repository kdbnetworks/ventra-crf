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
| ~~`DT-02`~~ | ~~Na CPT, esterno e cartilagens se soltam das costelas e os pulmões passam da caixa~~ **Quitado em 28/12/2026** pela [ADR-006](adrs/ADR-006.md): cartilagens com pele, presas à costela e ao esterno; o teste de junção mede menos de 1 mm na CPT e no VR. Commit: `9a55895` | a manobra de capacidade vital mostra peças desencaixadas | alta antes da banca | [ADR-001](adrs/ADR-001.md) · [KB-001 §5](kb/KB-001-validacao-anatomia-3d.md) |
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
| `DT-16` | Fontes a conferir no original (Ibáñez de segunda mão; duas correções inferidas na Tabela 1 da Lessa; Ruff 1974 lido só no resumo) | se a inferência estiver errada, o VR, o VRE ou a CI da Lessa e a CRF deitado saem errados | alta | [ADR-004](adrs/ADR-004.md) |
| `DT-17` | A apneia após pré-oxigenação dura mais que na literatura: 669 s no homem e 497 s na mulher de referência, contra 364 ± 24 s (Jense 1991). Saiu da tela (`D-60`) | a tela não mostra quanto tempo a reserva dura; quem religar a apneia no código vê tempos acima do medido | média | [ADR-004](adrs/ADR-004.md) |
| `DT-18` | O `deploy/deploy.sh` não rodou no servidor. O Node do servidor foi conferido em 28/12/2026: é o 20.20.2, que atende ao Vite 8 (pede 20.19 ou mais) | o primeiro deploy pode parar numa etapa que nunca rodou lá: o dono e o grupo das pastas no Plesk, o banco ou o `.env` | alta | [ADR-005](adrs/ADR-005.md) |
| `DT-19` | Falta o link do Pages para crf.ventra.life e a nota de autoria no rodapé da aplicação | quem usa a página offline não descobre a versão com conta | média | [ADR-005](adrs/ADR-005.md) |
| `DT-20` | O caso é fixo na página offline (homem ou mulher de 30 anos). O caso configurável, com o resultado de cada equação na tela, só existirá na versão com conta | quem quer outra idade, altura ou sexo não vê os volumes mudarem | média | [ADR-004](adrs/ADR-004.md) |
| `DT-21` | A SDRA guarda a geometria de antes (CPT 3,5, VR 1,0 e a capacidade de fechamento da `D-11`), sem fonte: com a CRF de Dellamonica 2011, o modelo encosta no VR. «Fechadas» junta via aérea fechada e alvéolo inundado: com PEEP 10, cai de 54 % para 23 % | os volumes da SDRA não saem da referência e não mudam entre homem e mulher | alta antes da banca | [ADR-004](adrs/ADR-004.md) |
| `DT-22` | A DPOC tem um estágio só (VEF₁ 39 %), com VR 175 % do previsto, CL 0,4, R 12 e acréscimo de 0,2 L na capacidade de fechamento sem fonte (e sem efeito: ela nunca alcança a CRF). A auto-PEEP em repouso dá 0,8 cmH₂O, contra 2,9 ± 0,6 em O'Donoghue 2002 | a banca pode pedir a fonte da mecânica da DPOC, e ela não existe por estágio | alta antes da banca | [ADR-004](adrs/ADR-004.md) |
| `DT-23` | Números sem fonte nos outros cenários: Ccw 0,15 e VT 0,65 L na gestação (com frequência 12, a PACO₂ fica em 39,5 mmHg; a ventilação da gestante pede fonte); R, frequência e VO₂ na obesidade; acréscimo de 0,6 L na capacidade de fechamento da atelectasia; queda de 22 % ao deitar aplicada à mulher por proporção. Na anestesia da mulher, o V0cw calculado (0,42 L) fica abaixo do VR | a banca pode pedir a fonte de um número que não tem | média | [ADR-004](adrs/ADR-004.md) |
| `DT-24` | A idade move só a capacidade de fechamento: CPT, VR e CRF ficam nos 30 anos do caso | ao mover a idade, os volumes não envelhecem, e a Lessa daria outros | média | [ADR-004](adrs/ADR-004.md) |
| `DT-25` | A DPOC não tem limitação de fluxo expiratório: com PEEP 10, o volume expiratório final sobe de 5,45 para 6,57 L, como num pulmão sem obstrução | sem o efeito cachoeira, o cenário pode ensinar errado sobre PEEP, PEP e EPAP na DPOC | alta antes da banca | [ADR-004](adrs/ADR-004.md) |
| `DT-26` | O registro de revisão da especialista (`D-53`) tem campo para os números, mas não para a didática (objetivo da cena, público, texto da tela) | a revisão confere os números e deixa de fora o que o simulador ensina, num material de treinamento e educação continuada | média | [ADR-004](adrs/ADR-004.md) |
| `DT-27` | A varredura de literatura não incluiu SciELO nem LILACS, e Gattinoni e Pesenti 2005 (*baby lung*) não está no catálogo | fontes brasileiras e latino-americanas ficam de fora de um material apresentado no Brasil | média | [ADR-004](adrs/ADR-004.md) |
| `DT-28` | O corpo desenhado é o mesmo homem nos dois casos. Com a pose pela fração da CPT (`D-93`), a mulher de referência aparece com o tamanho do homem | a diferença de volume entre homem e mulher aparece só nos números do console, não no desenho | média | [ADR-006](adrs/ADR-006.md) |
| `DT-29` | A curva do diafragma e as amplitudes das costelas (`D-94`) não têm fonte conferida, e o rótulo «≈ 1,5 cm POR 0,5 L» também não. A fração que o centro tendíneo e o coração descem (0,4 da cúpula, ADR-006 §9) também não tem fonte. A candidata para a excursão é Boussuges 2009 (PMID 19017880), lida só no resumo | a banca pode pedir a fonte da excursão desenhada | média | [ADR-006](adrs/ADR-006.md) |
| `DT-30` | As medidas dos colaterais divergem nas fontes secundárias: poros de Kohn com 3 a 13 µm; canais de Lambert com cerca de 30 µm numa fonte e 120 µm noutra; canais de Martin com 30 µm ou 80 a 150 µm. A candidata é Cetti, Moore e Geddes, Thorax 2006;61:371–373, ainda não lida. Os rótulos do ácino vão sem medida | a banca pode pedir as medidas dos colaterais | baixa | [ADR-007](adrs/ADR-007.md) |
| `DT-31` | O ECG e a batida do coração são ilustrativos: a FC vem de um controle, e o traço não muda com os cenários. A página não tem modelo cardíaco | quem estuda pode ler o ECG como saída do modelo | baixa | [ADR-007](adrs/ADR-007.md) |
| `DT-32` | O texto do console não cresce: o seletor de tamanho vale só para a tabela ao vivo. O console é um quadro fixo, e a letra 10 % maior dá 56 colisões de texto em 1600 × 900 | quem precisa de letra maior lê os números na tabela, não no console | média | [ADR-008](adrs/ADR-008.md) |
| `DT-33` | A tabela ao vivo diz a origem de cada número (cenário, controle, calculado), não a fonte bibliográfica dele. As fontes dos cenários estão em comentários de `core/cenarios.ts` e no Atlas | quem lê a tabela precisa ir ao Atlas para saber de onde vem um número | baixa | [ADR-008](adrs/ADR-008.md) |

A anatomia esquemática (costelas regulares demais, pulmões cilíndricos, diafragma como cúpula única) não tem
linha própria: está decidida na [ADR-001](adrs/ADR-001.md) e entrou na página pela [ADR-006](adrs/ADR-006.md). O que
falta está no `DT-01`.
