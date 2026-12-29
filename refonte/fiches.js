// AXIHOME : pages d'un projet neuf (/projets/…) et d'un appartement à la revente (/properties/…), nouvelle présentation.
// Chargé par refonte.js. Projets : données et règles de projet-neuf.js (window.AXP), dont les cases « m'intéresse » restent
// la seule source de la sélection envoyée avec le formulaire. Reventes : collection CMS Properties, déjà traduite.
window.AXN_FICHES = function (O) {
  'use strict';
  var LG = O.LG, esc = O.esc, prix = O.prix, WA = O.WA, API = 'https://www.wixapis.com/';
  var SIM = 'https://simulateur.axihome.co.il/', FORM = '17c5b346-decf-4abc-a7db-2d03111c4163';
  var T = {
    fr: {
      photos: 'Photos', photo: 'Photo', prev: 'Photo précédente', next: 'Photo suivante', all: function (n) { return 'Voir les ' + n + ' photos'; }, vid: 'Visite vidéo', play: 'Lancer la visite vidéo', close: 'Fermer',
      from: 'Appartements à partir de', fromS: 'À partir de ', pre: 'Prix de prévente', preF: 'Prix de prévente, à partir de', cat: 'Prix catalogue : ', price: 'Prix', sim: 'Simuler mon financement', help: 'Être accompagné', share: 'Partager', copied: 'Lien copié', taux: 'Conversion indicative',
      keyP: 'L’essentiel du projet', key: 'L’essentiel', benP: 'Les atouts du projet', ben: 'Les atouts du bien', proj: 'Le projet', pres: 'Présentation', more: 'Lire la suite', less: 'Réduire', know: 'Bon à savoir : ', specs: 'Prestations et équipements',
      apts: 'Les appartements', aptsL: 'Appartements', all2: 'Tous', plan: 'Plan et détails', planOf: 'Agrandir le plan : ', int: 'M’intéresse', pick: 'Sélectionné pour vous', others: function (n) { return n > 1 ? 'Voir les ' + n + ' autres appartements' : 'Voir l’autre appartement'; }, simA: 'Simuler le financement', shareA: 'Envoyer cet appartement', d3: 'Visiter en 3D (360°)',
      guar: 'Garanties et sécurité', guarD: 'Le détail des garanties', pay: 'Conditions de paiement', sign: 'Signature du contrat', nth: function (n) { return n + 'e versement'; }, keys: 'Remise des clés', avant: '30 jours avant les clés', auj: 'aujourd’hui', calc: function (d) { return 'Dates calculées pour une signature aujourd’hui, ' + d + '.'; }, vers: ['vers début ', 'vers mi-', 'vers fin '], regroupe: 'Un versement prévu après la livraison est réglé à la remise des clés.', sansIdx: 'Sans indexation : le prix signé est le prix payé.',
      d: function (m, env) { var a = m >= 18 && env ? Math.round(m / 6) / 2 : m % 12 ? 0 : m / 12; return '+ ' + (a ? String(a).replace('.', ',') + (a >= 2 ? ' ans' : ' an') : m + ' mois') + (env ? ' env.' : ''); },
      hood: 'Le quartier', loc: 'Localisation', map: 'Carte du quartier', approx: 'Emplacement approximatif', ask: 'Demander des informations', askP: 'Nous vous répondons en français, par téléphone ou par écrit.', sel: 'Appartements qui vous intéressent', oth: 'Déjà sélectionnés sur d’autres projets', rm: 'Retirer',
      f: ['Nom complet', 'E-mail', 'Téléphone', 'Message', 'Envoyer la demande'], legal: 'Images de synthèse non contractuelles. Surfaces construites. Prix et disponibilités indicatifs, à confirmer auprès d’AXIHOME.',
      area: 'Surface', rooms: 'Pièces', floor: 'Étage', orient: 'Orientations', type: 'Typologie', cond: 'État', eq: 'Équipements', fl: function (f) { return f === 0 ? 'Rez-de-chaussée' : f === 1 ? '1er' : f + 'e'; },
      est: 'Estimation locative', cur: 'Revenus locatifs actuels', free: 'Libre', let: 'Occupé', aFree: 'Appartement libre, non occupé', aLet: 'Appartement occupé, loué', rentE: 'Loyer mensuel estimé', rentC: 'Loyer mensuel actuel', yE: 'Rendement brut estimé', yC: 'Rendement brut actuel', end: 'Fin du bail',
      st: 'Location courte durée (type Airbnb) : ', stL: 'Location courte durée (type Airbnb), à la fin du bail : ', stA: 'nous consulter', net: 'Comparer le rendement net', buy: 'Préparez votre acquisition', buyP: 'Votre mensualité et le budget réel de votre achat : apport minimum, taxe d’acquisition (Mas Rechisha), honoraires et frais. Simulation indicative en 2 minutes.',
      msg: function (n) { return 'Bonjour, je souhaite des informations sur : ' + n.charAt(0).toUpperCase() + n.slice(1); }, vide: 'Cette page ne s’est pas chargée. Écrivez-nous, nous vous répondons rapidement.'
    },
    en: {
      photos: 'Photos', photo: 'Photo', prev: 'Previous photo', next: 'Next photo', all: function (n) { return 'See all ' + n + ' photos'; }, vid: 'Video tour', play: 'Play the video tour', close: 'Close',
      from: 'Apartments from', fromS: 'From ', pre: 'Pre-sale price', preF: 'Pre-sale price, from', cat: 'List price: ', price: 'Price', sim: 'Simulate my financing', help: 'Get personal guidance', share: 'Share', copied: 'Link copied', taux: 'Indicative conversion',
      keyP: 'Project at a glance', key: 'At a glance', benP: 'Project highlights', ben: 'Property highlights', proj: 'The project', pres: 'The apartment', more: 'Read more', less: 'Show less', know: 'Good to know: ', specs: 'Specifications',
      apts: 'The apartments', aptsL: 'Apartments', all2: 'All', plan: 'Floor plan and details', planOf: 'Enlarge the floor plan: ', int: 'I’m interested', pick: 'Selected for you', others: function (n) { return n > 1 ? 'See ' + n + ' more apartments' : 'See 1 more apartment'; }, simA: 'Simulate financing', shareA: 'Send this apartment', d3: 'Explore in 3D (360°)',
      guar: 'Guarantees and security', guarD: 'The guarantees in detail', pay: 'Payment terms', sign: 'Signing the contract', nth: function (n) { return n + (n === 2 ? 'nd' : n === 3 ? 'rd' : 'th') + ' payment'; }, keys: 'Key handover', avant: '30 days before handover', auj: 'today', calc: function (d) { return 'Dates calculated for a contract signed today, ' + d + '.'; }, vers: ['around early ', 'around mid-', 'around late '], regroupe: 'Any payment due after delivery is settled at key handover.', sansIdx: 'No indexation: the price you sign is the price you pay.',
      d: function (m, env) { var a = m >= 18 && env ? Math.round(m / 6) / 2 : m % 12 ? 0 : m / 12; return '+ ' + (env ? 'about ' : '') + (a ? a + (a > 1 ? ' years' : ' year') : m + (m > 1 ? ' months' : ' month')); },
      hood: 'The neighbourhood', loc: 'Location', map: 'Neighbourhood map', approx: 'Approximate location', ask: 'Request information', askP: 'We reply in English, by phone or in writing.', sel: 'Apartments you are interested in', oth: 'Already selected on other projects', rm: 'Remove',
      f: ['Full name', 'Email', 'Phone', 'Message', 'Send request'], legal: 'Artist’s impressions, not contractual. Built areas. Prices and availability are indicative and must be confirmed with AXIHOME.',
      area: 'Area', rooms: 'Rooms (Israeli count)', floor: 'Floor', orient: 'Facing', type: 'Building', cond: 'Condition', eq: 'Features', fl: function (f) { var m = f % 100; return f === 0 ? 'Ground floor' : f + (m > 10 && m < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][f % 10] || 'th'); },
      est: 'Rental estimate', cur: 'Current rental income', free: 'Vacant', let: 'Rented', aFree: 'Vacant apartment, not rented', aLet: 'Rented apartment', rentE: 'Estimated monthly rent', rentC: 'Current monthly rent', yE: 'Estimated gross yield', yC: 'Current gross yield', end: 'Lease ends',
      st: 'Short-term letting (Airbnb-style): ', stL: 'Short-term letting (Airbnb-style), once the lease ends: ', stA: 'ask us', net: 'Compare the net yield', buy: 'Plan your purchase', buyP: 'Your monthly payment and the real budget for your purchase: minimum down payment, purchase tax (Mas Rechisha), fees and costs. Indicative simulation in 2 minutes.',
      msg: function (n) { return 'Hello, I would like information about: ' + n; }, vide: 'This page did not load. Please message us and we will reply shortly.'
    },
    he: {
      photos: 'תמונות', photo: 'תמונה', prev: 'התמונה הקודמת', next: 'התמונה הבאה', all: function (n) { return 'לכל ' + n + ' התמונות'; }, vid: 'סיור בווידאו', play: 'הפעלת הסיור בווידאו', close: 'סגירה',
      from: 'דירות החל מ-', fromS: 'החל מ-', pre: 'מחיר פריסייל', preF: 'מחיר פריסייל, החל מ-', cat: 'מחיר מחירון: ', price: 'מחיר', sim: 'לסימולציית מימון', help: 'לליווי אישי', share: 'שיתוף', copied: 'הקישור הועתק', taux: '',
      keyP: 'הפרויקט במבט אחד', key: 'הנכס במבט אחד', benP: 'היתרונות של הפרויקט', ben: 'היתרונות של הנכס', proj: 'הפרויקט', pres: 'על הדירה', more: 'להמשך קריאה', less: 'הצגת פחות', know: 'כדאי לדעת: ', specs: 'מפרט טכני',
      apts: 'הדירות', aptsL: 'דירות', all2: 'הכול', plan: 'תוכנית ופרטים', planOf: 'הגדלת התוכנית: ', int: 'מעניין אותי', pick: 'נבחרה עבורכם', others: function (n) { return n > 1 ? 'לעוד ' + n + ' דירות' : 'לדירה נוספת'; }, simA: 'לסימולציית מימון', shareA: 'שליחת הדירה הזו', d3: 'סיור בתלת־ממד (360°)',
      guar: 'ערבויות וביטחון', guarD: 'הערבויות בפירוט', pay: 'תנאי תשלום', sign: 'חתימה על החוזה', nth: function (n) { return 'תשלום ' + n; }, keys: 'מסירת הדירה', avant: '30 יום לפני המסירה', auj: 'היום', calc: function (d) { return 'התאריכים מחושבים לחתימה היום, ' + d + '.'; }, vers: ['בערך תחילת ', 'בערך אמצע ', 'בערך סוף '], regroupe: 'תשלום שמועדו אחרי המסירה משולם במעמד מסירת הדירה.', sansIdx: 'ללא הצמדה: המחיר שנחתם הוא המחיר שמשלמים.',
      d: function (m, env) { var a = m >= 18 && env ? Math.round(m / 6) / 2 : m % 12 ? 0 : m / 12, k = env ? 'כ-' : ''; return '+ ' + (a === 1 ? (env ? 'כשנה' : 'שנה') : a === 2 ? (env ? 'כשנתיים' : 'שנתיים') : a ? k + a + ' שנים' : m === 1 ? 'חודש' : m === 2 ? 'חודשיים' : k + m + (m > 10 ? ' חודש' : ' חודשים')); },
      hood: 'השכונה', loc: 'הסביבה', map: 'מפת השכונה', approx: 'מיקום משוער', ask: 'לקבלת פרטים', askP: 'נחזור אליכם בטלפון או בכתב.', sel: 'הדירות שמעניינות אתכם', oth: 'דירות שסימנתם בפרויקטים אחרים', rm: 'הסרה',
      f: ['שם מלא', 'דוא״ל', 'טלפון', 'הודעה', 'שליחה'], legal: 'ההדמיות אינן מחייבות. השטחים הם שטחים בנויים. המחירים והזמינות להמחשה בלבד ויש לאשרם מול AXIHOME.',
      area: 'שטח', rooms: 'חדרים', floor: 'קומה', orient: 'כיווני אוויר', type: 'הבניין', cond: 'מצב', eq: 'מה יש בדירה', fl: function (f) { return f === 0 ? 'קרקע' : String(f); },
      est: 'הערכת שכירות', cur: 'הכנסה נוכחית משכירות', free: 'פנוי', let: 'מושכר', aFree: 'הדירה פנויה, לא מושכרת', aLet: 'הדירה מושכרת', rentE: 'שכר דירה חודשי משוער', rentC: 'שכר דירה חודשי בפועל', yE: 'תשואה ברוטו משוערת', yC: 'תשואה ברוטו נוכחית', end: 'סיום החוזה',
      st: 'השכרה לטווח קצר (כמו Airbnb): ', stL: 'השכרה לטווח קצר (כמו Airbnb), לאחר סיום החוזה: ', stA: 'דברו איתנו', net: 'להשוואת התשואה נטו', buy: 'כמה זה יעלה לכם?', buyP: 'ההחזר החודשי והתקציב האמיתי לרכישה: הון עצמי מינימלי, מס רכישה, שכר טרחה והוצאות נלוות. סימולציה להמחשה תוך 2 דקות.',
      msg: function (n) { return 'שלום, אשמח לקבל פרטים על: ' + n; }, vide: 'העמוד לא נטען. כתבו לנו ונחזור אליכם בהקדם.'
    }
  }[LG];
  // Reventes : phrases sur les environs, à la fin de la description, montrées à côté de la carte (nombre de phrases ;
  // 0 = tout le dernier paragraphe). Un bien absent de la liste garde sa description entière.
  var ALENTOURS = {
    'bat-yam-nord-mini-penthouse-neuf-133m2-terrasse': 0, 'bat-yam-centre-5-pieces-neuf-104m2': 0, 'tel-aviv-vieux-nord-penthouse-meuble-106m2': 0, 'tel-aviv-vieux-nord-penthouse-terrasse-84m2': 0,
    'tel-aviv-vieux-nord-rez-de-jardin-jardin-68m2': 0, 'tel-aviv-vieux-nord-rez-de-jardin-meuble-92m2': 0, 'bat-yam-proche-mer-penthouse-toit-terrasse-140m2': 0, 'bat-yam-proche-mer-3p-terrasse-72m2': 0,
    'bat-yam-proche-mer-penthouse-duplex-130m2': 0, 'bat-yam-proche-mer-penthouse-duplex-146m2': 0, 'tel-aviv-vieux-nord-neuf-penthouse-piscine-129m2': 0,
    'tel-aviv-kikar-hamedina-neuf-penthouse-151m2': 1, 'tel-aviv-kikar-hamedina-neuf-penthouse-160m2': 1, 'tel-aviv-kikar-hamedina-neuf-4p-120m2': 1, 'tel-aviv-kikar-hamedina-neuf-4p-balcon-14m2': 1, 'tel-aviv-kikar-hamedina-neuf-4p-105m2': 1
  };
  var page = O.main, slug = O.slug, titre = '', dlg;

  function $(s, r) { return (r || page).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || page).querySelectorAll(s)); }
  function lignes(s) { return String(s || '').split(/\s*(?:•|\n)\s*/).map(function (x) { return x.replace(/^[\s\-–]+/, '').trim(); }).filter(Boolean); }
  function media(s) { return (String(s || '').match(/^wix:image:\/\/v1\/([^\/]+)\//) || String(s || '').match(/\/media\/([^\/?#]+)/) || [])[1]; }
  function image(s, w, h, fit) { var m = media(s); return m ? 'https://static.wixstatic.com/media/' + m + '/v1/' + (fit ? 'fit' : 'fill') + '/w_' + Math.round(w) + ',h_' + Math.round(h) + ',al_c,q_85,enc_auto/photo.jpg' : String(s || ''); }
  function json(v) { if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } } return Array.isArray(v) ? v.filter(function (x) { return x && x.src; }) : []; }
  function photo(g) {
    var st = g.settings || {}, w = +(String(g.src).match(/originWidth=(\d+)/) || [])[1] || st.width, h = +(String(g.src).match(/originHeight=(\d+)/) || [])[1] || st.height;
    return { src: g.src, r: w && h ? w / h : 1.5, a: g.title || '' };
  }
  // Prévente : prix catalogue barré à côté du prix de prévente (champ « priceBefore » de l'appartement type, plus élevé que son prix)
  function barre(avant, n) { return +avant > n ? '<s aria-label="' + esc(T.cat + prix(+avant)) + '">' + prix(+avant) + '</s> ' : ''; }
  function simu(q, cl, txt) { return '<a class="' + cl + '" href="' + SIM + '?' + (q ? q + '&' : '') + 'lang=' + LG + '">' + esc(txt) + '</a>'; }
  function wa(n) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(T.msg(n) + '\n' + location.origin + location.pathname); }

  // ---------- Fenêtre : photos, vidéo, plan ----------
  function ouvrir(html) { $('.corps', dlg).innerHTML = html; dlg.showModal(); dlg.scrollTop = 0; O.convertir(); }
  function fenetre() {
    dlg = document.createElement('dialog'); dlg.id = 'dlg'; dlg.setAttribute('aria-label', T.photos);
    dlg.innerHTML = '<button type="button" class="x" aria-label="' + T.close + '">✕</button><div class="corps"></div>';
    page.parentNode.appendChild(dlg);
    $('.x', dlg).onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { $('.corps', dlg).innerHTML = ''; });
  }
  function film(v) { ouvrir('<video class="film" src="' + esc(v.src) + '"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : '') + ' controls playsinline autoplay></video>'); }

  // ---------- Bandeau de photos ----------
  function photos(box, G) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), mob = innerWidth < 721, H = mob ? innerWidth * 0.75 : Math.max(380, Math.min(innerHeight * 0.64, 640)), rtl = LG === 'he';
    var ph = G.filter(function (g) { return !g.v; }), v = G.filter(function (g) { return g.v; })[0];
    function alt(g) { return g.a || T.photo + ' ' + (ph.indexOf(g) + 1) + ' – ' + titre; }
    box.innerHTML = '<div class="defile" tabindex="0" role="region" aria-label="' + T.photos + '">' + G.map(function (g, i) {
      var r = Math.max(0.5, Math.min(g.r, 1.9));
      return g.v ? '<button type="button" class="vid" aria-label="' + T.play + '" style="aspect-ratio:' + r + '">' + (g.v.poster ? '<img src="' + esc(g.v.poster) + '" alt="">' : '') + '<span aria-hidden="true">▶</span></button>' :
        '<img src="' + esc(image(g.src, (mob ? innerWidth : H * r) * dpr, H * dpr)) + '" alt="' + esc(alt(g)) + '" style="aspect-ratio:' + r + '"' + (i > 1 ? ' loading="lazy"' : i ? '' : ' fetchpriority="high"') + ' decoding="async">';
    }).join('') + '</div>' + (G.length > 1 ? '<button type="button" class="fl av" aria-label="' + T.prev + '">←</button><button type="button" class="fl ap" aria-label="' + T.next + '">→</button>' : '') +
      '<div class="leg"><span></span><div>' + (v ? '<button type="button" class="link" data-film>' + T.vid + '</button>' : '') + (ph.length > 1 ? '<button type="button" class="link" data-tout>' + T.all(ph.length) + '</button>' : '') + '</div></div>';
    var d = $('.defile', box), im = Array.prototype.slice.call(d.children), leg = $('.leg span', box);
    function pos(i) { var a = im[0], b = im[i]; return rtl ? a.offsetLeft + a.offsetWidth - b.offsetLeft - b.offsetWidth : b.offsetLeft - a.offsetLeft; }
    function x() { return Math.abs(d.scrollLeft); }
    function max() { return d.scrollWidth - d.clientWidth; }
    function ecrire() {
      var n = 0; im.forEach(function (_, i) { if (pos(i) <= x() + 40) n = i; }); if (max() > 0 && x() > max() - 4) n = im.length - 1;
      leg.textContent = '\u2066' + (n + 1) + ' / ' + G.length + '\u2069' + (G[n].a ? '  ' + G[n].a : '');
    }
    function aller(s) {
      var c = 0, i;
      if (s > 0) { if (x() < max() - 4) for (i = 0; i < im.length; i++) if (pos(i) > x() + 40) { c = i; break; } } else if (x() < 4) c = im.length - 1; else for (i = im.length - 1; i > 0; i--) if (pos(i) < x() - 40) { c = i; break; }
      d.scrollTo({ left: (rtl ? -1 : 1) * pos(c), behavior: 'smooth' });
    }
    d.addEventListener('scroll', ecrire, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(ecrire).observe(d);
    if (G.length > 1) { $('.av', box).onclick = function () { aller(-1); }; $('.ap', box).onclick = function () { aller(1); }; }
    d.onkeydown = function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); aller((e.key === 'ArrowRight') !== rtl ? 1 : -1); } };
    function tout(i) {
      ouvrir(ph.map(function (g, k) { return '<figure><img src="' + esc(image(g.src, 1800, 1400, true)) + '" alt="' + esc(alt(g)) + '" style="aspect-ratio:' + g.r + '"' + (Math.abs(k - i) > 1 ? ' loading="lazy"' : '') + '>' + (g.a ? '<figcaption>' + esc(g.a) + '</figcaption>' : '') + '</figure>'; }).join(''));
      if (i) dlg.querySelectorAll('figure')[i].scrollIntoView();
    }
    if (v) $('[data-film]', box).onclick = function () { film(v.v); };
    if (ph.length > 1) $('[data-tout]', box).onclick = function () { tout(0); };
    im.forEach(function (e, i) { e.onclick = function () { if (G[i].v) film(G[i].v); else tout(ph.indexOf(G[i])); }; });
    ecrire();
  }

  // ---------- Blocs communs aux deux pages ----------
  function tete(o) {
    return '<div class="photos"></div><div class="wrap tete"><div>' + (o.lieu ? '<p class="lieu">' + esc(o.lieu) + '</p>' : '') + '<h1>' + esc(titre) + '</h1>' + (o.sous ? '<p>' + esc(o.sous) + '</p>' : '') + '</div>' +
      '<div class="prix"><small>' + o.avant + '</small>' + (o.prix ? barre(o.barre, o.prix) + '<b data-ils="' + o.prix + '">' + prix(o.prix) + '</b>' : '<b>' + esc(o.prixTxt || '') + '</b>') + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + (T.taux ? '<small class="taux">' + T.taux + '</small>' : '') +
      '<div class="act">' + simu(o.sim, 'btn', T.sim) + '<button type="button" class="btn line" data-demande>' + T.help + '</button><div><a class="link" target="_blank" rel="noopener" href="' + esc(wa(o.nom || titre)) + '">WhatsApp</a><button type="button" class="link" data-part>' + T.share + '</button></div></div></div></div>';
  }
  function faits(L) { return '<dl class="faits">' + L.filter(function (x) { return x[1]; }).map(function (x) { return '<div' + (x[2] ? ' class="large"' : '') + '><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'; }
  function atouts(h, L, h2, P, note) {
    return '<section class="wrap"><div class="' + (L.length ? 'deux' : '') + '">' + (L.length ? '<div><h2>' + h + '</h2><ul class="atouts">' + L.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div><h2>' + h2 + '</h2><div style="height:26px"></div><div class="desc court" id="desc">' + P.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div><button type="button" class="link" data-suite aria-controls="desc" aria-expanded="false">' + T.more + '</button>' +
      (note ? '<p class="savoir">' + T.know + esc(note) + '</p>' : '') + '</div></div>';
  }
  function quartier(h, txt, maps, zoom) {
    var q = (String(maps || '').match(/[?&]query=([^&]+)/) || [])[1]; if (!q && !txt) return '';
    return '<section class="wrap"><div class="' + (q ? 'deux quartier' : '') + '"><div><h2>' + h + '</h2><p style="margin-top:26px">' + esc(txt) + '</p></div>' +
      (q ? '<div class="carte"><iframe title="' + T.map + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + q + '&hl=' + (LG === 'he' ? 'iw' : LG) + '&z=' + zoom + '&output=embed"></iframe><small>' + T.approx + '</small></div>' : '') + '</div></section>';
  }
  function demande() {
    var f = T.f;
    return '<section class="wrap demande" id="demande"><div><h2>' + T.ask + '</h2><p style="margin-top:16px">' + T.askP + '</p><div id="sel"></div></div><form class="env" novalidate>' +
      '<label class="full">' + f[0] + '<input name="nom" autocomplete="name" required></label><label class="half">' + f[1] + '<input name="mail" type="email" autocomplete="email" required></label><label class="half">' + f[2] + '<input name="tel" type="tel" autocomplete="tel" required></label>' +
      '<label class="full">' + f[3] + '<textarea name="msg" rows="3" required></textarea></label><div class="full"><button class="btn">' + f[4] + '</button> <span role="status"></span></div></form></section>';
  }
  function colle(avant, n) { return n ? '<div class="colle"><div><small>' + avant + '</small><b data-ils="' + n + '">' + prix(n) + '</b></div><button type="button" class="btn" data-demande>' + T.help + '</button></div>' : ''; }

  function brancher(o) {
    O.formulaire($('form.env'), FORM, { nom: 'form_field_1cfc', mail: 'form_field_c8df', tel: 'form_field_b48e', msg: 'form_field_c99c' }, function () {
      return { form_field_page: titre + ' | ' + (window.axiInterest ? window.axiInterest + ' | ' : '') + location.href.split('#')[0] };
    }, o.envoye);
    page.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-demande')) {
        var t = $('form.env textarea'); if (!t.value) t.value = T.msg(o.nom || titre);
        $('#demande').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      } else if (b.hasAttribute('data-suite')) {
        var c = !b.previousElementSibling.classList.toggle('court'); b.textContent = c ? T.less : T.more; b.setAttribute('aria-expanded', c);
      } else if (b.hasAttribute('data-part')) partager(b, location.origin + location.pathname);
    });
    var d = $('.desc'), suite = $('[data-suite]');
    if (d) { var voir = function () { if (d.classList.contains('court')) suite.hidden = d.scrollHeight <= d.clientHeight + 4; }; voir(); if (document.fonts) document.fonts.ready.then(voir); addEventListener('resize', voir); }
    // Téléphone : la barre du bas n'apparaît qu'une fois les boutons du haut dépassés
    var barre = $('.colle'), act = $('.act');
    if (barre) {
      var bas = function () { var r = act.getBoundingClientRect(), v = r.height > 0 && r.bottom < 0 && innerWidth < 721; barre.classList.toggle('vu', v); document.documentElement.classList.toggle('axn-barre', v); };
      addEventListener('scroll', bas, { passive: true }); addEventListener('resize', bas);
    }
  }
  function partager(b, url) {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: titre + ' | AXIHOME', url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { var t = b.textContent; b.textContent = T.copied; setTimeout(function () { b.textContent = t; }, 2200); }, function () {});
  }

  // ---------- Paiement : le texte du CMS (français) devient une échelle chronologique ----------
  // Renvoie [{p: %, k: 'sign' | 'n' | 'fin', m: mois depuis l'étape précédente}], ou null si le texte ne se lit pas sans doute
  function echeances(txt) {
    var N = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, douze: 12, 'dix-huit': 18 }, num = function (x) { return +x || N[x] || 0; };
    var s = String(txt || '').replace(/\u00a0/g, ' '), re = /(\d+) ?%/g, m, L = [], E = [], somme = 0, i, ok = true;
    while ((m = re.exec(s))) L.push({ p: +m[1], a: m.index, b: re.lastIndex });
    if (L.length < 2) return null;
    L.forEach(function (x, k) {
      var q = s.slice(x.b, L[k + 1] ? L[k + 1].a : s.length).split(/[.:]/)[0], av = s.slice(k ? L[k - 1].b : 0, x.a), n = (av.match(/(\S+) versements de $/) || [])[1], r;
      if (/^( du prix)? à la signature/.test(q)) E.push({ p: x.p, k: 'sign' });
      else if ((r = q.match(/tous les (\S+) mois/))) E.push({ p: x.p, k: 'n', m: num(r[1]), x: n ? num(n) : -1 });
      else if ((r = q.match(/dans les (\S+) mois/)) || (r = q.match(/(\S+) mois (?:plus tard|après)/))) E.push({ p: x.p, k: 'n', m: num(r[1]) });
      else if ((r = q.match(/(\S+) ans? (?:plus tard|après)/))) E.push({ p: x.p, k: 'n', m: 12 * num(r[1]) });
      else if (/^ 30 jours avant la livraison/.test(q)) E.push({ p: x.p, k: 'fin', avant: 1 });
      else if (/à la (livraison|remise)/.test(q)) E.push({ p: x.p, k: 'fin' });
      else ok = false;
    });
    if (!ok) return null;
    var fixe = E.reduce(function (t, x) { return t + (x.x ? 0 : x.p); }, 0), R = [];
    E.forEach(function (x) { var n = !x.x ? 1 : x.x > 0 ? x.x : (100 - fixe) / x.p; if (n !== Math.round(n) || n < 1) ok = false; for (i = 0; i < n && i < 12; i++) { R.push({ p: x.p, k: x.k, m: x.m, avant: x.avant }); somme += x.p; } });
    if (!ok || somme !== 100 || R[0].k !== 'sign' || R[R.length - 1].k !== 'fin' || R.some(function (x) { return x.k === 'n' && !x.m; })) return null;
    return R;
  }
  var AUJ = window.AXN_AUJ ? new Date(window.AXN_AUJ) : new Date(), LOC = { fr: 'fr-FR', en: 'en-GB', he: 'he-IL' }[LG]; // AXN_AUJ : essais à une autre date
  function moisEn(n) { return new Date(AUJ.getFullYear(), AUJ.getMonth() + n, 1).toLocaleDateString(LOC, { month: 'long', year: 'numeric' }); }
  // Livraison annoncée (texte français du CMS) : { m: mois à partir d'aujourd'hui, ou null si la date n'est pas claire, txt: texte à afficher }.
  // Une durée (« environ 18 mois ») compte depuis la création de la fiche : elle devient une date, qui se rapproche avec le temps.
  function livraison(p0, txt) {
    var s = String(p0.deliveryDisplay || '').toLowerCase(), R = { m: null, txt: txt };
    if (/\(dans /.test(s)) R.txt = String(txt).replace(/ *\([^)]*\)/, ''); // « Fin 2027 (dans un an environ) » : la durée devient fausse avec le temps
    if (/phase|tours|après/.test(s)) return R;
    var M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], r = s.match(/^(\S+?)[ -](20\d\d)/), k, c;
    if (r) { k = r[1] === 'fin' ? 11 : r[1] === 'mi' ? 5 : r[1] === 'début' ? 1 : M.indexOf(r[1]); if (k >= 0) R.m = (r[2] - AUJ.getFullYear()) * 12 + k - AUJ.getMonth(); return R; }
    r = s.match(/^(?:environ|dans) (\d+) (an|mois)/); c = p0._createdDate; c = new Date((c && c.$date) || c || NaN);
    if (!r || isNaN(c)) return R;
    c = new Date(c.getFullYear(), c.getMonth() + r[1] * (r[2] === 'an' ? 12 : 1), 1);
    R.m = (c.getFullYear() - AUJ.getFullYear()) * 12 + c.getMonth() - AUJ.getMonth(); R.txt = T.vers[Math.floor(c.getMonth() / 4)] + c.getFullYear();
    return R;
  }
  // Un versement qui tomberait le mois de la livraison ou après est réglé avec le solde, à la remise des clés
  function regrouper(E, m) {
    if (m === null || m <= 0) return E;
    var t = 0, reste = 0, F = E[E.length - 1], R = E.filter(function (x) { if (x.k !== 'n') return x !== F; t += x.m; if (t < m) return true; reste += x.p; return false; });
    return reste ? R.concat({ p: F.p + reste, k: 'fin', avant: F.avant }) : E;
  }
  function frise(E, liv) {
    var fait = 0, n = 1, datee = liv.m === null || liv.m > 0;
    return '<div class="frise" role="list"' + (E.length < 3 ? ' style="max-width:820px"' : '') + '>' + E.map(function (x, i) {
      var s = E[i + 1], d = '', fin = x.k === 'fin', t = x.k === 'sign' ? T.sign : fin ? (x.avant ? T.avant : T.keys) : T.nth(++n);
      var quand = !datee ? '' : x.k === 'sign' ? T.auj : fin ? (x.avant && liv.m > 1 ? moisEn(liv.m - 1) : '') : moisEn(fait);
      if (s) { if (s.m) { d = T.d(s.m); fait += s.m; } else if (liv.m - (s.avant ? 1 : 0) - fait > 0) d = T.d(liv.m - (s.avant ? 1 : 0) - fait, true); }
      return '<div role="listitem"><b>' + x.p + (LG === 'fr' ? '\u00a0%' : '%') + '</b><span>' + t + '</span>' + (quand || (fin && liv.txt) ? '<small>' + esc(quand || liv.txt) + '</small>' : '') + (d ? '<i>' + d + '</i>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function paiement(p, p0, P, liv) {
    var L = [['pay1', p.pay1Title, p.pay1Text]], vus = {}, date = false;
    if (/(^|\D)[1-9]\d?\s*%/.test(p.pay2Text || '')) L.push(['pay2', p.pay2Title, p.pay2Text]);
    L = L.filter(function (x) { return x[2]; }).map(function (x) {
      var fr = p0[x[0] + 'Text'], E = echeances(fr), G = E && regrouper(E, liv.m), change = E && G.length !== E.length;
      return { titre: change ? String(x[1]).replace(/\d+( ?\/ ?\d+)+/, G.map(function (e) { return e.p; }).join('/')) : x[1], txt: x[2], fr: fr, E: G, change: change };
    }).filter(function (x) { // deux formules devenues identiques : une seule reste
      var c = x.E ? JSON.stringify(x.E.map(function (e) { return [e.p, e.m]; })) : x.titre; if (vus[c]) return false; vus[c] = 1; if (x.E && (liv.m === null || liv.m > 0)) date = true; return true;
    });
    if (!L.length) return '';
    return '<section class="wrap"><h2>' + T.pay + '</h2>' + (date ? '<p class="calc">' + T.calc(AUJ.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })) + '</p>' : '') + L.map(function (x) {
      var E = x.E, fr = x.fr;
      // Le texte complet reste affiché quand il dit plus que l'échelle (sans indexation, prêt du promoteur, délai maximum…)
      return (L.length > 1 || !E ? '<h3 class="formule">' + esc(x.titre) + '</h3>' : '') + (E ? frise(E, liv) : '') +
        (x.change ? '<p class="savoir">' + T.regroupe + (/sans indexation/.test(fr) ? ' ' + T.sansIdx : '') + '</p>' :
          !E || /index|indice|prêt|dans les|modalités/i.test(fr) ? '<p' + (E ? ' class="savoir"' : ' style="margin-top:14px"') + '>' + esc(x.txt) + '</p>' : '');
    }).join('') + '<p class="savoir">' + P.T.payNote + '</p></section>';
  }

  // Garanties : la carte sous la souris s'allume ; au doigt, la dernière carte touchée reste allumée, même pendant le défilement
  function allumer(e) {
    var c = e.target.closest && e.target.closest('#axn .garanties>div'), doigt = e.pointerType !== 'mouse';
    if (doigt && (e.type !== 'pointerdown' || !c)) return;
    var avant = document.querySelector('#axn .garanties>.on');
    if (avant === c) return;
    if (avant) avant.classList.remove('on');
    if (c) c.classList.add('on');
  }
  ['pointerover', 'pointerdown'].forEach(function (t) { document.addEventListener(t, allumer, { passive: true }); });

  // ---------- Page d'un projet neuf ----------
  // Extérieur resté en français quand la traduction manque dans i18n
  var EXT = { en: { balcon: 'balcony', jardin: 'garden', terrasses: 'terraces', terrasse: 'terrace' }, he: { balcon: 'מרפסת', jardin: 'גינה', terrasses: 'מרפסות', terrasse: 'מרפסת' } }[LG];
  function exterieur(r) {
    if (EXT) r.s = String(r.s).replace(/(balcon|jardin|terrasses?)(?![a-zé])/gi, function (x) { return EXT[x.toLowerCase()]; });
    return r;
  }
  function projet(P) {
    var p = P.p, p0 = P.p0, W = P.T, G = (p.gallery || []).filter(function (g) { return g && g.src; }).map(photo), A = P.typos, R = P.resumes.map(exterieur), genre = '', tout = false;
    titre = p.title;
    if (!G.length && p.image) G = [photo({ src: p.image })];
    json(p.videos).slice(0, 1).forEach(function (v) { G.splice(1, 0, { v: v, r: 0.5625, a: (p.videoTitles || [])[0] || v.title || '' }); });
    var bas = A.reduce(function (m, t) { return t.priceFrom && (!m || t.priceFrom < m.priceFrom) ? t : m; }, null), min = p.priceFrom || (bas && bas.priceFrom);
    var liv = livraison(p0, P.delivTr(p.deliveryDisplay, LG));
    var h = tete({ lieu: lieu(p.cityLine), sous: P.noPrev(p.subtitle), avant: T.from, prix: min, barre: bas && bas.priceFrom === min && bas.priceBefore, prixTxt: p.priceFromDisplay, note: p.priceNote, sim: bas && 'typo=' + encodeURIComponent(bas._id), nom: P.name });
    h += '<section class="wrap"><h2>' + T.keyP + '</h2>' + faits([[W.fDel, liv.txt], [T.aptsL, p.typologiesDisplay], [W.fH, p.floorsDisplay], [W.fU, p.unitsDisplay]]) +
      '<ol class="etapes">' + P.steps.map(function (s, i) { if (i === 3) s = [s[0], liv.txt, s[2]]; return '<li' + (s[2] === 'done' ? ' class="ok"' : s[2] === 'now' ? ' class="la"' : '') + '>' + s[0] + (s[1] ? '<span>' + esc(s[1]) + '</span>' : '') + '</li>'; }).join('') + '</ol></section>';
    h += atouts(T.benP, lignes(p.highlights).slice(0, 3), T.proj, [p.description, p.locationText].filter(Boolean), p.goodToKnow);
    var am = String(p.amenities || '').split(/\n+/).map(function (s) { return s.replace(/^[\s•\-–]+/, '').trim(); }).filter(Boolean);
    h += (am.length ? '<details class="pli"><summary>' + T.specs + '</summary><ul>' + am.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '') + '</section>';
    if (A.length) h += '<section class="wrap" id="appartements"><h2>' + T.apts + '</h2><div class="choix"></div><div class="grille" id="apts"></div><div class="plus"></div></section>';
    // Un dessin au trait par garantie, choisi d'après son titre (français, anglais, hébreu)
    var pictoG = function (t) {
      var d = /banc|bank|בנקאית/i.test(t) ? '<path d="M16 3.5l11 4v8c0 6.5-4.5 11-11 13-6.5-2-11-6.5-11-13v-8z"/><path d="M11 16l3.5 3.5L21 13"/>' :
        /index|הצמדה/i.test(t) ? '<rect x="6" y="14" width="20" height="14" rx="3"/><path d="M10.5 14v-4a5.5 5.5 0 0 1 11 0v4M16 19.5v3"/>' :
        /retard|late|delay|איחור/i.test(t) ? '<circle cx="16" cy="16" r="12"/><path d="M16 9v7l4.5 3"/>' :
        /apr[eè]s|after|warranty|לאחר|אחריות|בדק/i.test(t) ? '<circle cx="11" cy="11" r="6.5"/><path d="M15.7 15.7L27 27M22 22l3-3M25 25l2.5-2.5"/>' :
        '<path d="M5 28h22M8 28V9l9-5v24M17 12l7 3v13M12 12v.1M12 17v.1M12 22v.1M20.5 19v.1M20.5 23.5v.1"/>';
      return '<svg viewBox="0 0 32 32" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    };
    var court = String(p.guaranteesShort || '').split(/\n/), gs = [1, 2, 3, 4].map(function (k) { return [p['g' + k + 'Title'], P.noPrev(court[k - 1]), P.noPrev(p['g' + k + 'Text'])]; }).filter(function (g) { return g[0]; });
    if (gs.length) h += '<section class="bande wrap"><h2>' + T.guar + '</h2><div class="quatre court4 garanties">' + gs.map(function (g) { return '<div>' + pictoG(g[0]) + '<h3>' + esc(g[0]) + '</h3><p>' + esc(g[1] && g[1] !== g[0] ? g[1] : g[2]) + '</p></div>'; }).join('') + '</div><details class="pli"><summary>' + T.guarD + '</summary><div class="deuxcol">' +
      gs.filter(function (g) { return g[2]; }).map(function (g) { return '<p><b>' + esc(g[0]) + '.</b> ' + esc(g[2]) + '</p>'; }).join('') + '</div></details></section>';
    h += paiement(p, p0, P, liv) + quartier(T.hood, p.neighborhoodText, p.mapsUrl, 16) + demande() + '<p class="wrap savoir" style="padding-top:40px">' + T.legal + '</p>' + colle(T.fromS.replace(/[ -]$/, ''), min);
    page.innerHTML = h;
    photos($('.photos'), G);

    // Appartements types : les cases pilotent celles de projet-neuf.js (sélection gardée 30 jours, jointe au formulaire, mode envoi)
    var source = function (id) { return $$('.pick input[data-int]', P.root).concat($$('input[data-int]', P.root)).filter(function (x) { return x.getAttribute('data-int') === id; })[0]; };
    var pris = function (id) { var x = source(id); return !!x && x.checked; };
    var cocher = function (id, on) { var x = source(id); if (x && x.checked !== on) { x.checked = on; x.dispatchEvent(new Event('change', { bubbles: true })); } etat(); };
    var pour = $$('.typo.pk', P.root).map(function (c) { return c.getAttribute('data-id'); });
    var ordre = A.map(function (_, i) { return i; }).sort(function (a, b) { var x = pour.indexOf(A[a]._id), y = pour.indexOf(A[b]._id); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a - b; });
    var genres = []; R.forEach(function (r) { if (genres.indexOf(r.h) < 0) genres.push(r.h); });
    function coche(i) { return '<label class="coche"><input type="checkbox" data-i="' + i + '"' + (pris(A[i]._id) ? ' checked' : '') + '>' + (P.agence ? W.agAdd : T.int) + '</label>'; }
    // « 9e (dernier) » -> « 9e étage (dernier) », « 1 à 5 » -> « Étages 1 à 5 »
    function auNiveau(x) {
      if (!x || !/^\d/.test(x)) return x || '';
      var u = LG !== 'he' && !/^\S+\s*(,|–|-|à|et|to|and|&)/.test(x) && x.match(/^(\d+(?:er|e|st|nd|rd|th))(?=\s|$)(.*)$/), m = u || !/^[\d\s]+(?:er|e|st|nd|rd|th)?\s*(,|–|-|à|et|to|and|&|עד|ו)/.test(x);
      // « 6e et 7e » -> « 6e et 7e étages »
      if (LG !== 'he' && !m && /^\d+(er|e|st|nd|rd|th)\b/.test(x)) return x.replace(/^[^(]*[^(\s]/, function (y) { return y + (LG === 'fr' ? ' étages' : ' floors'); });
      return u ? u[1] + (LG === 'fr' ? ' étage' : ' floor') + u[2] : (m ? W.floor : W.floors) + ' ' + x;
    }
    function orient(x) { return String(x || '').replace(/\s*\/\s*/g, '-').replace(/^[A-ZÉ]/, function (c) { return c.toLowerCase(); }); }
    function ligne(i) { return [auNiveau(R[i].fl), orient(R[i].o), R[i].sea && (LG === 'he' ? R[i].sea : R[i].sea.toLowerCase())].filter(Boolean).join(', '); }
    function etage(i) {
      var us = P.unitsOf(A[i]), f = us.length > 1 && +us[0].floor !== +us[us.length - 1].floor ? P.floorsTxt(us) : R[i].fl, multi = us.length > 1 && +us[0].floor !== +us[us.length - 1].floor;
      return [multi ? W.floors + ' ' + f : auNiveau(f), orient(R[i].o), R[i].sea && R[i].sea.toLowerCase()];
    }
    function px(i) { var us = P.unitsOf(A[i]), n = us.reduce(function (m, u) { return u.price && (!m || u.price < m) ? u.price : m; }, 0) || A[i].priceFrom, de = us.length > 1 || /partir/i.test(A[i].priceTypeFr || ''); if (n && +A[i].priceBefore > n) return '<p class="px" data-ils="' + n + '"><small>' + (de ? T.preF : T.pre) + '</small>' + barre(A[i].priceBefore, n) + prix(n) + '</p>'; return n ? '<p class="px" data-ils="' + n + '">' + (de ? T.fromS : '') + prix(n) + '</p>' : ''; }
    function dessiner() {
      var tel = innerWidth < 721, L = ordre.filter(function (i) { return !genre || R[i].h === genre; }), max = tout || tel || genre ? 99 : 9; if (L.length === max + 1) max++;
      // Un appartement qui a une maquette 3D est toujours montré, jamais replié sous « Voir les autres »
      var V = L.filter(function (i, k) { return k < max || a3d(A[i]._id); });
      $('.choix').hidden = genres.length < 2;
      $('.choix').innerHTML = [''].concat(genres).map(function (g) { return '<button type="button" data-g="' + esc(g) + '" aria-pressed="' + (g === genre) + '">' + esc(g || T.all2) + ' (' + (g ? R.filter(function (r) { return r.h === g; }).length : A.length) + ')</button>'; }).join('');
      $('#apts').innerHTML = V.map(function (i) {
        var t = A[i], g = (t.gallery || []).filter(function (x) { return x && x.src; })[0], n = R[i].h + ', ' + R[i].s;
        return '<div class="apt"><button type="button" data-plan="' + i + '" aria-label="' + esc(T.planOf + n) + '">' + (t.plan || !g ? '<img src="' + esc(image(t.plan, 800, 500, true)) + '" alt="" loading="lazy">' : '<img class="plein" src="' + esc(image(g.src, 800, 500)) + '" alt="" loading="lazy">') + '</button>' +
          (pour.indexOf(t._id) >= 0 ? '<span class="pour">' + T.pick + '</span>' : '') + '<h3>' + esc(R[i].h) + '</h3><p>' + esc(R[i].s) + '</p><p>' + esc(ligne(i)) + '</p>' + px(i) + (a3d(t._id) ? '<p class="v3d">' + btn3d(t._id) + '</p>' : '') + '<div class="bas"><button type="button" class="link" data-plan="' + i + '">' + T.plan + '</button>' + coche(i) + '</div></div>';
      }).join('');
      $('#appartements .plus').innerHTML = L.length > V.length ? '<button type="button" class="btn line">' + T.others(L.length - V.length) + '</button>' : '';
      O.convertir();
    }
    function detail(i) {
      var t = A[i], G2 = [], g = (t.gallery || []).filter(function (x) { return x && x.src; });
      if (t.plan) G2.push('<img src="' + esc(image(t.plan, 1500, 1500, true)) + '" alt="' + esc(W.planOf + R[i].h) + '">');
      g.forEach(function (x) { if (x.kind === 'plan') G2.push('<img src="' + esc(image(x.src, 1500, 1500, true)) + '" alt="' + esc(x.alt || x.title || W.planOf + R[i].h) + '" loading="lazy">'); });
      json(t.videos).forEach(function (v) { G2.push('<video class="film" controls playsinline muted preload="none"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : '') + ' src="' + esc(v.src) + '"></video>'); });
      g.forEach(function (x) { if (x.kind !== 'plan') G2.push('<figure><img src="' + esc(image(x.src, 1400, 1100, true)) + '" alt="' + esc(x.alt || x.title || '') + '" loading="lazy"><figcaption>' + (x.kind === 'temoin' ? W.model : x.kind === 'photo' ? W.real : W.synth) + '</figcaption></figure>'); });
      ouvrir('<div class="fiche"><div class="plans">' + G2.join('') + '</div><div><h2>' + esc(R[i].h) + '</h2><p>' + esc(R[i].s) + '<br>' + esc(etage(i).filter(Boolean).join(', ')) + '</p>' + (R[i].nl ? '<p class="savoir" style="margin-top:4px">' + esc(R[i].nl) + '</p>' : '') +
        '<ul>' + String(t.parking || '').split(/\s*·\s*/).filter(Boolean).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + px(i).replace('class="px"', 'class="px grand"') + (a3d(t._id) ? btn3d(t._id) : '') + simu('typo=' + encodeURIComponent(t._id), 'btn', T.simA) + coche(i) + '<button type="button" class="link" data-envoi>' + T.shareA + '</button></div></div>');
      if (a3d(t._id)) $('[data-3d]', dlg).onclick = function () { dlg.close(); voir3d(t._id); };
      $('[data-envoi]', dlg).onclick = function () { partager(this, P.typeUrl(t._id)); };
    }
    function etat() {
      page.parentNode.querySelectorAll('[data-i]').forEach(function (x) { x.checked = pris(A[+x.getAttribute('data-i')]._id); });
      var L = A.map(function (t, i) { return pris(t._id) ? i : -1; }).filter(function (i) { return i >= 0; }), aut = $$('.pick .oth li', P.root);
      $('#sel').innerHTML = (L.length && !P.agence ? '<p style="margin-top:26px">' + T.sel + '</p><ul>' + L.map(function (i) { return '<li>' + esc(R[i].h + ', ' + R[i].s) + '</li>'; }).join('') + '</ul>' : '') +
        (aut.length ? '<p style="margin-top:26px">' + T.oth + '</p><ul>' + aut.map(function (li, k) { return '<li>' + esc(li.firstChild.textContent) + ' <button type="button" class="link" data-ote="' + k + '">' + T.rm + '</button></li>'; }).join('') + '</ul>' : '');
    }
    if (A.length) {
      dessiner(); etat();
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dessiner);
      $('.choix').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; genre = b.getAttribute('data-g'); dessiner(); $$('.choix button').forEach(function (x) { if (x.getAttribute('data-g') === genre) x.focus({ preventScroll: true }); }); $('#apts').scrollLeft = 0; };
      $('#apts').onclick = function (e) { var b = e.target.closest('[data-plan]'); if (b) detail(+b.getAttribute('data-plan')); else if ((b = e.target.closest('[data-3d]'))) voir3d(b.getAttribute('data-3d')); };
      $('#appartements .plus').onclick = function (e) { if (e.target.closest('button')) { tout = true; dessiner(); } };
      page.parentNode.addEventListener('change', function (e) { var i = e.target.getAttribute('data-i'); if (i !== null) cocher(A[+i]._id, e.target.checked); });
      $('#sel').onclick = function (e) { var b = e.target.closest('[data-ote]'), x = b && $$('.pick .oth [data-rm]', P.root)[+b.getAttribute('data-ote')]; if (x) { x.click(); etat(); } };
      if (pour.length) setTimeout(function () { $('#appartements').scrollIntoView(); }, 300);
    }
    // Après l'envoi, la sélection est effacée, comme sur l'ancienne page
    brancher({ nom: P.name, envoye: function () { A.forEach(function (t) { cocher(t._id, false); }); try { localStorage.removeItem('axiInterest'); } catch (e) {} window.axiInterest = ''; $('#sel').innerHTML = ''; } });
  }
  // ---------- Maquettes 3D ----------
  // Données et visionneuse : codes Wix « AXI3D … » (window.AXI3D, clé = _id de l'appartement type). Ces codes posent leur bouton
  // dans la page d'origine, masquée ici : la carte, la fenêtre de détail et la fiche revente doivent donc garder le leur.
  function a3d(id) { return !!(window.AXI3D && window.AXI3D[id]); }
  function btn3d(id) { return '<button type="button" class="b3d" data-3d="' + esc(id) + '"><span aria-hidden="true">⟲</span>' + T.d3 + '</button>'; }
  function voir3d(id) {
    var c = function () { return bouton3d(window.AXP.root.querySelector('.typo[data-id="' + id + '"]')); }, b = c();
    if (!b && window.AXI3DRUN) { window.AXI3DRUN(); b = c(); }
    if (b) b.click();
  }
  function bouton3d(r) { return r && Array.prototype.filter.call(r.querySelectorAll('button'), function (b) { return /360°/.test(b.textContent); })[0]; }
  // « BAT YAM · CENTRE, PROCHE MER » -> « Bat Yam, centre, proche mer » ; en anglais, chaque mot garde sa majuscule
  function lieu(s) {
    s = String(s || '').replace(/\s*·\s*/g, ', '); if (LG === 'he' || s !== s.toUpperCase()) return s;
    var maj = function (w) { return w.toLowerCase().replace(/(^|[\s\-’'(])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); }); };
    return maj(s).replace(/(\s)(De|Du|Des|La|Le|Les|Et|Sur|À|Of|The|And|To|In|Near|Pièces|Mer|Proche|Centre)(?=[\s,]|$)/g, function (m, a, b) { return a + (LG === 'en' && b === 'Centre' ? b : b.toLowerCase()); });
  }

  // ---------- Page d'une revente ----------
  function revente(it) {
    titre = it.title;
    var vu = {}, G = [{ src: it.mainImage }].concat(it.gallery || []).filter(function (g) { return g && g.src; }), films = json(it.videos), P = String(it.description || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean), al = '';
    (it.gallery || []).forEach(function (g) { if (!films.length && /^wix:video/.test((g && g.src) || '')) { var m = g.src.match(/^wix:video:\/\/v1\/([^\/]+)\//), q = g.src.match(/posterUri=([^&]+)/); films.push({ src: 'https://video.wixstatic.com/video/' + m[1] + '/720p/mp4/file.mp4', poster: q ? image('wix:image://v1/' + decodeURIComponent(q[1]) + '/', 1280, 1280, true) : '' }); } });
    // La photo principale ouvre le bandeau ; sa légende vient de la galerie. Légendes en français seulement dans le CMS.
    var leg = {}; (it.gallery || []).forEach(function (g) { if (g && media(g.src)) leg[media(g.src)] = g; });
    G = G.map(function (g) { var m = media(g.src); if (!m || vu[m]) return null; vu[m] = 1; var x = photo(leg[m] || g); if (LG !== 'fr') x.a = ''; return x; }).filter(Boolean);
    if (films[0]) G.splice(1, 0, { v: films[0], r: 0.5625, a: T.vid });
    if (slug in ALENTOURS && P.length > 1) {
      var n = ALENTOURS[slug], der = P[P.length - 1];
      if (!n) { al = der; P.pop(); } else { var ph = der.match(/[^.]+(?:\.(?!\s)[^.]*)*\.?\s*/g) || [der]; if (ph.length > n) { al = ph.slice(-n).join('').trim(); P[P.length - 1] = ph.slice(0, -n).join('').trim(); } }
    }
    // L'état répète souvent la typologie : on retire ce qui est déjà dit
    var ty = String(it.buildingType || ''), et = String(it.buildingCondition || ''), tete1 = ty.split(',')[0].trim();
    if (tete1 && et.indexOf(tete1) === 0) et = et.slice(tete1.length).replace(/^[\s,–-]+/, '');
    var mots = function (x) { return x.toLowerCase().split(/[^0-9a-zà-ÿ\u0590-\u05ff]+/).filter(Boolean); }, deja = mots(ty);
    if (mots(et).every(function (w) { return deja.indexOf(w) >= 0; })) et = '';
    et = et.charAt(0).toUpperCase() + et.slice(1);
    var eq = String(it.amenitiesDisplay || '').split(/\s*·\s*/).filter(Boolean).map(function (s, i) { return i && !/^([A-ZÀ-Ý]{2}|Mamad.*\()/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }).join(', ');
    var q = 'bien=' + encodeURIComponent(it._id), hood = String(it.neighborhood || ''), ville = String(it.city || ''), adr = String(it.address || '');
    var h = tete({ lieu: adr || (hood.indexOf(ville) >= 0 ? hood : hood + ' – ' + ville), sous: it.subtitle, avant: T.price, prix: it.price, prixTxt: it.priceDisplay, sim: q });
    h += '<section class="wrap"><h2>' + T.key + '</h2>' + faits([[T.area, it.areaDisplay], [T.rooms, it.rooms && String(it.rooms).replace('.', LG === 'fr' ? ',' : '.')], [T.floor, it.floor != null && T.fl(+it.floor)], [T.orient, it.orientation], [T.type, ty], [T.cond, et], [T.eq, eq, true]]) + '</section>';
    h += atouts(T.ben, lignes(it.highlights).slice(0, 3), T.pres, P, it.goodToKnow) + '</section>' + quartier(T.loc, al || hood, it.mapsUrl, 15);
    var loue = it.rented === true, y = String(it.yieldLongDisplay || '').replace(/[\u2066-\u2069]/g, ''), loyer = +it.monthlyRentMin, fin = '';
    if (loue && /^\d{4}-\d\d/.test(it.leaseEnd || '')) fin = new Date(+it.leaseEnd.slice(0, 4), it.leaseEnd.slice(5, 7) - 1, 1).toLocaleDateString({ fr: 'fr-FR', en: 'en-GB', he: 'he-IL' }[LG], { month: 'long', year: 'numeric' });
    var et2 = function (on, s) { return on ? '<b>' + s + '</b>' : '<span>' + s + '</span>'; };
    h += '<section class="wrap' + (loyer ? ' duo' : '') + '">' + (loyer ? '<div><div class="tl"><h2>' + (loue ? T.cur : T.est) + '</h2><span class="bail" role="img" aria-label="' + (loue ? T.aLet : T.aFree) + '">' + et2(!loue, T.free) + et2(loue, T.let) + '</span></div><dl><div><dt>' + (loue ? T.rentC : T.rentE) + '</dt><dd data-ils="' + loyer + '">' + prix(loyer) + '</dd></div>' +
      (/\d/.test(y) ? '<div><dt>' + (loue ? T.yC : T.yE) + '</dt><dd>' + (LG === 'fr' ? esc(y) + '\u00a0%' : '\u2066' + esc(y.replace(',', '.')) + '%\u2069') + '</dd></div>' : '') + (fin ? '<div><dt>' + T.end + '</dt><dd>' + esc(fin) + '</dd></div>' : '') + '</dl>' +
      (it.shortTermMention === true ? '<p>' + (loue ? T.stL : T.st) + '<button type="button" class="link" data-demande>' + T.stA + '</button></p>' : '') + simu(q, 'link', T.net) + '</div>' : '') +
      '<div><h2>' + T.buy + '</h2><p>' + T.buyP + '</p>' + simu(q, 'link', T.sim) + '</div></section>' + demande() + colle(T.price, it.price);
    page.innerHTML = h;
    photos($('.photos'), G);
    // Maquette 3D d'un bien : même bouton que sur la page d'origine
    var essais = 0, t3 = setInterval(function () {
      var b = bouton3d(document.getElementById('axh3d')); if (b || ++essais > 40) clearInterval(t3); if (!b) return;
      $('.tete .act').insertAdjacentHTML('afterbegin', btn3d('')); $('.tete .b3d').onclick = function () { b.click(); };
    }, 500);
    brancher({});
  }
  function lireRevente() {
    return O.jeton().then(function (t) {
      var b = { dataCollectionId: 'Properties', query: { filter: { _slug: { $eq: slug } }, paging: { limit: 1 } } }; if (LG !== 'fr') b.language = LG;
      return fetch(API + 'wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: t }, body: JSON.stringify(b) });
    }).then(function (r) { return r.json(); }).then(function (d) { return d.dataItems[0].data; });
  }

  fenetre();
  var pret = O.vue === 'projet' ? O.attendre(function () { return window.AXP; }, 20000).then(function () { if (window.AXP.absent) throw new Error('projet'); projet(window.AXP); }) : lireRevente().then(revente);
  return pret.then(function () { O.convertir(); });
};
