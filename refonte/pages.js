// AXIHOME, nouvelle présentation : Gestion de biens, À propos, cas de Bat Yam (textes fixes, pages/<page>.<langue>.html),
// liste des articles et article (lus dans le blog Wix), déclaration d'accessibilité (texte repris de la page Wix).
// Chargé par refonte.js, qui fournit les outils communs (O).
window.AXN_PAGES = function (O) {
  'use strict';
  var LG = O.LG, esc = O.esc, main = O.main, PRE = LG === 'fr' ? '' : '/' + LG;
  var T = {
    fr: { h: 'Articles', p: 'Prix, contrats, chantier, valorisation : ce qu’il faut savoir avant d’acheter en Israël.', lire: 'Lire l’article', tous: 'Tous les articles', dans: 'Dans cet article', aussi: 'À lire aussi', min: function (n) { return n + ' min de lecture'; }, qui: 'Yoel Ohnona' },
    en: { h: 'Articles', p: 'Prices, contracts, construction, value: what to know before buying in Israel.', lire: 'Read the article', tous: 'All articles', dans: 'In this article', aussi: 'Also worth reading', min: function (n) { return n + ' min read'; }, qui: 'Yoel Ohnona' },
    he: { h: 'מאמרים', p: 'שינויי דיירים, מסירה, השבחה ומכירה: מה שכדאי לדעת לפני שחותמים.', lire: 'לקריאת המאמר', tous: 'לכל המאמרים', dans: 'במאמר הזה', aussi: 'עוד מאמרים', min: function (n) { return 'זמן קריאה ' + n + ' דקות'; }, qui: 'יואל אוחנונה' }
  }[LG];
  // Articles sans « image à la une » dans Wix
  var SECOURS = { 'limkor-dira-lekone-mechul': O.BASE + 'img/a3.jpg' };

  function api(chemin, corps, j) {
    return fetch('https://www.wixapis.com/blog/v3/posts/' + chemin, { method: corps ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: j }, body: corps && JSON.stringify(corps) })
      .then(function (r) { if (!r.ok) throw new Error('blog ' + r.status); return r.json(); });
  }
  function articles(j) { return api('query', { query: { filter: { language: LG }, sort: [{ fieldName: 'firstPublishedDate', order: 'DESC' }], paging: { limit: 100 } } }, j).then(function (r) { return r.posts || []; }); }
  function photo(p, w, h) {
    var i = p.media && p.media.wixMedia && p.media.wixMedia.image;
    return i ? 'https://static.wixstatic.com/media/' + i.id + '/v1/fill/w_' + w + ',h_' + h + ',al_c,q_85,enc_auto/photo.jpg' : SECOURS[p.slug] || '';
  }
  function date(p) {
    var d = new Date(p.firstPublishedDate), o = { day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' };
    if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return d.toLocaleDateString({ fr: 'fr-FR', en: 'en-GB', he: 'he-IL' }[LG], o) + ', ' + T.min(p.minutesToRead || 1);
  }
  function lien(p) { return PRE + '/post/' + encodeURIComponent(p.slug); }
  function billet(p) {
    var f = photo(p, 960, 480);
    return '<a href="' + lien(p) + '">' + (f ? '<img src="' + esc(f) + '" loading="lazy" alt="">' : '') + '<h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt) + '</p><small>' + esc(date(p)) + '</small></a>';
  }
  function blog(L) {
    var u = L[0], f = u && photo(u, 1100, 734);
    if (!u) throw new Error('aucun article');
    main.className = 'page wrap'; main.style.paddingTop = '';
    main.innerHTML = '<div class="intro"><h1>' + esc(T.h) + '</h1><p>' + esc(T.p) + '</p></div><a class="une" href="' + lien(u) + '">' + (f ? '<img src="' + esc(f) + '" alt="">' : '') +
      '<div><small>' + esc(date(u)) + '</small><h2>' + esc(u.title) + '</h2><p>' + esc(u.excerpt) + '</p><span class="link">' + esc(T.lire) + '</span></div></a><div class="billets">' + L.slice(1).map(billet).join('') + '</div>';
  }

  // Texte enrichi de Wix -> HTML simple
  function texte(n) {
    var h = esc(n.textData.text);
    (n.textData.decorations || []).forEach(function (d) {
      var u = d.type === 'LINK' && d.linkData && d.linkData.link && d.linkData.link.url;
      if (d.type === 'BOLD') h = '<strong>' + h + '</strong>';
      if (d.type === 'ITALIC') h = '<em>' + h + '</em>';
      if (u && /^(https?:|mailto:|tel:|\/)/.test(u)) h = '<a href="' + esc(u) + '"' + (d.linkData.link.target === 'BLANK' ? ' target="_blank" rel="noopener"' : '') + '>' + h + '</a>';
    });
    return h;
  }
  function dedans(n) { return (n.nodes || []).map(function (x) { return x.type === 'TEXT' ? texte(x) : dedans(x); }).join(''); }
  function corps(noeuds) {
    var h = [], titres = [], connu = { PARAGRAPH: 1, HEADING: 1, BULLETED_LIST: 1, ORDERED_LIST: 1, IMAGE: 1, BLOCKQUOTE: 1, DIVIDER: 1 };
    noeuds.forEach(function (n) {
      if (!connu[n.type]) throw new Error('bloc ' + n.type); // mieux vaut la page Wix qu'un article incomplet
      var s = dedans(n), prec = h[h.length - 1];
      if (n.type === 'PARAGRAPH') { if (s.trim()) h.push({ t: 'p', s: s }); }
      else if (n.type === 'HEADING') {
        if (!s.trim()) return;
        var v = Math.max(2, Math.min(4, n.headingData.level)), a = '';
        if (v === 2) { a = 'art-' + (titres.length + 1); titres.push([a, s.replace(/<[^>]+>/g, '')]); }
        h.push({ t: 'h' + v, s: s, id: a });
      } else if (n.type === 'IMAGE') {
        var i = n.imageData && n.imageData.image && n.imageData.image.src, id = i && (i.id || i.url);
        if (id) h.push({ t: 'img', s: '<img loading="lazy" style="width:100%;height:auto;border-radius:20px" src="' + esc(/^https/.test(id) ? id : 'https://static.wixstatic.com/media/' + id) + '" alt="' + esc(n.imageData.altText || '') + '">' });
      } else if (n.type === 'BLOCKQUOTE') h.push({ t: 'blockquote', s: s });
      else if (n.type !== 'DIVIDER') {
        // Wix coupe parfois une même liste en listes d'une ligne
        var tag = n.type === 'BULLETED_LIST' ? 'ul' : 'ol', li = n.nodes.map(function (x) { return '<li>' + dedans(x) + '</li>'; }).join('');
        if (prec && prec.t === tag) prec.s += li; else h.push({ t: tag, s: li });
      }
    });
    var d = h[h.length - 1];
    return {
      titres: titres,
      html: h.map(function (x) { return x.t === 'img' ? x.s : '<' + x.t + (x.id ? ' id="' + x.id + '"' : '') + (x === d && x.t === 'p' ? ' class="savoir"' : '') + '>' + x.s + '</' + x.t + '>'; }).join('')
    };
  }
  function article(p, L) {
    var c = corps(p.richContent.nodes), f = photo(p, 1500, 625), autres = L.filter(function (x) { return x.slug !== p.slug; }).slice(0, 2), wix = document.querySelector('#ax-post-photo');
    main.innerHTML = '<div class="wrap arti"><div class="tt"><a class="link" href="' + PRE + '/blog">' + esc(T.tous) + '</a><h1>' + esc(p.title) + '</h1><p>' + esc(T.qui + ', ' + date(p)) + '</p></div>' +
      (f ? '<img class="gd" src="' + esc(f) + '" alt="' + esc(wix ? wix.alt : '') + '">' : '') +
      '<div class="lec"><aside><p>' + esc(T.dans) + '</p>' + c.titres.map(function (t) { return '<button class="link" data-vers="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</aside><div class="txt2">' + c.html + '</div></div></div>' +
      (autres.length ? '<section class="wrap"><h2>' + esc(T.aussi) + '</h2><div class="billets" style="margin-top:32px">' + autres.map(billet).join('') + '</div></section>' : '');
    // Même article dans les autres langues
    return O.jeton().then(function (j) { return p.translationId ? api('query', { query: { filter: { translationId: p.translationId }, paging: { limit: 10 } } }, j) : {}; }).then(function (r) {
      (r.posts || []).forEach(function (x) { O.traductions[x.language] = (x.language === 'fr' ? '' : '/' + x.language) + '/post/' + encodeURIComponent(x.slug); });
    }).catch(function () {});
  }

  function fixe(h) {
    main.innerHTML = h;
    var f = main.querySelector('form.env');
    if (!f) return;
    f.noValidate = true;
    var ch = { g1: 'form_field_e5ba', g2: 'form_field_34c6', g3: 'form_field_0d05', g4: 'form_field_bb9d', g5: 'form_field_6d23', g6: 'form_field_15c4', g7: 'form_field_0882', g8: 'form_field_ca16', g9: 'form_field_179c' };
    for (var k in ch) { f.querySelector('#' + k).name = k; f.querySelector('#' + k).required = !/g[789]/.test(k); }
    O.formulaire(f, 'ebdd9871-0c51-4be8-a328-a0223322cc9b', ch);
  }

  main.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vers]'), c = b && main.querySelector('#' + b.getAttribute('data-vers'));
    if (c) c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  if (O.vue === 'blog') return O.jeton().then(articles).then(blog);
  if (O.vue === 'article') return O.jeton().then(function (j) {
    return Promise.all([api('slugs/' + encodeURIComponent(O.slug) + '?fieldsets=RICH_CONTENT', null, j), articles(j).catch(function () { return []; })]);
  }).then(function (r) { article(r[0].post, r[1]); });
  if (O.vue === 'texte') return O.attendre(function () { return document.querySelector('.axa h1'); }, 15000).then(function () {
    main.className = 'page wrap'; main.style.paddingTop = '';
    main.innerHTML = '<div class="txt2">' + document.querySelector('.axa').innerHTML + '</div>';
  });
  return fetch(O.BASE + 'pages/' + O.vue + '.' + LG + '.html' + ((window.AXN && window.AXN.v) || '')).then(function (r) { if (!r.ok) throw new Error('page ' + r.status); return r.text(); }).then(fixe);
};
