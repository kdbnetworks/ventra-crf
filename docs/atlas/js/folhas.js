/* Atlas do CRF: as folhas do panorama, dos débitos, das decisões, dos documentos e do glossário. A folha dos
 * drivers fica em js/drivers.js. Cada folha lê o seu arquivo de docs/atlas/dados/ e nada mais. */
(function (ATLAS) {
  'use strict';

  const h = ATLAS.h;
  const D = (k) => ATLAS.dados[k];
  const intro = (k) => {
    const P = D('panorama');
    return (P && P.intros && P.intros[k]) || '';
  };
  const slug = (s) => ATLAS.norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const dataBR = (s) => (/^\d{2}\/\d{2}\/\d{4}$/.test(s || '') ? s : ATLAS.data(s));

  /* ============================================================================================================ *
   * Panorama                                                                                                      */

  function numeros() {
    const deb = D('debitos');
    const dec = D('decisoes');
    const doc = D('documentos');
    const drv = D('drivers');
    const glo = D('glossario');
    const tiles = [];
    const tile = (n, rotulo, sub, href) =>
      h('li', null, h('a', {class: 'numero', href: href}, h('span', {class: 'numero-n'}, ATLAS.num(n)), h('span', {class: 'numero-r'}, rotulo), sub ? h('span', {class: 'numero-s'}, sub) : null));
    if (deb) {
      const abertos = deb.itens.filter((d) => d.estado === 'aberto').length;
      tiles.push(tile(abertos, abertos === 1 ? 'débito aberto' : 'débitos abertos', 'de ' + ATLAS.num(deb.itens.length) + ' no livro', '#/debitos?estado=aberto'));
    }
    if (dec) {
      const rat = dec.adrs.filter((a) => a.status === 'ratificada').length;
      tiles.push(tile(dec.adrs.length, 'ADRs', ATLAS.num(rat) + (rat === 1 ? ' ratificada' : ' ratificadas'), '#/decisoes'));
      tiles.push(tile(dec.decisoes.length, 'decisões D-NN', null, '#/decisoes'));
    }
    if (doc) tiles.push(tile(doc.documentos.length, 'documentos', 'KB, spec e subsídios', '#/documentos'));
    if (drv) {
      const prop = drv.drivers.filter((d) => d.status === 'proposto').length;
      tiles.push(tile(drv.drivers.length, 'drivers', prop === drv.drivers.length ? 'todos «proposto»' : ATLAS.num(prop) + ' «proposto»', '#/drivers'));
      const integra = drv.fontes.filter((f) => f.nivel === 'texto completo').length;
      tiles.push(tile(drv.fontes.length, 'fontes', ATLAS.num(integra) + ' lidas no texto completo', '#/drivers/fontes'));
    }
    if (glo) tiles.push(tile(glo.termos.length, 'termos no glossário', null, '#/glossario'));
    return h('ul', {class: 'numeros', 'aria-label': 'O Atlas em números'}, tiles);
  }

  function chipDebito(id) {
    const deb = D('debitos');
    const d = deb && deb.itens.find((x) => x.id === id);
    if (!d) return h('span', {class: 'mono'}, id);
    return h('a', {href: '#/debitos/' + id, class: 'chip-link'}, h('span', {class: 'mono'}, d.estado === 'quitado' ? h('s', null, id) : id), ' ', ATLAS.chip(d.estado, 'e-' + d.estado));
  }

  function porta(p) {
    return h('article', {class: 'cartao porta', 'data-id': 'porta-' + p.id},
      h('h3', null, p.nome),
      h('p', {class: 'porta-endereco mono'}, p.url ? ATLAS.link(p.url, p.endereco) : h('span', {title: 'Sem link até o endereço abrir (D-70)'}, p.endereco)),
      ATLAS.mdEl(p.md),
      p.debitos && p.debitos.length ? h('p', {class: 'porta-debitos'}, h('span', {class: 'rotulo'}, 'Débitos ligados'), p.debitos.map(chipDebito)) : null);
  }

  function tabelaCamadas(camadas) {
    return h('div', {class: 'rolo'}, h('table', {class: 'tabela camadas'},
      h('caption', {class: 'vh'}, 'As camadas do simulador'),
      h('thead', null, h('tr', null, ['Camada', 'O que faz', 'Arquivos'].map((t) => h('th', {scope: 'col'}, t)))),
      h('tbody', null, camadas.map((c) => h('tr', {'data-id': 'camada-' + c.id},
        h('th', {scope: 'row', 'data-rotulo': 'Camada'}, h('span', {class: 'camada-nome mono', tabindex: '-1'}, c.id), h('br'), ATLAS.link('/' + c.pasta, c.pasta, {class: 'mono pequeno'})),
        h('td', {'data-rotulo': 'O que faz'}, ATLAS.inlineEl(c.md)),
        h('td', {'data-rotulo': 'Arquivos', class: 'mono pequeno'}, c.arquivos.concat(c.pastas.map((p) => p + '/')).join(' · ')))))));
  }

  ATLAS.folha({
    chave: 'panorama',
    nome: 'Panorama',
    ordem: 1,
    entidades: function () {
      const P = D('panorama');
      const out = [
        {id: 'o-que-e', tipo: 'Panorama', titulo: 'O que é o Ventra CRF', texto: P.lede + ' ' + P.o_que_e_md},
        {id: 'portas', tipo: 'Panorama', titulo: 'As duas portas: a página offline e a aplicação com conta', texto: P.portas_md + ' ' + P.portas.map((p) => p.nome + ' ' + p.endereco + ' ' + p.md).join(' ')},
        {id: 'modelo', tipo: 'Panorama', titulo: 'O modelo em uma linha', texto: P.modelo.equacoes.join(' ') + ' ' + P.modelo.md},
        {id: 'camadas', tipo: 'Panorama', titulo: 'As camadas do código', texto: P.camadas_md},
        {id: 'compilacao', tipo: 'Panorama', titulo: 'Como este Atlas se compila', texto: P.compilacao_md},
        {id: 'autoria', tipo: 'Panorama', titulo: 'Autoria e créditos', texto: P.autoria_md},
      ];
      P.camadas.forEach((c) => out.push({id: 'camada-' + c.id, tipo: 'Camada', codigo: c.id, semCodigo: true, titulo: c.pasta, texto: c.md + ' ' + c.arquivos.join(' ')}));
      return out;
    },
    desenhar: function (raiz) {
      const P = D('panorama');
      if (!P) return raiz.appendChild(ATLAS.vazio('Os dados do panorama não carregaram.'));
      raiz.appendChild(ATLAS.cabeca('Panorama', P.lede));
      raiz.appendChild(numeros());
      raiz.appendChild(ATLAS.secao('o-que-e', 'O que é o Ventra CRF', ATLAS.mdEl(P.o_que_e_md)));
      raiz.appendChild(ATLAS.secao('portas', 'As duas portas', ATLAS.mdEl(P.portas_md), h('div', {class: 'portas'}, P.portas.map(porta))));
      raiz.appendChild(ATLAS.secao('modelo', 'O modelo em uma linha',
        h('div', {class: 'equacao'}, P.modelo.equacoes.map((e) => h('p', null, h('code', null, e)))),
        ATLAS.mdEl(P.modelo.md)));
      raiz.appendChild(ATLAS.secao('camadas', 'As camadas do código', ATLAS.mdEl(P.camadas_md), tabelaCamadas(P.camadas)));
      raiz.appendChild(ATLAS.secao('compilacao', 'Como este Atlas se compila', ATLAS.mdEl(P.compilacao_md),
        h('details', {class: 'lidos'}, h('summary', null, 'Os ' + ATLAS.num(P.fontes_lidas.length) + ' arquivos que o gerador lê'),
          h('ul', {class: 'mono-lista'}, P.fontes_lidas.map((f) => h('li', null, ATLAS.link('/' + f, f)))))));
      raiz.appendChild(ATLAS.secao('autoria', 'Autoria e créditos', ATLAS.mdEl(P.autoria_md)));
    },
  });

  /* ============================================================================================================ *
   * Débitos                                                                                                       */

  const PRIOS = [['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa'], ['sem', 'Sem prioridade']];
  const chipPrioridade = (d) => ATLAS.chip(d.prioridade || 'sem prioridade', 'p-' + d.prioridade_classe);

  function quitacaoEl(q) {
    const P = D('panorama') || {};
    const el = h('span', {class: 'quitado-em'}, q.data ? 'em ' + dataBR(q.data) : '');
    if (q.commit) {
      ATLAS.anexar(el, [q.data ? ', ' : '', 'commit ', P.repositorio ? ATLAS.link(P.repositorio + '/commit/' + q.commit, q.commit, {class: 'mono'}) : h('span', {class: 'mono'}, q.commit)]);
    }
    return el;
  }

  ATLAS.folha({
    chave: 'debitos',
    nome: 'Débitos',
    ordem: 2,
    contagem: function () {
      return ATLAS.num(D('debitos').itens.filter((d) => d.estado === 'aberto').length) + ' abertos';
    },
    entidades: function () {
      return D('debitos').itens.map((d) => ({
        id: d.id,
        codigo: d.id,
        tipo: 'Débito',
        titulo: ATLAS.plano(d.debito_md),
        texto: [d.modo_md, d.prioridade, d.origem_md, d.gatilho_md, d.estado].map(ATLAS.plano).join(' '),
      }));
    },
    desenhar: function (raiz, ctx) {
      const dados = D('debitos');
      const itens = dados.itens;
      const prio = ctx.q.prioridade || '';
      const est = ctx.q.estado || '';
      const visiveis = itens.filter((d) => (!prio || d.prioridade_classe === prio) && (!est || d.estado === est));
      const conta = (f) => itens.filter(f).length;

      raiz.appendChild(ATLAS.cabeca('Débitos técnicos', intro('debitos'), h('p', {class: 'meta'}, 'Fonte: ', ATLAS.link('/' + dados.arquivo, dados.arquivo, {class: 'mono'}))));
      raiz.appendChild(ATLAS.filtros('debitos', ctx, [
        {
          param: 'prioridade',
          rotulo: 'Prioridade',
          opcoes: [{valor: '', rotulo: 'Todas', n: itens.length}].concat(PRIOS.filter((p) => conta((d) => d.prioridade_classe === p[0])).map((p) => ({valor: p[0], rotulo: p[1], n: conta((d) => d.prioridade_classe === p[0])}))),
        },
        {
          param: 'estado',
          rotulo: 'Estado',
          opcoes: [
            {valor: '', rotulo: 'Todos', n: itens.length},
            {valor: 'aberto', rotulo: 'Abertos', n: conta((d) => d.estado === 'aberto')},
            {valor: 'quitado', rotulo: 'Quitados', n: conta((d) => d.estado === 'quitado')},
          ],
        },
      ]));
      const resumo = visiveis.length === itens.length ? 'Todos os ' + ATLAS.num(itens.length) + ' débitos.' : ATLAS.num(visiveis.length) + ' de ' + ATLAS.num(itens.length) + ' débitos.';
      raiz.appendChild(h('p', {class: 'resumo'}, resumo));
      if (prio || est) ATLAS.anunciar(resumo);

      if (!visiveis.length) raiz.appendChild(ATLAS.vazio('Nenhum débito com esses filtros.'));
      else {
        raiz.appendChild(h('div', {class: 'rolo'}, h('table', {class: 'tabela debitos'},
          h('caption', {class: 'vh'}, 'Débitos técnicos. ' + resumo),
          h('thead', null, h('tr', null, ['ID', 'Débito', 'Modo de falha', 'Prioridade', 'Origem'].map((t) => h('th', {scope: 'col'}, t)))),
          h('tbody', null, visiveis.map((d) => {
            const alvo = ATLAS.hash('debitos', d.id, ctx.q);
            return h('tr', {'data-id': d.id, 'data-abre': alvo, class: d.estado === 'quitado' ? 'quitado' : null},
              h('td', {'data-rotulo': 'ID', class: 'col-id'}, h('a', {href: alvo, class: 'cod'}, d.estado === 'quitado' ? h('s', null, d.id) : d.id), d.quitacao ? quitacaoEl(d.quitacao) : null),
              h('td', {'data-rotulo': 'Débito'}, ATLAS.inlineEl(d.debito_md), d.no_livro ? null : [' ', ATLAS.chip('fora do livro', 'alerta')]),
              h('td', {'data-rotulo': 'Modo de falha'}, ATLAS.inlineEl(d.modo_md)),
              h('td', {'data-rotulo': 'Prioridade'}, chipPrioridade(d)),
              h('td', {'data-rotulo': 'Origem'}, ATLAS.inlineEl(d.origem_md)));
          })))));
      }
      (dados.notas_md || []).forEach((n) => raiz.appendChild(h('aside', {class: 'nota'}, ATLAS.mdEl(n))));
    },
    gaveta: function (id) {
      const dados = D('debitos');
      const d = dados.itens.find((x) => x.id === id);
      if (!d) return null;
      return {
        rotulo: 'Débito técnico',
        titulo: h('span', {class: 'mono'}, d.estado === 'quitado' ? h('s', null, d.id) : d.id),
        corpo: [
          h('p', {class: 'chips'}, ATLAS.chip(d.estado, 'e-' + d.estado), chipPrioridade(d), d.no_livro ? null : ATLAS.chip('fora do livro', 'alerta')),
          ATLAS.dl([
            ['Débito', ATLAS.mdEl(d.debito_md)],
            ['Modo de falha', d.modo_md ? ATLAS.mdEl(d.modo_md) : null],
            ['Origem', d.origem_md ? ATLAS.mdEl(d.origem_md) : null],
            ['Gatilho de quitação', d.gatilho_md ? [ATLAS.mdEl(d.gatilho_md), h('p', {class: 'meta'}, 'Registrado na ', ATLAS.refs([d.gatilho_adr]), '.')] : null],
            ['Quitação', d.quitacao ? quitacaoEl(d.quitacao) : null],
          ].concat(Object.keys(d.extras || {}).map((k) => [k, ATLAS.mdEl(d.extras[k])])).concat([
            ['Citado em', d.citado_em.length ? ATLAS.refs(d.citado_em) : null],
            ['Livro', ATLAS.link('/' + dados.arquivo, dados.arquivo, {class: 'mono'})],
          ])),
          d.no_livro ? null : h('p', {class: 'nota'}, 'Este débito nasce numa ADR e ainda não tem linha no livro dos débitos.'),
        ],
      };
    },
  });

  /* ============================================================================================================ *
   * Decisões                                                                                                      */

  const chipStatus = (a) => ATLAS.chip(a.status + (a.status_data ? ' · ' + a.status_data : ''), 's-' + slug(a.status));

  ATLAS.folha({
    chave: 'decisoes',
    nome: 'Decisões',
    ordem: 3,
    contagem: function () {
      return ATLAS.num(D('decisoes').adrs.length) + ' ADRs';
    },
    entidades: function () {
      const d = D('decisoes');
      return d.adrs.map((a) => ({id: a.id, codigo: a.id, tipo: 'ADR', titulo: ATLAS.plano(a.titulo), texto: ATLAS.plano(a.status_md + ' ' + a.tese_md), arquivo: a.arquivo}))
        .concat(d.decisoes.map((x) => ({id: x.id, codigo: x.id, tipo: 'Decisão', titulo: ATLAS.plano(x.titulo) || ATLAS.plano(x.md).slice(0, 90), texto: x.adr + ' ' + ATLAS.plano(x.md)})));
    },
    desenhar: function (raiz) {
      const d = D('decisoes');
      raiz.appendChild(ATLAS.cabeca('Decisões', intro('decisoes'), h('p', {class: 'meta'}, 'Índice: ', ATLAS.link('/' + d.arquivo_indice, d.arquivo_indice, {class: 'mono'}))));

      raiz.appendChild(ATLAS.secao('adrs', 'As ADRs', h('div', {class: 'cartoes'}, d.adrs.map((a) => {
        const alvo = '#/decisoes/' + a.id;
        return h('article', {class: 'cartao adr', 'data-id': a.id, 'data-abre': alvo},
          h('p', {class: 'cartao-topo'}, h('span', {class: 'cod mono'}, a.id), chipStatus(a)),
          h('h3', null, h('a', {href: alvo}, ATLAS.plano(a.titulo))),
          h('p', {class: 'meta'}, (a.faixas.length ? a.faixas.join(', ') : 'sem faixa no índice') + ' · ' + ATLAS.plural(a.decisoes.length, 'decisão', 'decisões')),
          a.debitos.length ? h('p', {class: 'meta'}, 'Débitos: ', ATLAS.refs(a.debitos)) : null);
      }))));

      raiz.appendChild(ATLAS.secao('faixas', 'O índice das faixas', h('div', {class: 'rolo'}, h('table', {class: 'tabela faixas'},
        h('caption', {class: 'vh'}, 'Faixas de números de decisão por ADR'),
        h('thead', null, h('tr', null, ['Faixa', 'Assunto', 'ADR', 'Estado'].map((t) => h('th', {scope: 'col'}, t)))),
        h('tbody', null, d.faixas.map((f) => h('tr', {class: f.livre ? 'livre' : null},
          h('td', {'data-rotulo': 'Faixa', class: 'mono'}, ATLAS.inlineEl(f.faixa_md)),
          h('td', {'data-rotulo': 'Assunto'}, ATLAS.inlineEl(f.assunto_md)),
          h('td', {'data-rotulo': 'ADR'}, f.veiculo ? ATLAS.refs([f.veiculo]) : '—'),
          h('td', {'data-rotulo': 'Estado'}, ATLAS.inlineEl(f.estado_md)))))))));

      if (d.revogadas_md) raiz.appendChild(ATLAS.secao('revogadas', 'Revogadas', ATLAS.mdEl(d.revogadas_md)));

      raiz.appendChild(ATLAS.secao('todas', 'Todas as decisões', d.adrs.map((a) => h('div', {class: 'grupo'},
        h('h3', null, h('a', {href: '#/decisoes/' + a.id, class: 'mono'}, a.id), ' ', ATLAS.inlineEl(a.titulo)),
        h('ul', {class: 'decisoes-lista'}, d.decisoes.filter((x) => x.adr === a.id).map((x) => h('li', {'data-id': x.id, 'data-abre': '#/decisoes/' + x.id},
          h('a', {href: '#/decisoes/' + x.id, class: 'cod mono'}, x.id), ' ', x.titulo ? ATLAS.inlineEl(x.titulo) : h('span', null, ATLAS.plano(x.md).slice(0, 90)))))))));
    },
    gaveta: function (id) {
      const d = D('decisoes');
      const a = d.adrs.find((x) => x.id === id);
      if (a) {
        const minhas = d.decisoes.filter((x) => x.adr === a.id);
        const cita = a.cita.filter((c) => !/^D-/.test(c));
        return {
          rotulo: 'Registro de decisão',
          titulo: [h('span', {class: 'mono'}, a.id), ' · ', ATLAS.plano(a.titulo)],
          corpo: [
            h('p', {class: 'chips'}, chipStatus(a)),
            ATLAS.dl([
              ['Status', a.status_md ? ATLAS.mdEl(a.status_md) : h('span', {class: 'alerta-texto'}, 'O arquivo não tem a linha «Status».')],
              ['Tese', a.tese_md ? ATLAS.mdEl(a.tese_md) : null],
              ['Decisões', minhas.length ? h('ul', {class: 'decisoes-lista'}, minhas.map((x) => h('li', null, h('a', {href: '#/decisoes/' + x.id, class: 'cod mono'}, x.id), ' ', ATLAS.inlineEl(x.titulo)))) : null],
              ['Faixa no índice', a.faixas.join(', ')],
              ['Débitos', a.debitos.length ? ATLAS.refs(a.debitos) : null],
              ['Seções', h('ol', {class: 'secoes-lista'}, a.secoes.map((s) => h('li', null, ATLAS.inlineEl(s.replace(/^\d+\.\s*/, '')))))],
              ['Cita', cita.length ? ATLAS.refs(cita) : null],
              ['Citada por', a.citado_por.length ? ATLAS.refs(a.citado_por) : null],
              ['Arquivo', ATLAS.link('/' + a.arquivo, a.arquivo, {class: 'mono'})],
            ]),
          ],
        };
      }
      const x = d.decisoes.find((y) => y.id === id);
      if (!x) return null;
      const dono = d.adrs.find((y) => y.id === x.adr);
      const irmas = d.decisoes.filter((y) => y.adr === x.adr);
      const k = irmas.indexOf(x);
      return {
        rotulo: 'Decisão da ' + x.adr,
        titulo: [h('span', {class: 'mono'}, x.id), x.titulo ? [' · ', ATLAS.plano(x.titulo)] : null],
        corpo: [
          dono ? h('p', {class: 'chips'}, chipStatus(dono)) : null,
          x.md ? ATLAS.mdEl(x.md, 'decisao-texto') : null,
          ATLAS.dl([
            ['ADR', dono ? [ATLAS.refs([dono.id]), ' · ', ATLAS.inlineEl(dono.titulo)] : x.adr],
            ['Seção', x.secao ? x.secao.replace(/^\d+\.\s*/, '') : null],
          ]),
          h('nav', {class: 'vizinhas', 'aria-label': 'Decisões vizinhas'},
            k > 0 ? h('a', {href: '#/decisoes/' + irmas[k - 1].id}, '← ', irmas[k - 1].id) : h('span'),
            k < irmas.length - 1 ? h('a', {href: '#/decisoes/' + irmas[k + 1].id}, irmas[k + 1].id, ' →') : h('span')),
        ],
      };
    },
  });

  /* ============================================================================================================ *
   * Documentos                                                                                                    */

  const GRUPOS_DOC = [
    ['KB', 'Estado e medição (KB)'],
    ['spec', 'Especificações'],
    ['subsídio', 'Subsídios: o modelo comparado com a literatura'],
  ];
  const primeiroParagrafo = (md) => String(md || '').split(/\n\s*\n/)[0];

  ATLAS.folha({
    chave: 'documentos',
    nome: 'Documentos',
    ordem: 4,
    contagem: function () {
      return ATLAS.num(D('documentos').documentos.length);
    },
    entidades: function () {
      return D('documentos').documentos.map((d) => ({id: d.id, codigo: d.id, tipo: d.tipo === 'subsídio' ? 'Subsídio' : d.tipo === 'spec' ? 'Spec' : 'KB', titulo: ATLAS.plano(d.titulo), texto: ATLAS.plano(d.resumo_md) + ' ' + d.secoes.join(' '), arquivo: d.arquivo}));
    },
    desenhar: function (raiz) {
      const docs = D('documentos').documentos;
      raiz.appendChild(ATLAS.cabeca('Documentos', intro('documentos')));
      GRUPOS_DOC.forEach((g) => {
        const lista = docs.filter((d) => d.tipo === g[0]);
        if (!lista.length) return;
        raiz.appendChild(ATLAS.secao('grupo-' + slug(g[0]), g[1], h('div', {class: 'cartoes'}, lista.map((d) => {
          const alvo = '#/documentos/' + d.id;
          return h('article', {class: 'cartao doc', 'data-id': d.id, 'data-abre': alvo},
            h('p', {class: 'cartao-topo'}, h('span', {class: 'cod mono'}, d.tipo === 'KB' ? d.id : d.tipo), d.data ? h('span', {class: 'meta mono'}, ATLAS.data(d.data)) : null),
            h('h3', null, h('a', {href: alvo}, ATLAS.plano(d.titulo))),
            ATLAS.mdEl(primeiroParagrafo(d.resumo_md), 'resumo'),
            h('p', {class: 'meta'}, ATLAS.plural(d.secoes.length, 'seção', 'seções') + ' · ' + ATLAS.plural(d.linhas, 'linha', 'linhas')));
        }))));
      });
    },
    gaveta: function (id) {
      const d = D('documentos').documentos.find((x) => x.id === id);
      if (!d) return null;
      return {
        rotulo: d.tipo === 'KB' ? 'KB · estado e medição' : d.tipo === 'spec' ? 'Spec · especificação' : 'Subsídio',
        titulo: ATLAS.plano(d.titulo),
        corpo: ATLAS.dl([
          [d.tipo === 'subsídio' ? 'Resumo' : 'Natureza', ATLAS.mdEl(d.resumo_md)],
          ['Data', d.data ? ATLAS.data(d.data) : null],
          ['Seções', h('ol', {class: 'secoes-lista'}, d.secoes.map((s) => h('li', null, ATLAS.inlineEl(s))))],
          ['Cita', d.cita.length ? ATLAS.refs(d.cita) : null],
          ['Citado por', d.citado_por.length ? ATLAS.refs(d.citado_por) : null],
          ['Arquivo', ATLAS.link('/' + d.arquivo, d.arquivo, {class: 'mono'})],
        ]),
      };
    },
  });

  /* ============================================================================================================ *
   * Glossário (sem gaveta: o endereço de um termo rola até ele)                                                   */

  ATLAS.folha({
    chave: 'glossario',
    nome: 'Glossário',
    ordem: 6,
    contagem: function () {
      return ATLAS.num(D('glossario').termos.length);
    },
    entidades: function () {
      return D('glossario').termos.map((t) => ({id: t.id, codigo: t.termo, semCodigo: true, tipo: 'Termo', titulo: t.por_extenso || ATLAS.plano(t.md).slice(0, 90), texto: ATLAS.plano(t.md)}));
    },
    desenhar: function (raiz) {
      const termos = D('glossario').termos;
      const porId = {};
      termos.forEach((t) => (porId[t.id] = t));
      raiz.appendChild(ATLAS.cabeca('Glossário', intro('glossario')));
      const campo = h('input', {type: 'search', id: 'filtro-termos', class: 'campo', autocomplete: 'off', spellcheck: 'false', placeholder: 'complacência, PEEP, shunt…', 'data-foco': 'filtro-termos'});
      raiz.appendChild(h('div', {class: 'filtro-termos'}, h('label', {for: 'filtro-termos'}, 'Filtrar o glossário'), campo));
      const lista = h('div', {class: 'termos'}, termos.map((t) => h('article', {class: 'termo', 'data-id': t.id, 'data-busca': ATLAS.norm([t.termo, t.por_extenso, ATLAS.plano(t.md)].join(' '))},
        h('h2', {class: 'termo-nome', tabindex: '-1', id: 'termo-' + t.id}, h('span', {class: 'termo-sigla'}, t.termo), t.por_extenso ? h('span', {class: 'termo-extenso'}, t.por_extenso) : null),
        ATLAS.mdEl(t.md),
        h('p', {class: 'termo-fontes'}, h('span', {class: 'rotulo'}, 'De onde vem'), t.fontes.map((f, i) => [i ? ' · ' : '', ATLAS.link(f.alvo, f.rotulo)])),
        t.ver.length ? h('p', {class: 'termo-ver'}, h('span', {class: 'rotulo'}, 'Ver também'), t.ver.map((v, i) => [i ? ' · ' : '', h('a', {href: '#/glossario/' + v}, porId[v] ? porId[v].termo : v)])) : null)));
      raiz.appendChild(lista);
      const nada = ATLAS.vazio('Nenhum termo com esse filtro.');
      nada.hidden = true;
      raiz.appendChild(nada);
      campo.addEventListener('input', () => {
        const q = ATLAS.norm(campo.value).trim().split(/\s+/).filter(Boolean);
        let n = 0;
        lista.querySelectorAll('.termo').forEach((el) => {
          const ok = q.every((w) => el.getAttribute('data-busca').indexOf(w) >= 0);
          el.hidden = !ok;
          if (ok) n++;
        });
        nada.hidden = n > 0;
        ATLAS.anunciar(n === termos.length ? 'Todos os termos.' : ATLAS.plural(n, 'termo', 'termos'));
      });
    },
  });
})(window.ATLAS);
