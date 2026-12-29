// AXIHOME : nouvelle présentation du site (accueil, listes de biens), posée par-dessus les pages Wix.
// Chargé par recherche.js quand elle est activée. La page Wix reste dans le document (textes lus par Google), masquée par
// refonte.css (html.axn). En cas de problème de chargement, la page Wix reste affichée telle quelle.
// Textes : fr.html, en.html, he.html, fabriqués par fabrique/fabriquer.py. Biens : lus dans le CMS par recherche.js (window.AXR).
(function () {
  'use strict';
  if (window.__axnRun) return;
  window.__axnRun = true;
  function montrer() { document.documentElement.classList.remove('axn-attente'); } // voir tete.js
  var BASE = 'https://simulateur.axihome.co.il/refonte/';
  var FRAIS = (window.AXN && window.AXN.v) || ''; // voir ?frais=oui dans tete.js
  var FONTS = 'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Assistant:wght@300;400;500;600;700&display=swap';
  var FORM = '0be65e45-54c6-4e51-ae7b-80d265704d1d', CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1', WA = '972548060794';
  var apercu = !!(window.AXN && window.AXN.apercu);
  var m = decodeURI(location.pathname).match(/^\/(?:(en|he)(?=\/|$))?\/?(.*?)\/?$/) || [];
  var LG = m[1] || 'fr', PAGE = m[2] || '';
  var VUE = {
    '': 'accueil', 'projets-neufs': 'liste', '2-e-main': 'liste', 'rechercher': 'liste', 'blog': 'blog', 'a-propos': 'a-propos', 'accessibilite': 'texte',
    'gestion-de-biens': 'gestion-de-biens', 'property-management': 'gestion-de-biens', 'ניהול-נכסים': 'gestion-de-biens',
    'etude-de-cas-bat-yam': 'cas-bat-yam', 'bat-yam-case-study': 'cas-bat-yam', 'מקרה-בוחן-בת-ים': 'cas-bat-yam'
  }[PAGE] || (/^projets\/[^\/]+$/.test(PAGE) ? 'projet' : /^properties\/[^\/]+$/.test(PAGE) ? 'revente' : /^post\/[^\/]+$/.test(PAGE) ? 'article' : undefined);
  // Accueil : la photo du haut et son relief se chargent dès maintenant, pour que le mouvement démarre sans attendre
  if (VUE === 'accueil') {
    ['photo', 'relief', 'fond'].forEach(function (n) { var i = new Image(); i.crossOrigin = 'anonymous'; i.src = BASE + 'img/p2-' + n + '.webp'; });
    var avance = document.createElement('link'); avance.rel = 'preload'; avance.as = 'script'; avance.href = BASE + 'hero.js' + FRAIS; document.head.appendChild(avance);
  }
  var SEULE = VUE && VUE !== 'accueil' && VUE !== 'liste'; // page qui n'a pas besoin de la recherche de biens
  var FICHE = VUE === 'projet' || VUE === 'revente';
  var TRAD = {}; // adresses des traductions, quand la page les connaît mieux que Wix
  var T = {
    fr: { de: 'À partir de ', a: ' à ', ph: ' et penthouses', phs: 'Penthouses', msgOk: 'Merci, votre demande est envoyée. Nous vous répondons rapidement.', msgKo: 'L’envoi n’a pas fonctionné. Écrivez-nous sur WhatsApp ou par e-mail.', envoi: 'Envoi…', manque: 'Merci de remplir tous les champs.', test: 'Aperçu : rien n’est envoyé.', charge: 'Chargement…' },
    en: { de: 'From ', a: ' to ', ph: ' and penthouses', phs: 'Penthouses', msgOk: 'Thank you, your enquiry has been sent. We will get back to you shortly.', msgKo: 'Something went wrong. Please message us on WhatsApp or by email.', envoi: 'Sending…', manque: 'Please fill in all the fields.', test: 'Preview: nothing is sent.', charge: 'Loading…' },
    he: { de: 'החל מ-', a: ' עד ', ph: ' ופנטהאוזים', phs: 'פנטהאוזים', msgOk: 'תודה, הפנייה נשלחה. נחזור אליכם בהקדם.', msgKo: 'השליחה לא הצליחה. אפשר לכתוב לנו בוואטסאפ או בדוא״ל.', envoi: 'שולח…', manque: 'נא למלא את כל השדות.', test: 'תצוגה מקדימה: דבר לא נשלח.', charge: 'טוען…' }
  }[LG];
  // Biens mis en avant sur l'accueil, dans cet ordre. Un bien retiré du site est remplacé par le suivant de la liste complète.
  var VEDETTES = {
    P: ['bat-yam-centre-proche-mer-by12', 'tel-aviv-nouveau-nord-ta10', 'bat-yam-park-hayam-by13', 'bat-yam-promenade-by18', 'tel-aviv-florentin-ta07', 'tel-aviv-lev-ta23'],
    R: ['tel-aviv-vieux-nord-neuf-penthouse-piscine-129m2', 'homesea-parkhayam-5p', 'ehadhaam81', 'tel-aviv-vieux-nord-penthouse-meuble-106m2', 'tel-aviv-vieux-nord-rez-de-jardin-meuble-92m2', 'tel-aviv-kikar-hamedina-neuf-penthouse-160m2']
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; }

  // ---------- Bandeau de l'aperçu privé ----------
  function bandeau() {
    if (!apercu || document.getElementById('axn-apercu')) return;
    var b = el('div', { id: 'axn-apercu', dir: 'ltr', style: 'position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:12px;background:#14181b;color:#fff;border-radius:10px;padding:9px 14px;font:14px/1.4 Arial,sans-serif;width:max-content;max-width:55vw;text-align:center' },
      (VUE ? 'Aperçu privé du nouveau site' : 'Aperçu privé : cette page n’a pas encore le nouveau style') + ' · <button type="button" style="background:none;border:0;color:#fff;font:inherit;text-decoration:underline;padding:0;cursor:pointer">Quitter</button>');
    b.querySelector('button').onclick = function () { try { localStorage.removeItem('axn_apercu'); } catch (e) {} location.href = location.pathname; };
    document.body.appendChild(b);
  }

  // ---------- Prix ----------
  function prix(n) {
    var s = String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, LG === 'fr' ? '\u00a0' : ',');
    return LG === 'en' ? '₪' + s : LG === 'he' ? '\u2066' + s + ' ₪\u2069' : s + '\u00a0₪';
  }
  function balisePrix(n, avant, barre) { return '<p data-ils="' + Math.round(n) + '">' + esc(avant || '') + (barre > n ? '<s>' + prix(barre) + '</s> ' : '') + prix(n) + '</p>'; }
  function convertir(root) {
    var X = window.AXD, boutons = root.querySelectorAll('[data-dev]');
    root.querySelectorAll('[data-ils]').forEach(function (e) {
      var v = X && X.money(+e.getAttribute('data-ils'), LG);
      if (v) e.setAttribute('data-dv', v); else e.removeAttribute('data-dv');
    });
    root.querySelector('.devise').style.display = X && X.ready ? '' : 'none';
    root.querySelectorAll('.taux').forEach(function (e) { e.style.display = X && X.ready ? '' : 'none'; });
    boutons.forEach(function (b) { b.setAttribute('aria-pressed', String(!!X && b.getAttribute('data-dev') === X.cur)); });
  }

  // ---------- Vignettes ----------
  function sousTitre(i, typos) {
    var X = window.AXR;
    if (i.kind === 'R') {
      var a = [];
      if (i.rooms) a.push(X.T.rooms(i.rooms));
      if (i.area) a.push(X.fmtNum(i.area) + (LG === 'he' ? ' מ״ר' : ' m²'));
      if (i.floor != null && i.floor !== '') a.push(X.T.floor(i.floor));
      return a.join(', ');
    }
    var l = typos && typos.length ? typos : i.typos, r = l.map(function (t) { return t.rooms; }).filter(Boolean), ph = l.some(function (t) { return t.ph; });
    if (!r.length) return ph ? T.phs : '';
    var n = Math.min.apply(null, r), x = Math.max.apply(null, r), s;
    if (LG === 'en') {
      var c = function (v) { return Math.floor(v) - 1; }, p = c(n), q = c(x);
      s = p === q ? (p < 1 ? 'Studio' : p + ' bedroom' + (p > 1 ? 's' : '')) : (p < 1 ? 'Studio' : p) + T.a + q + ' bedroom' + (q > 1 ? 's' : '');
    } else s = n === x ? X.T.rooms(n) : X.fmtNum(n) + T.a + X.T.rooms(x);
    return s + (ph ? T.ph : '');
  }
  // Titre court : la suite après « : » répète les pièces ou le prix, déjà écrits dessous
  function titre(i) { return String(i.title || '').split(/\s?: /)[0]; }
  function vignette(i, typos, p, tot) {
    var X = window.AXR, prixMin = p && p < Infinity ? p : i.price;
    // Prévente : prix catalogue (champ « priceBefore ») barré devant le prix affiché
    var promo = (typos && typos.length ? typos : i.typos || []).filter(function (t) { return t.price === prixMin && t.was > t.price; })[0];
    return '<article><a href="' + esc(i.href) + '">' + '<img src="' + esc(X.img(i.pic, 900, 600)) + '" alt="' + esc(i.title) + '" loading="' + (tot ? 'eager' : 'lazy') + '">' +
      '<h3 title="' + esc(i.title) + '">' + esc(titre(i)) + '</h3><p>' + esc(sousTitre(i, typos).replace(/^(\d+)-bedroom/, function (m, n) { return n + ' bedroom' + (n > 1 ? 's' : ''); })) + '</p>' + (prixMin ? balisePrix(prixMin, i.kind === 'P' ? T.de : '', promo && promo.was) : '') + '</a></article>';
  }

  // ---------- Accueil ----------
  function carrousel(sec) {
    var tr = sec.querySelector('.track'), b = sec.querySelectorAll('.arrows button');
    function go(k) {
      var s = LG === 'he' ? -1 : 1, max = tr.scrollWidth - tr.clientWidth, pas = tr.children.length > 1 ? Math.abs(tr.children[1].offsetLeft - tr.children[0].offsetLeft) : 0, x = Math.abs(tr.scrollLeft);
      tr.scrollTo({ left: s * (k > 0 && x > max - 5 ? 0 : k < 0 && x < 5 ? max : x + k * pas), behavior: 'smooth' });
    }
    b[0].onclick = function () { go(-1); };
    b[1].onclick = function () { go(1); };
    tr.onkeydown = function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go((e.key === 'ArrowRight') === (LG !== 'he') ? 1 : -1); } };
  }
  function options(liste, cur) { return liste.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function choix(s, D) {
    var X = window.AXR;
    return {
      type: options([['', X.T.all], ['neuf', X.T.neuf], ['ancien', X.T.ancien]], s.type),
      ville: options([['', X.T.villes]].concat(D ? D.cities : []), s.ville),
      pieces: options([['', X.T.piecesAll]].concat(X.ROOMS.map(function (r, k) { return [r[0], X.T.r[k]]; })), s.pieces),
      budget: options([['', X.T.budgetAll]].concat(X.BUDGETS.map(function (b, k) { return [b[0], X.T.b[k]]; })), s.budget)
    };
  }
  var CLES = ['type', 'ville', 'pieces', 'budget'];
  function accueil(root, D) {
    ['P', 'R'].forEach(function (k) {
      var sec = root.querySelector(k === 'P' ? '#neuf' : '#revente'), tous = D.items.filter(function (i) { return i.kind === k && i.pic; });
      var choisis = VEDETTES[k].map(function (s) { return tous.filter(function (i) { return decodeURIComponent(i.href).split('/').pop() === s; })[0]; }).filter(Boolean);
      tous.forEach(function (i) { if (choisis.length < 6 && choisis.indexOf(i) < 0) choisis.push(i); });
      sec.querySelector('.track').innerHTML = choisis.map(function (i) { return vignette(i); }).join('');
      if (!choisis.length) sec.hidden = true;
    });
    var c = choix({ type: '', ville: '', pieces: '', budget: '' }, D);
    CLES.forEach(function (k, n) { root.querySelector('#s' + (n + 1)).innerHTML = c[k]; });
    root.querySelector('#search').onsubmit = function (e) {
      e.preventDefault();
      var s = {}, u = new URLSearchParams();
      CLES.forEach(function (k, n) { s[k] = root.querySelector('#s' + (n + 1)).value; if (s[k] && k !== 'type') u.set(k, s[k]); });
      var q = u.toString();
      location.href = window.AXR.PRE + ({ neuf: '/projets-neufs', ancien: '/2-e-main' }[s.type] || '/rechercher') + (q ? '?' + q : '');
    };
  }
  function hero(root) {
    var img = root.querySelector('#photo'), box = root.querySelector('#hero'), f = BASE + 'img/p2-';
    // Téléphone : cadrage large (canapé, mer et mur de droite) ; le plafond se prolonge au-dessus de la photo, derrière le texte
    var ZONE = { pc: [0, 1, 0.83], tel: [0.08, 0.9, 1] };
    // Partie de la photo gardée à l'écran, en fractions (gauche, droite, bas)
    function cadre(l, h, k) {
      var z = ZONE[l < 721 ? 'tel' : 'pc'], haut = l < 721 ? 9 : 0.88, w = z[1] - z[0], t = w * k * h / l;
      if (t > haut) { t = haut; w = t * l / h / k; }
      return { w: w, h: t, x: (z[0] + z[1] - w) / 2, y: z[2] - t };
    }
    function poser() {
      var l = box.clientWidth, h = box.clientHeight; if (!l) return;
      var c = cadre(l, h, 1.5);
      img.style.width = l / c.w + 'px'; img.style.height = h / c.h + 'px'; img.style.left = -c.x * l / c.w + 'px'; img.style.top = -c.y * h / c.h + 'px';
    }
    if (window.ResizeObserver) new ResizeObserver(poser).observe(box);
    poser();
    var tel = box.clientWidth < 721; // téléphone : un seul zoom profond de 5 s, sans bouton ; au-delà de 5 s, un bouton d'arrêt serait obligatoire (accessibilité)
    window.AXH_TEST = { avance: tel ? 0.3 : 0.24, zoom: tel ? 0.95 : 0.16, unique: tel ? 5 : 0, fuite: [0.4, 0.49], cadre: cadre, photo: 'p2-photo.webp', relief: f + 'relief.webp', fond: f + 'fond.webp', source: function () { return f + 'photo.webp'; } };
    document.head.appendChild(el('script', { src: BASE + 'hero.js' + FRAIS })).onload = function () { window.AXN_HERO(LG); };
  }
  // Mêmes formulaires Wix que les anciennes pages : mêmes contacts et mêmes automatisations
  function jeton() {
    return fetch('https://www.wixapis.com/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
      .then(function (r) { return r.json(); }).then(function (t) { return t.access_token; });
  }
  // champs : { nom du champ dans la page : champ du formulaire Wix } ; ajout() : valeurs cachées ; envoye() : après un envoi réussi
  function formulaire(f, id, champs, ajout, envoye) {
    var msg = f.querySelector('[role=status]'), b = f.querySelector('.btn');
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = {}, vide = null;
      for (var k in champs) { var c = f.elements[k], x = c.value.trim(); if (!vide && (!x ? c.required : !c.checkValidity())) vide = c; if (x) v[champs[k]] = c.type === 'tel' ? telephone(x) : c.inputMode === 'decimal' ? parseFloat(x.replace(',', '.')) : x; }
      if (vide) { msg.textContent = T.manque; vide.focus(); return; }
      if (apercu) { msg.textContent = T.test; return; }
      if (ajout) { var a = ajout(); for (var j in a) v[j] = a[j]; }
      b.disabled = true; msg.textContent = T.envoi;
      jeton().then(function (t) { return fetch('https://www.wixapis.com/form-submission-service/v4/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t }, body: JSON.stringify({ submission: { formId: id, submissions: v } }) }); })
        .then(function (r) { if (!r.ok) throw new Error('formulaire ' + r.status); msg.textContent = T.msgOk; f.reset(); if (envoye) envoye(); })
        .catch(function (er) { if (window.console) console.warn('AXIHOME', er); msg.innerHTML = '<a target="_blank" rel="noopener" href="https://wa.me/' + WA + '">' + esc(T.msgKo) + '</a>'; })
        .then(function () { b.disabled = false; });
    };
  }
  function telephone(x) {
    var t = x.replace(/[^\d+]/g, '');
    return t.charAt(0) === '+' ? t : t.indexOf('00') === 0 ? '+' + t.slice(2) : t.charAt(0) === '0' ? (LG === 'fr' && !/^05/.test(t) ? '+33' : '+972') + t.slice(1) : '+' + t;
  }
  function contact(root) {
    var f = root.querySelector('#ask'); f.noValidate = true;
    [1, 2, 3, 4, 5].forEach(function (n) { var c = f.querySelector('#f' + n); c.name = 'f' + n; c.required = true; });
    formulaire(f, FORM, { f1: 'form_field_f0fc', f2: 'form_field_83b9', f3: 'form_field_6e90', f4: 'form_field_df6c', f5: 'form_field_c809' });
  }

  // ---------- Listes de biens ----------
  function liste(root, main) {
    var X = window.AXR, W = X.T, s = X.readState(), D = null, montre = 12, plus = !!(s.livraison || s.exterieur);
    main.className = 'page wrap';
    main.innerHTML = '<div class="intro"><h1>' + esc(X.LIST ? W.listH1[X.LIST] : W.h1) + '</h1><p>' + esc(X.LIST && W.listIntro ? W.listIntro[X.LIST] : W.intro) + '</p></div>' +
      '<form class="search filtres"></form><div class="barre"><p aria-live="polite"></p><label><span>' + esc(W.sort) + '</span><select data-k="tri" aria-label="' + esc(W.sort) + '">' + options([['', W.sortAsc], ['prix-desc', W.sortDesc]], s.tri) + '</select></label></div>' +
      '<div class="grille"></div><p class="attente">' + esc(W.loading) + '</p><div class="plus"></div><div class="partage"></div>';
    var F = main.querySelector('.filtres'), G = main.querySelector('.grille'), A = main.querySelector('.attente'), P = main.querySelector('.plus'), S = main.querySelector('.partage');
    function filtres() {
      var c = choix(s, D), h = CLES.map(function (k) { return '<label>' + esc(W[k]) + '<select data-k="' + k + '">' + c[k] + '</select></label>'; }).join('');
      h += '<div class="plusf"><button type="button" class="link" data-a="plus" aria-expanded="' + plus + '">' + esc(plus ? W.less : W.more) + '</button>';
      if (plus) h += '<label>' + esc(W.deliv) + '<select data-k="livraison">' + options([['', W.delivAll], ['now', W.delivNow]].concat((D ? D.years : []).map(function (y) { return [String(y), W.delivBy(y)]; })), s.livraison) + '</select></label>' +
        '<label><input type="checkbox" data-k="exterieur"' + (s.exterieur ? ' checked' : '') + '>' + esc(W.ext) + '</label>';
      if (X.KEYS.some(function (k) { return k !== 'tri' && s[k] && !(k === 'type' && s[k] === X.LIST); })) h += '<button type="button" class="link" data-a="effacer">' + esc(W.reset) + '</button>';
      F.innerHTML = h + '</div>';
    }
    function dessiner() {
      if (!D) return;
      var r = X.results(s), nP = r.filter(function (x) { return x.i.kind === 'P'; }).length, url = location.origin + location.pathname + X.stateQuery(s);
      A.hidden = true;
      main.querySelector('.barre p').textContent = W.count(nP, r.length - nP);
      G.innerHTML = r.slice(0, montre).map(function (x, n) { return vignette(x.i, x.m, x.p, n < 3); }).join('') ||
        '<div class="vide" style="grid-column:1/-1"><h2>' + esc(W.noneT) + '</h2><p style="margin-top:14px">' + esc(W.noneP) + '</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(W.waMsg + (X.criteriaText(s) || '-') + '\n' + url) + '">' + esc(W.waBtn) + '</a></div>';
      P.innerHTML = r.length > montre ? '<button type="button" class="btn line" data-a="suite">' + esc(W.showMore(Math.min(12, r.length - montre))) + '</button>' : '';
      S.innerHTML = r.length ? '<a class="link" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(W.shareMsg + url) + '">' + esc(W.share) + '</a><button type="button" class="link" data-a="copier">' + esc(W.copy) + '</button>' : '';
      convertir(root);
    }
    function maj(k) {
      montre = 12;
      try { history.replaceState(history.state, '', location.pathname + X.stateQuery(s) + location.hash); } catch (e) {}
      filtres(); dessiner();
      var e = k && F.querySelector('[data-k="' + k + '"]'); if (e) e.focus({ preventScroll: true });
    }
    main.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      s[k] = e.target.type === 'checkbox' ? (e.target.checked ? '1' : '') : e.target.value;
      maj(k);
    });
    F.onsubmit = function (e) { e.preventDefault(); };
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'), a = b && b.getAttribute('data-a'); if (!a) return;
      if (a === 'plus') { plus = !plus; filtres(); F.querySelector('[data-a=plus]').focus(); }
      else if (a === 'effacer') { X.KEYS.forEach(function (k) { if (k !== 'tri') s[k] = ''; }); if (X.LIST) s.type = X.LIST; maj(); }
      else if (a === 'suite') { montre += 12; dessiner(); }
      else if (a === 'copier' && navigator.clipboard) navigator.clipboard.writeText(location.origin + location.pathname + X.stateQuery(s)).then(function () { b.textContent = W.copied; });
    });
    filtres();
    return function (d) {
      D = d;
      if (!D) { A.innerHTML = esc(W.error) + ' <a target="_blank" rel="noopener" href="https://wa.me/' + WA + '">' + esc(W.waBtn) + '</a>'; return; }
      filtres(); dessiner();
    };
  }

  // ---------- Mise en place ----------
  function attendre(test, ms) {
    return new Promise(function (ok, ko) {
      var t0 = Date.now();
      (function voir() { if (test()) ok(); else if (Date.now() - t0 > ms) ko(new Error('attente')); else setTimeout(voir, 40); })();
    });
  }
  function style(href) { return new Promise(function (ok, ko) { var l = el('link', { rel: 'stylesheet', href: href }); l.onload = ok; l.onerror = ko; document.head.appendChild(l); }); }
  function script(src) { return new Promise(function (ok, ko) { var s = el('script', { src: src }); s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
  function langues(root) {
    // La page équivalente dans l'autre langue : Wix la donne dans ses balises hreflang
    root.querySelectorAll('[data-langue]').forEach(function (b) {
      b.onclick = function () {
        var l = b.getAttribute('data-langue'), a = document.querySelector('link[rel="alternate"][hreflang^="' + l + '"]');
        location.href = TRAD[l] ? TRAD[l] : VUE === 'article' ? (l === 'fr' ? '' : '/' + l) + '/blog' : a ? a.href.replace(/^https?:\/\/[^\/]+/, '') + location.search : (l === 'fr' ? '/' : '/' + l);
      };
    });
  }
  function monter(html) {
    var root = el('div', { id: 'axn', lang: LG, dir: LG === 'he' ? 'rtl' : 'ltr' }, html);
    // « div » et non « main » : les codes Wix de la page d'origine cherchent la première balise main du document
    var fini = false, m0 = root.querySelector('main'), main = el('div', { role: 'main', id: m0.id }), fin = null;
    if (VUE === 'accueil') while (m0.firstChild) main.appendChild(m0.firstChild);
    m0.parentNode.replaceChild(main, m0);
    if (VUE === 'liste') { main.removeAttribute('id'); main.setAttribute('data-vue', 'liste'); }
    document.body.insertBefore(root, document.body.firstChild);
    document.documentElement.classList.add('axn');
    montrer();
    langues(root);
    // Aperçu privé : le simulateur, sur une autre adresse, s'ouvre aussi dans la nouvelle présentation
    if (apercu) root.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="https://simulateur.axihome.co.il"]');
      if (a) { var u = new URL(a.href); u.searchParams.set('apercu', 'nouveau'); a.href = u.href; }
    }, true);
    root.querySelectorAll('[data-dev]').forEach(function (b) { b.onclick = function () { if (window.AXD) window.AXD.set(b.getAttribute('data-dev')); }; });
    root.addEventListener('click', function (e) {
      root.querySelectorAll('header details[open]').forEach(function (d) { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; });
    });
    if (VUE === 'accueil') {
      hero(root); contact(root);
      root.querySelectorAll('#neuf,#revente').forEach(carrousel);
      if (location.hash === '#contact' || /^#Contact(%20| )Us$/.test(location.hash)) root.querySelector('#contact').scrollIntoView();
    }
    convertir(root);
    attendre(function () { return window.AXD; }, 15000).then(function () { window.AXD.on(function () { convertir(root); }); convertir(root); }).catch(function () {});
    if (VUE !== 'accueil') { main.className = 'page'; main.style.paddingTop = 0; main.innerHTML = '<p class="wrap attente" style="padding:120px 0">' + T.charge + '</p>'; }
    if (SEULE) {
      window[FICHE ? 'AXN_FICHES' : 'AXN_PAGES']({ LG: LG, T: T, WA: WA, BASE: BASE, traductions: TRAD, vue: VUE, slug: PAGE.split('/')[1], main: main, esc: esc, prix: prix, attendre: attendre, jeton: jeton, formulaire: formulaire, convertir: function () { convertir(root); } })
        .catch(function (e) { abandon(); if (window.console) console.warn('AXIHOME refonte', e); });
    } else attendre(function () { return window.AXR; }, 20000).then(function () {
      if (VUE === 'liste') { main.style.paddingTop = ''; fin = liste(root, main); }
      return window.AXR.load();
    }).then(function (D) { if (fin) fin(D); else accueil(root, D); convertir(root); }).catch(function (e) {
      if (window.console) console.warn('AXIHOME refonte', e);
      if (fin) fin(null); else if (VUE === 'liste') abandon(); else root.querySelectorAll('#neuf .view,#revente .view').forEach(function (v) { v.hidden = true; });
    });
    // Échec : la page Wix d'origine reprend la place
    function abandon() { fini = true; root.remove(); document.documentElement.classList.remove('axn'); }
    // Wix peut redessiner la page après le chargement : on remet notre bloc et la classe
    var garde = setInterval(function () {
      if (fini) { clearInterval(garde); return; }
      if (!root.isConnected) document.body.insertBefore(root, document.body.firstChild);
      document.documentElement.classList.add('axn');
    }, 500);
  }
  attendre(function () { return document.body; }, 20000).then(function () {
    bandeau();
    if (!VUE) { montrer(); return; }
    document.head.appendChild(el('link', { rel: 'stylesheet', href: FONTS }));
    return Promise.all([
      fetch(BASE + LG + '.html' + FRAIS).then(function (r) { if (!r.ok) throw new Error('textes ' + r.status); return r.text(); }),
      style(BASE + 'refonte.css' + FRAIS),
      SEULE ? script(BASE + (FICHE ? 'fiches.js' : 'pages.js') + FRAIS) : 0
    ]).then(function (r) { monter(r[0]); });
  }).catch(function (e) { montrer(); if (window.console) console.warn('AXIHOME refonte', e); });
})();
