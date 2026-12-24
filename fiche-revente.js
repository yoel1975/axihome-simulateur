// AXIHOME : fiches revente (/properties/<slug>, /en/..., /he/...) sur axihome.co.il.
// Chargé par le code personnalisé Wix « Fiches revente - nouvelle mise en page » (source : fiche-revente-snippet.html),
// qui pose la classe « axf » sur <html> et contient le CSS. Sans ce script, la page Wix d'origine reste affichée.
//
// Les textes viennent de la page Wix (déjà traduite, lisible par Google). Trois réglages viennent du CMS Properties :
//   rented (oui/non)            bien loué : « Revenus locatifs actuels » au lieu de « Estimation locative »
//   leaseEnd (AAAA-MM)          ligne « Fin du bail »
//   shortTermMention (oui/non)  phrase « Location courte durée : consultez-nous »
//   videos ([{src, poster}])    vidéo du bien, en 2e position du carrousel (à défaut : une vidéo ajoutée dans la galerie)
(function () {
  var M = location.pathname.match(/^\/(?:(en|he)\/)?properties\/([^\/?#]+)/);
  // Wix change parfois de page sans recharger : une seule exécution par fiche, l'ancienne s'arrête
  if (!M || window.__axfRun === location.pathname) return;
  var PATH = window.__axfRun = location.pathname;
  var LANG = M[1] || 'fr', SLUG = decodeURIComponent(M[2]), RTL = LANG === 'he';
  var ROOT = document.documentElement;
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1', API = 'https://www.wixapis.com', WA = '972548060794';

  // Éléments de la page Wix
  var ID = {
    grid: 'comp-mwuloeof', photo: 'comp-mwuw03sn', gallery: 'comp-mwuwg1xb',
    city: 'comp-mwuloeoo', title: 'comp-mwuu1v3w', hood: 'comp-mwuloevw', address: 'comp-mwuycbg8',
    benefits: 'comp-mwuycbo8', benefitsTitle: 'comp-mx1p52xl', desc: 'comp-mwulof5x', descGrid: 'comp-mwusjza6',
    know: 'comp-mwuy7sql', rent: 'comp-mwuxtu1e', yield: 'comp-mwuxtv4e', rentCard: 'comp-mwusjzmp', simLink: 'comp-mx29vlyf',
    ext: 'comp-mwuycbkv'
  };

  var T = {
    fr: {
      gal: 'Photos du bien', photo: 'Photo', all: 'Voir toutes les photos', prev: 'Photo précédente', next: 'Photo suivante', close: 'Fermer',
      open: 'Agrandir la photo', back: 'Toutes les photos', vid: 'Visite vidéo',
      ben: 'Les atouts du bien', more: 'Lire la suite', less: 'Réduire', know: 'Bon à savoir :',
      est: 'Estimation locative', cur: 'Revenus locatifs actuels', free: 'Libre', let: 'Loué', state: 'Situation locative',
      rentE: 'Loyer mensuel estimé', rentC: 'Loyer mensuel actuel', yE: 'Rendement brut estimé', yC: 'Rendement brut actuel', end: 'Fin du bail',
      how: 'Comment lire ce tableau',
      howE: 'Rendement brut = loyers d\'une année ÷ prix du bien. Le loyer est une estimation d\'AXIHOME pour une location longue durée, avant charges, gestion et impôts.',
      howC: 'Rendement brut = loyers d\'une année ÷ prix du bien. Le loyer est celui du bail en cours, avant charges, gestion et impôts.',
      sim: 'Comparer le rendement net dans le simulateur',
      st: 'Location courte durée (type Airbnb)', stAsk: 'consultez-nous pour une simulation',
      stLease: function (d) { return ' à la fin du bail' + (d ? ' (' + d + ')' : ''); }, stWorks: ' après travaux',
      stMsg: function (n) { return 'Bonjour, je souhaite une simulation de location courte durée pour ce bien : ' + n; }
    },
    en: {
      gal: 'Property photos', photo: 'Photo', all: 'See all photos', prev: 'Previous photo', next: 'Next photo', close: 'Close',
      open: 'Enlarge photo', back: 'All photos', vid: 'Video tour',
      ben: 'Property highlights', more: 'Read more', less: 'Show less', know: 'Good to know:',
      est: 'Rental estimate', cur: 'Current rental income', free: 'Vacant', let: 'Rented', state: 'Rental status',
      rentE: 'Estimated monthly rent', rentC: 'Current monthly rent', yE: 'Estimated gross yield', yC: 'Current gross yield', end: 'Lease ends',
      how: 'How to read this table',
      howE: 'Gross yield = one year of rent ÷ property price. The rent is an AXIHOME estimate for a long-term let, before running costs, management and taxes.',
      howC: 'Gross yield = one year of rent ÷ property price. The rent is that of the current lease, before running costs, management and taxes.',
      sim: 'Compare the net yield in the simulator',
      st: 'Short-term letting (Airbnb-style)', stAsk: 'ask us for a simulation',
      stLease: function (d) { return ' once the lease ends' + (d ? ' (' + d + ')' : ''); }, stWorks: ' after renovation',
      stMsg: function (n) { return 'Hello, I would like a short-term letting simulation for this property: ' + n; }
    },
    he: {
      gal: 'תמונות הנכס', photo: 'תמונה', all: 'לכל התמונות', prev: 'התמונה הקודמת', next: 'התמונה הבאה', close: 'סגירה',
      open: 'הגדלת התמונה', back: 'כל התמונות', vid: 'סיור בווידאו',
      ben: 'היתרונות של הנכס', more: 'להמשך קריאה', less: 'הצגת פחות', know: 'כדאי לדעת:',
      est: 'הערכת שכירות', cur: 'הכנסה נוכחית משכירות', free: 'פנוי', let: 'מושכר', state: 'מצב השכירות',
      rentE: 'שכר דירה חודשי משוער', rentC: 'שכר דירה חודשי בפועל', yE: 'תשואה ברוטו משוערת', yC: 'תשואה ברוטו נוכחית', end: 'סיום החוזה',
      how: 'איך קוראים את הטבלה',
      howE: 'תשואה ברוטו = שכר דירה שנתי חלקי מחיר הנכס. שכר הדירה הוא הערכה של AXIHOME להשכרה לטווח ארוך, לפני הוצאות, ניהול ומיסים.',
      howC: 'תשואה ברוטו = שכר דירה שנתי חלקי מחיר הנכס. שכר הדירה הוא לפי החוזה הקיים, לפני הוצאות, ניהול ומיסים.',
      sim: 'להשוואת התשואה נטו בסימולטור',
      st: 'השכרה לטווח קצר (כמו Airbnb)', stAsk: 'דברו איתנו לקבלת סימולציה',
      stLease: function (d) { return ' לאחר סיום החוזה' + (d ? ' (' + d + ')' : ''); }, stWorks: ' לאחר השיפוץ',
      stMsg: function (n) { return 'שלום, אשמח לקבל סימולציה להשכרה לטווח קצר עבור הנכס: ' + n; }
    }
  }[LANG];

  function $(id) { return document.getElementById(id); }
  function txt(id) { var e = $(id); return e ? e.textContent.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mediaUrl(id, mode, w, h) { return 'https://static.wixstatic.com/media/' + id + '/v1/' + mode + '/w_' + Math.round(w) + ',h_' + Math.round(h) + ',al_c,q_85,enc_auto/photo.jpg'; }
  function el(cls, html, tag) { var e = document.createElement(tag || 'div'); e.className = cls; e.innerHTML = html; return e; }

  var S = { item: null, photos: [], video: null, blocks: {}, idx: 0, open: false, how: false };

  // ---------- Photos : lues dans la page (photo principale puis galerie, sans doublon) ----------
  function readPhotos() {
    var out = [], seen = {};
    function add(im) {
      var src = im.currentSrc || im.getAttribute('src') || '';
      // Wix vide l'adresse d'une image masquée : la vraie reste dans data-image-info
      if (!/\/media\//.test(src)) { var w = im.closest('wow-image'); src = (w && (w.getAttribute('data-image-info') || '').match(/"url":"([^"]+)"/) || [])[1] || ''; }
      var m = src.match(/\/media\/([^\/?#]+)/); if (!m || seen[m[1]]) return;
      var d = src.match(/\/w_(\d+),h_(\d+)/);
      seen[m[1]] = 1; out.push({ id: m[1], r: d ? d[1] / d[2] : 1.5 });
    }
    var main = document.querySelector('#' + ID.photo + ' img'); if (main) add(main);
    // L'image principale est déjà recadrée par Wix : ses vraies proportions sont sur l'élément
    var root = $(ID.photo), ar = root && parseFloat(root.style.getPropertyValue('--original-aspect-ratio'));
    if (out[0] && ar) out[0].r = ar;
    Array.prototype.forEach.call(document.querySelectorAll('#' + ID.gallery + ' img'), add);
    return out;
  }
  function fromCms(list) {
    var out = [], video = null;
    (list || []).forEach(function (g) {
      var s = String((g && g.src) || ''), v = s.match(/^wix:video:\/\/v1\/([^\/]+)\/[^#]*#?(.*)$/), m = s.match(/^wix:image:\/\/v1\/([^\/]+)\//);
      if (v) { if (!video) { var p = v[2].match(/posterUri=([^&]+)/); video = { src: 'https://video.wixstatic.com/video/' + v[1] + '/720p/mp4/file.mp4', poster: p ? decodeURIComponent(p[1]) : '' }; } return; }
      if (!m) return;
      var st = g.settings || {}, w = (s.match(/originWidth=(\d+)/) || [])[1] || st.width, h = (s.match(/originHeight=(\d+)/) || [])[1] || st.height;
      out.push({ id: m[1], r: w && h ? w / h : 1.5 });
    });
    return { photos: out, video: video };
  }

  // Champ videos : la première vidéo ; poster = adresse wixstatic complète, dont on garde l'identifiant
  function cmsVideo(v) {
    if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
    var x = (Array.isArray(v) ? v : []).filter(function (y) { return y && y.src; })[0]; if (!x) return null;
    return { src: x.src, poster: (String(x.poster || '').match(/\/media\/([^\/?#]+)/) || [])[1] || '' };
  }

  // ---------- Carrousel ----------
  function alt(i) { return T.photo + ' ' + (i + 1) + ' – ' + txt(ID.title); }
  function buildCarousel() {
    var P = S.photos, dpr = Math.min(window.devicePixelRatio || 1, 2), mob = window.innerWidth < 1024;
    var H = mob ? window.innerWidth * 0.75 : Math.min(window.innerWidth * 0.34, 560);
    var slides = P.map(function (p, i) {
      var r = Math.max(0.5, Math.min(p.r, 1.9)), w = mob ? window.innerWidth : H * r;
      return '<li class="axf-s" style="--r:' + r.toFixed(3) + '"><button type="button" data-ph="' + i + '" aria-label="' + esc(T.open + ' ' + (i + 1)) + '"><img src="' +
        mediaUrl(p.id, 'fill', w * dpr, H * dpr) + '" alt="' + esc(alt(i)) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></button></li>';
    });
    if (S.video) slides.splice(1, 0, '<li class="axf-s axf-v" style="--r:' + (S.video.r || 0.5625) + '"><button type="button" data-vid aria-label="' + T.vid + '">' +
      (S.video.poster ? '<img src="' + mediaUrl(S.video.poster, 'fit', 1280, 1280) + '" alt="" loading="lazy">' : '') + '<span class="axf-play" aria-hidden="true">▶</span></button></li>');
    var n = slides.length;
    var c = el('axf-car', '<ul class="axf-t" tabindex="0">' + slides.join('') + '</ul>' +
      (n > 1 ? '<button type="button" class="axf-a axf-p" aria-label="' + T.prev + '" disabled></button><button type="button" class="axf-a axf-n" aria-label="' + T.next + '"></button>' : '') +
      (S.video ? '<button type="button" class="axf-vb" data-vid>▶ ' + T.vid + '</button>' : '') +
      '<div class="axf-bar"><span class="axf-c" dir="ltr">1 / ' + n + '</span>' + (P.length > 1 ? '<button type="button" class="axf-all">' + T.all + '</button>' : '') + '</div>');
    c.setAttribute('role', 'region'); c.setAttribute('aria-roledescription', 'carousel'); c.setAttribute('aria-label', T.gal);
    if (RTL) c.setAttribute('dir', 'rtl');
    // Vidéo verticale ou horizontale : la case prend les proportions de l'image d'aperçu
    var vi = c.querySelector('.axf-v img');
    if (vi) vi.addEventListener('load', function () { S.video.r = Math.max(0.5, Math.min(vi.naturalWidth / vi.naturalHeight, 1.9)); vi.closest('li').style.setProperty('--r', S.video.r.toFixed(3)); });
    var t = c.querySelector('.axf-t'), pr = c.querySelector('.axf-p'), nx = c.querySelector('.axf-n'), ct = c.querySelector('.axf-c');
    function off(i) { var a = t.getBoundingClientRect(), b = t.children[i].getBoundingClientRect(); return RTL ? b.right - a.right : b.left - a.left; }
    function atEnd() { return Math.abs(t.scrollLeft) + t.clientWidth >= t.scrollWidth - 4; }
    function sync() {
      var best = 0, d = 1e9;
      for (var i = 0; i < n; i++) { var o = Math.abs(off(i)); if (o < d) { d = o; best = i; } }
      if (atEnd() && t.scrollWidth > t.clientWidth + 4) best = n - 1;
      S.idx = best; ct.textContent = (best + 1) + ' / ' + n;
      if (pr) { pr.disabled = Math.abs(t.scrollLeft) < 4; nx.disabled = atEnd(); }
    }
    // Une photo à la fois : la suivante est la première qui commence après le bord actuel
    function go(dir) {
      var i, k = -1, sign = RTL ? -1 : 1;
      if (dir > 0) { for (i = 0; i < n; i++) if (off(i) * sign > 6) { k = i; break; } } else for (i = n - 1; i >= 0; i--) if (off(i) * sign < -6) { k = i; break; }
      if (k >= 0) t.scrollBy({ left: off(k), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    var raf = 0; t.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }, { passive: true });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); go((e.key === 'ArrowRight') !== RTL ? 1 : -1);
    });
    if (pr) { pr.onclick = function () { go(-1); }; nx.onclick = function () { go(1); }; }
    c.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-ph')) viewer(+b.getAttribute('data-ph'), b);
      else if (b.hasAttribute('data-vid')) videoBox(b);
      else if (b.className === 'axf-all') viewer(-1, b);
    });
    return c;
  }

  // ---------- Plein écran ----------
  function overlay(html, from) {
    var o = el('axf-o', html + '<button type="button" class="axf-x" aria-label="' + T.close + '">×</button>'), prevOv = document.body.style.overflow;
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', T.gal);
    if (RTL) o.setAttribute('dir', 'rtl');
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (o.onArrow && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { o.onArrow((e.key === 'ArrowRight') !== RTL ? 1 : -1); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(o.querySelectorAll('button,video'), function (x) { return x.offsetParent; }), a = document.activeElement;
      if (!f.length) return;
      if (e.shiftKey && (a === f[0] || !o.contains(a))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (a === f[f.length - 1] || !o.contains(a))) { e.preventDefault(); f[0].focus(); }
    }
    function close() { o.remove(); document.removeEventListener('keydown', key, true); document.body.style.overflow = prevOv; if (from && from.isConnected) from.focus(); }
    o.close = close;
    document.addEventListener('keydown', key, true);
    document.body.style.overflow = 'hidden'; document.body.appendChild(o);
    o.querySelector('.axf-x').onclick = close; o.querySelector('.axf-x').focus();
    return o;
  }
  // k >= 0 : une photo entière ; k = -1 : toutes les photos
  function viewer(k, from) {
    var P = S.photos, n = P.length;
    var o = overlay('<div class="axf-grid">' + P.map(function (p, i) { return '<button type="button" data-k="' + i + '" aria-label="' + esc(T.open + ' ' + (i + 1)) + '"><img src="' + mediaUrl(p.id, 'fit', 900, 900) + '" alt="' + esc(alt(i)) + '" loading="lazy" style="aspect-ratio:' + p.r.toFixed(3) + '"></button>'; }).join('') + '</div>' +
      '<div class="axf-one"><img alt=""><button type="button" class="axf-a axf-p" aria-label="' + T.prev + '"></button><button type="button" class="axf-a axf-n" aria-label="' + T.next + '"></button><div class="axf-bar"><span class="axf-c" dir="ltr" aria-live="polite"></span><button type="button" class="axf-all">' + T.back + '</button></div></div>', from);
    var im = o.querySelector('.axf-one img');
    function show(i) {
      k = i < 0 ? -1 : i % n; o.classList.toggle('axf-single', k >= 0);
      if (k < 0) return;
      im.src = mediaUrl(P[k].id, 'fit', 2000, 1500); im.alt = alt(k); o.querySelector('.axf-c').textContent = (k + 1) + ' / ' + n;
    }
    function step(d) { if (k >= 0) show((k + d + n) % n); }
    o.onArrow = step;
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { if (e.target.className === 'axf-one') o.close(); return; }
      if (b.hasAttribute('data-k')) show(+b.getAttribute('data-k')); else if (b.className === 'axf-all') show(-1);
      else if (b.classList.contains('axf-p')) step(-1); else if (b.classList.contains('axf-n')) step(1);
    });
    var x0 = null;
    o.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    o.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) step((d < 0) !== RTL ? 1 : -1); x0 = null; }, { passive: true });
    show(k);
  }
  function videoBox(from) {
    var o = overlay('<div class="axf-one"><video controls playsinline preload="metadata"' + (S.video.poster ? ' poster="' + mediaUrl(S.video.poster, 'fit', 1280, 1280) + '"' : '') + ' src="' + esc(S.video.src) + '"></video></div>', from);
    o.classList.add('axf-single');
    var p = o.querySelector('video').play(); if (p && p.catch) p.catch(function () {});
  }

  // ---------- Ligne de lieu : quartier – ville, ou l'adresse quand elle apporte une information ----------
  function placeLine() {
    var hood = txt(ID.hood), city = txt(ID.city), addr = txt(ID.address);
    var words = function (s) { return s.toLowerCase().replace(/[\u05f3\u05f4'’"]/g, '').split(/[^0-9a-zà-ÿ\u0590-\u05ff]+/).filter(Boolean); };
    var small = ['près', 'de', 'la', 'le', 'du', 'proche', 'near', 'the', 'ליד'], known = words(hood + ' ' + city);
    var extra = words(addr).some(function (w) { return small.indexOf(w) < 0 && known.indexOf(w) < 0; });
    if (addr && extra) return addr;
    var flat = function (s) { return words(s).join(' '); };
    return !hood ? city : flat(hood).indexOf(flat(city)) >= 0 ? hood : hood + ' – ' + city;
  }

  // ---------- Atouts, description, bon à savoir ----------
  function buildBenefits() {
    var L = txtLines(ID.benefits).slice(0, 3); if (!L.length) return null;
    return el('axf-ben', '<h3>' + T.ben + '</h3><ul>' + L.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>');
  }
  function txtLines(id) {
    var e = $(id); if (!e) return [];
    return (e.innerText || e.textContent).split(/\s*(?:•|\n)\s*/).map(function (s) { return s.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  }
  function buildAfterDesc() {
    var k = txt(ID.know);
    var b = el('axf-after', '<button type="button" class="axf-more" aria-controls="' + ID.desc + '" aria-expanded="false">' + T.more + '</button>' + (k ? '<p class="axf-know"><b>' + T.know + '</b> ' + esc(k) + '</p>' : ''));
    var m = b.querySelector('.axf-more');
    m.onclick = function () {
      S.open = !S.open; ROOT.classList.toggle('axf-open', S.open);
      m.textContent = S.open ? T.less : T.more; m.setAttribute('aria-expanded', S.open);
      if (!S.open) { var d = $(ID.desc); if (d && d.getBoundingClientRect().top < 0) d.scrollIntoView({ block: 'center' }); }
    };
    return b;
  }
  // Le bouton « Lire la suite » n'a pas de sens si le texte tient déjà en entier
  function fitDesc() {
    var d = $(ID.desc), m = S.blocks.after && S.blocks.after.querySelector('.axf-more'); if (!d || !m || S.open) return;
    ROOT.classList.toggle('axf-short', d.scrollHeight <= d.clientHeight + 4);
  }

  // ---------- Tableau locatif ----------
  function monthYear(s) {
    var m = String(s || '').match(/^(\d{4})-(\d{2})/); if (!m) return '';
    try { return new Date(+m[1], +m[2] - 1, 1).toLocaleDateString({ fr: 'fr-FR', en: 'en-GB', he: 'he-IL' }[LANG], { month: 'long', year: 'numeric' }); } catch (e) { return m[2] + '/' + m[1]; }
  }
  function buildRent() {
    var rent = txt(ID.rent), y = txt(ID.yield); if (!/\d/.test(rent)) return null;
    var it = S.item || {}, let_ = it.rented === true, known = typeof it.rented === 'boolean', end = monthYear(it.leaseEnd);
    var a = $(ID.simLink), href = a && (a.href || (a.querySelector('a') || {}).href);
    var row = function (l, v) { return '<div><dt>' + l + '</dt><dd><bdi dir="ltr">' + esc(v) + '</bdi></dd></div>'; };
    var pct = y ? (LANG === 'fr' ? y + '\u00a0%' : y.replace(',', '.') + '%') : '';
    var h = '<div class="axf-rh"><h2>' + (let_ ? T.cur : T.est) + '</h2>' +
      (known ? '<span class="axf-sw" role="img" aria-label="' + T.state + ' : ' + (let_ ? T.let : T.free) + '"><i' + (let_ ? '' : ' class="on"') + '>' + T.free + '</i><i' + (let_ ? ' class="on"' : '') + '>' + T.let + '</i></span>' : '') + '</div>' +
      '<dl>' + row(let_ ? T.rentC : T.rentE, rent + '\u00a0₪') + (/\d/.test(pct) ? row(let_ ? T.yC : T.yE, pct) : '') + (let_ && end ? '<div><dt>' + T.end + '</dt><dd>' + esc(end) + '</dd></div>' : '') + '</dl>';
    if (it.shortTermMention === true) {
      var when = let_ ? T.stLease(end) : /rénover/i.test(it.buildingConditionFr || '') ? T.stWorks : '';
      h += '<p class="axf-st">' + T.st + when + (LANG === 'fr' ? ' : ' : ': ') + '<a target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(T.stMsg(txt(ID.title) + ' ' + location.origin + location.pathname)) + '">' + T.stAsk + '</a>.</p>';
    }
    h += '<div class="axf-rf"><details' + (S.how ? ' open' : '') + '><summary>' + T.how + '</summary><p>' + (let_ ? T.howC : T.howE) + '</p></details>' + (href ? '<a class="axf-sim" href="' + esc(href) + '" target="_blank" rel="noopener">' + T.sim + '</a>' : '') + '</div>';
    var b = el('axf-rent', h); b.querySelector('details').ontoggle = function () { S.how = this.open; };
    return b;
  }

  // ---------- Mise en place ----------
  // Wix redessine la page après le chargement et peut retirer nos blocs : on les remet en place (30 s).
  function put(name, parent, before) {
    var b = S.blocks[name]; if (!b || !parent) return;
    if (b.parentNode !== parent) parent.insertBefore(b, before && before.parentNode === parent ? before : null);
  }
  function place() {
    put('car', $(ID.grid), $(ID.photo));
    put('place', $(ID.grid), $(ID.title));
    put('ben', $(ID.descGrid), $(ID.desc));
    put('after', $(ID.descGrid));
    put('rent', $(ID.rentCard));
    // Repères pour le CSS : chaque partie d'origine n'est masquée que si son remplacement est bien là
    ['car', 'place', 'ben', 'after', 'rent'].forEach(function (k) { ROOT.classList.toggle('axf-has-' + k, !!(S.blocks[k] && S.blocks[k].isConnected)); });
    ROOT.classList.toggle('axf-norent', !S.blocks.rent);
    // Surface extérieure non renseignée : la rubrique disparaît, Équipements prend sa place
    ROOT.classList.toggle('axf-noext', !!$(ID.ext) && !!txt(ID.title) && !txt(ID.ext));
  }
  function set(name, block) { var o = S.blocks[name]; if (o) o.remove(); S.blocks[name] = block; if (block && RTL) block.setAttribute('dir', 'rtl'); }
  function build() {
    S.photos = readPhotos();
    if (S.photos.length) set('car', buildCarousel());
    buildTexts(); place(); fitDesc();
  }
  function source() { return [ID.title, ID.city, ID.hood, ID.address, ID.benefits, ID.know, ID.rent, ID.yield].map(txt).join('|'); }
  function buildTexts() {
    S.source = source();
    var line = placeLine();
    set('place', line ? el('axf-place', esc(line), 'p') : null);
    set('ben', buildBenefits()); if (!S.open) set('after', buildAfterDesc()); set('rent', buildRent());
  }
  // Wix peut vider puis remplir ses textes pendant le chargement : on relit dès qu'ils changent
  function refresh() {
    if (!txt(ID.title) || source() === S.source) return;
    buildTexts();
    Array.prototype.forEach.call(document.querySelectorAll('.axf-t [data-ph] img'), function (im) { im.alt = alt(+im.parentNode.getAttribute('data-ph')); });
  }
  function enrich() {
    var h = { 'Content-Type': 'application/json' };
    fetch(API + '/oauth2/token', { method: 'POST', headers: h, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) }).then(function (r) { return r.json(); }).then(function (tk) {
      h.Authorization = 'Bearer ' + tk.access_token;
      return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: h, body: JSON.stringify({ dataCollectionId: 'Properties', query: { filter: { _slug: { $eq: SLUG } }, paging: { limit: 1 } } }) });
    }).then(function (r) { return r.json(); }).then(function (d) {
      var it = d.dataItems && d.dataItems[0] && d.dataItems[0].data; if (!it) return;
      S.item = { rented: it.rented, leaseEnd: it.leaseEnd, shortTermMention: it.shortTermMention, buildingConditionFr: it.buildingCondition };
      set('rent', buildRent());
      // Galerie du CMS : ajoute la vidéo et les photos que Wix n'a pas encore chargées dans la page
      var g = fromCms(it.gallery), seen = {}, all = S.photos.slice(); all.forEach(function (p) { seen[p.id] = 1; });
      g.photos.forEach(function (p) { if (!seen[p.id]) all.push(p); });
      var video = cmsVideo(it.videos) || g.video, k = S.idx;
      if (video || (all.length !== S.photos.length && k === 0)) { S.photos = all; S.video = video; set('car', buildCarousel()); }
      place();
      // Le visiteur a déjà fait défiler les photos : on le laisse sur la même
      if (video && k) { var t = S.blocks.car.querySelector('.axf-t'), a = t.getBoundingClientRect(), b = t.children[k + 1].getBoundingClientRect(); t.scrollLeft += RTL ? b.right - a.right : b.left - a.left; }
    }).catch(function () { /* sans le CMS, la page reste complète, sans l'étiquette Libre / Loué */ });
  }
  // ---------- Retouches de style ----------
  // Ici plutôt que dans le code Wix : visibles tout de suite, même sur une ancienne copie de la page gardée par Wix.
  // « .axf.axf » : priorité sur le style du code Wix.
  function addCss() {
    if ($('axf-css2')) return;
    var c = document.createElement('style'); c.id = 'axf-css2';
    c.textContent = [
      '@media (min-width:1024px){',
      '.axf.axf :is(#comp-mx1p21uy,#comp-mx1p21yh,#comp-mx1p224y,#comp-mx1p22a7,#comp-mx1p22m7,#comp-mx1p22ss,#comp-mx1p22ur,#comp-mx1p22ga){width:26px!important;height:22px!important}',
      '.axf.axf :is(#comp-mwulof2m,#comp-mwulof35,#comp-mwuycbhh,#comp-mwuycbjt,#comp-mwuycblw,#comp-mwv4dln8,#comp-mwuyaqih,#comp-mwuyaqki,#comp-mwulof2w,#comp-mwulof3e,#comp-mwuycbil,#comp-mwuycbkv,#comp-mwuycbn7,#comp-mwv4dlr9,#comp-mwuyaqjb,#comp-mwuyaqlw){margin-inline-start:37px!important}',
      'html[lang=he].axf.axf :is(#comp-mwulof2m,#comp-mwulof35,#comp-mwuycbhh,#comp-mwuycbjt,#comp-mwuycblw,#comp-mwv4dln8,#comp-mwuyaqih,#comp-mwuyaqki,#comp-mwulof2w,#comp-mwulof3e,#comp-mwuycbil,#comp-mwuycbkv,#comp-mwuycbn7,#comp-mwv4dlr9,#comp-mwuyaqjb,#comp-mwuyaqlw){margin-left:0!important;margin-right:37px!important}',
      '.axf.axf :is(#comp-mwulof2m,#comp-mwulof35,#comp-mwuycbhh,#comp-mwuycbjt,#comp-mwuycblw,#comp-mwv4dln8,#comp-mwuyaqih,#comp-mwuyaqki) *{font-size:14px!important}',
      '.axf.axf :is(#comp-mwulof2w,#comp-mwulof3e,#comp-mwuycbil,#comp-mwuycbkv,#comp-mwuycbn7,#comp-mwv4dlr9,#comp-mwuyaqjb,#comp-mwuyaqlw) *{font-size:18px!important}',
      'html:not([lang=he]).axf.axf :is(#comp-mwulofv5,#comp-mwulof5x,#comp-mwusjzgb,#comp-mwulog16,#comp-mwusk0jx,#comp-mwulog1e,#comp-mwulog1l,#comp-mwulog2h,#comp-mwuy3k96,#comp-mwuy3kbw,#comp-mwuy3kd1,#comp-mwv4vzu9){margin-left:41px!important}',
      'html:not([lang=he]).axf.axf #comp-mwuy3kej{margin-left:calc(49px + 21.96vw)!important}',
      'html[lang=he].axf.axf #comp-mwuy3kej{margin-right:calc(49px + 21.96vw)!important}',
      '.axf.axf .axf-ben{margin-bottom:22px}.axf.axf .axf-ben h3{font-size:22px;margin-bottom:12px}',
      '.axf.axf .axf-ben li{font-size:20px;padding-inline-start:30px}.axf.axf .axf-ben li::before{width:14px;height:7px}',
      '.axf.axf #comp-mwulof5x *{font-size:17px!important;line-height:1.6!important}',
      '.axf.axf.axf-has-after:not(.axf-open) #comp-mwulof5x{max-height:96px}',
// L'essentiel : 4 rubriques en haut, puis typologie, état et équipements (double largeur) ; « Extérieur » retiré (déjà dans le métrage)
      '.axf.axf #comp-mx1nnpev{grid-template-columns:1.15fr 1fr 1fr 1fr!important}',
      '.axf.axf :is(#comp-mx1p22a7,#comp-mwuycbjt,#comp-mwuycbkv){display:none!important}',
      '.axf.axf :is(#comp-mx1p22m7,#comp-mwuycblw){grid-area:3/4/4/5!important}.axf.axf #comp-mwuycbn7{grid-area:4/4/5/5!important}',
      '.axf.axf :is(#comp-mx1p22ur,#comp-mwuyaqih){grid-area:5/1/6/2!important}.axf.axf #comp-mwuyaqjb{grid-area:6/1/7/2!important}',
      '.axf.axf :is(#comp-mx1p22ga,#comp-mwuyaqki){grid-area:5/2/6/3!important}.axf.axf #comp-mwuyaqlw{grid-area:6/2/7/3!important}',
      '.axf.axf :is(#comp-mx1p22ss,#comp-mwv4dln8){grid-area:5/3/6/5!important}.axf.axf #comp-mwv4dlr9{grid-area:6/3/7/5!important}}',
// Téléphone : 7 rubriques, « Extérieur » retiré (déjà dans le métrage), « Équipements » seul en bas sur toute la largeur
      '@media (max-width:750px){',
      '.axf.axf :is(#comp-mx1p22a7,#comp-mwuycbjt,#comp-mwuycbkv){display:none!important}',
      '.axf.axf :is(#comp-mx1p22m7,#comp-mwuycblw){grid-row:6/7!important}.axf.axf #comp-mwuycbn7{grid-row:7/8!important}',
      '.axf.axf :is(#comp-mx1p22m7,#comp-mwuycblw,#comp-mwuycbn7){margin-left:51.808%!important}',
      '.axf.axf :is(#comp-mx1p22ur,#comp-mwuyaqih,#comp-mx1p22ga,#comp-mwuyaqki){grid-row:9/10!important}',
      '.axf.axf :is(#comp-mwuyaqjb,#comp-mwuyaqlw){grid-row:10/11!important;margin-bottom:9px!important}',
      '.axf.axf :is(#comp-mx1p22ss,#comp-mwv4dln8){grid-row:12/13!important}',
      '.axf.axf #comp-mwv4dlr9{grid-row:13/14!important;width:85.036%!important;margin-left:7.013%!important;margin-bottom:18px!important}',
      '.axf.axf .axf-ben li{font-size:18px}.axf.axf #comp-mwulof5x *{font-size:17px!important;line-height:1.6!important}.axf.axf.axf-has-after:not(.axf-open) #comp-mwulof5x{max-height:120px}',
      'html:not([lang=he]).axf.axf :is(#comp-mx1p22ss,#comp-mwv4dln8){margin-left:7.013%!important}}',
      '.axf-noext.axf.axf :is(#comp-mx1p22a7,#comp-mwuycbjt,#comp-mwuycbkv){display:none!important}',
      // Ordinateur : estimation locative et préparation de l'achat côte à côte, même hauteur
      '@media (min-width:1024px){',
      '.axf.axf.axf-has-rent :is(#comp-mwusjzmp,#comp-mwulog1s){grid-row:15/16!important;width:calc(48.48% - 12px)!important;align-self:stretch!important;height:auto!important;margin-right:0!important}',
      '.axf.axf.axf-has-rent #comp-mwusjzmp{margin-left:2.529%!important}.axf.axf.axf-has-rent #comp-mwulog1s{margin-left:calc(51.009% + 12px)!important}',
      'html[lang=he].axf.axf.axf-has-rent #comp-mwusjzmp{margin-left:calc(51.009% + 12px)!important}html[lang=he].axf.axf.axf-has-rent #comp-mwulog1s{margin-left:2.529%!important}',
      '.axf.axf .axf-rent{display:flex;flex-direction:column;border-radius:28px}',
      '.axf.axf .axf-rh{padding:16px 32px}.axf.axf .axf-rh h2{font-size:24px}.axf.axf .axf-sw i{font-size:14px}',
      '.axf.axf .axf-rent dl{flex:1;display:flex;flex-direction:column;padding:4px 32px 0}',
      '.axf.axf .axf-rent dl>div{flex:1;align-items:center;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);padding:13px 0}',
      '.axf.axf .axf-rent dt{font-size:18px}.axf.axf .axf-rent dd{font-size:25px;text-align:end}',
      '.axf.axf .axf-st{margin:14px 32px 0;font-size:15px}.axf.axf .axf-rf{padding:12px 32px 18px}',
      '.axf.axf.axf-has-rent #comp-mwulog1y{height:100%!important;grid-template-rows:auto auto auto 1fr auto!important;align-content:stretch!important}',
      '.axf.axf.axf-has-rent #comp-mwulog2d,.axf.axf.axf-has-rent #comp-mwulog2d *{border-radius:28px!important}',
      '.axf.axf.axf-has-rent #comp-mwulog2h{margin-top:18px!important}.axf.axf.axf-has-rent #comp-mwulog2h *{font-size:24px!important}',
      '.axf.axf.axf-has-rent #comp-mwuy3k96{margin-bottom:16px!important}',
      'html.axf.axf.axf-has-rent :is(#comp-mwulog2h,#comp-mwuy3k96,#comp-mwuy3kbw,#comp-mwuy3kd1){margin-inline:32px!important}',
      '.axf.axf.axf-has-rent #comp-mwuy3kbw *{font-size:15px!important;line-height:1.5!important}.axf.axf.axf-has-rent #comp-mwuy3kd1 *{font-size:14.5px!important;line-height:1.5!important}',
      '.axf.axf.axf-has-rent :is(#comp-mwv4vzu9,#comp-mwuy3kej){width:calc(50% - 38px)!important;min-width:0!important;min-height:0!important;height:44px!important;padding:0 8px!important;margin-bottom:22px!important}',
      '.axf.axf.axf-has-rent :is(#comp-mwv4vzu9,#comp-mwuy3kej) *{font-size:15px!important;white-space:nowrap}',
      'html:not([lang=he]).axf.axf.axf-has-rent #comp-mwv4vzu9{margin-left:32px!important}html:not([lang=he]).axf.axf.axf-has-rent #comp-mwuy3kej{margin-left:calc(50% + 6px)!important}',
      'html[lang=he].axf.axf.axf-has-rent #comp-mwv4vzu9{margin-right:32px!important}html[lang=he].axf.axf.axf-has-rent #comp-mwuy3kej{margin-right:calc(50% + 6px)!important}',
      '}',
      // Téléphone : haut de la fiche plus aéré (secteur, titre, sous-titre, prix, choix de la devise)
      '@media (max-width:750px){',
      '.axf.axf .axf-place{margin-bottom:12px}.axf.axf #comp-mwuu1v3w{margin-bottom:22px!important}.axf.axf #comp-mwuloeyg{margin-bottom:24px!important}',
      '.axf.axf #comp-mwuloewo .axd-site{margin-top:20px!important}',
      '}'
    ].join('\n');
    document.head.appendChild(c);
  }
  function start() {
    if (!$(ID.grid)) { ROOT.classList.remove('axf'); return; }
    addCss(); ROOT.classList.add('axf'); build(); enrich();
    var t0 = Date.now(), iv = setInterval(function () { if (window.__axfRun !== PATH || location.pathname !== PATH || Date.now() - t0 > 30000) { clearInterval(iv); return; } refresh(); place(); fitDesc(); }, 300);
    // Wix redessine la page une fois chargée et retire nos blocs : on les remet aussitôt, avant l'affichage
    var ob = new MutationObserver(function () {
      if (window.__axfRun !== PATH || location.pathname !== PATH) { ob.disconnect(); return; }
      if ($(ID.grid) && Object.keys(S.blocks).some(function (k) { return S.blocks[k] && !S.blocks[k].isConnected; })) { refresh(); place(); }
    });
    ob.observe(document.body, { childList: true, subtree: true });
    var w = window.innerWidth; window.addEventListener('resize', function () {
      if (window.__axfRun !== PATH) return;
      if ((w < 1024) !== (window.innerWidth < 1024) && S.photos.length) { set('car', buildCarousel()); place(); }
      w = window.innerWidth; fitDesc();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
