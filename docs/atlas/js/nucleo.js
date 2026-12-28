/* Atlas do CRF: o núcleo.
 *
 * O registro dos dados, as rotas por hash, o Markdown leve, os links, a busca e a gaveta de detalhe. Script
 * clássico, sem dependência e sem rede, para a página abrir por file://. Carregar este arquivo não toca o DOM: o DOM
 * só entra em ATLAS.partir(). Por isso tools/atlas/fumaca.mjs consegue carregá-lo no Node e conferir os dados, os
 * links e a busca. */
(function (raiz) {
  'use strict';

  const ATLAS = {
    dados: {},
    faltas: {},
    folhas: [],
    porChave: {},
    ents: {}, // 'folha/id' → entidade
    porCodigo: {}, // 'DT-03', 'ADR-004', 'D-55', 'KB-002', 'spec-drivers' → entidade
    porArquivo: {}, // 'docs/adrs/ADR-004.md' → entidade
    indice: [],
    montado: false,
  };
  raiz.ATLAS = ATLAS;

  /* ------------------------------------------------------------------------------------------------------------ *
   * Registro                                                                                                      */

  ATLAS.registrar = function (chave, dado) {
    ATLAS.dados[chave] = dado;
    delete ATLAS.faltas[chave];
  };
  /* Chamado pelo onerror do <script> de um arquivo de dados que não carregou. */
  ATLAS.faltou = function (chave) {
    if (!ATLAS.dados[chave]) ATLAS.faltas[chave] = true;
  };
  /* Uma folha: {chave, nome, ordem, contagem(), entidades(), desenhar(raiz, ctx), gaveta?(id, ctx), secoes?}. Em secoes vão
   * os ids das seções que se abrem pelo endereço #/folha/secao. */
  ATLAS.folha = function (def) {
    ATLAS.folhas.push(def);
    ATLAS.folhas.sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
    ATLAS.porChave[def.chave] = def;
  };

  /* ------------------------------------------------------------------------------------------------------------ *
   * Texto                                                                                                         */

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const desesc = (s) => String(s).replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  const norm = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  ATLAS.esc = esc;
  ATLAS.norm = norm;

  /* Número em PT-BR: vírgula decimal, ponto de milhar a partir de 1.000, sinal de menos tipográfico, nunca «−0». As
   * casas decimais ficam como vieram do documento. */
  ATLAS.num = function (n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    let s = String(n);
    if (/e/i.test(s)) s = n.toFixed(12).replace(/0+$/, '').replace(/\.$/, '');
    const neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    const p = s.split('.');
    let inteiro = p[0];
    if (inteiro.length > 3) inteiro = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    s = inteiro + (p[1] ? ',' + p[1] : '');
    return neg && /[1-9]/.test(s) ? '\u2212' + s : s;
  };

  /* 2026-12-28 → 28/12/2026 */
  ATLAS.data = function (s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? m[3] + '/' + m[2] + '/' + m[1] : String(s || '');
  };

  ATLAS.plural = (n, um, muitos) => ATLAS.num(n) + ' ' + (n === 1 ? um : muitos);

  /* O texto de um Markdown sem a marcação, para a busca e para títulos. */
  ATLAS.plano = function (md) {
    return String(md || '')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*~]{2}([^*~]*)[*~]{2}/g, '$1')
      .replace(/^\s*[-*>|#]+\s*/gm, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  /* ------------------------------------------------------------------------------------------------------------ *
   * Links                                                                                                         */

  const pagina = () => (typeof location !== 'undefined' ? location : null);

  /* A página aberta de dentro do repositório (file:// ou um servidor local na raiz) liga os arquivos pelo caminho
   * relativo; publicada (o GitHub Pages), liga ao GitHub. */
  ATLAS.local = function () {
    const p = pagina();
    return !!p && /\/docs\/atlas\/(index\.html)?$/.test(p.pathname);
  };

  ATLAS.arquivo = function (caminho) {
    const c = String(caminho).replace(/^\//, '');
    if (ATLAS.local()) return '../../' + c;
    const P = ATLAS.dados.panorama || {};
    const repo = P.repositorio || 'https://github.com/kdbnetworks/ventra-crf';
    const ramo = P.ramo || 'main';
    return repo + (/\/$/.test(c) ? '/tree/' : '/blob/') + ramo + '/' + c.replace(/\/$/, '');
  };

  ATLAS.rota = (e) => '#/' + e.folha + '/' + e.id;

  /* Para onde vai um alvo de link dos dados: '#/folha/id', '/caminho/no/repositorio' ou 'https://...'. */
  ATLAS.alvo = function (alvo) {
    alvo = String(alvo || '');
    if (/^#\//.test(alvo)) return {href: alvo};
    if (/^(https?:|mailto:)/i.test(alvo)) return {href: alvo, externo: true};
    if (alvo.charAt(0) === '/') {
      let p = alvo.slice(1);
      let ancora = '';
      const k = p.indexOf('#');
      if (k >= 0) {
        ancora = p.slice(k);
        p = p.slice(0, k);
      }
      const e = ATLAS.porArquivo[p];
      if (e) return {href: ATLAS.rota(e)};
      return {href: ATLAS.arquivo(p) + ancora, arquivo: true, externo: !ATLAS.local()};
    }
    return null;
  };

  const linkHtml = function (alvo, dentro) {
    const a = ATLAS.alvo(alvo);
    if (!a) return dentro;
    return '<a href="' + esc(a.href) + '"' + (a.externo ? ' target="_blank" rel="noopener"' : '') + (a.arquivo ? ' class="arq"' : '') + '>' +
      dentro + (a.externo ? '<span class="vh"> (abre em outra aba)</span>' : '') + '</a>';
  };
  const linkEnt = (e, dentro) => '<a href="' + esc(ATLAS.rota(e)) + '" class="ref">' + dentro + '</a>';

  /* ------------------------------------------------------------------------------------------------------------ *
   * Markdown leve: parágrafos, listas, tabelas, citações, títulos, código, ênfase, links e os IDs do repositório
   * (ADR-NNN, KB-NNN, DT-NN, D-NN, spec-*) ligados à entidade quando ela existe.                                   */

  const RE_AUTO = /\b(ADR-\d{3}|KB-\d{3}|DT-\d{2,3}|D-\d{2,3}|spec-[a-z0-9]+(?:-[a-z0-9]+)*)\b/g;

  function enfase(s) {
    return s
      .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/~~([^~]+?)~~/g, '<s>$1</s>')
      .replace(/(^|[\s(«])\*([^*\s][^*]*?)\*(?=[\s).,;:!?»]|$)/g, '$1<em>$2</em>');
  }

  function inline(texto) {
    const cods = [];
    const prontos = [];
    const guardar = (html) => {
      prontos.push(html);
      return '\u0002' + (prontos.length - 1) + '\u0002';
    };
    let s = esc(texto);
    s = s.replace(/`([^`]+)`/g, (m, c) => {
      cods.push(c);
      return '\u0001' + (cods.length - 1) + '\u0001';
    });
    const codigoPlano = (x) => x.replace(/\u0001(\d+)\u0001/g, (m, i) => '<code>' + cods[+i] + '</code>');
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, alvo) => guardar(linkHtml(desesc(alvo), enfase(codigoPlano(txt)))));
    s = enfase(s);
    s = s.replace(RE_AUTO, (m) => {
      const e = ATLAS.porCodigo[m];
      return e ? guardar(linkEnt(e, m)) : m;
    });
    s = s.replace(/\u0001(\d+)\u0001/g, (m, i) => {
      const c = cods[+i];
      const e = ATLAS.porCodigo[desesc(c).trim()];
      const html = '<code>' + c + '</code>';
      return e ? linkEnt(e, html) : html;
    });
    s = s.replace(/\u0002(\d+)\u0002/g, (m, i) => prontos[+i]);
    return s.replace(/ {2,}\n/g, '<br>').replace(/\n/g, ' ');
  }
  ATLAS.inline = inline;

  const RE_LISTA = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  const RE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

  function celulas(linha) {
    let s = linha.trim();
    if (s.charAt(0) === '|') s = s.slice(1);
    if (s.slice(-1) === '|' && s.slice(-2) !== '\\|') s = s.slice(0, -1);
    const out = [];
    let cur = '';
    let codigo = false;
    for (let i = 0; i < s.length; i++) {
      const c = s.charAt(i);
      if (c === '\\' && s.charAt(i + 1) === '|') {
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

  const comecaBloco = (linhas, i) => {
    const l = linhas[i];
    return /^\s*```/.test(l) || /^#{1,6}\s/.test(l) || /^\s*>/.test(l) || RE_LISTA.test(l) || /^\s*(-{3,}|\*{3,})\s*$/.test(l) ||
      (/^\s*\|/.test(l) && i + 1 < linhas.length && RE_SEP.test(linhas[i + 1]));
  };

  function lista(linhas, i) {
    const m0 = RE_LISTA.exec(linhas[i]);
    const base = m0[1].length;
    const ordenada = /\d/.test(m0[2]);
    const itens = [];
    let atual = null;
    let recuoTexto = base + 2;
    while (i < linhas.length) {
      const l = linhas[i];
      if (!l.trim()) {
        let j = i + 1;
        while (j < linhas.length && !linhas[j].trim()) j++;
        if (j >= linhas.length) {
          i = j;
          break;
        }
        const mj = RE_LISTA.exec(linhas[j]);
        const rj = linhas[j].match(/^\s*/)[0].length;
        if ((mj && mj[1].length === base) || rj > base) {
          if (atual) atual.push('');
          i = j;
          continue;
        }
        break;
      }
      const m = RE_LISTA.exec(l);
      const recuo = l.match(/^\s*/)[0].length;
      if (m && recuo === base) {
        atual = [m[3]];
        itens.push(atual);
        recuoTexto = m[0].length - m[3].length;
        i++;
        continue;
      }
      if (recuo > base && atual) {
        atual.push(l.slice(Math.min(recuo, recuoTexto)));
        i++;
        continue;
      }
      if (!m && atual && atual[atual.length - 1] !== '' && !comecaBloco(linhas, i)) {
        atual.push(l.trim());
        i++;
        continue;
      }
      break;
    }
    const tag = ordenada ? 'ol' : 'ul';
    return {html: '<' + tag + '>' + itens.map((it) => '<li>' + ATLAS.md(it.join('\n')) + '</li>').join('') + '</' + tag + '>', fim: i};
  }

  ATLAS.md = function (texto) {
    const linhas = String(texto == null ? '' : texto).replace(/\r/g, '').split('\n');
    const out = [];
    let i = 0;
    while (i < linhas.length) {
      const l = linhas[i];
      if (!l.trim()) {
        i++;
        continue;
      }
      if (/^\s*```/.test(l)) {
        const buf = [];
        i++;
        while (i < linhas.length && !/^\s*```/.test(linhas[i])) buf.push(linhas[i++]);
        i++;
        out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
        continue;
      }
      const h = /^(#{1,6})\s+(.*)$/.exec(l);
      if (h) {
        const n = Math.min(6, h[1].length + 2);
        out.push('<h' + n + '>' + inline(h[2]) + '</h' + n + '>');
        i++;
        continue;
      }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (/^\s*\|/.test(l) && i + 1 < linhas.length && RE_SEP.test(linhas[i + 1])) {
        const cab = celulas(l);
        i += 2;
        const corpo = [];
        while (i < linhas.length && /^\s*\|/.test(linhas[i])) corpo.push(celulas(linhas[i++]));
        out.push('<div class="rolo" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>' +
          cab.map((c) => '<th scope="col">' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
          corpo.map((r) => '<tr>' + cab.map((c, k) => '<td>' + inline(r[k] || '') + '</td>').join('') + '</tr>').join('') +
          '</tbody></table></div>');
        continue;
      }
      if (/^\s*>/.test(l)) {
        const q = [];
        while (i < linhas.length && /^\s*>/.test(linhas[i])) q.push(linhas[i++].replace(/^\s*>\s?/, ''));
        out.push('<blockquote>' + ATLAS.md(q.join('\n')) + '</blockquote>');
        continue;
      }
      if (RE_LISTA.test(l)) {
        const r = lista(linhas, i);
        out.push(r.html);
        i = r.fim;
        continue;
      }
      const p = [];
      while (i < linhas.length && linhas[i].trim() && (p.length === 0 || !comecaBloco(linhas, i))) p.push(linhas[i++]);
      out.push('<p>' + inline(p.join('\n')) + '</p>');
    }
    return out.join('');
  };

  /* ------------------------------------------------------------------------------------------------------------ *
   * Entidades e busca                                                                                             */

  const ORDEM = {};
  const codigoBusca = (c) => norm(c).replace(/\s+/g, '').replace(/^([a-z]+)-?0*(\d+)$/, '$1-$2');

  /* Monta, a partir dos dados, as entidades de cada folha, os mapas por código e por arquivo e o índice da busca.
   * Puro: não toca o DOM. */
  ATLAS.montar = function () {
    ATLAS.ents = {};
    ATLAS.porCodigo = {};
    ATLAS.porArquivo = {};
    ATLAS.indice = [];
    ATLAS.folhas.forEach((f, k) => {
      ORDEM[f.chave] = k;
      if (!f.entidades || !ATLAS.dados[f.dados || f.chave]) return;
      f.entidades().forEach((e) => {
        e.folha = f.chave;
        ATLAS.ents[f.chave + '/' + e.id] = e;
        if (e.codigo && !e.semCodigo) ATLAS.porCodigo[e.codigo] = e;
        if (e.arquivo) ATLAS.porArquivo[e.arquivo] = e;
        const titulo = e.titulo || '';
        ATLAS.indice.push({
          e: e,
          cod: norm(e.codigo || ''),
          codb: codigoBusca(e.codigo || ''),
          tit: norm(titulo),
          tudo: norm([e.codigo, titulo, e.tipo, e.texto].join(' ')),
        });
      });
    });
    ATLAS.montado = true;
  };

  /* A busca: código exato primeiro, depois título com todas as palavras, depois o texto. */
  ATLAS.buscar = function (consulta, limite) {
    if (!ATLAS.montado) ATLAS.montar();
    const q = norm(consulta).trim();
    if (!q) return [];
    const toks = q.split(/\s+/);
    const qc = codigoBusca(q);
    const res = [];
    ATLAS.indice.forEach((x) => {
      let s = 0;
      if (x.cod && (x.cod === q || x.codb === qc)) s = 100;
      else if (x.cod && x.cod.indexOf(q) === 0) s = 50;
      const noTitulo = toks.every((t) => x.tit.indexOf(t) >= 0 || x.cod.indexOf(t) >= 0);
      const noTexto = noTitulo || toks.every((t) => x.tudo.indexOf(t) >= 0);
      if (!s && !noTexto) return;
      if (noTitulo) s += 30;
      else if (noTexto) s += 10;
      if (x.tit.indexOf(q) === 0) s += 8;
      // título curto que casa é mais específico que um parágrafo que menciona o termo
      if (noTitulo) s += Math.round(20 * Math.min(1, q.length / Math.max(1, x.tit.length)));
      res.push({x: x, s: s});
    });
    res.sort((a, b) => b.s - a.s || ORDEM[a.x.e.folha] - ORDEM[b.x.e.folha] || (a.x.cod < b.x.cod ? -1 : a.x.cod > b.x.cod ? 1 : 0));
    return res.slice(0, limite || 12).map((r) => r.x.e);
  };

  /* ------------------------------------------------------------------------------------------------------------ *
   * Rotas: #/folha, #/folha/id, #/folha/id?filtro=valor                                                           */

  ATLAS.lerHash = function (h) {
    let s = String(h || '').replace(/^#\/?/, '');
    const q = {};
    const k = s.indexOf('?');
    if (k >= 0) {
      s.slice(k + 1).split('&').forEach((par) => {
        const kv = par.split('=');
        if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
      });
      s = s.slice(0, k);
    }
    const partes = s.split('/').filter(Boolean).map(decodeURIComponent);
    return {folha: partes[0] || 'panorama', id: partes.slice(1).join('/'), q: q};
  };

  ATLAS.hash = function (folha, id, q) {
    let h = '#/' + folha + (id ? '/' + id.split('/').map(encodeURIComponent).join('/') : '');
    const pares = Object.keys(q || {}).filter((k) => q[k] != null && q[k] !== '').sort().map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(q[k]));
    if (pares.length) h += '?' + pares.join('&');
    return h;
  };

  /* A entidade que um hash abre, ou null. A fumaça usa isto para conferir os links internos. */
  ATLAS.resolver = function (h) {
    if (!ATLAS.montado) ATLAS.montar();
    const r = ATLAS.lerHash(h);
    if (!ATLAS.porChave[r.folha]) return null;
    if (!r.id) return {folha: r.folha};
    if ((ATLAS.porChave[r.folha].secoes || []).indexOf(r.id) >= 0) return {folha: r.folha, secao: r.id};
    return ATLAS.ents[r.folha + '/' + r.id] || null;
  };

  /* ------------------------------------------------------------------------------------------------------------ *
   * DOM: só daqui para baixo, e só depois de ATLAS.partir().                                                      */

  function h(tag, attrs) {
    const el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        const v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (let i = 2; i < arguments.length; i++) anexar(el, arguments[i]);
    return el;
  }
  function anexar(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach((x) => anexar(el, x));
    else el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  }
  ATLAS.h = h;
  ATLAS.anexar = anexar;

  ATLAS.mdEl = (texto, cls) => h('div', {class: 'md' + (cls ? ' ' + cls : ''), html: ATLAS.md(texto)});
  ATLAS.inlineEl = (texto, tag) => h(tag || 'span', {html: inline(texto)});

  /* Um link para uma rota ou um alvo dos dados. */
  ATLAS.link = function (alvo, conteudo, attrs) {
    const a = ATLAS.alvo(alvo) || {href: alvo};
    const at = Object.assign({href: a.href}, attrs || {});
    if (a.externo) {
      at.target = '_blank';
      at.rel = 'noopener';
    }
    if (a.arquivo) at.class = ((at.class || '') + ' arq').trim();
    return h('a', at, conteudo, a.externo ? h('span', {class: 'vh'}, ' (abre em outra aba)') : null);
  };

  ATLAS.chip = (texto, classe, titulo) => h('span', {class: 'chip' + (classe ? ' ' + classe : ''), title: titulo || null}, texto);

  /* O cabeçalho de uma folha. */
  ATLAS.cabeca = function (titulo, introMd, extra) {
    return h('header', {class: 'cabeca'}, h('p', {class: 'sobre'}, 'Atlas do CRF'), h('h1', null, titulo), introMd ? ATLAS.mdEl(introMd, 'intro') : null, extra);
  };

  /* Uma seção com o título no estilo dos painéis do simulador (a barra laranja). */
  ATLAS.secao = function (id, titulo) {
    const hid = 'sec-' + id;
    const s = h('section', {class: 'secao', 'aria-labelledby': hid, 'data-sec': id}, h('h2', {class: 'ph', id: hid, tabindex: '-1'}, h('i', {'aria-hidden': 'true'}), titulo));
    for (let i = 2; i < arguments.length; i++) anexar(s, arguments[i]);
    return s;
  };

  /* Os botões de filtro de uma folha. grupos: [{param, rotulo, opcoes: [{valor, rotulo, n}]}] */
  ATLAS.filtros = function (folha, ctx, grupos) {
    return h('div', {class: 'filtros'}, grupos.map((g) => {
      const atual = ctx.q[g.param] || '';
      return h('div', {class: 'filtro', role: 'group', 'aria-label': g.rotulo},
        h('span', {class: 'filtro-rotulo', 'aria-hidden': 'true'}, g.rotulo),
        g.opcoes.map((o) => {
          const q = Object.assign({}, ctx.q);
          q[g.param] = o.valor;
          return h('button', {
            type: 'button',
            class: 'filtro-botao',
            'aria-pressed': String(atual === o.valor),
            'data-foco': 'filtro-' + g.param + '-' + (o.valor || 'todos'),
            onclick: () => ATLAS.ir(ATLAS.hash(folha, '', q), true),
          }, o.rotulo, o.n != null ? h('span', {class: 'n'}, ATLAS.num(o.n)) : null);
        }));
    }));
  };

  ATLAS.vazio = (texto) => h('p', {class: 'vazio'}, texto);

  /* Diz em voz alta, para leitor de tela, o resultado de um filtro. */
  ATLAS.anunciar = function (texto) {
    const a = document.getElementById('anuncio');
    if (!a) return;
    a.textContent = '';
    setTimeout(() => (a.textContent = texto), 40);
  };

  /* Uma lista de definição: [[rótulo, conteúdo], ...], pulando os vazios. */
  ATLAS.dl = function (pares, cls) {
    return h('dl', {class: 'pares' + (cls ? ' ' + cls : '')}, pares.filter((p) => p && p[1] != null && p[1] !== '' && !(Array.isArray(p[1]) && !p[1].length)).map((p) => [h('dt', null, p[0]), h('dd', null, p[1])]));
  };

  /* Links para uma lista de códigos de entidades; o que não existe sai como texto. */
  ATLAS.refs = function (codigos) {
    const out = [];
    (codigos || []).forEach((c, i) => {
      if (i) out.push(' · ');
      const e = ATLAS.porCodigo[c];
      out.push(e ? h('a', {href: ATLAS.rota(e), class: 'ref mono'}, c) : h('span', {class: 'mono'}, c));
    });
    return out.length ? h('span', {class: 'refs'}, out) : null;
  };

  const nos = {};
  let atual = null;
  let gavetaId = null;
  let primeira = true;

  function navegar() {
    const r = ATLAS.lerHash(location.hash);
    let def = ATLAS.porChave[r.folha];
    const ctx = {folha: r.folha, id: r.id, q: r.q};
    const chaveQ = ATLAS.hash(r.folha, '', r.q);
    if (!def) {
      def = naoAchada;
      ctx.folha = 'nao-achada';
    }
    const mesma = atual && atual.folha === ctx.folha;
    const foco = document.activeElement && document.activeElement.getAttribute('data-foco');
    if (!mesma || atual.chaveQ !== chaveQ) {
      nos.folha.textContent = '';
      try {
        def.desenhar(nos.folha, ctx);
      } catch (e) {
        nos.folha.appendChild(ATLAS.vazio('Esta folha não pôde ser desenhada: ' + (e && e.message ? e.message : e) + '. Rode npm run atlas e recarregue.'));
        if (window.console) console.error(e);
      }
      if (!mesma) {
        window.scrollTo(0, 0);
        if (!primeira && !r.id) nos.folha.focus({preventScroll: true});
      } else if (foco) {
        const el = nos.folha.querySelector('[data-foco="' + foco + '"]');
        if (el) el.focus();
      }
    }
    atual = {folha: ctx.folha, chaveQ: chaveQ};

    // detalhe: a gaveta, ou rolar até a entidade nas folhas que não têm gaveta
    let conteudo = null;
    if (r.id && def.gaveta) {
      try {
        conteudo = def.gaveta(r.id, ctx);
      } catch (e) {
        if (window.console) console.error(e);
      }
    }
    if (conteudo) abrirGaveta(conteudo, r.id, ATLAS.hash(r.folha, '', r.q));
    else {
      fecharGaveta();
      if (r.id) mostrar(r.id);
    }
    marcar(r.id);

    const links = nos.trilho.querySelectorAll('a[data-folha]');
    for (let i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-folha') === ctx.folha) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
    document.title = (def.nome ? def.nome + ' · ' : '') + 'Atlas do CRF';
    primeira = false;
  }

  /* Rola até a linha da entidade (folhas sem gaveta, como o glossário e o panorama) e põe o foco nela. */
  function mostrar(id) {
    const el = nos.folha.querySelector('[data-id="' + cssEsc(id) + '"]') || nos.folha.querySelector('[data-sec="' + cssEsc(id) + '"]');
    if (!el) return;
    el.scrollIntoView({block: 'start'});
    const alvo = el.querySelector('[tabindex="-1"]') || el;
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({preventScroll: true});
  }

  /* Marca na folha a linha aberta. */
  function marcar(id) {
    const antes = nos.folha.querySelectorAll('[data-id].aberta');
    for (let i = 0; i < antes.length; i++) antes[i].classList.remove('aberta');
    if (!id) return;
    const el = nos.folha.querySelector('[data-id="' + cssEsc(id) + '"]');
    if (el) el.classList.add('aberta');
  }

  const cssEsc = (s) => String(s).replace(/["\\]/g, '\\$&');

  ATLAS.ir = function (hash, substituir) {
    if (location.hash === hash) navegar();
    else if (substituir) location.replace(hash);
    else location.hash = hash;
  };

  function abrirGaveta(c, id, fechar) {
    nos.gavetaRotulo.textContent = c.rotulo || '';
    nos.gavetaTitulo.textContent = '';
    anexar(nos.gavetaTitulo, c.titulo);
    nos.gavetaCorpo.textContent = '';
    anexar(nos.gavetaCorpo, c.corpo);
    nos.gaveta.hidden = false;
    nos.gaveta.setAttribute('data-fechar', fechar);
    document.body.classList.add('com-gaveta');
    if (gavetaId !== id) {
      nos.gaveta.scrollTop = 0;
      nos.gavetaTitulo.focus({preventScroll: true});
    }
    gavetaId = id;
  }

  function fecharGaveta() {
    if (nos.gaveta.hidden) return;
    const ativo = document.activeElement;
    const focoNaGaveta = !ativo || ativo === document.body || nos.gaveta.contains(ativo);
    nos.gaveta.hidden = true;
    document.body.classList.remove('com-gaveta');
    const id = gavetaId;
    gavetaId = null;
    // o foco volta para a linha que abriu a gaveta, se ainda estava na gaveta
    if (!focoNaGaveta) return;
    const el = id && nos.folha.querySelector('[data-id="' + cssEsc(id) + '"]');
    const a = el && el.querySelector('a[href]');
    if (a) a.focus({preventScroll: true});
  }

  const pedirFechar = () => {
    if (!nos.gaveta.hidden) ATLAS.ir(nos.gaveta.getAttribute('data-fechar') || '#/');
  };

  /* --- busca na barra ------------------------------------------------------------------------------------------ */

  let resultados = [];
  let ativo = -1;

  function desenharBusca() {
    const q = nos.busca.value;
    resultados = q.trim() ? ATLAS.buscar(q, 12) : [];
    ativo = resultados.length ? 0 : -1;
    nos.lista.textContent = '';
    if (!q.trim()) {
      fecharBusca();
      return;
    }
    if (!resultados.length) {
      nos.lista.appendChild(h('li', {class: 'busca-vazia', role: 'presentation'}, 'Nada encontrado para «' + q + '».'));
    }
    resultados.forEach((e, i) => {
      nos.lista.appendChild(h('li', {
        id: 'res-' + i,
        role: 'option',
        class: 'busca-item',
        'aria-selected': String(i === ativo),
        onmousedown: (ev) => {
          ev.preventDefault();
          escolher(i);
        },
      }, h('span', {class: 'busca-tipo'}, e.tipo), ' ', h('span', {class: 'busca-cod'}, e.codigo || ''), ' ', h('span', {class: 'busca-tit'}, e.titulo || '')));
    });
    nos.lista.hidden = false;
    nos.busca.setAttribute('aria-expanded', 'true');
    nos.anuncio.textContent = resultados.length ? ATLAS.plural(resultados.length, 'resultado', 'resultados') : 'Nenhum resultado';
    marcarAtivo();
  }

  function marcarAtivo() {
    const itens = nos.lista.querySelectorAll('[role="option"]');
    for (let i = 0; i < itens.length; i++) itens[i].setAttribute('aria-selected', String(i === ativo));
    if (ativo >= 0 && itens[ativo]) {
      nos.busca.setAttribute('aria-activedescendant', 'res-' + ativo);
      itens[ativo].scrollIntoView({block: 'nearest'});
    } else nos.busca.removeAttribute('aria-activedescendant');
  }

  function fecharBusca() {
    nos.lista.hidden = true;
    nos.busca.setAttribute('aria-expanded', 'false');
    nos.busca.removeAttribute('aria-activedescendant');
  }

  function escolher(i) {
    const e = resultados[i];
    if (!e) return;
    fecharBusca();
    nos.busca.value = '';
    ATLAS.ir(ATLAS.rota(e));
  }

  function teclaBusca(ev) {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      if (nos.lista.hidden) desenharBusca();
      if (!resultados.length) return;
      ev.preventDefault();
      ativo = (ativo + (ev.key === 'ArrowDown' ? 1 : -1) + resultados.length) % resultados.length;
      marcarAtivo();
    } else if (ev.key === 'Enter') {
      if (resultados.length) {
        ev.preventDefault();
        escolher(Math.max(0, ativo));
      }
    } else if (ev.key === 'Escape') {
      ev.stopPropagation();
      if (!nos.lista.hidden) fecharBusca();
      else nos.busca.value = '';
    }
  }

  /* --- trilho ---------------------------------------------------------------------------------------------------- */

  function desenharTrilho() {
    nos.trilho.textContent = '';
    nos.trilho.appendChild(h('ul', {class: 'trilho-lista'}, ATLAS.folhas.map((f) => {
      let n = '';
      try {
        n = f.contagem ? f.contagem() : '';
      } catch (e) {
        n = '';
      }
      return h('li', null, h('a', {href: '#/' + f.chave, 'data-folha': f.chave}, h('span', {class: 'trilho-nome'}, f.nome), n ? [' ', h('span', {class: 'trilho-n'}, n)] : null));
    })));
    const P = ATLAS.dados.panorama;
    nos.trilho.appendChild(h('div', {class: 'trilho-pe'},
      h('p', null, 'Gerado dos documentos do repositório por ', h('code', null, 'tools/atlas/gerar.mjs'), '.'),
      h('p', null, 'Julia Rufino · MIT, © 2026 Julia Rufino e KDB Networks.'),
      P ? h('p', null, ATLAS.link(P.repositorio, 'Repositório no GitHub')) : null));
  }

  const naoAchada = {
    chave: 'nao-achada',
    nome: 'Endereço não encontrado',
    desenhar: function (raiz) {
      raiz.appendChild(ATLAS.cabeca('Este endereço não existe no Atlas', 'Volte ao [panorama](#/) ou procure pelo nome na busca (tecla `/`).'));
    },
  };

  function teclaGlobal(ev) {
    const alvo = ev.target;
    const digitando = alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable);
    if (ev.key === '/' && !digitando && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      ev.preventDefault();
      nos.busca.focus();
      nos.busca.select();
    } else if (ev.key === 'Escape' && !nos.gaveta.hidden) {
      ev.preventDefault();
      pedirFechar();
    }
  }

  /* A partida: liga o DOM, monta o índice e desenha a folha do endereço. */
  ATLAS.partir = function () {
    ['folha', 'trilho', 'gaveta', 'busca', 'anuncio'].forEach((k) => (nos[k] = document.getElementById(k)));
    nos.lista = document.getElementById('busca-lista');
    nos.gavetaRotulo = document.getElementById('gaveta-rotulo');
    nos.gavetaTitulo = document.getElementById('gaveta-titulo');
    nos.gavetaCorpo = document.getElementById('gaveta-corpo');
    nos.gavetaFechar = document.getElementById('gaveta-fechar');

    ATLAS.montar();
    desenharTrilho();

    const faltas = Object.keys(ATLAS.faltas);
    if (faltas.length) {
      document.getElementById('avisos').appendChild(h('p', {class: 'aviso-faltas', role: 'status'},
        'Não carregaram os dados de: ' + faltas.join(', ') + '. Rode npm run atlas na raiz do repositório e recarregue.'));
    }

    nos.busca.addEventListener('input', desenharBusca);
    nos.busca.addEventListener('keydown', teclaBusca);
    nos.busca.addEventListener('blur', () => setTimeout(fecharBusca, 120));
    nos.busca.addEventListener('focus', () => {
      if (nos.busca.value.trim()) desenharBusca();
    });
    nos.gavetaFechar.addEventListener('click', pedirFechar);
    document.addEventListener('keydown', teclaGlobal);
    window.addEventListener('hashchange', navegar);

    // «Ir para o conteúdo» não pode mudar o hash, que é a rota
    const pular = document.querySelector('.pular');
    if (pular) {
      pular.addEventListener('click', (ev) => {
        ev.preventDefault();
        nos.folha.focus();
      });
    }
    // clique em qualquer ponto de uma linha abre o detalhe dela, como o link da linha
    nos.folha.addEventListener('click', (ev) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      if (ev.target.closest('a, button, input, summary, label')) return;
      const linha = ev.target.closest('[data-abre]');
      if (linha && !(window.getSelection && String(window.getSelection()))) ATLAS.ir(linha.getAttribute('data-abre'));
    });
    navegar();
  };
})(typeof window !== 'undefined' ? window : this);
