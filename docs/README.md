# docs/ — mapa

Documentação do Ventra CRF, no mesmo padrão dos outros projetos da casa: **ADR** é intenção, **KB** é estado,
**spec** é especificação, **DT** é débito registrado. Números de decisão e de débito nunca se reutilizam.

| Onde | O que tem | Comece por |
| --- | --- | --- |
| [`kb/`](kb/) | O que existe e o que foi medido | [KB-002](kb/KB-002-simulador.md), o simulador hoje; [`kb/subsidios/`](kb/subsidios/), a literatura comparada com o modelo |
| [`adrs/`](adrs/) | Decisões, numeradas `D-NN` | [ADR-002](adrs/ADR-002.md), as decisões do modelo; [ADR-001](adrs/ADR-001.md), a anatomia 3D; [ADR-003](adrs/ADR-003.md), a plataforma; [ADR-004](adrs/ADR-004.md), os drivers; [ADR-005](adrs/ADR-005.md), o Pages e crf.ventra.life; [ADR-006](adrs/ADR-006.md), a anatomia real na página; [ADR-007](adrs/ADR-007.md), o console na janela inteira; [ADR-008](adrs/ADR-008.md), o contraste, a tabela ao vivo e o tamanho do texto; [ADR-009](adrs/ADR-009.md), a estação de aparelhos e os cartões em grade |
| [`specs/`](specs/) | O que vai ser construído e como | [spec-drivers](specs/spec-drivers.md), valores com fonte e revisão de especialista |
| [`DEBITOS-TECNICOS.md`](DEBITOS-TECNICOS.md) | O livro dos `DT-NN`: o que está torto e ficou para depois | o quadro, por prioridade |
| [`INDICE-DECISOES.md`](INDICE-DECISOES.md) | Que faixa de `D-NN` pertence a qual ADR | antes de abrir uma ADR nova |
| [`atlas/`](atlas/index.html) | O Atlas do CRF: panorama, débitos, decisões, documentos, drivers e glossário numa página só, compilada destes documentos por `npm run atlas` | abrir o `index.html` no navegador, ou https://kdbnetworks.github.io/ventra-crf/atlas/ |

Para mexer no código: leia o KB-002 e a ADR-002 antes, depois o `resources/js/simulador/core/lung.ts`.
