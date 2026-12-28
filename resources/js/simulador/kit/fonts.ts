// As duas fontes da página, só o subconjunto latino, como o build do teardown embutia: JetBrains Mono em 400, 600 e
// 700 e a Inter variável. No build offline os arquivos viram data URLs dentro do HTML; no Vite do Laravel, URLs.
// A família «Inter» é declarada aqui porque o pacote variável a chama de «Inter Variable».
import jb400 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2?url';
import jb600 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2?url';
import jb700 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2?url';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';

const face = (family: string, weight: string, url: string) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url(${url}) format('woff2');}`;

/** Põe as @font-face no começo do <head>, antes de qualquer outro estilo. */
export function installFonts(): void {
  const style = document.createElement('style');
  style.textContent = [face('JetBrains Mono', '400', jb400), face('JetBrains Mono', '600', jb600), face('JetBrains Mono', '700', jb700), face('Inter', '100 900', inter)].join('\n');
  document.head.prepend(style);
}
