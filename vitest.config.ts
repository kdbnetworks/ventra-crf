// Testes do simulador. Só o core (fisiologia, sem three.js) roda aqui, no Node.
import {defineConfig} from 'vitest/config';

export default defineConfig({
    test: {
        include: ['resources/js/simulador/**/*.test.ts'],
        environment: 'node',
    },
});
