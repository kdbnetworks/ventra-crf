// A página offline: o simulador inteiro num arquivo só (JS, CSS e fontes embutidos), que abre sem servidor e sem
// rede. É o que o GitHub Pages publica e o que vai para uma apresentação.
//   npm run build:offline   →   dist/offline/index.html
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig, type Plugin} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

const ROOT = import.meta.dirname;

// O HTML embute three.js, o kit vendorizado do teardown e duas fontes, e o build tira os comentários de licença. As
// licenças MIT e OFL pedem que o aviso acompanhe cada cópia: a deste projeto e as de terceiros vão no fim do <body>,
// num bloco de texto que o navegador não executa.
const licencas = (): Plugin => ({
    name: 'ventra-crf:licencas',
    transformIndexHtml: {
        order: 'post',
        handler(html) {
            const txt = ['LICENSE', 'THIRD_PARTY_NOTICES.md'].map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n\n');
            if (/<\/script|<!--/i.test(txt)) throw new Error('os avisos não podem conter </script nem <!--');
            const end = html.lastIndexOf('</body>');
            if (end < 0) throw new Error('index.html sem </body>');
            return `${html.slice(0, end)}<script type="text/plain" id="licencas">\n${txt}\n</script>\n${html.slice(end)}`;
        },
    },
});

export default defineConfig({
    root: path.join(ROOT, 'resources/offline'),
    base: './',
    publicDir: false,
    plugins: [viteSingleFile(), licencas()],
    build: {
        outDir: path.join(ROOT, 'dist/offline'),
        emptyOutDir: true,
        assetsInlineLimit: Number.MAX_SAFE_INTEGER,
        cssCodeSplit: false,
        target: 'es2022',
        chunkSizeWarningLimit: 5000,
        reportCompressedSize: false,
    },
});
