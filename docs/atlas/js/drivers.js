/* Atlas do CRF: a folha dos drivers. Lê docs/atlas/dados/drivers.js, que o gerador copia do catálogo
 * (resources/js/simulador/core/drivers/dados/) sem mudar os valores, e acrescenta só os índices: que driver usa que
 * fonte e o nível de leitura de cada fonte. */
(function (ATLAS) {
  'use strict';

  const h = ATLAS.h;
  const D = () => ATLAS.dados.drivers;

  const TIPOS = [
    ['referencia', 'Equações de referência', 'Referência'],
    ['condicao', 'Condições', 'Condição'],
    ['modelo', 'Peças do modelo', 'Modelo'],
  ];
  const nomeTipo = (t) => (TIPOS.find((x) => x[0] === t) || [t, t, t])[2];

  // do menos ao mais lido
  const LEITURAS = [
    ['resumo', 'resumo', 'Só o resumo'],
    ['tabelas', 'tabelas e métodos do texto aberto', 'Tabelas e métodos'],
    ['completo', 'texto completo', 'Texto completo'],
  ];
  const leituraDe = (nivel) => LEITURAS.findIndex((l) => l[1] === nivel);

  const ROTULOS = {
    fonte: 'Fonte',
    fonte_2: 'Segunda fonte',
    populacao: 'População',
    metodo: 'Método',
    idade: 'Idade (anos)',
    altura_cm: 'Altura (cm)',
    imc: 'IMC (kg/m²)',
    altura_em: 'Altura nas equações, em',
    forma: 'Forma',
    coeficientes: 'Coeficientes',
    depende_de: 'Depende de',
    caso_do_artigo: 'Caso do artigo',
    cenario: 'Cenário do simulador',
    formula: 'Fórmula',
    origem: 'Origem',
    alvo: 'Alvo',
    alvo_s: 'Alvo (s)',
    base: 'Base',
    pontos: 'Pontos',
    pontos_2: 'Pontos (segunda série)',
    numero_milhoes: 'Número (milhões)',
    faixa_milhoes: 'Faixa (milhões)',
    volume_um3: 'Volume (µm³)',
    raio_equivalente_um: 'Raio equivalente (µm)',
    ep_ou_dp: 'EP ou DP',
    valor_L_cmH2O: 'Valor (L/cmH₂O)',
    dp: 'DP',
    conflito: 'Conflito',
    conflitos: 'Conflitos',
    alerta: 'Alerta',
    z_medio_CRF: 'z médio da CRF',
    mecanismo_no_modelo: 'Mecanismo no modelo',
    confianca: 'Confiança',
    ensino: 'Ensino',
    nota: 'Nota',
  };
  const COLS_EQ = [
    ['metrica', 'Métrica'],
    ['sexo', 'Sexo'],
    ['unidade', 'Unidade'],
    ['posicao', 'Posição'],
    ['const', 'Constante'],
    ['altura', 'Altura'],
    ['idade', 'Idade'],
    ['idade2', 'Idade²'],
    ['peso', 'Peso'],
    ['escala', 'Escala'],
    ['r2', 'R²'],
    ['see', 'EPE', 'erro-padrão da estimativa'],
    ['rsd', 'DP residual'],
    ['alerta', 'Alerta'],
  ];
  const OPERACOES = {mantem: 'mantém', diminui: 'diminui', soma: 'soma', define: 'define', multiplica: 'multiplica', confere: 'confere', informa: 'informa', tabela: 'tabela'};
  const JA_DITOS = ['key', 'tipo', 'status', 'titulo', 'equacoes', 'efeitos'];

  const quimica = (s) => String(s).replace(/H2O/g, 'H₂O').replace(/CO2/g, 'CO₂').replace(/\bPO2\b/g, 'PO₂').replace(/\bO2\b/g, 'O₂');
  const alvoNome = (s) => quimica(String(s).replace(/_pct_previsto/g, ' % do previsto').replace(/_/g, ' '));

  /* --- fontes ------------------------------------------------------------------------------------------------- */

  let porChave = null;
  const fonte = (k) => {
    if (!porChave || porChave._de !== D()) {
      porChave = {_de: D()};
      D().fontes.forEach((f) => (porChave[f.chave] = f));
    }
    return porChave[k];
  };
  const rotaFonte = (k) => '#/drivers/fonte/' + k;
  const linkFonte = (k) => {
    const f = fonte(k);
    return f ? h('a', {href: rotaFonte(k), class: 'ref'}, f.rotulo) : h('span', {class: 'mono'}, k);
  };

  /* Texto do catálogo, com as chaves de fonte que aparecem nele ligadas à fonte. */
  function texto(s) {
    s = quimica(String(s));
    const chaves = D().fontes.map((f) => f.chave).sort((a, b) => b.length - a.length);
    const re = new RegExp('(' + chaves.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g');
    return s.split(re).map((p, i) => (i % 2 ? linkFonte(p) : p));
  }

  const ehPrimitivo = (v) => v == null || typeof v !== 'object';

  /* Um valor qualquer do catálogo. */
  function valor(v, chave) {
    if (v == null) return '—';
    if (typeof v === 'number') return ATLAS.num(v);
    if (typeof v === 'boolean') return v ? 'sim' : 'não';
    if (typeof v === 'string') return (chave === 'fonte' || chave === 'fonte_2') && fonte(v) ? linkFonte(v) : texto(v);
    if (Array.isArray(v)) {
      if (v.length === 2 && v.every((x) => typeof x === 'number')) return ATLAS.num(v[0]) + ' a ' + ATLAS.num(v[1]);
      if (v.every(ehPrimitivo)) return v.map((x) => (typeof x === 'number' ? ATLAS.num(x) : x)).join(', ');
      if (v.every((x) => x && typeof x === 'object' && !Array.isArray(x))) return tabelaDeObjetos(v);
      return h('ol', {class: 'lista-valores'}, v.map((x) => h('li', null, valor(x))));
    }
    const ks = Object.keys(v);
    if (ks.length && ks.every((k) => ehPrimitivo(v[k]) || (Array.isArray(v[k]) && v[k].every(ehPrimitivo)))) {
      return h('dl', {class: 'pares mini'}, ks.map((k) => [h('dt', null, ROTULOS[k] || quimica(k)), h('dd', null, valor(v[k], k))]));
    }
    return h('dl', {class: 'pares mini'}, ks.map((k) => [h('dt', null, ROTULOS[k] || quimica(k)), h('dd', null, valor(v[k], k))]));
  }

  function tabelaDeObjetos(lista) {
    const cols = [];
    lista.forEach((o) => Object.keys(o).forEach((k) => cols.indexOf(k) < 0 && cols.push(k)));
    return h('div', {class: 'rolo'}, h('table', {class: 'tabela mini'},
      h('thead', null, h('tr', null, cols.map((c) => h('th', {scope: 'col'}, ROTULOS[c] || quimica(c))))),
      h('tbody', null, lista.map((o) => h('tr', null, cols.map((c) => h('td', {'data-rotulo': ROTULOS[c] || c}, valor(o[c], c))))))));
  }

  /* O nível de leitura mais baixo entre as fontes de um driver. */
  function leituraDoDriver(d) {
    const ks = D().fontes_do_driver[d.key] || [];
    let min = null;
    ks.forEach((k) => {
      const f = fonte(k);
      if (!f) return;
      const i = leituraDe(f.nivel);
      if (min === null || i < min) min = i;
    });
    return min;
  }
  const chipLeitura = (i, titulo) => (i == null || i < 0 ? null : ATLAS.chip(LEITURAS[i][1], 'l-' + LEITURAS[i][0], titulo));

  /* --- tabelas da gaveta ------------------------------------------------------------------------------------------ */

  function tabelaEquacoes(eqs) {
    const cols = COLS_EQ.filter((c) => eqs.some((e) => e[c[0]] != null));
    return h('div', {class: 'rolo', tabindex: '0', role: 'region', 'aria-label': 'Equações'}, h('table', {class: 'tabela mini equacoes'},
      h('thead', null, h('tr', null, cols.map((c) => h('th', {scope: 'col', title: c[2] || null, class: eqs.some((e) => typeof e[c[0]] === 'number') ? 'num' : null}, c[1])))),
      h('tbody', null, eqs.map((e) => h('tr', null, cols.map((c) => h('td', {'data-rotulo': c[1], class: typeof e[c[0]] === 'number' ? 'num' : null}, e[c[0]] == null ? '' : valor(e[c[0]], c[0]))))))));
  }

  function dispersao(e) {
    const out = [];
    if (e.dp != null) out.push('DP ' + ATLAS.num(e.dp));
    if (e.ep != null) out.push('EP ' + ATLAS.num(e.ep));
    if (e.iiq) out.push('IIQ ' + ATLAS.num(e.iiq[0]) + ' a ' + ATLAS.num(e.iiq[1]));
    return out.join(' · ');
  }

  function tabelaEfeitos(efs) {
    const comDisp = efs.some((e) => dispersao(e));
    return h('div', {class: 'rolo', tabindex: '0', role: 'region', 'aria-label': 'Efeitos'}, h('table', {class: 'tabela mini efeitos'},
      h('thead', null, h('tr', null, ['Alvo', 'Operação', 'Valor', 'Unidade'].concat(comDisp ? ['Dispersão'] : []).concat(['Fonte', 'Base']).map((t) => h('th', {scope: 'col'}, t)))),
      h('tbody', null, efs.map((e) => h('tr', null,
        h('td', {'data-rotulo': 'Alvo', class: 'mono'}, alvoNome(e.alvo)),
        h('td', {'data-rotulo': 'Operação'}, OPERACOES[e.operacao] || e.operacao),
        h('td', {'data-rotulo': 'Valor', class: typeof e.valor === 'number' ? 'num' : null}, valor(e.valor)),
        h('td', {'data-rotulo': 'Unidade'}, e.unidade ? quimica(e.unidade) : ''),
        comDisp ? h('td', {'data-rotulo': 'Dispersão'}, dispersao(e)) : null,
        h('td', {'data-rotulo': 'Fonte'}, e.fonte ? linkFonte(e.fonte) : ''),
        h('td', {'data-rotulo': 'Base'}, e.base ? texto(e.base) : ''))))));
  }

  /* --- a folha ---------------------------------------------------------------------------------------------------- */

  function linhaDriver(d, q) {
    const fs = D().fontes_do_driver[d.key] || [];
    const lei = leituraDoDriver(d);
    const alvo = ATLAS.hash('drivers', d.key, q);
    const cen = d.cenario ? D().cenarios[d.cenario] || d.cenario : '';
    return h('tr', {'data-id': d.key, 'data-abre': alvo},
      h('td', {'data-rotulo': 'Driver'}, h('a', {href: alvo, class: 'driver-titulo'}, quimica(d.titulo)), h('span', {class: 'chave mono'}, d.key)),
      h('td', {'data-rotulo': 'Fontes'}, fs.length ? fs.map((k, i) => [i ? ', ' : '', linkFonte(k)]) : '—'),
      h('td', {'data-rotulo': 'Leitura'}, chipLeitura(lei, 'a fonte menos lida deste driver')),
      h('td', {'data-rotulo': 'Cenário'}, cen),
      h('td', {'data-rotulo': 'Status'}, ATLAS.chip(d.status, 's-' + d.status)));
  }

  function tabelaDrivers(lista, q) {
    return h('div', {class: 'rolo'}, h('table', {class: 'tabela drivers'},
      h('thead', null, h('tr', null, ['Driver', 'Fontes', 'Leitura', 'Cenário', 'Status'].map((t) => h('th', {scope: 'col'}, t)))),
      h('tbody', null, lista.map((d) => linhaDriver(d, q)))));
  }

  function acessoEl(f) {
    if (/^PMC\d+$/.test(f.acesso || '')) return ATLAS.link('https://pmc.ncbi.nlm.nih.gov/articles/' + f.acesso + '/', 'aberto (' + f.acesso + ')');
    return f.acesso || '—';
  }
  function idsEl(f) {
    const out = [];
    if (f.doi) out.push(ATLAS.link('https://doi.org/' + f.doi, 'DOI', {title: f.doi}));
    if (f.pmid) out.push(ATLAS.link('https://pubmed.ncbi.nlm.nih.gov/' + f.pmid + '/', 'PubMed', {title: 'PMID ' + f.pmid}));
    return out.length ? out.map((x, i) => [i ? ' · ' : '', x]) : '—';
  }

  function tabelaFontes(lista) {
    return h('div', {class: 'rolo'}, h('table', {class: 'tabela fontes'},
      h('thead', null, h('tr', null, ['Fonte', 'Citação', 'Leitura', 'Acesso', 'Links', 'Drivers'].map((t, i) => h('th', {scope: 'col', class: i === 5 ? 'num' : null}, t)))),
      h('tbody', null, lista.map((f) => h('tr', {'data-id': 'fonte/' + f.chave, 'data-abre': rotaFonte(f.chave)},
        h('td', {'data-rotulo': 'Fonte'}, h('a', {href: rotaFonte(f.chave)}, f.rotulo)),
        h('td', {'data-rotulo': 'Citação', class: 'pequeno'}, f.cit),
        h('td', {'data-rotulo': 'Leitura'}, chipLeitura(leituraDe(f.nivel), f.leitura !== f.nivel ? f.leitura : null)),
        h('td', {'data-rotulo': 'Acesso'}, acessoEl(f)),
        h('td', {'data-rotulo': 'Links', class: 'nowrap'}, idsEl(f)),
        h('td', {'data-rotulo': 'Drivers', class: 'num'}, ATLAS.num(f.usada_por.length)))))));
  }

  const legendaCaso = (c) => (c.sexo === 'M' ? 'Homem' : c.sexo === 'F' ? 'Mulher' : c.sexo) + ', ' + c.idade + ' anos, ' + c.altura_cm + ' cm' + (c.peso_kg ? ', ' + c.peso_kg + ' kg' : '');

  function casos() {
    const cc = D().casos_de_conferencia || [];
    const vm = D().casos_volumes_medidos || [];
    const metricas = [];
    cc.forEach((c) => Object.keys(c.esperado).forEach((k) => Object.keys(c.esperado[k]).forEach((m) => metricas.indexOf(m) < 0 && metricas.push(m))));
    const drv = (k) => D().drivers.find((d) => d.key === k);
    const out = [];
    if (cc.length) {
      out.push(h('h3', null, 'Casos de conferência'));
      out.push(h('p', {class: 'meta'}, 'O que cada equação de referência dá para quatro casos fixos, em litros. Os testes de ', h('code', null, 'core/drivers'), ' conferem as equações contra estes números.'));
      out.push(h('div', {class: 'rolo'}, h('table', {class: 'tabela casos'},
        h('thead', null, h('tr', null, ['Caso', 'Equação'].concat(metricas).map((t, i) => h('th', {scope: 'col', class: i > 1 ? 'num' : null}, t)))),
        h('tbody', null, cc.map((c) => Object.keys(c.esperado).map((k, i) => {
          const d = drv(k);
          return h('tr', null,
            i === 0 ? h('th', {scope: 'rowgroup', rowspan: String(Object.keys(c.esperado).length), 'data-rotulo': 'Caso'}, legendaCaso(c)) : null,
            h('td', {'data-rotulo': 'Equação'}, d ? h('a', {href: '#/drivers/' + k}, fonte(d.fonte) ? fonte(d.fonte).rotulo : d.titulo) : k),
            metricas.map((m) => h('td', {'data-rotulo': m, class: 'num'}, c.esperado[k][m] != null ? ATLAS.num(c.esperado[k][m]) : '')));
        }))))));
    }
    if (vm.length) {
      out.push(h('h3', null, 'Volumes medidos'));
      out.push(h('p', {class: 'meta'}, 'Volumes publicados para condições fora dos cenários, em litros.'));
      out.push(h('div', {class: 'rolo'}, h('table', {class: 'tabela casos'},
        h('thead', null, h('tr', null, ['Caso', 'CPT', 'VR', 'CRF', 'Fonte'].map((t, i) => h('th', {scope: 'col', class: i > 0 && i < 4 ? 'num' : null}, t)))),
        h('tbody', null, vm.map((c) => h('tr', null,
          h('td', {'data-rotulo': 'Caso'}, c.caso),
          ['CPT', 'VR', 'CRF'].map((m) => h('td', {'data-rotulo': m, class: 'num'}, c[m] != null ? ATLAS.num(c[m]) : '')),
          h('td', {'data-rotulo': 'Fonte'}, linkFonte(c.fonte))))))));
    }
    return out;
  }

  ATLAS.folha({
    chave: 'drivers',
    nome: 'Drivers',
    ordem: 5,
    secoes: ['catalogo', 'fontes', 'casos'],
    contagem: function () {
      return ATLAS.num(D().drivers.length);
    },
    entidades: function () {
      const d = D();
      return d.drivers.map((x) => ({id: x.key, codigo: x.key, semCodigo: true, tipo: 'Driver · ' + nomeTipo(x.tipo), titulo: quimica(x.titulo), texto: JSON.stringify(x)}))
        .concat(d.fontes.map((f) => ({id: 'fonte/' + f.chave, codigo: f.rotulo, semCodigo: true, tipo: 'Fonte', titulo: f.cit, texto: [f.chave, f.titulo, f.doi, f.pmid, f.leitura].join(' ')})));
    },
    desenhar: function (raiz, ctx) {
      const d = D();
      const q = ctx.q;
      raiz.appendChild(ATLAS.cabeca('Drivers', (ATLAS.dados.panorama && ATLAS.dados.panorama.intros.drivers) || '',
        h('p', {class: 'meta'}, 'Catálogo ', h('span', {class: 'mono'}, 'v' + d.versao), ', de ' + ATLAS.data(d.data),
          d.substitui ? ', substitui a v' + d.substitui : '', '. Arquivo: ', ATLAS.link('/' + d.arquivo, d.arquivo, {class: 'mono'}))));
      if (d.aviso) raiz.appendChild(h('aside', {class: 'nota aviso-catalogo'}, h('strong', null, 'Aviso do catálogo. '), d.aviso));

      const conta = (f) => d.drivers.filter(f).length;
      raiz.appendChild(ATLAS.filtros('drivers', ctx, [
        {param: 'tipo', rotulo: 'Tipo', opcoes: [{valor: '', rotulo: 'Todos', n: d.drivers.length}].concat(TIPOS.map((t) => ({valor: t[0], rotulo: t[2], n: conta((x) => x.tipo === t[0])})))},
        {param: 'status', rotulo: 'Status', opcoes: [{valor: '', rotulo: 'Todos', n: d.drivers.length}].concat(d.status_possiveis.map((s) => ({valor: s, rotulo: s, n: conta((x) => x.status === s)})))},
        {param: 'leitura', rotulo: 'Leitura', opcoes: [{valor: '', rotulo: 'Todas'}].concat(LEITURAS.map((l) => ({valor: l[0], rotulo: l[2]})))},
      ]));

      const li = LEITURAS.findIndex((l) => l[0] === q.leitura);
      const visiveis = d.drivers.filter((x) => (!q.tipo || x.tipo === q.tipo) && (!q.status || x.status === q.status) && (li < 0 || leituraDoDriver(x) === li));
      const resumo = visiveis.length === d.drivers.length ? 'Todos os ' + ATLAS.num(d.drivers.length) + ' drivers.' : ATLAS.num(visiveis.length) + ' de ' + ATLAS.num(d.drivers.length) + ' drivers.';
      if (q.tipo || q.status || q.leitura) ATLAS.anunciar(resumo);

      const cat = ATLAS.secao('catalogo', 'O catálogo', h('p', {class: 'resumo'}, resumo, li >= 0 ? ' A leitura de um driver é a da sua fonte menos lida.' : ''));
      if (!visiveis.length) cat.appendChild(ATLAS.vazio('Nenhum driver com esses filtros.'));
      TIPOS.forEach((t) => {
        const lista = visiveis.filter((x) => x.tipo === t[0]);
        if (!lista.length) return;
        cat.appendChild(h('div', {class: 'grupo'}, h('h3', null, t[1], ' ', h('span', {class: 'n'}, ATLAS.num(lista.length))), tabelaDrivers(lista, q)));
      });
      raiz.appendChild(cat);

      const fontes = d.fontes.filter((f) => li < 0 || leituraDe(f.nivel) === li).slice().sort((a, b) => (ATLAS.norm(a.rotulo) < ATLAS.norm(b.rotulo) ? -1 : ATLAS.norm(a.rotulo) > ATLAS.norm(b.rotulo) ? 1 : 0));
      const porNivel = LEITURAS.map((l) => ATLAS.num(d.fontes.filter((f) => f.nivel === l[1]).length) + ' ' + l[2].toLowerCase()).join(' · ');
      raiz.appendChild(ATLAS.secao('fontes', 'As fontes',
        h('p', {class: 'resumo'}, (fontes.length === d.fontes.length ? ATLAS.num(d.fontes.length) + ' fontes: ' + porNivel + '.' : ATLAS.num(fontes.length) + ' de ' + ATLAS.num(d.fontes.length) + ' fontes.')),
        fontes.length ? tabelaFontes(fontes) : ATLAS.vazio('Nenhuma fonte com essa leitura.')));

      raiz.appendChild(ATLAS.secao('casos', 'Casos', casos()));
    },
    gaveta: function (id) {
      const d = D();
      if (/^fonte\//.test(id)) {
        const f = fonte(id.slice(6));
        if (!f) return null;
        return {
          rotulo: 'Fonte do catálogo',
          titulo: f.rotulo,
          corpo: [
            h('p', {class: 'chips'}, chipLeitura(leituraDe(f.nivel))),
            ATLAS.dl([
              ['Citação', f.cit],
              ['Título', f.titulo || null],
              ['Leitura', f.leitura],
              ['Acesso', acessoEl(f)],
              ['DOI', f.doi ? ATLAS.link('https://doi.org/' + f.doi, f.doi, {class: 'mono'}) : null],
              ['PMID', f.pmid ? ATLAS.link('https://pubmed.ncbi.nlm.nih.gov/' + f.pmid + '/', f.pmid, {class: 'mono'}) : null],
              ['Usada por', f.usada_por.length ? h('ul', {class: 'lista-valores'}, f.usada_por.map((k) => {
                const x = d.drivers.find((y) => y.key === k);
                return h('li', null, h('a', {href: '#/drivers/' + k}, x ? quimica(x.titulo) : k), ' ', h('span', {class: 'chave mono'}, k));
              })) : null],
              ['Citada no texto de', f.citada_em.length ? h('ul', {class: 'lista-valores'}, f.citada_em.map((k) => h('li', null, h('a', {href: '#/drivers/' + k, class: 'mono'}, k)))) : null],
              ['Chave', h('span', {class: 'mono'}, f.chave)],
            ]),
          ],
        };
      }
      const x = d.drivers.find((y) => y.key === id);
      if (!x) return null;
      const extras = Object.keys(x).filter((k) => JA_DITOS.indexOf(k) < 0);
      const lei = leituraDoDriver(x);
      return {
        rotulo: 'Driver · ' + nomeTipo(x.tipo),
        titulo: quimica(x.titulo),
        corpo: [
          h('p', {class: 'chips'}, ATLAS.chip(x.status, 's-' + x.status), chipLeitura(lei, 'a fonte menos lida deste driver'), h('span', {class: 'chave mono'}, x.key)),
          ATLAS.dl(extras.map((k) => [ROTULOS[k] || quimica(k), k === 'cenario' ? (d.cenarios[x.cenario] || x.cenario) : valor(x[k], k)])),
          x.equacoes && x.equacoes.length ? [h('h3', null, 'Equações'), h('p', {class: 'meta'}, 'Coeficientes como publicados. Altura em ' + (x.altura_em || '—') + '; EPE é o erro-padrão da estimativa.'), tabelaEquacoes(x.equacoes)] : null,
          x.efeitos && x.efeitos.length ? [h('h3', null, 'Efeitos'), tabelaEfeitos(x.efeitos)] : null,
          x.status === 'proposto' && !x.revisoes ? [h('h3', null, 'Revisão de especialista'),
            ATLAS.mdEl('Nenhuma registrada. O status sai de «proposto» só com revisão registrada (`D-53`).')] : null,
          ATLAS.dl([
            ['Fontes', (d.fontes_do_driver[x.key] || []).map((k, i) => [i ? ' · ' : '', linkFonte(k)])],
            ['Catálogo', ATLAS.link('/' + d.arquivo, d.arquivo, {class: 'mono'})],
          ]),
        ],
      };
    },
  });
})(window.ATLAS);
