// O Vite da aplicação Laravel: o CSS e o JS das páginas e o simulador servido em /. A página offline, num arquivo
// só, sai de vite.offline.config.ts.
import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import {defineConfig} from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js', 'resources/js/simulador/main.ts'],
            refresh: true,
        }),
        tailwindcss(),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
    // o three.js sozinho passa dos 500 kB do aviso padrão
    build: {chunkSizeWarningLimit: 1500},
});
