// O protótipo roda no navegador sem build, e o navegador não executa TypeScript. Este script gera saida/lung.js a
// partir do modelo do simulador (resources/js/simulador/core/lung.ts) tirando só os tipos, com o próprio Node:
// o protótipo continua movido pelo mesmo modelo, sem cópia à mão.
//   node scripts/modelo-js.mjs        (na pasta ferramentas/)
import fs from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ORIGEM = path.resolve(AQUI, '../../../../resources/js/simulador/core/lung.ts');
const DESTINO = path.resolve(AQUI, '../../saida/lung.js');
const js = stripTypeScriptTypes(fs.readFileSync(ORIGEM, 'utf8'), {mode: 'strip'});
fs.writeFileSync(DESTINO, `// GERADO por ferramentas/scripts/modelo-js.mjs a partir de resources/js/simulador/core/lung.ts. Não editar.\n${js}`);
console.log(`${DESTINO}  ${(js.length / 1024).toFixed(0)} KB`);
