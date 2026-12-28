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
