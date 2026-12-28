// Testes do simulador, no Node: o core (fisiologia, sem three.js) e o contrato do tórax anatômico (render/torax.test.ts).
import {defineConfig} from 'vitest/config';

export default defineConfig({
    test: {
        include: ['resources/js/simulador/**/*.test.ts'],
        environment: 'node',
    },
});
