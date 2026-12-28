// O gerador do Atlas do CRF. Lê os documentos do repositório e grava docs/atlas/dados/*.js, um arquivo por folha:
// JSON puro dentro de ATLAS.registrar(...), para a página abrir por file:// sem build. Nada em docs/atlas/dados/ se
// edita à mão: mudou um documento, rode `npm run atlas`.
//
// O que ele lê: docs/DEBITOS-TECNICOS.md, docs/INDICE-DECISOES.md, docs/adrs/ADR-*.md, docs/kb/KB-*.md,
// docs/kb/subsidios/*.md, docs/specs/*.md, o catálogo de drivers que core/drivers/catalogo.ts importa, as pastas
// das camadas do simulador e os textos fixos de tools/atlas/textos.mjs. A saída depende só desses arquivos (sem
// data, hora nem git), e por isso o fumaca.mjs consegue dizer se os dados gravados estão em dia.
//
// Node 24 ou mais novo, sem dependências.   node tools/atlas/gerar.mjs   (ou npm run atlas)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {TEXTOS} from './textos.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SAIDA = 'docs/atlas/dados';
export const FOLHAS = ['panorama', 'debitos', 'decisoes', 'documentos', 'drivers', 'glossario'];
export const DRIVERS = 'resources/js/simulador/core/drivers';

// ---------------------------------------------------------------------------------------------------------------
// Arquivos

const lidos = new Set();
const abs = (rel) => path.join(RAIZ, ...rel.replace(/\/$/, '').split('/'));
export const existe = (rel) => fs.existsSync(abs(rel));
export const ler = (rel) => {
  lidos.add(rel);
  return fs.readFileSync(abs(rel), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
};
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
/** Os arquivos de uma pasta cujo nome casa com `re`, em ordem estável (por código, não pelo idioma da máquina). */
export const listar = (dir, re) =>
  existe(dir)
    ? fs.readdirSync(abs(dir), {withFileTypes: true}).filter((e) => e.isFile() && re.test(e.name)).map((e) => e.name).sort(cmp).map((n) => `${dir}/${n}`)
    : [];

// ---------------------------------------------------------------------------------------------------------------
// Texto

export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const RE_ID = /\b(ADR-\d{3}|KB-\d{3}|DT-\d{2,3}|D-\d{2,3})\b/g;
const chaveId = (id) => {
  const m = /^([A-Z]+)-(\d+)/.exec(id);
  return m ? [m[1], Number(m[2])] : [id, 0];
};
export const cmpId = (a, b) => {
  const [pa, na] = chaveId(a);
  const [pb, nb] = chaveId(b);
  return pa === pb ? na - nb : cmp(pa, pb);
};
/** Os IDs do repositório (ADR-NNN, KB-NNN, DT-NN, D-NN) citados num texto, sem repetição e em ordem. */
export const idsEm = (texto) => [...new Set(String(texto).match(RE_ID) || [])].sort(cmpId);

/** Marca as linhas que estão dentro de uma cerca de código (```), onde título e tabela não valem. */
function emCodigo(linhas) {
  const dentro = [];
  let em = false;
  for (const l of linhas) {
    if (/^\s*```/.test(l)) {
      dentro.push(true);
      em = !em;
      continue;
    }
    dentro.push(em);
  }
  return dentro;
}

/** As seções de um Markdown: nível, título, primeira linha e corpo (até a próxima seção de nível igual ou menor). */
export function secoes(md) {
  const linhas = md.split('\n');
  const cod = emCodigo(linhas);
  const out = [];
  linhas.forEach((l, i) => {
    const m = !cod[i] && /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l);
    if (m) out.push({nivel: m[1].length, titulo: m[2].trim(), linha: i});
  });
  out.forEach((s, k) => {
    let fim = linhas.length;
    for (let j = k + 1; j < out.length; j++) {
      if (out[j].nivel <= s.nivel) {
        fim = out[j].linha;
        break;
      }
    }
    s.corpo = linhas.slice(s.linha + 1, fim).join('\n').replace(/\n-{3,}\s*$/, '').trim();
  });
  return out;
}

/** As células de uma linha de tabela, respeitando `código` e \|. */
export function celulas(linha) {
  let s = linha.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out = [];
  let cur = '';
  let codigo = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') {
      cur += '|';
      i++;
      continue;
    }
    if (c === '`') codigo = !codigo;
    if (c === '|' && !codigo) {
      out.push(cur.trim());
      cur = '';
      continue;
    }
    cur += c;
  }
  out.push(cur.trim());
  return out;
}

const SEPARADOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

/** Todas as tabelas de um Markdown: cabeçalho, linhas e onde terminam. */
export function tabelas(md) {
  const linhas = md.split('\n');
  const cod = emCodigo(linhas);
  const out = [];
  for (let i = 0; i < linhas.length - 1; i++) {
    if (cod[i] || !/^\s*\|/.test(linhas[i]) || !SEPARADOR.test(linhas[i + 1])) continue;
    const t = {cabecalho: celulas(linhas[i]), linhas: [], inicio: i};
    let j = i + 2;
    for (; j < linhas.length && /^\s*\|/.test(linhas[j]); j++) t.linhas.push(celulas(linhas[j]));
    t.fim = j;
    out.push(t);
    i = j - 1;
  }
  return out;
}

/** Reescreve os links relativos de um Markdown para caminhos a partir da raiz do repositório (`/docs/...`). */
export function reescrever(md, deArquivo) {
  const dir = path.posix.dirname(deArquivo);
  return String(md ?? '').replace(/\]\(([^)\s]+)\)/g, (m, alvo) => {
    if (/^(https?:|mailto:|#)/i.test(alvo) || alvo.startsWith('/')) return m;
    const k = alvo.indexOf('#');
    const p = k >= 0 ? alvo.slice(0, k) : alvo;
    const ancora = k >= 0 ? alvo.slice(k) : '';
    let r = path.posix.normalize(path.posix.join(dir, p || path.posix.basename(deArquivo)));
    if (p.endsWith('/') && !r.endsWith('/')) r += '/';
    return `](/${r}${ancora})`;
  });
}

/**
 * Um campo do cabeçalho em citação (`> **Status:** ...`): o texto até o próximo rótulo em negrito, a próxima linha
 * que começa em negrito ou o fim da citação.
 */
export function campo(md, rotulo) {
  const linhas = md.split('\n');
  const re = new RegExp(`^>\\s*\\*\\*${rotulo}[:.]\\*\\*\\s*(.*)$`);
  const i = linhas.findIndex((l) => re.test(l));
  if (i < 0) return null;
  const partes = [re.exec(linhas[i])[1]];
  for (let j = i + 1; j < linhas.length; j++) {
    if (!/^>/.test(linhas[j])) break;
    const t = linhas[j].replace(/^>\s?/, '');
    if (!t.trim() || /^\*\*/.test(t)) break;
    partes.push(t);
  }
  let txt = partes.join(' ').replace(/\s+/g, ' ').trim();
  const corte = txt.search(/\s\*\*[^*]{1,40}:\*\*/);
  if (corte > 0) txt = txt.slice(0, corte).trim();
  return txt;
}

const primeiroTitulo = (md, padrao) => (/^#\s+(.+)$/m.exec(md) || [null, padrao])[1].trim();

// ---------------------------------------------------------------------------------------------------------------
// Decisões

const ESTADOS = [
  ['revogad', 'revogada'],
  ['superad', 'superada'],
  ['ratificad', 'ratificada'],
  ['retroativ', 'registro retroativo'],
  ['propost', 'proposta'],
  ['rascunho', 'rascunho'],
  ['aceit', 'aceita'],
];

/** A classe do status de uma ADR: a palavra-chave do primeiro trecho em negrito, ou do texto todo. */
export function classeDoStatus(txt) {
  if (!txt) return 'sem status';
  const primeiro = norm((/\*\*(.+?)\*\*/.exec(txt) || [null, txt])[1]);
  for (const [k, v] of ESTADOS) if (primeiro.includes(k)) return v;
  const todo = norm(txt);
  for (const [k, v] of ESTADOS) if (todo.includes(k)) return v;
  return 'outro';
}

const RE_DECISAO = /^[-*]\s+`?(D-\d{2,3})`?\s*(?:—|–|-|:)\s*(.*)$/;

function compilarAdr(arq) {
  const md = ler(arq);
  const id = /ADR-\d{3}/.exec(path.posix.basename(arq))[0];
  const h1 = primeiroTitulo(md, id);
  const titulo = h1.replace(/^.*?\bADR-\d+\b\s*[—–:-]\s*/, '').trim() || h1;
  const statusMd = campo(md, 'Status');
  const primeiroNegrito = statusMd ? (/\*\*(.+?)\*\*/.exec(statusMd) || [null, ''])[1] : '';
  const data = /(\d{2}\/\d{2}\/\d{4})/.exec(primeiroNegrito) || /(\d{2}\/\d{2}\/\d{4})/.exec(statusMd || '');
  const secs = secoes(md).filter((s) => s.nivel === 2);
  const tese = secs.find((s) => /tese/i.test(s.titulo));

  const linhas = md.split('\n');
  const cod = emCodigo(linhas);
  const decisoes = [];
  let secao = '';
  for (let i = 0; i < linhas.length; i++) {
    if (cod[i]) continue;
    const h = /^##\s+(.+)$/.exec(linhas[i]);
    if (h) {
      secao = h[1].trim();
      continue;
    }
    const m = RE_DECISAO.exec(linhas[i]);
    if (!m) continue;
    const corpo = [m[2]];
    let j = i + 1;
    for (; j < linhas.length; j++) {
      const l = linhas[j];
      if (!l.trim()) corpo.push('');
      else if (/^\s{2,}\S/.test(l)) corpo.push(l.replace(/^ {2}/, ''));
      else break;
    }
    while (corpo.length && !corpo[corpo.length - 1]) corpo.pop();
    i = j - 1;
    let texto = corpo.join('\n');
    let tit = '';
    const b = /^\*\*([\s\S]+?)\*\*\s*/.exec(texto);
    if (b) {
      tit = b[1].replace(/\s+/g, ' ').trim().replace(/[.,:;]$/, '');
      texto = texto.slice(b[0].length);
    }
    decisoes.push({id: m[1], n: Number(m[1].slice(2)), adr: id, titulo: tit, md: reescrever(texto.trim(), arq), secao});
  }

  // os débitos que nascem aqui: os do cabeçalho e os das tabelas com gatilho de quitação
  const gatilhos = [];
  for (const t of tabelas(md)) {
    const cab = t.cabecalho.map(norm);
    const g = cab.findIndex((c) => c.includes('gatilho'));
    if (g < 0) continue;
    const d = cab.findIndex((c) => c.startsWith('debito'));
    for (const c of t.linhas) {
      const dt = /DT-\d{2,3}/.exec(c[0] || '');
      if (dt) gatilhos.push({id: dt[0], adr: id, gatilho_md: reescrever(c[g] || '', arq), debito_md: reescrever(d >= 0 ? c[d] : '', arq)});
    }
  }
  const debitos = [...new Set([...idsEm(campo(md, 'Débitos') || ''), ...gatilhos.map((g) => g.id)])].filter((x) => x.startsWith('DT-')).sort(cmpId);

  return {
    adr: {
      id,
      n: Number(id.slice(4)),
      titulo,
      arquivo: arq,
      status_md: statusMd ? reescrever(statusMd, arq) : '',
      status: classeDoStatus(statusMd),
      status_data: data ? data[1] : null,
      tese_md: tese ? reescrever(tese.corpo, arq) : '',
      secoes: secs.map((s) => s.titulo),
      decisoes: decisoes.map((d) => d.id),
      debitos,
      faixas: [],
      cita: idsEm(md).filter((x) => x !== id && !decisoes.some((d) => d.id === x)),
      linhas: linhas.length,
    },
    decisoes,
    gatilhos,
    texto: md,
  };
}

function compilarIndice() {
  const arq = 'docs/INDICE-DECISOES.md';
  const md = ler(arq);
  const faixas = [];
  for (const t of tabelas(md)) {
    const cab = t.cabecalho.map(norm);
    if (!cab[0].startsWith('faixa')) continue;
    const col = (nome) => cab.findIndex((c) => c.startsWith(nome));
    const [ca, cv, ce] = [col('assunto'), col('veiculo'), col('estado')];
    for (const c of t.linhas) {
      const nums = [...(c[0] || '').matchAll(/D-(\d{2,3})/g)].map((m) => Number(m[1]));
      if (!nums.length) continue;
      const assunto = ca >= 0 ? c[ca] : '';
      const estado = ce >= 0 ? c[ce] : '';
      const veiculo = /ADR-\d{3}/.exec(cv >= 0 ? c[cv] : '');
      faixas.push({
        faixa_md: c[0],
        de: Math.min(...nums),
        ate: Math.max(...nums),
        assunto_md: reescrever(assunto, arq),
        veiculo: veiculo ? veiculo[0] : null,
        estado_md: reescrever(estado, arq),
        livre: /livre/.test(norm(estado)) || /^[—–-]?$/.test(assunto.trim()),
      });
    }
  }
  const rev = secoes(md).find((s) => s.nivel === 2 && /revogad/i.test(s.titulo));
  return {arquivo: arq, faixas, revogadas_md: rev ? reescrever(rev.corpo, arq) : '', texto: md};
}

// ---------------------------------------------------------------------------------------------------------------
// Débitos

const classeDaPrioridade = (p) => {
  const n = norm(p).trim();
  if (n.startsWith('alta')) return 'alta';
  if (n.startsWith('media')) return 'media';
  if (n.startsWith('baixa')) return 'baixa';
  return 'sem';
};

function compilarDebitos(gatilhos) {
  const arq = 'docs/DEBITOS-TECNICOS.md';
  const md = ler(arq);
  const linhasMd = md.split('\n');
  const itens = [];
  const vistos = new Set();
  const notas = [];
  for (const t of tabelas(md)) {
    const cab = t.cabecalho.map(norm);
    if (cab[0] !== 'id') continue;
    const col = (nome) => cab.findIndex((c, k) => k > 0 && c.startsWith(nome));
    const ci = {debito: col('debito'), modo: col('modo'), prioridade: col('prioridade'), origem: col('origem')};
    const usadas = new Set([0, ...Object.values(ci)]);
    for (const c of t.linhas) {
      const m = /DT-\d{2,3}/.exec(c[0] || '');
      if (!m || vistos.has(m[0])) continue;
      vistos.add(m[0]);
      const quitado = /~~[^~]*DT-\d+[^~]*~~/.test(c[0]);
      let quitacao = null;
      if (quitado) {
        const linha = c.join(' | ');
        const data = [/(\d{4}-\d{2}-\d{2})/, /(\d{2}\/\d{2}\/\d{4})/].map((re) => re.exec(c[0]) || re.exec(linha)).find(Boolean);
        const commit = /`([0-9a-f]{7,40})`/.exec(c[0]) || /`([0-9a-f]{7,40})`/.exec(linha);
        quitacao = {data: data ? data[1] : null, commit: commit ? commit[1] : null};
      }
      const extras = {};
      t.cabecalho.forEach((h, k) => {
        if (!usadas.has(k) && c[k]) extras[h] = reescrever(c[k], arq);
      });
      const pega = (k) => (k >= 0 ? reescrever(c[k] || '', arq) : '');
      const prioridade = ci.prioridade >= 0 ? (c[ci.prioridade] || '').replace(/~~/g, '').trim() : '';
      itens.push({
        id: m[0],
        n: Number(m[0].slice(3)),
        estado: quitado ? 'quitado' : 'aberto',
        quitacao,
        no_livro: true,
        debito_md: pega(ci.debito),
        modo_md: pega(ci.modo),
        prioridade,
        prioridade_classe: classeDaPrioridade(prioridade),
        origem_md: pega(ci.origem),
        gatilho_md: '',
        gatilho_adr: null,
        extras,
        citado_em: [],
      });
    }
    // o texto logo depois da tabela, até a próxima seção, é nota do quadro
    const resto = [];
    for (let j = t.fim; j < linhasMd.length && !/^#{1,6}\s/.test(linhasMd[j]) && !/^\s*\|/.test(linhasMd[j]); j++) resto.push(linhasMd[j]);
    const nota = resto.join('\n').replace(/^-{3,}\s*$/gm, '').trim();
    if (nota) notas.push(reescrever(nota, arq));
  }
  for (const g of gatilhos) {
    let it = itens.find((x) => x.id === g.id);
    if (!it) {
      // débito que nasceu numa ADR e ainda não tem linha no livro: entra assim mesmo, marcado
      it = {
        id: g.id,
        n: Number(g.id.slice(3)),
        estado: 'aberto',
        quitacao: null,
        no_livro: false,
        debito_md: g.debito_md,
        modo_md: '',
        prioridade: '',
        prioridade_classe: 'sem',
        origem_md: `[${g.adr}](/docs/adrs/${g.adr}.md)`,
        gatilho_md: '',
        gatilho_adr: null,
        extras: {},
        citado_em: [],
      };
      itens.push(it);
    }
    if (!it.gatilho_md) {
      it.gatilho_md = g.gatilho_md;
      it.gatilho_adr = g.adr;
    }
  }
  itens.sort((a, b) => a.n - b.n);
  return {arquivo: arq, itens, notas_md: notas, texto: md};
}

// ---------------------------------------------------------------------------------------------------------------
// Documentos

function compilarDocumento(arq, tipo) {
  const md = ler(arq);
  const base = path.posix.basename(arq, '.md');
  const id = tipo === 'KB' ? (/KB-\d{3}/.exec(base) || [base])[0] : base;
  const h1 = primeiroTitulo(md, base);
  let titulo = h1;
  if (tipo === 'KB') titulo = h1.replace(/^KB-\d+\s*[—–:-]\s*/, '');
  if (tipo === 'spec') titulo = h1.replace(/^Spec\s*[—–:-]\s*/i, '');
  let resumo = campo(md, 'Natureza');
  if (!resumo) {
    // sem cabeçalho em citação (os subsídios): os parágrafos entre o título e a primeira seção
    const linhas = md.split('\n');
    const i = linhas.findIndex((l) => /^#\s/.test(l));
    const fim = linhas.findIndex((l, k) => k > i && /^#{2,6}\s/.test(l));
    resumo = linhas.slice(i + 1, fim < 0 ? linhas.length : fim).join('\n').trim();
  }
  const aberto = /\*\*Aberto em:\*\*\s*(\d{4}-\d{2}-\d{2})/.exec(md);
  const dataNoNome = /^(\d{4}-\d{2}-\d{2})/.exec(base);
  const dataNoResumo = /(\d{2})\/(\d{2})\/(\d{4})/.exec(resumo || '');
  return {
    doc: {
      id,
      tipo,
      titulo,
      arquivo: arq,
      resumo_md: reescrever(resumo, arq),
      data: aberto ? aberto[1] : dataNoNome ? dataNoNome[1] : dataNoResumo ? `${dataNoResumo[3]}-${dataNoResumo[2]}-${dataNoResumo[1]}` : null,
      secoes: secoes(md).filter((s) => s.nivel === 2).map((s) => s.titulo),
      cita: idsEm(md).filter((x) => x !== id),
      citado_por: [],
      linhas: md.split('\n').length,
    },
    texto: md,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Drivers

const versao = (arq) => (/v([\d.]+)\.json$/.exec(arq) || [null, '0'])[1].split('.').map(Number);
const cmpVersao = (a, b) => {
  const [va, vb] = [versao(a), versao(b)];
  for (let i = 0; i < Math.max(va.length, vb.length); i++) if ((va[i] || 0) !== (vb[i] || 0)) return (va[i] || 0) - (vb[i] || 0);
  return 0;
};

/** O catálogo em uso: o que core/drivers/catalogo.ts importa; sem ele, a versão mais nova da pasta dados/. */
export function arquivoDoCatalogo() {
  const todos = listar(`${DRIVERS}/dados`, /^crf-drivers-v[\d.]+\.json$/).sort(cmpVersao);
  const cat = `${DRIVERS}/catalogo.ts`;
  if (existe(cat)) {
    const m = /from\s+['"]\.\/(dados\/crf-drivers-v[\d.]+\.json)['"]/.exec(ler(cat));
    if (m && existe(`${DRIVERS}/${m[1]}`)) return {arquivo: `${DRIVERS}/${m[1]}`, todos};
  }
  if (!todos.length) throw new Error(`nenhum catálogo de drivers em ${DRIVERS}/dados/`);
  return {arquivo: todos[todos.length - 1], todos};
}

/** «Lessa 2021»: o sobrenome do primeiro autor e o ano da publicação, a partir da citação. */
function rotuloDaFonte(cit, chave) {
  const nome = [];
  for (const tok of String(cit).split(/\s+/)) {
    const t = tok.replace(/[,.;]+$/, '');
    if (nome.length && /^[A-Z]{1,4}$/.test(t)) break;
    nome.push(t);
    if (/[,.]$/.test(tok) || nome.length > 3) break;
  }
  const ano = /\b((?:19|20)\d{2})(?=;|$)/.exec(cit) || [...String(cit).matchAll(/\b((?:19|20)\d{2})\b/g)].pop() || /((?:19|20)\d{2})/.exec(chave);
  return `${nome.join(' ')}${ano ? ' ' + ano[1] : ''}`.trim();
}

function percorrer(x, fn, chave = '') {
  if (Array.isArray(x)) x.forEach((v) => percorrer(v, fn, chave));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) percorrer(v, fn, k);
  else fn(chave, x);
}

function compilarDrivers(avisos) {
  const {arquivo, todos} = arquivoDoCatalogo();
  const j = JSON.parse(ler(arquivo));
  const chaves = Object.keys(j.fontes || {});
  const fontesDoDriver = {};
  const citadasNoDriver = {};
  for (const d of j.drivers) {
    const diretas = new Set();
    const citadas = new Set();
    percorrer(d, (k, v) => {
      if (typeof v !== 'string') return;
      if ((k === 'fonte' || k === 'fonte_2') && j.fontes[v]) diretas.add(v);
      else for (const f of chaves) if (new RegExp(`(^|[^\\w-])${f.replace(/[-]/g, '\\-')}(?![\\w-])`).test(v)) citadas.add(f);
    });
    fontesDoDriver[d.key] = [...diretas];
    citadasNoDriver[d.key] = [...citadas].filter((f) => !diretas.has(f));
    percorrer(d, (k, v) => {
      if ((k === 'fonte' || k === 'fonte_2') && typeof v === 'string' && !j.fontes[v]) avisos.push(`o driver ${d.key} cita a fonte «${v}», que não está no catálogo`);
    });
    if (d.cenario && !TEXTOS.cenarios[d.cenario]) avisos.push(`o driver ${d.key} aponta o cenário «${d.cenario}», sem rótulo em tools/atlas/textos.mjs`);
  }
  const fontes = chaves.map((k) => {
    const f = j.fontes[k];
    return {
      chave: k,
      ...f,
      rotulo: rotuloDaFonte(f.cit, k),
      nivel: String(f.leitura || 'não informado').split(';')[0].trim(),
      usada_por: j.drivers.filter((d) => fontesDoDriver[d.key].includes(k)).map((d) => d.key),
      citada_em: j.drivers.filter((d) => citadasNoDriver[d.key].includes(k)).map((d) => d.key),
    };
  });
  // dois artigos do mesmo autor e ano (Hewlett 1974, partes II e III) ganham o sufixo da chave no rótulo
  const vezes = {};
  for (const f of fontes) vezes[f.rotulo] = (vezes[f.rotulo] || 0) + 1;
  for (const f of fontes) {
    if (vezes[f.rotulo] < 2) continue;
    const m = /-(i{1,3}|iv|v|vi{1,3}|[a-z])$/i.exec(f.chave);
    f.rotulo += m ? ` (${m[1].toUpperCase()})` : ` (${f.chave})`;
  }
  return {
    arquivo,
    versao: j.versao ?? null,
    data: j.data ?? null,
    aviso: j.aviso ?? '',
    substitui: j.substitui ?? null,
    status_possiveis: j.status_possiveis || [],
    outras_versoes: todos.filter((a) => a !== arquivo),
    drivers: j.drivers,
    fontes,
    fontes_do_driver: fontesDoDriver,
    citadas_no_driver: citadasNoDriver,
    casos_de_conferencia: j.casos_de_conferencia || [],
    casos_volumes_medidos: j.casos_volumes_medidos || [],
    cenarios: TEXTOS.cenarios,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Glossário e panorama

function resolverRef(ref, ctx, onde) {
  const r = typeof ref === 'string' ? {ref} : ref;
  const x = r.ref;
  let rotulo = r.rotulo;
  let alvo;
  if (/^D-\d+$/.test(x)) {
    const d = ctx.decisao[x];
    if (!d) throw new Error(`${onde}: a decisão ${x} não existe em nenhuma ADR`);
    alvo = `#/decisoes/${x}`;
    rotulo ||= `${d.adr} · ${x}`;
  } else if (/^DT-\d+$/.test(x)) {
    if (!ctx.debito[x]) throw new Error(`${onde}: o débito ${x} não está no livro`);
    alvo = `#/debitos/${x}`;
    rotulo ||= x;
  } else if (/^ADR-\d+$/.test(x)) {
    if (!ctx.adr[x]) throw new Error(`${onde}: a ${x} não existe`);
    alvo = `#/decisoes/${x}`;
    rotulo ||= x;
  } else if (x.startsWith('driver:')) {
    const d = ctx.driver[x.slice(7)];
    if (!d) throw new Error(`${onde}: o driver ${x.slice(7)} não está no catálogo`);
    alvo = `#/drivers/${d.key}`;
    rotulo ||= `driver ${d.key}`;
  } else if (x.startsWith('fonte:')) {
    const f = ctx.fonte[x.slice(6)];
    if (!f) throw new Error(`${onde}: a fonte ${x.slice(6)} não está no catálogo`);
    alvo = `#/drivers/fonte/${f.chave}`;
    rotulo ||= f.rotulo;
  } else if (ctx.doc[x]) {
    alvo = `#/documentos/${x}`;
    rotulo ||= x;
  } else if (existe(x)) {
    const d = ctx.docPorArquivo[x];
    alvo = d ? `#/documentos/${d.id}` : `/${x}`;
    rotulo ||= d ? d.id : path.posix.basename(x) === 'README.md' ? x : path.posix.basename(x);
  } else {
    throw new Error(`${onde}: referência que não existe no repositório: ${x}`);
  }
  return {rotulo, alvo};
}

function compilarGlossario(ctx) {
  const ids = new Set();
  const termos = TEXTOS.glossario.map((t) => {
    if (!t.id || !t.termo || !t.md || !t.fontes?.length) throw new Error(`glossário: o termo «${t.termo || t.id}» precisa de id, termo, md e fontes`);
    if (ids.has(t.id)) throw new Error(`glossário: id repetido: ${t.id}`);
    ids.add(t.id);
    return {
      id: t.id,
      termo: t.termo,
      por_extenso: t.porExtenso || '',
      md: t.md,
      fontes: t.fontes.map((f) => resolverRef(f, ctx, `glossário «${t.termo}»`)),
      ver: t.ver || [],
    };
  });
  for (const t of termos) for (const v of t.ver) if (!ids.has(v)) throw new Error(`glossário: «${t.termo}» manda ver «${v}», que não existe`);
  termos.sort((a, b) => cmp(norm(a.termo), norm(b.termo)) || cmp(a.termo, b.termo));
  return {termos};
}

function compilarPanorama() {
  const P = TEXTOS.panorama;
  const camadas = P.camadas.map((c) => {
    if (!existe(c.pasta)) throw new Error(`panorama: a pasta da camada ${c.id} não existe: ${c.pasta}`);
    const ents = fs.readdirSync(abs(c.pasta), {withFileTypes: true});
    return {
      id: c.id,
      pasta: `${c.pasta}/`,
      md: c.md,
      arquivos: ents.filter((e) => e.isFile()).map((e) => e.name).sort(cmp),
      pastas: ents.filter((e) => e.isDirectory()).map((e) => e.name).sort(cmp),
    };
  });
  return {
    titulo: TEXTOS.titulo,
    repositorio: TEXTOS.repositorio,
    ramo: TEXTOS.ramo,
    lede: P.lede,
    o_que_e_md: P.oQueE,
    portas_md: P.portasIntro,
    portas: P.portas,
    modelo: P.modelo,
    camadas_md: P.camadasIntro,
    camadas,
    compilacao_md: P.compilacao,
    autoria_md: P.autoria,
    intros: TEXTOS.folhas,
    fontes_lidas: [],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Tudo junto

/** Compila as seis folhas. Devolve os dados e os avisos (o que não impede a página, mas merece olho). */
export function compilar() {
  lidos.clear();
  const avisos = [];

  const adrsC = listar('docs/adrs', /^ADR-\d{3}.*\.md$/).map(compilarAdr);
  const indice = compilarIndice();
  const adrs = adrsC.map((a) => a.adr);
  const decisoes = adrsC.flatMap((a) => a.decisoes).sort((a, b) => a.n - b.n);
  const repetidas = decisoes.filter((d, i) => decisoes.findIndex((x) => x.id === d.id) !== i);
  for (const d of repetidas) avisos.push(`${d.id} aparece em mais de uma ADR (${decisoes.filter((x) => x.id === d.id).map((x) => x.adr).join(', ')})`);
  for (const a of adrs) {
    a.faixas = indice.faixas.filter((f) => f.veiculo === a.id && !f.livre).map((f) => (f.de === f.ate ? `D-${String(f.de).padStart(2, '0')}` : `D-${String(f.de).padStart(2, '0')} a D-${String(f.ate).padStart(2, '0')}`));
    if (!a.status_md) avisos.push(`${a.id} sem a linha «> **Status:**» no cabeçalho`);
    for (const id of a.decisoes) {
      const n = Number(id.slice(2));
      const dentro = indice.faixas.some((f) => f.veiculo === a.id && n >= f.de && n <= f.ate);
      if (!dentro) avisos.push(`${id} está na ${a.id}, fora das faixas que o índice de decisões dá a ela`);
    }
  }
  for (const f of indice.faixas) if (f.veiculo && !adrs.some((a) => a.id === f.veiculo)) avisos.push(`o índice de decisões aponta a ${f.veiculo}, que não existe em docs/adrs/`);

  const gatilhos = adrsC.flatMap((a) => a.gatilhos);
  const deb = compilarDebitos(gatilhos);
  for (const it of deb.itens) if (!it.no_livro) avisos.push(`${it.id} nasce na ${it.gatilho_adr} e não tem linha no livro dos débitos`);
  // os débitos de uma ADR: os que ela declara e os que o livro diz que vieram dela
  for (const a of adrs) {
    const doLivro = deb.itens.filter((it) => idsEm(it.origem_md).includes(a.id)).map((it) => it.id);
    a.debitos = [...new Set([...a.debitos, ...doLivro])].sort(cmpId);
  }

  const docsC = [
    ...listar('docs/kb', /^KB-\d{3}.*\.md$/).map((a) => compilarDocumento(a, 'KB')),
    ...listar('docs/specs', /\.md$/).map((a) => compilarDocumento(a, 'spec')),
    ...listar('docs/kb/subsidios', /\.md$/).map((a) => compilarDocumento(a, 'subsídio')),
  ];
  const docs = docsC.map((d) => d.doc);

  // quem cita quem: por ID (ADR, KB, DT) ou pelo caminho e pelo nome do arquivo
  const textos = [
    ...adrsC.map((a) => ({id: a.adr.id, texto: a.texto})),
    ...docsC.map((d) => ({id: d.doc.id, texto: d.texto})),
  ];
  const menciona = (texto, alvo) => {
    if (/^(ADR|KB)-\d{3}$/.test(alvo.id)) return new RegExp(`\\b${alvo.id}\\b`).test(texto);
    return texto.includes(path.posix.basename(alvo.arquivo)) || texto.includes(alvo.arquivo.replace(/^docs\//, ''));
  };
  for (const d of [...docs, ...adrs]) d.citado_por = textos.filter((t) => t.id !== d.id && menciona(t.texto, d)).map((t) => t.id);
  for (const it of deb.itens) {
    it.citado_em = textos.filter((t) => new RegExp(`\\b${it.id}\\b`).test(t.texto)).map((t) => t.id);
  }

  const drivers = compilarDrivers(avisos);

  const ctx = {
    decisao: Object.fromEntries(decisoes.map((d) => [d.id, d])),
    debito: Object.fromEntries(deb.itens.map((d) => [d.id, d])),
    adr: Object.fromEntries(adrs.map((a) => [a.id, a])),
    doc: Object.fromEntries(docs.map((d) => [d.id, d])),
    docPorArquivo: Object.fromEntries(docs.map((d) => [d.arquivo, d])),
    driver: Object.fromEntries(drivers.drivers.map((d) => [d.key, d])),
    fonte: Object.fromEntries(drivers.fontes.map((f) => [f.chave, f])),
  };
  for (const p of TEXTOS.panorama.portas) for (const id of p.debitos || []) if (!ctx.debito[id]) throw new Error(`panorama: a porta ${p.id} cita ${id}, que não está no livro`);
  const glossario = compilarGlossario(ctx);
  const panorama = compilarPanorama();
  panorama.fontes_lidas = [...lidos, 'tools/atlas/textos.mjs'].sort(cmp);

  return {
    dados: {
      panorama,
      debitos: {arquivo: deb.arquivo, itens: deb.itens, notas_md: deb.notas_md},
      decisoes: {arquivo_indice: indice.arquivo, adrs, decisoes, faixas: indice.faixas, revogadas_md: indice.revogadas_md},
      documentos: {documentos: docs},
      drivers,
      glossario,
    },
    avisos,
  };
}

/** O texto de um arquivo de dados: JSON puro dentro de uma chamada, que a página carrega por <script>. */
export function serializar(folha, dado) {
  return (
    `// Atlas do CRF: dados da folha «${folha}». Gerado por tools/atlas/gerar.mjs a partir dos documentos do\n` +
    `// repositório; não edite à mão: mude a origem e rode \`npm run atlas\`.\n` +
    `ATLAS.registrar(${JSON.stringify(folha)}, ${JSON.stringify(dado, null, 1)});\n`
  );
}

export function gravar() {
  const {dados, avisos} = compilar();
  fs.mkdirSync(abs(SAIDA), {recursive: true});
  const mudou = [];
  for (const f of FOLHAS) {
    const arq = abs(`${SAIDA}/${f}.js`);
    const novo = serializar(f, dados[f]);
    const velho = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8').replace(/\r\n?/g, '\n') : null;
    if (velho !== novo) {
      fs.writeFileSync(arq, novo);
      mudou.push(f);
    }
  }
  const abertos = dados.debitos.itens.filter((d) => d.estado === 'aberto').length;
  console.log(
    `Atlas do CRF: ${dados.debitos.itens.length} débitos (${abertos} abertos), ${dados.decisoes.adrs.length} ADRs, ` +
      `${dados.decisoes.decisoes.length} decisões, ${dados.documentos.documentos.length} documentos, ` +
      `${dados.drivers.drivers.length} drivers, ${dados.drivers.fontes.length} fontes, ${dados.glossario.termos.length} termos.`,
  );
  console.log(mudou.length ? `Gravado em ${SAIDA}/: ${mudou.map((f) => f + '.js').join(', ')}.` : 'Nada mudou.');
  for (const a of avisos) console.log(`aviso: ${a}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    gravar();
  } catch (e) {
    console.error(`O Atlas não foi gerado: ${e.message}`);
    process.exitCode = 1;
  }
}
