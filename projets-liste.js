// AXIHOME : page liste des projets neufs (/projets-neufs, /en/projets-neufs, /he/projets-neufs) sur axihome.co.il.
// Chargé par le code personnalisé Wix ; lit les collections Projets et AxihomeProjectTypologies (non multilingues :
// les textes anglais et hébreux viennent des champs cardTitleEn/He, cardSubEn/He, cityLineEn/He).
(function () {
  var M = location.pathname.match(/^\/(?:(en|he)\/)?projets-neufs\/?$/);
  if (!M || document.getElementById('axl')) return;
  var LANG = M[1] || 'fr';
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1';
  var API = 'https://www.wixapis.com';
  var PRE = LANG === 'fr' ? '' : '/' + LANG;

  var T = {
    fr: { h1: 'Projets neufs', intro: 'Des programmes neufs sélectionnés par AXIHOME en Israël, vendus sur plan avec garantie bancaire. Choisissez un projet pour voir ses appartements, leurs plans et leurs prix.',
      from: 'Appartements à partir de', dès: 'dès', see: 'Voir le projet', types: function (n) { return n > 1 ? 'Voir les ' + n + ' appartements types' : 'Voir l\'appartement type'; },
      rooms: function (r) { return r + (r > 1 ? ' pièces' : ' pièce'); }, deliv: 'Livraison', count: function (n) { return n + (n > 1 ? ' projets' : ' projet'); },
      to: ' à ', none: 'Aucun projet pour le moment.' },
    en: { h1: 'New developments', intro: 'New-build projects in Israel selected by AXIHOME, sold off-plan with a bank guarantee. Choose a project to see its apartments, floor plans and prices.',
      from: 'Apartments from', dès: 'from', see: 'View the project', types: function (n) { return n > 1 ? 'See the ' + n + ' apartment types' : 'See the apartment type'; },
      rooms: function (r) { var b = r - 1; return b < 1 ? 'Studio' : b + '-bedroom'; }, deliv: 'Delivery', count: function (n) { return n + (n > 1 ? ' projects' : ' project'); },
      to: ' to ', none: 'No project at the moment.' },
    he: { h1: 'פרויקטים חדשים', intro: 'פרויקטים חדשים בישראל שנבחרו על ידי AXIHOME, נמכרים על הנייר עם ערבות בנקאית. בחרו פרויקט כדי לראות את הדירות, התוכניות והמחירים.',
      from: 'דירות החל מ-', dès: 'החל מ-', see: 'לצפייה בפרויקט', types: function (n) { return n > 1 ? n + ' סוגי דירות' : 'סוג דירה אחד'; },
      rooms: function (r) { return r + ' חדרים'; }, deliv: 'מסירה', count: function (n) { return n > 1 ? n + ' פרויקטים' : 'פרויקט אחד'; },
      to: '–', none: 'אין פרויקטים כרגע.' }
  }[LANG];

  var css = [
    '#axl{--ink:#00050B;--txt:#4F4F4F;--bord:#9F200F;--sal:#FAAC9B;--line:#DADFE5;font-family:oktah-round,Onest,Arial,sans-serif;color:var(--txt);font-size:16px;line-height:1.5;max-width:1240px;width:100%;margin:0 auto;padding:56px 40px 60px;box-sizing:border-box}',
    '#axl *{box-sizing:border-box;margin:0;padding:0}',
    '#axl a{text-decoration:none;color:inherit}',
    '#axl h1,#axl h2{color:var(--ink);font-family:oktah-round,Arial,sans-serif;font-weight:700;letter-spacing:-.01em}',
    '#axl h1{font-size:48px;line-height:1.1;margin-bottom:14px}',
    '#axl .intro{font-size:18px;max-width:860px;margin-bottom:12px}',
    '#axl .count{font-size:15px;margin-bottom:24px}',
    '#axl .card{display:grid;grid-template-columns:55% 45%;border:1px solid var(--line);border-radius:24px;overflow:hidden;margin-bottom:28px;background:#fff;transition:box-shadow .2s}',
    '#axl .card:hover{box-shadow:0 10px 30px rgba(0,5,11,.08)}',
    '#axl .ph{position:relative;min-height:400px;background:#E9EEF2}',
    '#axl .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '#axl .badge{position:absolute;top:16px;left:16px;background:#fff;color:var(--ink);font-size:13px;font-weight:600;padding:6px 14px;border-radius:20px}',
    '#axl .tx{padding:28px 30px;display:flex;flex-direction:column}',
    '#axl .city{font-size:13.8px;letter-spacing:.12em;text-transform:uppercase}',
    '#axl h2{font-size:32px;line-height:1.15;margin:6px 0 6px}',
    '#axl .sub{font-size:16.5px;margin-bottom:14px}',
    '#axl .from{font-size:15px;color:var(--ink)}#axl .from b{display:block;font-size:30px;font-weight:700;margin-top:2px}',
    '#axl table{border-collapse:collapse;width:100%;margin:16px 0 18px;font-size:15.5px}',
    '#axl td{padding:9px 0;border-top:1px solid var(--line)}#axl tr:last-child td{border-bottom:1px solid var(--line)}',
    '#axl td.r{color:var(--ink);font-weight:600;white-space:nowrap;padding-right:14px}#axl td.p{text-align:right;color:var(--ink);white-space:nowrap}',
    '#axl .meta{display:flex;gap:18px;flex-wrap:wrap;font-size:14.5px;margin-bottom:20px}',
    '#axl .meta span:before{content:"";display:inline-block;width:8px;height:8px;background:var(--sal);margin-right:7px;vertical-align:1px}',
    '#axl .btns{margin-top:auto;display:flex;gap:18px;align-items:center;flex-wrap:wrap}',
    '#axl .btn{background:var(--bord);color:#fff;padding:13px 30px;border-radius:30px;font-weight:500;font-size:16px}',
    '#axl .lnk{color:var(--bord);text-decoration:underline;font-size:16px}',
    '#axl[dir=rtl] .badge{left:auto;right:16px}#axl[dir=rtl] td.r{padding-right:0;padding-left:14px}#axl[dir=rtl] td.p{text-align:left}',
    '#axl[dir=rtl] .meta span:before{margin-right:0;margin-left:7px}',
    '@media (max-width:750px){',
    '#axl{padding:28px 16px 40px}#axl h1{font-size:32px}#axl .intro{font-size:16px}',
    '#axl .card{grid-template-columns:1fr;border-radius:18px}#axl .ph{min-height:230px}',
    '#axl .tx{padding:18px 18px 22px}#axl h2{font-size:23px}#axl .sub{font-size:15px}#axl .from b{font-size:25px}',
    '#axl table{font-size:14.5px}#axl td.a{display:none}#axl .btn{flex:1;text-align:center}',
    '}'
  ].join('\n');

  // Date de livraison saisie en français (« Mai 2028 ») : on traduit le mois en EN/HE.
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']
  };
  function month(d) {
    if (LANG === 'fr' || !MONTHS[LANG]) return lc1(noPrev(d).trim());
    return delivTr(d, LANG);
  }
  // Traduit « Fin 2029 (prévision) », « Mi-2028 », « Janvier 2029 (prévision, environ 3 ans) », « Décembre 2027 (phase 2) »…
  // Retire les mentions « prévision / prévue / estimated / expected / משוער / צפוי » collées aux dates de livraison (demande Yoel 09/12/2026).
  function noPrev(s) {
    return String(s == null ? '' : s).replace(/\s*\((?=[^()]*(?:pr[ée]vision|estimat|expected|צפי|משוער))[^()]*\)/gi, '')
      .replace(/\b([Ll])ivraison pr[ée]vue\b/g, '$1ivraison')
      .replace(/\b(Expected|Estimated) (delivery|handover)\b/g, function (m, a, b) { return b.charAt(0).toUpperCase() + b.slice(1); })
      .replace(/\b(?:expected|estimated) (delivery|handover)\b/g, '$1')
      .replace(/\b([Dd]elivery|[Hh]andover) expected\b/g, '$1')
      .replace(/(אכלוס) (?:משוער|צפוי)/g, '$1').replace(/(מסירה) (?:משוערת|צפויה)/g, '$1').replace(/צפי מסירה/g, 'מסירה');
  }
  function delivTr(d, lang) {
    var s = noPrev(d).trim(); if (!s || lang === 'fr') return s;
    var MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var L = lang === 'he' ? {
      m: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'],
      fin: 'סוף', debut: 'תחילת', mi: 'אמצע', prev: 'צפי', dev: 'צפי היזם', apr: function (n) { return n + ' חודשים מקבלת ההיתר'; }, env: function (n) { return 'כ-' + n + ' שנים'; }, phase: 'שלב'
    } : {
      m: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      fin: 'End of', debut: 'Early', mi: 'Mid-', prev: 'estimated', dev: "developer's estimate", apr: function (n) { return n + ' months after the permit'; }, env: function (n) { return 'about ' + n + ' years'; }, phase: 'phase'
    };
    s = s.replace(/^fin\s+/i, L.fin + ' ').replace(/^d[ée]but\s+/i, L.debut + ' ')
      .replace(/^mi-\s*/i, lang === 'he' ? L.mi + ' ' : L.mi);
    s = s.replace(/^([a-zéûè]+)(?=\s+20\d\d)/i, function (w) { var k = MO.indexOf(w.toLowerCase()); return k < 0 ? w : L.m[k]; });
    s = s.replace(/pr[ée]vision du promoteur/gi, L.dev).replace(/(\d+)\s+mois\s+apr[èe]s\s+(?:l[ae]\s+)?permis/gi, function (a, n) { return L.apr(n); })
      .replace(/\s+:\s*/g, ': ');
    s = s.replace(/pr[ée]vision/gi, L.prev).replace(/environ\s+(\d+)\s+ans?/gi, function (a, n) { return L.env(n); })
      .replace(/phase\s+(\d+)/gi, function (a, n) { return L.phase + ' ' + n; });
    return s;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w, h) {
    var m = String(src || '').match(/^wix:image:\/\/v1\/([^\/]+)\/([^#]*)/);
    if (!m) return src || '';
    return 'https://static.wixstatic.com/media/' + m[1] + '/v1/fill/w_' + w + ',h_' + h + ',al_c,q_85,enc_auto/' + (m[2] || 'image.jpg');
  }
  function price(n) { return '\u2066' + Math.round(n).toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-US').replace(/[\u00a0\u202f ]/g, '\u00a0') + '\u00a0₪\u2069'; }
  function area(n) { return String(Math.round(n * 10) / 10).replace('.', LANG === 'fr' ? ',' : '.'); }
  function lc1(s) { s = String(s || ''); return LANG === 'fr' ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function q(token, coll, filter, sort) {
    var body = { dataCollectionId: coll, query: { filter: filter, paging: { limit: 100 } } };
    if (sort) body.query.sort = sort;
    return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': token }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { return (j.dataItems || []).map(function (i) { return i.data; }); });
  }
  var hidden = function (s) { return /masqu|hidden|attente/i.test(s || ''); };

  function card(p, typos) {
    var name = LANG === 'en' && p.cardTitleEn ? p.cardTitleEn : LANG === 'he' && p.cardTitleHe ? p.cardTitleHe : String(p.title || '').split(' — ')[0];
    if (LANG !== 'fr') name = name.split(/ — |: /)[0];
    var sub = noPrev(LANG === 'en' ? p.cardSubEn : LANG === 'he' ? p.cardSubHe : p.subtitle);
    var city = LANG === 'en' ? p.cityLineEn : LANG === 'he' ? p.cityLineHe : p.cityLine;
    var href = PRE + '/projets/' + encodeURIComponent(p._slug || p._id);
    var pic = p.image || (p.gallery && p.gallery[0] && p.gallery[0].src);
    // Une ligne par nombre de pièces : surface min-max et prix de départ
    var by = {};
    typos.forEach(function (t) {
      var r = t.rooms; if (!r) return;
      var g = by[r] || (by[r] = { r: r, aMin: Infinity, aMax: 0, p: Infinity });
      if (t.interiorAreaMin) { g.aMin = Math.min(g.aMin, t.interiorAreaMin); g.aMax = Math.max(g.aMax, t.interiorAreaMin); }
      if (t.priceFrom) g.p = Math.min(g.p, t.priceFrom);
    });
    var rows = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.r - b.r; });
    var minP = rows.reduce(function (m, g) { return Math.min(m, g.p); }, Infinity);
    var fromTxt = minP < Infinity ? price(minP) : (p.priceFromDisplay ? '\u2066' + p.priceFromDisplay + '\u2069' : '');

    var h = '<a class="card" href="' + esc(href) + '"><div class="ph">';
    if (pic) h += '<img src="' + esc(img(pic, 900, 640)) + '" alt="' + esc(name) + '" loading="lazy">';
    if (p.deliveryDisplay) h += '<span class="badge">' + T.deliv + ' ' + esc(month(p.deliveryDisplay)) + '</span>';
    h += '</div><div class="tx">';
    if (city) h += '<div class="city">' + esc(city) + '</div>';
    h += '<h2>' + esc(name) + '</h2>';
    if (sub) h += '<p class="sub">' + esc(sub) + '</p>';
    if (fromTxt) h += '<div class="from">' + T.from + '<b>' + esc(fromTxt) + '</b></div>';
    if (rows.length) h += '<table>' + rows.map(function (g) {
      var a = g.aMax ? (g.aMin === g.aMax ? area(g.aMin) : area(g.aMin) + T.to + area(g.aMax)) + ' m²' : '';
      return '<tr><td class="r">' + esc(T.rooms(g.r)) + '</td><td class="a">' + a + '</td><td class="p">' + (g.p < Infinity ? T.dès + ' ' + price(g.p) : '') + '</td></tr>';
    }).join('') + '</table>';
    if (LANG === 'fr') {
      var meta = [p.unitsDisplay, p.pricingDisplay].filter(Boolean);
      if (meta.length) h += '<div class="meta">' + meta.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div>';
    }
    h += '<div class="btns"><span class="btn">' + T.see + '</span>' + (typos.length ? '<span class="lnk">' + esc(T.types(typos.length)) + '</span>' : '') + '</div>';
    return h + '</div></a>';
  }

  function anchor() { var main = document.querySelector('main'); return main && main.querySelector('section'); }
  var started = false;
  function start() {
    // Si recherche.js gère cette page (AXR_LIST_PAGES), il masque ce bloc : on ne le crée pas, pour éviter un 2e H1.
    if (started || window.AXR_LIST_PAGES) return; var first = anchor(); if (!first) return;
    started = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var root = document.createElement('div'); root.id = 'axl'; root.style.minHeight = '70vh';
    if (LANG === 'he') root.setAttribute('dir', 'rtl');
    first.insertBefore(root, first.firstChild);
    // Wix réhydrate la page après chargement et peut retirer le bloc : on le remet en place (30 s)
    var t0 = Date.now(), keep = setInterval(function () {
      if (Date.now() - t0 > 30000) { clearInterval(keep); return; }
      if (!root.isConnected) { var a = anchor(); if (a) a.insertBefore(root, a.firstChild); }
    }, 300);
    fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
      .then(function (r) { return r.json(); })
      .then(function (tk) {
        return Promise.all([
          q(tk.access_token, 'Projets', {}, [{ fieldName: '_createdDate', order: 'ASC' }]),
          q(tk.access_token, 'AxihomeProjectTypologies', {}, [{ fieldName: 'sortOrder', order: 'ASC' }])
        ]);
      })
      .then(function (res) {
        if (window.AXR_LIST_PAGES) { clearInterval(keep); root.remove(); return; }
        var projects = res[0].filter(function (p) { return !hidden(p.status); });
        var typos = res[1].filter(function (t) { return !hidden(t.status); });
        var h = '<h1>' + T.h1 + '</h1><p class="intro">' + T.intro + '</p><div class="count">' + T.count(projects.length) + '</div>';
        h += projects.length ? projects.map(function (p) {
          var key = p._slug || p._id;
          return card(p, typos.filter(function (t) { return t.projectSlug === key || t.projectSlug === p._id; }));
        }).join('') : '<p>' + T.none + '</p>';
        root.innerHTML = h; root.style.minHeight = '';
      })
      .catch(function (e) { if (window.console) console.warn('AXIHOME projets', e); });
  }
  var obs = new MutationObserver(start);
  obs.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', start);
  start();
  setTimeout(function () { obs.disconnect(); }, 20000);
})();
