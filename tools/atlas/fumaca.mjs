// A fumaça do Atlas do CRF: confere, sem navegador, que o Atlas está inteiro e em dia.
//
//   1. o gerador roda, e os arquivos de docs/atlas/dados/ são exatamente o que ele gravaria agora;
//   2. todo débito, ADR, decisão, documento, driver e fonte do repositório está nos dados (lidos por uma varredura
//      própria, que não usa o gerador);
//   3. a página carrega no Node, desenha cada folha e a gaveta de cada item, e todo link que ela monta abre: rota
//      interna, arquivo do repositório (aberta de dentro do repositório e publicada) ou endereço externo;
//   4. o index.html aponta para arquivos que existem, inclusive as fontes;
//   5. os textos do Atlas não usam linguagem clínica e nenhum arquivo dele traz caminho desta máquina.
//
// Termina em «tudo certo» ou lista as falhas e sai com código 1.   node tools/atlas/fumaca.mjs   (ou npm run atlas:check)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {RAIZ, SAIDA, FOLHAS, compilar, serializar, arquivoDoCatalogo} from './gerar.mjs';
import {TEXTOS} from './textos.mjs';

const falhas = [];
const avisos = [];
const falha = (m) => falhas.push(m);
const abs = (rel) => path.join(RAIZ, ...rel.split('/'));
const existe = (rel) => fs.existsSync(abs(rel.replace(/\/$/, '')));
const ler = (rel) => fs.readFileSync(abs(rel), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const listar = (dir, re) => (existe(dir) ? fs.readdirSync(abs(dir)).filter((n) => re.test(n)).sort().map((n) => `${dir}/${n}`) : []);
const ATLAS_DIR = 'docs/atlas';
const PAGINAS = ['js/nucleo.js', 'js/folhas.js', 'js/drivers.js'];

// ---------------------------------------------------------------------------------------------------------------
// 1. O gerador e os dados gravados

let compilado = null;
try {
  compilado = compilar();
  for (const a of compilado.avisos) avisos.push(`gerador: ${a}`);
} catch (e) {
  falha(`o gerador falhou: ${e.message}`);
}
if (compilado) {
  for (const f of FOLHAS) {
    const rel = `${SAIDA}/${f}.js`;
    if (!existe(rel)) falha(`${rel} não existe: rode npm run atlas`);
    else if (ler(rel) !== serializar(f, compilado.dados[f])) falha(`${rel} não está em dia com os documentos: rode npm run atlas`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// 3a. A página no Node, com um DOM mínimo: o bastante para as folhas montarem os nós e a fumaça ler os links.

class No {
  constructor(tag) {
    this.tagName = tag ? tag.toUpperCase() : '#text';
    this.attrs = {};
    this.filhos = [];
    this.html = '';
    this.texto = '';
    this.hidden = false;
    this.classList = {add() {}, remove() {}, contains: () => false};
  }
  appendChild(c) {
    this.filhos.push(c);
    return c;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  getAttribute(k) {
    return k in this.attrs ? this.attrs[k] : null;
  }
  hasAttribute(k) {
    return k in this.attrs;
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
  addEventListener() {}
  querySelector() {
    return null;
  }
  querySelectorAll() {
    return [];
  }
  focus() {}
  scrollIntoView() {}
  set className(v) {
    this.attrs.class = String(v);
  }
  get className() {
    return this.attrs.class || '';
  }
  set textContent(v) {
    this.filhos = [];
    this.html = '';
    this.texto = String(v);
  }
  get textContent() {
    return this.texto + this.filhos.map((f) => f.textContent).join('');
  }
  set innerHTML(v) {
    this.filhos = [];
    this.html = String(v);
  }
  get innerHTML() {
    return this.html;
  }
}

function carregar(local) {
  const ctx = {console};
  ctx.window = ctx;
  ctx.setTimeout = () => 0;
  ctx.document = {
    createElement: (t) => new No(t),
    createTextNode: (s) => {
      const n = new No();
      n.texto = String(s);
      return n;
    },
    getElementById: () => null,
    querySelector: () => null,
    activeElement: null,
  };
  if (local) ctx.location = {pathname: '/repositorio/docs/atlas/index.html', hash: ''};
  vm.createContext(ctx);
  for (const rel of [`${ATLAS_DIR}/js/nucleo.js`, ...FOLHAS.map((f) => `${SAIDA}/${f}.js`), `${ATLAS_DIR}/js/folhas.js`, `${ATLAS_DIR}/js/drivers.js`]) {
    if (!existe(rel)) {
      falha(`${rel} não existe`);
      continue;
    }
    try {
      vm.runInContext(ler(rel), ctx, {filename: rel});
    } catch (e) {
      falha(`${rel} não carrega: ${e.message}`);
    }
  }
  return ctx.ATLAS;
}

const desesc = (s) => s.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');

function hrefsDe(no, out) {
  if (no == null || no === false) return out;
  if (Array.isArray(no)) {
    no.forEach((x) => hrefsDe(x, out));
    return out;
  }
  if (typeof no !== 'object') return out;
  if (no.attrs && no.attrs.href != null) out.push(no.attrs.href);
  if (no.html) for (const m of no.html.matchAll(/href="([^"]*)"/g)) out.push(desesc(m[1]));
  (no.filhos || []).forEach((f) => hrefsDe(f, out));
  return out;
}

const ATLAS = carregar(false);
const contagem = {links: 0, rotas: 0, gavetas: 0};
let repo = TEXTOS.repositorio;

if (ATLAS) {
  const faltas = Object.keys(ATLAS.faltas);
  if (faltas.length) falha(`dados que não carregaram: ${faltas.join(', ')}`);
  const chaves = ATLAS.folhas.map((f) => f.chave);
  for (const f of FOLHAS) if (!chaves.includes(f)) falha(`a folha «${f}» não está registrada no Atlas`);
  for (const f of FOLHAS) if (!ATLAS.dados[f]) falha(`os dados de «${f}» não estão registrados`);
  try {
    ATLAS.montar();
  } catch (e) {
    falha(`ATLAS.montar() falhou: ${e.message}`);
  }
  repo = (ATLAS.dados.panorama && ATLAS.dados.panorama.repositorio) || repo;
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Varredura própria do repositório: o que tem de estar no Atlas

const D = (ATLAS && ATLAS.dados) || {};
const ids = (lista, k = 'id') => new Set((lista || []).map((x) => x[k]));
const debitos = ids(D.debitos && D.debitos.itens);
const adrs = ids(D.decisoes && D.decisoes.adrs);
const decisoes = ids(D.decisoes && D.decisoes.decisoes);
const docs = ids(D.documentos && D.documentos.documentos, 'arquivo');
const drivers = ids(D.drivers && D.drivers.drivers, 'key');
const fontes = ids(D.drivers && D.drivers.fontes, 'chave');

// os débitos: toda linha das tabelas do livro e todo DT-NN citado em qualquer documento
const LIVRO = 'docs/DEBITOS-TECNICOS.md';
if (existe(LIVRO)) {
  for (const linha of ler(LIVRO).split('\n')) {
    const m = /^\|\s*(?:~~)?`?(?:~~)?(DT-\d{2,3})/.exec(linha);
    if (m && !debitos.has(m[1])) falha(`${m[1]} está no livro dos débitos e não está no Atlas`);
  }
} else falha(`${LIVRO} não existe`);

function mdDoRepositorio(dir, out = []) {
  for (const e of fs.readdirSync(abs(dir), {withFileTypes: true})) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (rel !== ATLAS_DIR && !e.name.startsWith('.')) mdDoRepositorio(rel, out);
    } else if (/\.md$/i.test(e.name)) out.push(rel);
  }
  return out;
}
const textos = ['README.md', 'CLAUDE.md'].filter(existe).concat(mdDoRepositorio('docs'));
for (const rel of textos) {
  const t = ler(rel);
  for (const m of new Set(t.match(/\bDT-\d{2,3}\b/g) || [])) if (!debitos.has(m)) falha(`${m}, citado em ${rel}, não está no Atlas (nem no livro, nem numa ADR)`);
}

// as ADRs, cada uma com a linha Status, e as decisões de cada uma
for (const rel of listar('docs/adrs', /^ADR-\d{3}.*\.md$/)) {
  const id = /ADR-\d{3}/.exec(rel)[0];
  if (!adrs.has(id)) falha(`${id} (${rel}) não está no Atlas`);
  const md = ler(rel);
  if (!/^>\s*\*\*Status:?\*\*/m.test(md)) avisos.push(`${rel} não tem a linha «> **Status:**»`);
  for (const linha of md.split('\n')) {
    const m = /^[-*]\s+`?(D-\d{2,3})`?\s*(?:—|–|-|:)/.exec(linha);
    if (m && !decisoes.has(m[1])) falha(`${m[1]}, definida em ${rel}, não está no Atlas`);
  }
}

// os documentos
for (const rel of [...listar('docs/kb', /^KB-\d{3}.*\.md$/), ...listar('docs/specs', /\.md$/), ...listar('docs/kb/subsidios', /\.md$/)]) {
  if (!docs.has(rel)) falha(`${rel} não está na folha de documentos`);
}

// os drivers e as fontes, lidos do catálogo
try {
  const cat = JSON.parse(ler(arquivoDoCatalogo().arquivo));
  for (const d of cat.drivers || []) if (!drivers.has(d.key)) falha(`o driver ${d.key} não está no Atlas`);
  for (const k of Object.keys(cat.fontes || {})) if (!fontes.has(k)) falha(`a fonte ${k} do catálogo não está no Atlas`);
} catch (e) {
  falha(`o catálogo de drivers não pôde ser lido: ${e.message}`);
}

// ---------------------------------------------------------------------------------------------------------------
// 3b. Cada folha, cada gaveta e cada link, com a página publicada e aberta de dentro do repositório

const DOMINIOS = /^https:\/\/(doi\.org|pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov|kdbnetworks\.github\.io)\//;

function conferirLink(A, href, onde, local) {
  contagem.links++;
  if (/crf\.ventra\.life/.test(href)) return falha(`${onde}: link para crf.ventra.life, que ainda não abre (D-70): ${href}`);
  if (href.startsWith('#/') || href === '#') {
    contagem.rotas++;
    if (!A.resolver(href)) falha(`${onde}: a rota ${href} não abre nada`);
    return;
  }
  if (href.startsWith(repo + '/')) {
    const resto = href.slice(repo.length + 1);
    if (/^commit\/[0-9a-f]{7,40}$/.test(resto)) return;
    const m = /^(?:blob|tree)\/[^/]+\/([^#?]+)/.exec(resto);
    if (!m) return falha(`${onde}: link do GitHub fora do formato: ${href}`);
    if (!existe(decodeURIComponent(m[1]))) falha(`${onde}: o arquivo ${m[1]} não existe no repositório`);
    return;
  }
  if (href === repo) return;
  if (/^https:\/\//.test(href)) {
    if (!DOMINIOS.test(href)) avisos.push(`${onde}: link externo fora dos domínios conhecidos: ${href}`);
    return;
  }
  if (local && href.startsWith('../../')) {
    const rel = path.posix.normalize(`${ATLAS_DIR}/${href.split('#')[0]}`);
    if (!existe(decodeURIComponent(rel))) falha(`${onde}: o arquivo ${rel} não existe (página aberta de dentro do repositório)`);
    return;
  }
  falha(`${onde}: link que a página não sabe abrir: ${href}`);
}

function conferirPagina(A, local) {
  if (!A) return;
  const modo = local ? 'aberta do repositório' : 'publicada';
  for (const def of A.folhas) {
    if (!A.dados[def.chave]) continue;
    const raiz = new No('main');
    try {
      def.desenhar(raiz, {folha: def.chave, id: '', q: {}});
    } catch (e) {
      falha(`a folha «${def.chave}» não desenha (${modo}): ${e.message}`);
      continue;
    }
    for (const href of hrefsDe(raiz, [])) conferirLink(A, href, `folha ${def.chave} (${modo})`, local);
    if (!def.gaveta) continue;
    for (const k of Object.keys(A.ents).filter((x) => x.startsWith(def.chave + '/'))) {
      const id = k.slice(def.chave.length + 1);
      let g = null;
      try {
        g = def.gaveta(id, {folha: def.chave, id, q: {}});
      } catch (e) {
        falha(`a gaveta de ${k} quebra (${modo}): ${e.message}`);
        continue;
      }
      if (!g && def.chave !== 'panorama') {
        falha(`a gaveta de ${k} não abre`);
        continue;
      }
      if (!g) continue;
      if (!local) contagem.gavetas++;
      for (const href of hrefsDe([g.titulo, g.corpo], [])) conferirLink(A, href, `gaveta ${k} (${modo})`, local);
    }
  }
  // as rotas de cada entidade
  for (const k of Object.keys(A.ents)) if (!A.resolver(A.rota(A.ents[k]))) falha(`a rota de ${k} não abre`);
}

conferirPagina(ATLAS, false);
conferirPagina(carregar(true), true);

// a busca acha o que deve achar
if (ATLAS && ATLAS.montado) {
  const primeiro = (q) => (ATLAS.buscar(q, 5)[0] || {}).id;
  const esperado = [
    ['DT-17', 'DT-17'],
    ['dt17', 'DT-17'],
    ['ADR-4', 'ADR-004'],
    ['D-59', 'D-59'],
  ];
  for (const [q, id] of esperado) if (debitos.has(id) || adrs.has(id) || decisoes.has(id)) if (primeiro(q) !== id) falha(`a busca por «${q}» não traz ${id} primeiro`);
  if (!ATLAS.buscar('lessa', 20).some((e) => e.folha === 'drivers')) falha('a busca por «lessa» não acha o driver nem a fonte');
  if (!ATLAS.buscar('capacidade de fechamento', 20).some((e) => e.folha === 'glossario')) falha('a busca por «capacidade de fechamento» não acha o termo do glossário');
  const total = ATLAS.indice.length;
  const unicos = new Set(ATLAS.indice.map((x) => x.e.folha + '/' + x.e.id)).size;
  if (unicos !== total) falha(`há ${total - unicos} itens com id repetido no índice da busca`);
}

// ---------------------------------------------------------------------------------------------------------------
// 4. O index.html e as fontes

const INDEX = `${ATLAS_DIR}/index.html`;
if (existe(INDEX)) {
  const html = ler(INDEX);
  for (const m of html.matchAll(/\b(?:src|href)="([^"#][^"]*)"/g)) {
    if (/^https?:/.test(m[1])) falha(`index.html carrega algo de fora: ${m[1]}`);
    else if (!existe(`${ATLAS_DIR}/${m[1]}`)) falha(`index.html aponta para ${m[1]}, que não existe`);
  }
  for (const f of FOLHAS) if (!html.includes(`src="dados/${f}.js"`)) falha(`index.html não carrega dados/${f}.js`);
  for (const p of PAGINAS) if (!html.includes(`src="${p}"`)) falha(`index.html não carrega ${p}`);
  if (!/class="pular"[^>]*>Ir para o conteúdo</.test(html)) falha('index.html perdeu o link «Ir para o conteúdo»');
  if (!/<html lang="pt-BR">/.test(html)) falha('index.html sem lang="pt-BR"');
} else falha(`${INDEX} não existe`);
const CSS = `${ATLAS_DIR}/atlas.css`;
if (existe(CSS)) {
  for (const m of ler(CSS).matchAll(/url\('?([^')]+)'?\)/g)) if (!existe(`${ATLAS_DIR}/${m[1]}`)) falha(`atlas.css aponta para ${m[1]}, que não existe`);
} else falha(`${CSS} não existe`);

// ---------------------------------------------------------------------------------------------------------------
// 5. Linguagem e privacidade

const CLINICA = /diagn[oó]stic|recomend|prescrev|vai melhorar/i;
const proibida = (t) => {
  const m = CLINICA.exec(t);
  return m ? t.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' ') : null;
};
const tt = proibida(JSON.stringify(TEXTOS));
if (tt) falha(`tools/atlas/textos.mjs usa linguagem clínica: «…${tt}…»`);
for (const rel of [INDEX, CSS, ...PAGINAS.map((p) => `${ATLAS_DIR}/${p}`)].filter(existe)) {
  const t = proibida(ler(rel));
  if (t) falha(`${rel} usa linguagem clínica: «…${t}…»`);
}

// o caminho de um disco (letra e dois-pontos), de uma pasta de usuário; [\x5c] é a barra invertida
const MAQUINA = /(?:^|[\s"'`(=])[A-Za-z]:[\x5c/][^\s"'`]*|\/(?:Users|home)\/[^\s"'`]+|[\x5c]Users[\x5c][^\s"'`]+/;
function arquivosDe(dir, out = []) {
  if (!existe(dir)) return out;
  for (const e of fs.readdirSync(abs(dir), {withFileTypes: true})) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) arquivosDe(rel, out);
    else if (/\.(html|css|js|mjs|json|md)$/.test(e.name)) out.push(rel);
  }
  return out;
}
for (const rel of [...arquivosDe(ATLAS_DIR), ...arquivosDe('tools/atlas')]) {
  const m = MAQUINA.exec(ler(rel));
  if (m) falha(`${rel} traz um caminho desta máquina: ${m[0].trim()}`);
}

// ---------------------------------------------------------------------------------------------------------------
// Resultado

for (const a of avisos) console.log(`aviso: ${a}`);
if (falhas.length) {
  console.error(`Atlas do CRF: ${falhas.length} ${falhas.length === 1 ? 'falha' : 'falhas'}.`);
  for (const f of falhas) console.error(`  - ${f}`);
  process.exitCode = 1;
} else {
  console.log(
    `Atlas do CRF: ${debitos.size} débitos, ${adrs.size} ADRs, ${decisoes.size} decisões, ${docs.size} documentos, ` +
      `${drivers.size} drivers e ${fontes.size} fontes conferidos; ${contagem.gavetas} gavetas e ${contagem.links} links ` +
      `(${contagem.rotas} rotas internas), na página publicada e na aberta do repositório.`,
  );
  console.log('tudo certo');
}
