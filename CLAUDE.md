# ventra-crf — instruções de trabalho

Simulador da reserva funcional respiratória (CRF) e a plataforma de estudo em volta dele. Leia o `README.md` e o
[`docs/README.md`](docs/README.md) antes.

## Regras que não se descobrem lendo os arquivos

1. **Repositório público.** Nada de dado de paciente (nome, data de nascimento, CPF, exame, laudo, avaliação),
   documento interno do Ventra ou caminho desta máquina, nem em teste, comentário ou commit. Caso de estudo é
   fictício ou de livro.
2. **Documentação no padrão da casa** (o mesmo do Matrize): `docs/adrs/ADR-NNN.md` é decisão, numerada `D-NN`;
   `docs/kb/KB-NNN-assunto.md` é estado e medição; `docs/specs/` é especificação; `docs/DEBITOS-TECNICOS.md` é o
   livro dos `DT-NN`. A faixa de `D-NN` de cada ADR fica em `docs/INDICE-DECISOES.md`. Número aposentado não
   volta. Débito que nasce numa ADR ganha linha no livro.
3. **O modelo tem teste, e o teste é decisão.** `resources/js/simulador/core/lung.test.ts` e `cenarios.test.ts`
   travam os números da ADR-002 e da ADR-004. Se uma mudança no modelo quebrar um teste, ela pede ADR nova; não
   ajuste o teste para passar. Os cenários nascem do caso de referência em `core/cenarios.ts`, com a fonte de cada
   número ou «sem fonte» no comentário.
4. **Camadas do simulador:** `core` (fisiologia, sem three.js) ← `render`, `ui` ← `app`. O `core` não importa
   nada de fora; o `render` nunca calcula fisiologia (ADR-001 `D-05`).
5. **Texto da tela em português do Brasil**, números por `fmt()` (`ui/console.ts`). É material de estudo,
   treinamento e educação continuada, com o conteúdo acoplado à função e à didática: nada de
   «diagnóstico», «recomenda», «prescreve» ou «vai melhorar» sobre o que o simulador diz de uma pessoa; valor de
   referência aparece com a fonte, lado a lado, sem veredito (`docs/specs/spec-drivers.md`).
6. **Modelos e assets de terceiros só com licença CC BY ou mais livre**, com a atribuição no
   `THIRD_PARTY_NOTICES.md` (ADR-001 `D-03`). O three.js e as fontes têm versão fixa: subir pede revisão por
   quadros (ADR-003 `D-35`).
7. **Conferir antes de dizer que está pronto:** `npm run check` e `php artisan test`; mudança visível na página
   se confere no navegador, por quadros.
8. **O Atlas se atualiza a cada rodada.** A rodada que muda `docs/` (livro de débitos, ADRs, índice de decisões,
   KBs, specs, subsídios), o catálogo de drivers ou as pastas das camadas fecha com `npm run atlas` no mesmo
   commit; `npm run check` já roda a fumaça (`atlas:check`). Nunca edite `docs/atlas/dados/` à mão: os textos
   fixos (panorama, introduções e glossário) ficam em `tools/atlas/textos.mjs`, e todo termo do glossário diz de
   onde vem. O CI falha se o Atlas estiver atrasado.

## Comandos

| Quero... | Rodo |
| --- | --- |
| subir o app (Laravel + Vite) | `composer run dev` |
| tipos, testes do modelo e fumaça do Atlas | `npm run check` |
| regenerar o Atlas depois de mexer em `docs/` | `npm run atlas` |
| a tabela dos cenários (homem e mulher) | `node tools/tabela-cenarios.ts` |
| testes do Laravel | `php artisan test` |
| a página offline | `npm run build:offline` → `dist/offline/index.html` |
