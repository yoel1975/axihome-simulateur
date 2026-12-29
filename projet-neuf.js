// AXIHOME : page projet neuf (/projets/<slug>) sur axihome.co.il.
// Chargé par le code personnalisé Wix « Page projet neuf » ; lit les collections Projets et AxihomeProjectTypologies.
(function () {
  var M = location.pathname.match(/^\/(?:(en|he)\/)?projets\/([^\/?#]+)/);
  var SLUG = window.__AXP_SLUG || (M && decodeURIComponent(M[2]));
  if (!SLUG || document.getElementById('axp')) return;
  var LANG = (M && M[1]) || 'fr';
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1';
  var API = 'https://www.wixapis.com';
  var SIM = 'https://simulateur.axihome.co.il/';
  // Mode « envoi » pour l'agence : ?envoi=1 l'active dans ce navigateur (gardé), ?envoi=0 le retire. Invisible pour les clients.
  var AG = false, ev;
  try {
    ev = (location.search.match(/[?&]envoi=([01])/) || [])[1];
    if (ev === '1') localStorage.setItem('axiAgent', '1'); else if (ev === '0') localStorage.removeItem('axiAgent');
    AG = localStorage.getItem('axiAgent') === '1';
  } catch (e) {}
  if (ev === '1') AG = true;
  // On retire ?envoi= de l'adresse affichée : une adresse recopiée depuis le navigateur ne doit jamais l'envoyer à un client
  if (ev) try {
    var cleanQ = location.search.replace(/([?&])envoi=[01](&|$)/, function (m, a, b) { return b ? a : ''; }).replace(/[?&]$/, '');
    history.replaceState(history.state, '', location.pathname + cleanQ + location.hash);
  } catch (e) {}

  // Textes fixes de la page dans les 3 langues (les textes du projet viennent du CMS, voir tr()).
  var TT = {
    fr: {
      synth: 'Image de synthèse, non contractuelle', allPh: function (n) { return 'Voir les ' + n + ' photos'; },
      from: 'Appartements à partir de', helpMsg: function (n) { return 'Je souhaite être accompagné(e) pour le projet ' + n + '.'; }, help: 'Être accompagné',
      simTop: 'Simuler mon financement',
      key: 'L\'essentiel du projet', fDel: 'Livraison', fH: 'Hauteur', fTy: 'Typologies', fU: 'Logements',
      steps: [['Permis', 'obtenu'], ['Construction', 'en cours'], ['Finitions', ''], ['Livraison', '']], inProg: 'en cours', stDone: ['obtenu', 'terminée', 'terminées'],
      proj: 'Le projet', ben: 'Les atouts du projet', rd: 'Lire la suite', rdL: 'Réduire', know: 'Bon à savoir :', presta: 'Prestations', guar: 'Garanties et sécurité',
      pay2: 'Conditions de paiement', pay: 'Conditions de paiement', payNote: 'Le calendrier de paiement est négociable avec le promoteur et peut être adapté à vos capacités financières.', rest: 'Solde financé', apts: 'Les appartements', all: 'Tous', allApts: 'Tous les appartements', nTypes: function (n) { return n + ' types'; }, dès: 'dès ', liv: '',
      plan: 'Plan', p3d: 'Images 3D', pho: 'Photos', real: 'Photo de l\'appartement, état actuel', model: 'Photo de l\'appartement témoin', planOf: 'Plan ', prev: 'Image précédente', next: 'Image suivante',
      type: 'Appartement type ', orient: ' · orientation ', rooms: 'Pièces', floor: 'Étage', floors: 'Étages', to: ' à ',
      area: 'Surface construite', ext: 'Extérieur', fromP: 'À partir de', priceL: 'Prix',
      noun: function (r) { return r ? String(r).replace('.', ',') + ' pièces' : 'appartement'; }, sim: function (n) { return 'Simuler le financement de ce ' + n; },
      lotsMsg: function (n, t, l) { return 'Merci de m\'envoyer plus d\'informations et les lots disponibles : ' + n + ', ' + t + (l ? ' (type ' + l + ')' : '') + '.'; },
      lots: 'Plus d\'infos', intC: 'Cet appartement m\'intéresse', intQ: 'Quels appartements vous intéressent\u00a0?', intOpt: 'facultatif, vous pouvez en cocher plusieurs', intOth: 'Déjà sélectionnés sur d\'autres projets :', intRm: 'Retirer', vid: 'En vidéo', more: function (n) { return n > 1 ? 'Voir les ' + n + ' autres appartements' : 'Voir l\'autre appartement'; },
      area2: 'Le quartier', mapT: 'Carte : emplacement du projet',
      legal: 'Images de synthèse non contractuelles. Surfaces construites. Prix et disponibilités indicatifs, à confirmer auprès d\'AXIHOME.',
      close: 'Fermer', prevS: 'Précédente', nextS: 'Suivante', call: 'Être rappelé', share: 'Partager', copy: 'Copier le lien', copied: 'Lien copié', shareT: 'Envoyer cet appartement', pk: 'Sélectionné pour vous', pkS: 'Pour vous', agAdd: 'Ajouter à l\'envoi', agN: function (n) { return n + (n > 1 ? ' appartements sélectionnés' : ' appartement sélectionné'); }, agMsg: function (p, n) { return 'Nous avons sélectionné pour vous ' + (n > 1 ? n + ' appartements types' : '1 appartement type') + ' dans le projet suivant :'; }, agCopy: 'Copier le message', agCopied: 'Message copié', agClr: 'Vider',
      short: function (n) { return (n / 1e6).toFixed(2).replace('.', ',') + ' M₪'; }, m2: ' m²',
      moreF: 'Autres étages disponibles', moreL: 'Plusieurs lots disponibles',
      fl: function (f) { return f === 0 ? 'RDC' : f < 0 ? 'Niveau ' + f : f === 1 ? '1er' : f + 'e'; },
      atFl: function (f) { return f === 0 ? 'rez-de-chaussée' : f < 0 ? 'niveau ' + f : (f === 1 ? '1er' : f + 'e') + ' étage'; },
      and: ' et ',
      // Cartes des appartements types : « Penthouse 4 pièces », « RDJ 3 pièces », puis « 64 m² + balcon 9 m² »
      head: function (r, k) { return (k.pent ? (k.mini ? 'Mini-penthouse ' : 'Penthouse ') + (k.dup ? 'duplex ' : '') : k.gard ? 'RDJ ' + (k.dup ? 'duplex ' : '') : k.dup ? 'Duplex ' : '') + r.replace('.', ',') + '\u00a0pièces'; },
      size: function (a, l, e) { return a + '\u00a0m²' + (e ? ' + ' + l.toLowerCase().replace(' + ', ' et ') + ' ' + e + '\u00a0m²' : ''); },
      pool: ' avec piscine', facing: 'Orientation', dir: null, nDir: function (n) { return n + ' orientations'; }, sea: 'Vue mer', seaS: 'Vue mer latérale',
      flo: function (s) { return s.replace(/^À partir du /, 'dès le ').replace(/^(Au|Du|Étage) (?=\d|selon)/, '').replace(/(\d+er?) étages?/g, '$1').replace(' avec jardin privatif', ''); }
    },
    en: {
      synth: 'Artist\'s impression, not contractual', allPh: function (n) { return 'See all ' + n + ' photos'; },
      from: 'Apartments from', helpMsg: function (n) { return 'I would like AXIHOME to assist me with the ' + n + ' project.'; }, help: 'Get personal guidance',
      simTop: 'Simulate my financing',
      key: 'Project at a glance', fDel: 'Delivery', fH: 'Height', fTy: 'Apartment types', fU: 'Homes',
      steps: [['Permit', 'granted'], ['Construction', 'in progress'], ['Finishing', ''], ['Delivery', '']], inProg: 'in progress', stDone: ['granted', 'completed', 'completed'],
      proj: 'The project', ben: 'Project highlights', rd: 'Read more', rdL: 'Show less', know: 'Good to know:', presta: 'Specifications', guar: 'Guarantees and security',
      pay2: 'Payment terms', pay: 'Payment terms', payNote: 'The payment schedule is negotiable with the developer and can be adapted to your financial capacity.', rest: 'Financed balance', apts: 'The apartments', all: 'All', allApts: 'All apartments', nTypes: function (n) { return n + ' types'; }, dès: 'from ', liv: '',
      plan: 'Plan', p3d: '3D images', pho: 'Photos', real: 'Photo of the apartment, current state', model: 'Photo of the model apartment', planOf: 'Floor plan, ', prev: 'Previous image', next: 'Next image',
      type: 'Apartment type ', orient: ' · facing ', rooms: 'Rooms (Israeli count)', floor: 'Floor', floors: 'Floors', to: ' to ',
      area: 'Built area', ext: 'Outdoor space', fromP: 'From', priceL: 'Price',
      noun: function (r) { return !r ? 'apartment' : r - 1 >= 1 ? (r - 1) + '-bedroom apartment' : 'studio'; }, sim: function (n) { return 'Simulate financing for this ' + n; },
      lotsMsg: function (n, t, l) { return 'Please send me more information and the available units: ' + n + ', ' + t + (l ? ' (type ' + l + ')' : '') + '.'; },
      lots: 'More info', intC: 'I\'m interested in this apartment', intQ: 'Which apartments are you interested in?', intOpt: 'optional, you can tick several', intOth: 'Already selected on other projects:', intRm: 'Remove', vid: 'Video', more: function (n) { return n > 1 ? 'See ' + n + ' more apartments' : 'See 1 more apartment'; },
      area2: 'The neighbourhood', mapT: 'Map: project location',
      legal: 'Artist\'s impressions, not contractual. Built areas. Prices and availability are indicative and must be confirmed with AXIHOME.',
      close: 'Close', prevS: 'Previous', nextS: 'Next', call: 'Call me back', share: 'Share', copy: 'Copy link', copied: 'Link copied', shareT: 'Send this apartment', pk: 'Selected for you', pkS: 'For you', agAdd: 'Add to the selection', agN: function (n) { return n + (n > 1 ? ' apartments selected' : ' apartment selected'); }, agMsg: function (p, n) { return 'We have selected ' + (n > 1 ? n + ' apartment types' : '1 apartment type') + ' for you in the following project:'; }, agCopy: 'Copy message', agCopied: 'Message copied', agClr: 'Clear',
      short: function (n) { return (n / 1e6).toFixed(2) + ' M₪'; }, m2: ' m²',
      moreF: 'Other floors available', moreL: 'More units available',
      fl: function (f) { if (f === 0) return 'Ground'; if (f < 0) return 'Level ' + f; var m = f % 100; return f + (m > 10 && m < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][f % 10] || 'th'); },
      atFl: function (f) { return f === 0 ? 'ground floor' : f < 0 ? 'level ' + f : this.fl(f) + ' floor'; },
      and: ' and ',
      head: function (r, k) {
        var n = r === '3/4' ? '2/3-bedroom ' : r % 1 ? r + '-room ' : r - 1 >= 1 ? (r - 1) + '-bedroom ' : 'Studio ';
        return n + (k.pent ? (k.dup ? 'duplex ' : '') + (k.mini ? 'mini-penthouse' : 'penthouse') : k.gard ? (k.dup ? 'garden duplex' : 'garden apartment') : k.dup ? 'duplex' : 'apartment');
      },
      size: function (a, l, e) { return a + '\u00a0m²' + (e ? ' + ' + e + '\u00a0m² ' + l.toLowerCase().replace(' + ', ' and ') : ''); },
      pool: ' with pool', facing: 'Facing', dir: { nord: 'north', sud: 'south', est: 'east', ouest: 'west' }, nDir: function (n) { return n + ' aspects'; }, sea: 'Sea view', seaS: 'Side sea view',
      flo: function (s) { return s.replace(/^From the /, 'from ').replace(/^Floor (?=on|sub|dep|acc)/i, '').replace(/^On the (?=\d)/i, '').replace(/(\d+(?:st|nd|rd|th)) floors?/g, '$1').replace(' with private garden', ''); }
    },
    he: {
      synth: 'הדמיה, אינה מחייבת', allPh: function (n) { return 'לכל ' + n + ' התמונות'; },
      from: 'דירות החל מ-', helpMsg: function (n) { return 'אשמח לליווי של AXIHOME בפרויקט ' + n + '.'; }, help: 'לליווי אישי',
      simTop: 'לסימולציית מימון',
      key: 'הפרויקט במבט אחד', fDel: 'מסירה', fH: 'גובה', fTy: 'סוגי דירות', fU: 'יחידות דיור',
      steps: [['היתר', 'התקבל'], ['בנייה', 'בביצוע'], ['גמרים', ''], ['מסירה', '']], inProg: 'בתהליך', stDone: ['התקבל', 'הסתיימה', 'הסתיימו'],
      proj: 'הפרויקט', ben: 'היתרונות של הפרויקט', rd: 'להמשך קריאה', rdL: 'הצגת פחות', know: 'כדאי לדעת:', presta: 'מפרט טכני', guar: 'ערבויות וביטחון',
      pay2: 'תנאי תשלום', pay: 'תנאי תשלום', payNote: 'פריסת התשלומים פתוחה למשא ומתן מול היזם, וניתן להתאים אותה ליכולות הכלכליות שלכם.', rest: 'יתרה במימון', apts: 'הדירות', all: 'הכול', allApts: 'כל הדירות', nTypes: function (n) { return n + ' סוגי דירות'; }, dès: 'החל מ־', liv: '',
      plan: 'תוכנית', p3d: 'הדמיות', pho: 'תמונות', real: 'צילום הדירה, מצב נוכחי', model: 'צילום הדירה לדוגמה', planOf: 'תוכנית ', prev: 'התמונה הקודמת', next: 'התמונה הבאה',
      type: 'דירה מסוג ', orient: ' · כיוונים: ', rooms: 'חדרים', floor: 'קומה', floors: 'קומות', to: ' עד ',
      area: 'שטח בנוי', ext: 'שטח חוץ', fromP: 'מחיר התחלתי', priceL: 'מחיר',
      noun: function (r) { return r ? 'דירת ' + r + ' חדרים' : 'דירה'; }, sim: function (n) { return 'סימולציית מימון ל' + n; },
      lotsMsg: function (n, t, l) { return 'אשמח לקבל פרטים נוספים ואת הדירות הפנויות: ' + n + ', ' + t + (l ? ' (סוג ' + l + ')' : '') + '.'; },
      lots: 'לפרטים נוספים', intC: 'הדירה הזו מעניינת אותי', intQ: 'אילו דירות מעניינות אתכם?', intOpt: 'לא חובה, אפשר לסמן כמה', intOth: 'דירות שסימנתם בפרויקטים אחרים:', intRm: 'הסרה', vid: 'וידאו', more: function (n) { return n > 1 ? 'לעוד ' + n + ' דירות' : 'לדירה נוספת'; },
      area2: 'השכונה', mapT: 'מפה: מיקום הפרויקט',
      legal: 'ההדמיות אינן מחייבות. השטחים הם שטחים בנויים. המחירים והזמינות להמחשה בלבד ויש לאשרם מול AXIHOME.',
      close: 'סגירה', prevS: 'הקודמת', nextS: 'הבאה', call: 'חזרו אליי', share: 'שיתוף', copy: 'העתקת קישור', copied: 'הקישור הועתק', shareT: 'שליחת הדירה הזו', pk: 'נבחרה עבורכם', pkS: 'בשבילכם', agAdd: 'הוספה לשליחה', agN: function (n) { return n > 1 ? n + ' דירות נבחרו' : 'דירה אחת נבחרה'; }, agMsg: function (p, n) { return 'בחרנו עבורכם ' + (n > 1 ? n + ' דירות' : 'דירה אחת') + ' בפרויקט הבא:'; }, agCopy: 'העתקת ההודעה', agCopied: 'ההודעה הועתקה', agClr: 'ניקוי',
      short: function (n) { return (n / 1e6).toFixed(2) + ' מיליון ₪'; }, m2: ' מ\"ר',
      moreF: 'קומות נוספות זמינות', moreL: 'דירות נוספות זמינות',
      fl: function (f) { return f === 0 ? 'קרקע' : String(f); },
      atFl: function (f) { return f === 0 ? 'קומת קרקע' : 'קומה ' + f; },
      and: ' ו-',
      head: function (r, k) { return (k.pent ? (k.mini ? 'מיני פנטהאוז ' : 'פנטהאוז ') + (k.dup ? 'דופלקס ' : '') : k.gard ? (k.dup ? 'דופלקס גן ' : 'דירת גן ') : k.dup ? 'דופלקס ' : '') + r + '\u00a0חדרים'; },
      size: function (a, l, e) { return a + '\u00a0מ"ר' + (e ? ' + ' + l + ' ' + e + '\u00a0מ"ר' : ''); },
      pool: ' עם בריכה', facing: 'כיוונים', dir: { nord: 'צפון', sud: 'דרום', est: 'מזרח', ouest: 'מערב' }, nDir: function (n) { return n === 2 ? 'שני כיווני אוויר' : n + ' כיווני אוויר'; }, sea: 'נוף לים', seaS: 'נוף צדדי לים',
      flo: function (s) { return s.replace(/^(החל )?מקומה (?=\d)/, 'החל מ-').replace(/^(קומה|קומות|בקומה) (?=\d|לפי)/, '').replace(' עם גינה פרטית', ''); }
    }
  };
  var T = TT[LANG];
  var RTL = LANG === 'he';
  // Traductions EN/HE : fichier i18n/<slug>.json de ce dépôt,
  // { "project": { "en": {champ: texte}, "he": {...} }, "typologies": { "<_id>": { "en": {...}, "he": {...} } } }.
  // Chaque champ traduit remplace le champ français ; "galleryTitles" remplace les légendes de la galerie, dans l'ordre.
  function tr(item, o) {
    if (LANG === 'fr' || !item || !o) return item;
    var out = {}; for (var k in item) out[k] = item[k];
    for (var f in o) if (f !== 'galleryTitles' && f !== 'videoTitles' && o[f] != null && o[f] !== '') out[f] = o[f];
    if (o.galleryTitles && out.gallery) out.gallery = out.gallery.map(function (g, i) {
      var t = o.galleryTitles[i]; if (!t || !g) return g;
      var c = {}; for (var k2 in g) c[k2] = g[k2]; c.title = t; c.alt = t; return c;
    });
    if (o.videoTitles) out.videoTitles = o.videoTitles;
    return out;
  }
  function loadI18n() {
    if (LANG === 'fr') return Promise.resolve(null);
    return fetch(SIM + 'i18n/' + encodeURIComponent(SLUG) + '.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  var css = [
    '#axp{--ink:#00050B;--txt:#4F4F4F;--teal:#087EA7;--bord:#9F200F;--sal:#FAAC9B;--card:#F0F4F8;--line:#DADFE5;font-family:oktah-round,Onest,Arial,sans-serif;color:var(--txt);font-size:16px;line-height:1.5;max-width:1240px;margin:0 auto;padding:0 40px 10px;box-sizing:border-box}',
    '#axp *{box-sizing:border-box;margin:0;padding:0}',
    '#axp h1,#axp h2,#axp h3{color:var(--ink);font-family:oktah-round,Arial,sans-serif;font-weight:700;letter-spacing:-.01em}',
    '#axp a{text-decoration:none}',
    '#axp img{display:block}',
    '#axp .hwrap{position:relative;margin-top:28px}',
    '#axp .hero{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:230px 230px;gap:12px}',
    '#axp .ph{position:relative;border-radius:18px;overflow:hidden;background:#E9EEF2;cursor:zoom-in}',
    '#axp .ph img{width:100%;height:100%;object-fit:cover}',
    '#axp .ph:first-child{grid-row:1/3}',
    '#axp .badge{position:absolute;top:16px;left:16px;background:#fff;color:var(--ink);font-size:13px;font-weight:600;padding:6px 14px;border-radius:20px}',
    '#axp .lbl{position:absolute;left:14px;bottom:12px;background:rgba(0,5,11,.62);color:#fff;font-size:12px;padding:4px 10px;border-radius:20px}',
    '#axp .all{position:absolute;right:14px;bottom:14px;background:#fff;color:var(--ink);font-size:13px;font-weight:600;padding:8px 16px;border-radius:20px;border:1px solid var(--line);cursor:pointer;font-family:inherit}',
    '#axp .hdots{display:none}',
    '#axp .head{display:grid;grid-template-columns:1fr 400px;gap:40px;margin-top:34px;align-items:start}',
    '#axp .city{font-size:13.8px;letter-spacing:.12em;text-transform:uppercase}',
    '#axp .head h1{font-size:36px;line-height:1.15;margin:6px 0 8px}',
    '#axp .sub{font-size:18px}',
    '#axp .from{margin-top:16px;font-size:15px}#axp .from b{display:block;font-size:32px;color:var(--ink);font-weight:700}',
    '#axp .pnote{font-size:14px;margin-top:4px}',
    '#axp .cta{border:1px solid var(--line);border-radius:22px;padding:26px;display:flex;flex-direction:column;gap:12px}',
    '#axp .btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:6px 18px;text-align:center;border-radius:30px;font-size:15px;font-weight:500;border:1.5px solid var(--bord);color:var(--bord);background:#fff;cursor:pointer;font-family:inherit;line-height:1.25}',
    '#axp .btn.full{background:var(--bord);color:#fff}',
    '#axp .btn.wa{border-color:#1F8F4E;color:#1F8F4E}',
    '#axp .share{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;padding-top:14px;border-top:1px solid var(--line);font-size:14px}',
    '#axp .share span{margin-inline-end:auto}',
    '#axp .share a,#axp .share button{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer;padding:0}',
    '#axp .share svg{width:18px;height:18px;fill:currentColor}',
    '#axp .share .ok{font-size:12.5px;color:#1F7A45}',
    '#axp .ag{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13.5px;color:var(--txt);cursor:pointer}#axp .ag input{width:18px;height:18px;margin:0;accent-color:var(--bord)}',
    '.axp-ag{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:10000;display:flex;align-items:center;gap:10px;background:#1E2329;color:#fff;border-radius:999px;padding:8px 10px 8px 18px;font-size:14px;font-weight:500;line-height:1.2;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:calc(100% - 24px)}',
    '.axp-ag[hidden]{display:none}.axp-ag a,.axp-ag button{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 14px;border-radius:999px;border:0;cursor:pointer;font-family:inherit;font-size:13.5px;font-weight:600;text-decoration:none;white-space:nowrap}',
    '.axp-ag .n{display:none;white-space:nowrap}@media (max-width:750px){.axp-ag .n{display:inline}}.axp-ag .w{background:#25D366;color:#fff}.axp-ag .c{background:#fff;color:#1E2329}.axp-ag .x{background:transparent;color:#C9CED4;padding:0 6px}',
    '@media (max-width:750px){.axp-ag{bottom:76px;padding-left:14px;gap:6px;font-size:13px}.axp-ag .l{display:none}.axp-ag a,.axp-ag button{padding:0 10px}}',
    '#axp .tshare{margin-top:14px;padding-top:12px;font-size:13.5px;color:var(--txt)}#axp .tshare a,#axp .tshare button{width:34px;height:34px}#axp .tshare svg{width:16px;height:16px}',
    '#axp section{margin-top:56px}',
    '#axp .vids{display:flex;flex-wrap:wrap;gap:20px}#axp .vids figure{margin:0;width:300px;max-width:100%}#axp .vids video{width:100%;aspect-ratio:9/16;background:#000;border-radius:16px;display:block;object-fit:cover}#axp .vids figcaption{font-size:14px;margin-top:8px;color:var(--txt)}',
    '#axp section>h2,#axp .two h2{font-size:32px;margin-bottom:6px}',
    '#axp .ul{display:flex;align-items:center;margin:4px 0 26px}#axp .ul i{display:block;width:70px;height:2px;background:var(--bord)}#axp .ul b{width:7px;height:7px;background:var(--bord)}',
    '#axp .box{border:1px solid var(--line);border-radius:24px;padding:36px 44px}',
    '#axp .facts{display:grid;grid-template-columns:repeat(2,1fr);column-gap:60px;row-gap:22px}',
    '#axp .f{display:grid;grid-template-columns:30px 190px 1fr;align-items:center;gap:12px}',
    '#axp .f svg{width:24px;height:24px;stroke:var(--teal);fill:none;stroke-width:1.6}',
    '#axp .f span{font-size:12.5px;letter-spacing:.06em;text-transform:uppercase}',
    '#axp .f strong{color:var(--ink);font-weight:500;font-size:17px}',
    '#axp .steps{display:flex;margin-top:30px}',
    '#axp .step{flex:1;text-align:center;font-size:13px;position:relative;padding-top:26px}',
    '#axp .step:before{content:"";position:absolute;top:10.5px;left:0;right:0;height:3px;background:var(--line)}',
    '#axp .step.done:before{background:var(--teal)}',
    '#axp .step:after{content:"";position:absolute;top:0;left:50%;margin-left:-12px;box-sizing:border-box;width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid var(--line)}',
    '#axp .step.done:after{background:var(--teal);border-color:var(--teal)}',
    '#axp .step.now:after{border-color:var(--teal);box-shadow:0 0 0 5px #D3EAF2}',
    '#axp .step b{display:block;color:var(--ink);font-weight:600;font-size:14px}',
    '#axp .two{display:grid;grid-template-columns:1.25fr 1fr;gap:56px}',
    '#axp .two p{font-size:17px;margin-bottom:14px}',
    '#axp .two p b{color:var(--ink)}',
    '#axp .ben{margin:4px 0 22px}#axp .ben h3{font-size:22px;line-height:1.3;margin-bottom:12px}',
    '#axp .ben ul{list-style:none;display:grid;gap:10px}#axp .ben li{position:relative;padding-inline-start:30px;font-size:20px;line-height:1.4;color:var(--ink)}',
    '#axp .ben li:before{content:"";position:absolute;inset-inline-start:3px;top:.42em;width:14px;height:7px;border:solid var(--teal);border-width:0 0 2.5px 2.5px;transform:rotate(-45deg)}',
    '#axp .two .desc p{font-size:16px;line-height:1.5}#axp .desc p:last-child{margin-bottom:0}#axp .desc:not(.open){max-height:4.5em;overflow:hidden}',
    '#axp .rd{background:none;border:0;padding:8px 0;font:600 16px/1.3 oktah-round,Arial,sans-serif;color:var(--teal);text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
    '#axp .rd:focus-visible{outline:3px solid var(--teal);outline-offset:2px}',
    '#axp .two .know{font-size:13.5px;margin:10px 0 0}',
    '#axp .acc summary{list-style:none;cursor:pointer}#axp .acc summary::-webkit-details-marker{display:none}',
    '#axp .acc .chev{display:none}',
    '#axp .presta{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:12px 20px}',
    '#axp .presta li{display:flex;gap:10px;align-items:flex-start;font-size:15.5px;color:var(--ink)}',
    '#axp .presta li:before{content:"";flex:none;width:9px;height:9px;margin-top:7px;background:var(--sal)}',
    '#axp .guar{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}',
    '#axp .g{background:var(--card);border-radius:20px;padding:22px}',
    '#axp .g h3{font-size:17px;margin:12px 0 6px;font-weight:700}',
    '#axp .g p{font-size:14px}#axp .g .sh{display:none}',
    '#axp .g .ic{width:40px;height:40px;border-radius:12px;background:#fff;display:grid;place-items:center}',
    '#axp .g .ic svg{width:22px;height:22px;stroke:var(--teal);fill:none;stroke-width:1.7}',
    '#axp .pay{display:grid;grid-template-columns:1fr 1fr;gap:16px}#axp .paynote{margin:16px 0 0;font-size:15px;opacity:.8}#axp .pay .g h3{margin-top:0}#axp .pay .g:only-child{grid-column:1/-1}',
    '#axp .sched{display:flex;height:46px;border-radius:14px;overflow:hidden;margin:18px 0 10px}',
    '#axp .sched div{display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden}',
    '#axp .chips{display:flex;gap:12px;margin-bottom:28px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}#axp .chips::-webkit-scrollbar{display:none}',
    '#axp .chip{flex:1 0 150px;min-width:150px;max-width:240px;border:1.5px solid var(--line);border-radius:16px;padding:14px 16px 13px;background:var(--card);cursor:pointer;font-family:inherit;text-align:start;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-start;transition:border-color .15s,background .15s,box-shadow .15s}',
    '#axp .chip .n{display:block;font-weight:700;font-size:18px;color:var(--ink);line-height:1.2}',
    '#axp .chip .s{display:block;font-size:14px;line-height:1.35;color:var(--txt);margin-top:5px}#axp .chip .s.x{font-size:13px;margin-top:2px}',
    '#axp .chip .p{display:block;white-space:nowrap;font-size:15px;font-weight:700;color:var(--bord);margin-top:3px}',
    '#axp .chip:hover{border-color:var(--bord);background:#fff}',
    '#axp .chip.on{border-color:var(--bord);background:#fff;box-shadow:0 6px 16px rgba(159,32,15,.13)}',
    '#axp .chip.on:after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--bord)}',
    '#axp .typo{display:grid;grid-template-columns:1.35fr 1fr;border:1px solid var(--line);border-radius:24px;overflow:hidden;margin-bottom:26px}',
    '#axp .typo[hidden]{display:none}',
    '#axp .car{position:relative;border-right:1px solid var(--line);padding:22px;min-width:0}',
    '#axp .stage{height:390px;border-radius:14px;border:1px solid var(--line);background:#fff;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}',
    '#axp .stage::-webkit-scrollbar{display:none}',
    '#axp .slide{flex:0 0 100%;height:100%;scroll-snap-align:start;position:relative}',
    '#axp .slide img{width:100%;height:100%;object-fit:cover}',
    '#axp .slide.plan img{object-fit:contain;padding:8px}',
    '#axp .slide .lbl{bottom:12px}',
    '#axp .slide.vid{background:#000}#axp .slide.vid video{width:100%;height:100%;object-fit:contain;display:block}',
    '#axp .thumbs button{position:relative}#axp .thumbs button b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;background:rgba(0,5,11,.35)}',
    '#axp .tabs{position:absolute;top:34px;left:34px;display:flex;background:#fff;border-radius:20px;border:1px solid var(--line);padding:3px;z-index:2}',
    '#axp .tabs button{font-size:13px;padding:5px 14px;border-radius:16px;border:0;background:none;cursor:pointer;font-family:inherit;color:var(--txt)}',
    '#axp .tabs button.on{background:var(--ink);color:#fff}',
    '#axp .arrow{position:absolute;top:197px;width:40px;height:40px;border-radius:50%;background:#fff;border:1px solid var(--line);display:grid;place-items:center;font-size:22px;color:var(--ink);z-index:2;cursor:pointer;line-height:1}',
    '#axp .arrow.l{left:34px}#axp .arrow.r{right:34px}',
    '#axp .count{position:absolute;right:34px;top:34px;background:rgba(0,5,11,.65);color:#fff;font-size:12px;padding:3px 10px;border-radius:12px;z-index:2}',
    '#axp .thumbs{display:flex;gap:8px;margin-top:12px}',
    '#axp .thumbs button{width:74px;height:52px;border-radius:8px;border:1px solid var(--line);overflow:hidden;background:#fff;cursor:pointer;padding:0}',
    '#axp .thumbs button.on{outline:2px solid var(--ink);outline-offset:1px}',
    '#axp .thumbs img{width:100%;height:100%;object-fit:cover}',
    '#axp .dots{display:none;justify-content:center;gap:6px;padding:10px 0 0}',
    '#axp .dots i{width:7px;height:7px;border-radius:50%;background:var(--line)}#axp .dots i.on{background:var(--ink)}',
    '#axp .det{padding:32px 34px;display:flex;flex-direction:column}',
    '#axp .ty{font-size:13px;letter-spacing:.1em;text-transform:uppercase}',
    '#axp .det h3{font-size:28px;margin:4px 0 4px}#axp .sz{font-size:18px;line-height:1.4;color:var(--ink);margin-bottom:18px}',
    '#axp .dl{display:flex;flex-wrap:wrap;gap:6px 22px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#axp .dl div{display:flex;align-items:baseline;gap:8px}',
    '#axp .dl span{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase}',
    '#axp .dl strong{color:var(--ink);font-size:16px;font-weight:500}',
    '#axp .price{margin:20px 0}#axp .price span{font-size:14px}#axp .price b{display:block;font-size:30px;color:var(--ink);font-weight:700;line-height:1.2}',
    '#axp .price s,#axp .from s{font-size:.7em;font-weight:400;opacity:.65}',
    '#axp .btns{display:flex;flex-direction:column;gap:10px;margin-top:auto}',
    '#axp .nl{align-self:flex-start;margin:8px 0 2px;padding:4px 12px;border-radius:999px;background:#E3F4EA;color:#1F7A45;font-size:13px;font-weight:700}',
    '#axp .more{text-align:center}',
    '#axp .chip.pk{background:#EAF5FA;border-color:var(--teal)}#axp .chip.pk:before{content:attr(data-pk);position:absolute;top:0;inset-inline-end:0;background:var(--teal);color:#fff;font-size:11px;font-weight:600;padding:3px 9px;border-end-start-radius:10px}#axp .chip.pk{padding-top:24px}',
    '#axp .typo.pk{border-color:var(--teal);box-shadow:0 0 0 2px var(--teal)}#axp .pkb{display:inline-block;align-self:flex-start;background:var(--teal);color:#fff;font-size:12.5px;font-weight:600;border-radius:999px;padding:4px 12px;margin-bottom:10px}',
    '#axp .more button{border:1.5px solid var(--ink);border-radius:30px;padding:11px 26px;color:var(--ink);font-size:15px;background:#fff;cursor:pointer;font-family:inherit}',
    '#axp .map{height:360px;border-radius:24px;overflow:hidden;background:#E9EEF2}',
    '#axp .map iframe{width:100%;height:100%;border:0}',
    '#axp .qtxt{margin-top:14px;font-size:15.5px}',
    '#axp .contact{background:var(--card);border-radius:24px;padding:36px 44px;margin-bottom:24px}',
    '#axp .contact h2{font-size:30px;margin-bottom:8px}',
    '#axp .legalnote{font-size:12.5px;margin:40px 0 30px;color:#6B7280}',
    '#axp .int{display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:11px 14px;border:1.5px solid var(--line);border-radius:14px;cursor:pointer;color:var(--ink);font-size:15px;font-weight:500}',
    '#axp .int:has(input:checked),#axp .pick .o:has(input:checked){border-color:var(--teal);background:#EAF5FA}',
    '#axp .int input,#axp .pick input{width:20px;height:20px;margin:0;flex:0 0 20px;accent-color:var(--teal);cursor:pointer}',
    '#axp .int:focus-within,#axp .pick .o:focus-within{outline:2px solid var(--teal);outline-offset:2px}',
    '#axp .pick{border:0;background:var(--card);border-radius:22px;padding:24px 28px;margin:0 0 30px}',
    '#axp .pick legend{float:left;width:100%;color:var(--ink);font-size:20px;font-weight:700;margin-bottom:14px}',
    '#axp .pick legend span{font-size:14px;font-weight:400;color:var(--txt)}',
    '#axp .pick .opts{clear:both;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}',
    '#axp .pick .o{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:10px 14px;cursor:pointer}',
    '#axp .pick .o b{display:block;color:var(--ink);font-size:17px;font-weight:700;line-height:1.25}',
    '#axp .pick .o small{display:block;font-size:13.5px;line-height:1.35;margin-top:2px}#axp .pick .o .p{display:block;font-style:normal;font-size:15px;font-weight:700;color:var(--bord);margin-top:2px}',
    '#axp[dir=rtl] .pick legend{float:right}',
    '#axp .pick .oth{margin-top:16px}#axp .pick .oth p{font-size:14px;margin-bottom:8px;color:var(--ink)}',
    '#axp .pick .oth ul{list-style:none;display:flex;flex-wrap:wrap;gap:8px}',
    '#axp .pick .oth li{display:flex;align-items:center;gap:6px;background:#EAF5FA;border:1.5px solid var(--teal);border-radius:999px;padding:5px 6px 5px 14px;font-size:14px;color:var(--ink)}',
    '#axp[dir=rtl] .pick .oth li{padding:5px 14px 5px 6px}',
    '#axp .pick .oth button{border:0;background:#fff;border-radius:50%;width:26px;height:26px;font-size:16px;line-height:1;cursor:pointer;color:var(--ink);font-family:inherit}',
    '#axp .pick .oth button:focus-visible{outline:2px solid var(--teal)}',
    '@media (max-width:750px){#axp .pick{padding:18px 16px;margin:0 -4px 24px}#axp .pick legend{font-size:18px}#axp .pick .opts{grid-template-columns:1fr 1fr;gap:8px}#axp .pick .o{padding:9px 10px;gap:8px;align-items:flex-start}#axp .pick .o b{font-size:16px}#axp .pick .o small{font-size:13px}#axp .pick input{margin-top:1px}}',
    '#axp-lb{position:fixed;inset:0;background:rgba(0,5,11,.92);z-index:100000;display:flex;align-items:center;justify-content:center}',
    '#axp-lb img{max-width:92vw;max-height:84vh;object-fit:contain;border-radius:8px}',
    '#axp-lb button{position:absolute;background:#fff;border:0;border-radius:50%;width:44px;height:44px;font-size:22px;cursor:pointer;color:#00050B}',
    '#axp-lb .x{top:18px;right:18px}#axp-lb .p{left:18px;top:50%}#axp-lb .n{right:18px;top:50%}',
    '#axp-lb .c{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font:14px oktah-round,Arial,sans-serif}',
    '.axp-mbar{display:none}',
    // Hébreu (de droite à gauche). Les bandeaux d'images défilent en LTR pour garder le même calcul de position.
    '#axp[dir=rtl] .hero,#axp[dir=rtl] .stage,#axp[dir=rtl] .thumbs,#axp[dir=rtl] .dots,#axp[dir=rtl] .hdots{direction:ltr}',
    '#axp[dir=rtl] .ph,#axp[dir=rtl] .slide{direction:rtl}',
    '#axp[dir=rtl] .badge{left:auto;right:16px}#axp[dir=rtl] .lbl{left:auto;right:14px}#axp[dir=rtl] .all{right:auto;left:14px}',
    '#axp[dir=rtl] .city,#axp[dir=rtl] .f span,#axp[dir=rtl] .ty,#axp[dir=rtl] .dl span{letter-spacing:0}',
    '#axp[dir=rtl] .car{border-right:0;border-left:1px solid var(--line)}',
    '#axp[dir=rtl] .tabs{left:auto;right:34px}#axp[dir=rtl] .count{right:auto;left:34px}',
    '#axp[dir=rtl] .sched{direction:rtl}',
    // Ordinateur : les cartes des types passent à la ligne (pas de défilement horizontal caché) ; mobile : glissé au doigt inchangé.
    '@media (min-width:751px){#axp .chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));overflow:visible;padding-bottom:0}#axp .chip{min-width:0;max-width:none}}',
    '@media (max-width:750px){',
    ' #axp{padding:0 16px 10px}',
    ' #axp .hwrap{margin:0 -16px}',
    ' #axp .hero{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:0;height:260px;scrollbar-width:none}',
    ' #axp .hero::-webkit-scrollbar{display:none}',
    ' #axp .ph{flex:0 0 100%;scroll-snap-align:start;border-radius:0;height:260px}',
    ' #axp .hero .lbl{bottom:34px}#axp .all{display:none}',
    ' #axp .hdots{display:flex;position:absolute;left:0;right:0;bottom:12px;justify-content:center;gap:6px;z-index:3}',
    ' #axp .hdots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.55)}#axp .hdots i.on{background:#fff}',
    ' #axp .head{grid-template-columns:1fr;gap:20px;margin-top:22px}',
    ' #axp .head h1{font-size:28px}#axp .sub{font-size:16px}#axp .from b{font-size:27px}',
    ' #axp .cta{border:0;padding:0}#axp .cta .btn:not(.full){display:none}',
    ' #axp section{margin-top:40px}#axp section>h2,#axp .two h2{font-size:25px}',
    ' #axp .box{padding:22px 18px;border-radius:18px}',
    ' #axp .facts{grid-template-columns:1fr 1fr;column-gap:14px;row-gap:18px}',
    ' #axp .f{grid-template-columns:22px 1fr;gap:4px 8px;align-items:start;align-content:start}',
    ' #axp .f svg{width:20px;height:20px;grid-row:1/3}#axp .f span{font-size:10.5px}#axp .f strong{font-size:14.5px}',
    // Chronologie sur téléphone : points aux tiers de la ligne, étapes 1 et 3 au-dessus, 2 et 4 en dessous (pas de chevauchement)
    ' #axp .steps{display:grid;grid-template-columns:repeat(6,1fr);margin-top:26px}',
    ' #axp .step{line-height:1.35}#axp .step:nth-child(odd){grid-row:1;align-self:end;padding:0 0 20px}#axp .step:nth-child(even){grid-row:2;align-self:start;padding:20px 0 0}',
    ' #axp .step:nth-child(1){grid-column:1/4;text-align:start}#axp .step:nth-child(2){grid-column:1/5}#axp .step:nth-child(3){grid-column:3/7}#axp .step:nth-child(4){grid-column:4/7;text-align:end;padding-inline-start:12px}',
    ' #axp .step:before{left:auto;right:auto;inset-inline-start:50%;width:50%}#axp .step:nth-child(1):before{inset-inline-start:0;width:66.67%}#axp .step:nth-child(4):before{display:none}',
    ' #axp .step:nth-child(odd):before{top:auto;bottom:-1.5px}#axp .step:nth-child(even):before{top:-1.5px}',
    ' #axp .step:after{left:auto;margin:0;inset-inline-start:calc(50% - 12px)}#axp .step:nth-child(1):after{inset-inline-start:0}#axp .step:nth-child(4):after{inset-inline-start:auto;inset-inline-end:0}',
    ' #axp .step:nth-child(odd):after{top:auto;bottom:-12px}#axp .step:nth-child(even):after{top:-12px}',
    ' #axp .two{grid-template-columns:1fr;gap:20px}#axp .two p{font-size:15.5px}#axp .ben li{font-size:17px}#axp .ben h3{font-size:20px}',
    ' #axp .acc{border:1px solid var(--line);border-radius:18px;padding:16px 18px}',
    ' #axp .acc summary{display:flex;justify-content:space-between;align-items:center}',
    ' #axp .acc summary h2{font-size:21px;margin:0}',
    ' #axp .acc .chev{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--ink);color:var(--ink);font-size:20px;line-height:1}',
    ' #axp .acc[open] .chev{transform:rotate(45deg)}',
    ' #axp .acc .ul{display:none}#axp .acc .presta{margin-top:14px}',
    ' #axp .presta{grid-template-columns:1fr}',
    ' #axp .guar{grid-template-columns:1fr 1fr;gap:8px}',
    ' #axp .g{padding:12px;border-radius:14px}',
    ' #axp .guar .g{display:grid;grid-template-columns:28px 1fr;column-gap:10px;align-items:center;align-content:center}',
    ' #axp .guar .ic{width:28px;height:28px;border-radius:8px;grid-row:1/3}#axp .guar .ic svg{width:16px;height:16px}',
    ' #axp .guar h3{grid-column:2;margin:0;font-size:13.5px;line-height:1.2}',
    ' #axp .guar p{display:none}#axp .guar .sh{display:block;grid-column:2;font-size:12px;line-height:1.3}',
    ' #axp .pay{grid-template-columns:1fr}#axp .pay .g{padding:18px}',
    ' #axp .chips{margin-right:-16px;gap:10px}#axp .chip{flex:0 0 168px;padding:12px 14px}#axp[dir=rtl] .chip .p{font-size:13.5px}',
    ' #axp .typo{grid-template-columns:1fr;border-radius:18px}',
    ' #axp .car{border-right:0;border-bottom:1px solid var(--line);padding:0}',
    ' #axp .stage{height:250px;border-radius:0;border:0}',
    ' #axp .tabs{top:12px;left:12px}#axp .arrow,#axp .thumbs{display:none}#axp .count{right:12px;top:12px}',
    ' #axp .dots{display:flex;padding:10px 0}',
    ' #axp .det{padding:20px 18px}#axp .det h3{font-size:23px}#axp .price b{font-size:25px}',
    ' #axp .map{height:240px;border-radius:18px}',
    ' #axp .contact{padding:24px 18px}#axp .contact h2{font-size:24px}',
    ' .axp-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #DADFE5;padding:10px 16px;gap:10px;z-index:9999}',
    ' .axp-mbar a{flex:1;display:flex;align-items:center;justify-content:center;height:44px;border-radius:30px;font:500 14px oktah-round,Arial,sans-serif;text-decoration:none}',
    ' .axp-mbar .wa{border:1.5px solid #1F8F4E;color:#1F8F4E;background:#fff}.axp-mbar .full{background:#9F200F;color:#fff}',
    ' body.axp-on{padding-bottom:64px}',
    ' #axp[dir=rtl] .car{border-left:0}',
    ' #axp[dir=rtl] .tabs{right:12px;left:auto}#axp[dir=rtl] .count{left:12px;right:auto}',
    ' #axp[dir=rtl] .chips{margin-right:0;margin-left:-16px}',
    '}'
  ].join('\n');

  var ICON = {
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    bld: '<rect x="5" y="2" width="14" height="20"/><path d="M9 6h2M13 6h2M9 10h2M13 10h2M9 14h2M13 14h2M10 22v-4h4v4"/>',
    typ: '<path d="M4 4h16v16H4z"/><path d="M4 12h8V4"/>',
    home: '<path d="M3 21V9l9-6 9 6v12z"/><path d="M9 21v-6h6v6"/>',
    wave: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M8 12l3 3 5-6"/>',
    doc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
  };
  // Icônes de partage (formes simplifiées, remplies)
  var SHI = {
    wa: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3z"/>',
    fb: '<path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7l.3-3z"/>',
    li: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
    ln: '<path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-2.1 2.1-1.4-1.4 2.1-2.1a1 1 0 1 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 1 1-4.2-4.2l2.1-2.1 1.4 1.4-2.1 2.1a1 1 0 1 0 1.4 1.4l3.5-3.5a1 1 0 0 1 1.4 0z"/>'
  };
  function shi(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + SHI[k] + '</svg>'; }
  // Lien direct vers un appartement type : ?type=<8 premiers caractères de l'identifiant> (stable, indépendant de la langue)
  // Identifiant aléatoire (UUID) : ses 8 premiers caractères suffisent. Identifiant lisible (« promenade-by18-a ») : on le garde entier,
  // car les types d'un même projet commencent tous pareil.
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-/i;
  function typeKey(id) { id = String(id || ''); return UUID.test(id) ? id.replace(/-/g, '').slice(0, 8) : id; }
  function typeUrl(id) { return location.origin + location.pathname + '?type=' + typeKey(id); }
  function typeShare(title, id) {
    var url = typeUrl(id), txt = encodeURIComponent(title + ' | AXIHOME\n' + url);
    return '<div class="share tshare" data-url="' + esc(url) + '" data-title="' + esc(title) + '"><span>' + T.shareT + '</span>' +
      '<a href="https://wa.me/?text=' + txt + '" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">' + shi('wa') + '</a>' +
      '<button type="button" class="cp" aria-label="' + T.copy + '" title="' + T.copy + '">' + shi('ln') + '</button></div>';
  }
  // Bloc « Partager » : adresse propre de la page (sans paramètres) et nom du projet seulement, jamais d'adresse exacte.
  function shareRow(title) {
    var url = location.origin + location.pathname, u = encodeURIComponent(url);
    var txt = encodeURIComponent(title + ' | AXIHOME\n' + url);
    return '<div class="share" data-url="' + esc(url) + '" data-title="' + esc(title) + '"><span>' + T.share + '</span>' +
      '<a href="https://wa.me/?text=' + txt + '" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp">' + shi('wa') + '</a>' +
      '<a href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook">' + shi('fb') + '</a>' +
      '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">' + shi('li') + '</a>' +
      '<button type="button" class="cp" aria-label="' + T.copy + '" title="' + T.copy + '">' + shi('ln') + '</button></div>';
  }
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(src, w, h, mode) {
    var m = String(src || '').match(/^wix:image:\/\/v1\/([^\/]+)\/([^#]*)/);
    if (!m) return src || '';
    return 'https://static.wixstatic.com/media/' + m[1] + '/v1/' + (mode || 'fill') + '/w_' + w + ',h_' + h + ',al_c,q_85,enc_auto/' + (m[2] || 'image.jpg');
  }
  function price(n) { return '\u2066' + Math.round(n).toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-US').replace(/[\u00a0\u202f ]/g, '\u00a0') + '\u00a0₪\u2069'; }
  function short(n) { return T.short(n); }
  // Lots disponibles d'un appartement type (champ CMS « units » : [{lot, floor, price, area?, ext?, orient?}]).
  function unitsOf(t) {
    return (Array.isArray(t.units) ? t.units : []).filter(function (u) { return u && u.floor != null && !isNaN(+u.floor); })
      .slice().sort(function (a, b) { return (+a.floor - +b.floor) || ((a.price || 0) - (b.price || 0)); });
  }
  // « 2e à 5e » dès 3 étages, « 1er et 2e » pour deux (pas de liste détaillée : Yoel 08/12)
  function floorsTxt(us) {
    var f = []; us.forEach(function (u) { if (f.indexOf(+u.floor) < 0) f.push(+u.floor); });
    f.sort(function (a, b) { return a - b; });
    if (f.length === 1) return T.fl(f[0]);
    if (f.length > 2) return T.fl(f[0]) + T.to + T.fl(f[f.length - 1]);
    return T.fl(f[0]) + T.and + T.fl(f[1]);
  }
  // Traduit « Fin 2029 (prévision) », « Mi-2028 », « Janvier 2029 (prévision, environ 3 ans) », « Décembre 2027 (phase 2) »…
  // Retire les mentions « prévision / prévue / estimated / expected / משוער / צפוי » collées aux dates de livraison (demande Yoel 09/12/2026).
  function noPrev(s) {
    return String(s == null ? '' : s).replace(/\s*\((?=[^()]*(?:pr[ée]vision|estimat|forecast|expected|צפי|משוער|הערכ))[^()]*\)/gi, '')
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
  function lc1(s) { s = String(s || ''); return LANG === 'fr' ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function uline() { return '<div class="ul"><i></i><b></b></div>'; }

  function q(token, coll, filter, sort) {
    var body = { dataCollectionId: coll, query: { filter: filter, paging: { limit: 50 } } };
    if (sort) body.query.sort = sort;
    // Projets et Typologies ne sont pas multilingues : une requête avec « language » échoue (WDE0161)
    return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': token }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { return (j.dataItems || []).map(function (i) { return i.data; }); });
  }

  // Résumé d'un appartement type, le même sur toutes les cartes : titre court, surfaces, étage, orientation, vue mer.
  // La nature (penthouse, duplex, rez-de-jardin, piscine, vue mer) se lit dans les textes français du CMS, quelle que soit la langue.
  function num(n) { var x = String(Math.round(n * 10) / 10); return LANG === 'fr' ? x.replace('.', ',') : x; }
  function orientOf(t) {
    if (t.orientation) return t.orientation;
    // Pas de champ « orientation » : phrase explicite du descriptif (« Orientation sud-est », « 3 expositions : nord, est et ouest »)
    var sg = String(t.parkingFr || '').split(/\s*·\s*/).filter(function (x) { return /^((\d|deux|double|triple|quatre) )?(orientation|exposition)s?\b|^en façade, double exposition|^côté (nord|sud|est|ouest)$/i.test(x); })[0];
    if (!sg) return '';
    var d = []; (sg.toLowerCase().match(/(nord|sud)-(est|ouest)|nord|sud|ouest|est/g) || []).forEach(function (x) { if (d.indexOf(x) < 0) d.push(x); });
    if (!d.length) { var n = /quatre|^4/i.test(sg) ? 4 : /triple|^3/i.test(sg) ? 3 : /double|deux|^2/i.test(sg) ? 2 : 0; return n ? T.nDir(n) : ''; }
    var o = d.map(function (x) { return T.dir ? x.split('-').map(function (y) { return T.dir[y]; }).join('-') : x; }).join(', ');
    return o.charAt(0).toUpperCase() + o.slice(1);
  }
  function summary(t) {
    var tf = String(t.titleFr || t.title || ''), pk = String(t.parkingFr || ''), xf = String(t.extFr || ''), ff = String(t.floorsFr || '');
    var k = { pent: /penthouse/i.test(tf), mini: /mini-penthouse/i.test(tf), dup: /duplex/i.test(tf), gard: /jardin/i.test(xf) };
    var r = (tf.match(/(\d\/\d) pièces/) || [])[1] || String(t.rooms || '');
    var pool = !/piscine/i.test(xf) && (pk + ' · ' + tf).split(' · ').some(function (x) { return /piscine/i.test(x) && !/préparation|prévu/i.test(x); });
    var lbl = String(t.exteriorLabel || T.ext).replace(/\s*\([^)]*\)/g, '').trim();
    var o = orientOf(t), of = String(t.orientFr || ''), all = tf + ' · ' + pk;
    var sea = /\bmer\b/i.test(of) ? '' : /vue mer latérale/i.test(all) ? T.seaS : /vue mer(?! selon)|face mer|vue panoramique sur la mer/i.test(all) ? T.sea : '';
    // Étage : « À partir du 1er étage · autres étages disponibles » -> « dès le 1er » + pastille ; le prix selon l'étage est déjà dit par « à partir de »
    var fs = String(t.floorsDisplay || '').split(/\s*·\s*/), sf = ff.split(/\s*·\s*/)[1] || '', top = /dernier étage/i.test(sf);
    return {
      h: r ? T.head(r, k) : t.title,
      s: t.interiorAreaMin ? T.size(num(t.interiorAreaMin), lbl, t.exteriorAreaMin ? num(t.exteriorAreaMin) : '') + (pool && t.exteriorAreaMin ? T.pool : '') : '',
      f: fs[0], fl: T.flo(fs[0]) + (top && fs[1] ? ' (' + fs[1] + ')' : ''),
      nl: !sf || top || /^prix|consulter/i.test(sf) ? '' : /autres étages/i.test(sf) ? T.moreF : fs[1] ? fs[1].charAt(0).toUpperCase() + fs[1].slice(1) : '',
      o: o, sea: sea, x: ''
    };
  }
  // Deux types au même résumé dans un projet : une ligne de plus sur leurs cartes, l'étage s'il les distingue, sinon l'orientation
  function summaries(typos) {
    var L = typos.map(summary);
    L.forEach(function (a) {
      var same = L.filter(function (b) { return b.h === a.h && b.s === a.s; }); if (same.length < 2) return;
      var uniq = function (p) { return a[p] && same.filter(function (b) { return b[p] === a[p]; }).length === 1; };
      a.x = uniq('f') ? a.f : uniq('o') ? a.o : '';
    });
    return L;
  }

  // Échéancier : « 15 %, 25 % tous les 4 mois, 10 % » -> 15 / 25 / 25 / 25 / 10
  function sched(text) {
    var n = (String(text).match(/(\d+)\s?%/g) || []).map(function (x) { return parseInt(x, 10); });
    if (!n.length) return '';
    var sum = n.reduce(function (a, b) { return a + b; }, 0);
    if (n.length === 3 && sum < 100 && (100 - n[0] - n[2]) % n[1] === 0) {
      var k = (100 - n[0] - n[2]) / n[1], mid = [];
      for (var i = 0; i < k; i++) mid.push(n[1]);
      n = [n[0]].concat(mid, [n[2]]);
    } else if (sum < 100) n.push(-(100 - sum));
    var col = ['var(--ink)', 'var(--teal)', '#2E97BC', '#5BB0CE', '#7FC2DA', 'var(--sal)'];
    return '<div class="sched">' + n.map(function (v, i) {
      var rest = v < 0, w = Math.abs(v), last = i === n.length - 1 && !rest && n.length > 2;
      var bg = rest ? 'var(--teal)' : (last ? 'var(--sal)' : col[Math.min(i, 4)]);
      return '<div style="width:' + w + '%;background:' + bg + (last ? ';color:var(--ink)' : '') + '">' + (rest ? T.rest : w + ' %') + '</div>';
    }).join('') + '</div>';
  }

  // Avancement du projet : [étape, précision, « done » / « now » / vide]
  function stepsOf(p) {
    var cur = /livr/i.test(p.status || '') ? 3 : /finition/i.test(p.status || '') ? 2 : /constr/i.test(p.status || '') ? 1 : 0;
    var permitOk = cur > 0 || /obtenu/i.test(p.status || '');
    return T.steps.map(function (s, i) {
      var st = i === 0 ? (permitOk ? 'done' : 'now') : i < cur ? 'done' : i === cur ? 'now' : '';
      var lb = i === 3 ? lc1(delivTr(p.deliveryDisplay, LANG)) : st === 'done' ? T.stDone[i] : st === 'now' ? T.inProg : '';
      return [s[0], lb, st];
    });
  }

  function render(p, typos, wa) {
    var gal = (p.gallery || []).filter(function (g) { return g && g.src; });
    if (!gal.length && p.image) gal = [{ src: p.image, title: p.title }];
    var heroN = Math.min(gal.length, 3);
    var waHref = wa || '#axp-contact';
    var steps = stepsOf(p);
    var amen = String(p.amenities || '').split(/\n+/).map(function (s) { return s.replace(/^[\s•\-–]+/, '').trim(); }).filter(Boolean);
    var shorts = String(p.guaranteesShort || '').split(/\n/);
    var gIcons = ['shield', 'wave', 'doc', 'user'];
    var name = String(p.title || '').split(' — ')[0];
    var SM = summaries(typos);

    var h = '';
    h += '<div class="hwrap"><div class="hero">';
    for (var i = 0; i < heroN; i++) {
      h += '<div class="ph" data-lb="' + i + '"><img src="' + esc(img(gal[i].src, i ? 640 : 1300, i ? 460 : 940)) + '" alt="' + esc(gal[i].alt || gal[i].title || name) + '"' + (i ? ' loading="lazy"' : '') + '>';
      if (i === 0 && p.badge) h += '<span class="badge">' + esc(noPrev(p.badge)) + '</span>';
      if (i === 0) h += '<span class="lbl">' + T.synth + '</span><button type="button" class="all" data-lb="0">' + T.allPh(gal.length) + '</button>';
      h += '</div>';
    }
    h += '</div><div class="hdots">' + gal.slice(0, heroN).map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div></div>';

    // Prévente : prix catalogue barré (champ « priceBefore ») à côté du prix de prévente
    var lowB = typos.reduce(function (m, t) { return t.priceFrom && (!m || t.priceFrom < m.priceFrom) ? t : m; }, null);
    if (lowB && !(+lowB.priceBefore > lowB.priceFrom)) lowB = null;
    h += '<div class="head"><div>';
    if (p.cityLine) h += '<div class="city">' + esc(p.cityLine) + '</div>';
    h += '<h1>' + esc(p.title) + '</h1>';
    if (p.subtitle) h += '<div class="sub">' + esc(noPrev(p.subtitle)) + '</div>';
    if (p.priceFromDisplay) h += '<div class="from">' + T.from + '<b dir="ltr">' + (lowB ? '<s>' + price(lowB.priceBefore) + '</s> ' : '') + esc(p.priceFromDisplay) + '</b></div>';
    if (p.priceNote) h += '<div class="pnote">' + esc(p.priceNote) + '</div>';
    h += '</div><div class="cta">';
    h += '<a class="btn" href="#axp-contact" data-msg="' + esc(T.helpMsg(name)) + '">' + T.help + '</a>';
    h += '<a class="btn wa" href="' + esc(waHref) + '" target="_blank" rel="noopener">WhatsApp</a>';
    // Simulateur ouvert sur l'appartement type le moins cher (celui du « à partir de ») ; sans prix connu, simulateur général
    var low = typos.reduce(function (m, t) { return t.priceFrom && (!m || t.priceFrom < m.priceFrom) ? t : m; }, null);
    h += '<a class="btn full" href="' + SIM + '?' + (low ? 'typo=' + encodeURIComponent(low._id) + '&' : '') + 'lang=' + LANG + '">' + T.simTop + '</a>';
    h += shareRow(String(p.title || name));
    h += '</div></div>';

    h += '<section><div class="box"><h2 style="font-size:30px">' + T.key + '</h2>' + uline() + '<div class="facts">';
    [['cal', T.fDel, delivTr(p.deliveryDisplay, LANG)], ['bld', T.fH, p.floorsDisplay], ['typ', T.fTy, p.typologiesDisplay], ['home', T.fU, p.unitsDisplay]]
      .forEach(function (f) { if (f[2]) h += '<div class="f">' + svg(f[0]) + '<span>' + f[1] + '</span><strong>' + esc(f[2]) + '</strong></div>'; });
    h += '</div><div class="steps">' + steps.map(function (s, i) {
      return '<div class="step' + (s[2] ? ' ' + s[2] : '') + '"><b>' + s[0] + '</b>' + esc(s[1]) + '</div>';
    }).join('') + '</div></div></section>';

    h += '<section><div class="two"><div><h2>' + T.proj + '</h2>' + uline();
    // Atouts d'abord (champ « highlights », un par ligne, 3 au plus), puis le descriptif replié sur 3 lignes (texte entier gardé
    // dans la page). « L'avis d'AXIHOME » (champ opinion) n'est plus affiché ; ses réserves sont dans « goodToKnow ».
    var ben = String(p.highlights || '').split(/\s*(?:•|\n)\s*/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 3);
    if (ben.length) h += '<div class="ben"><h3>' + T.ben + '</h3><ul>' + ben.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>';
    var desc = [p.description, p.locationText].filter(Boolean);
    if (desc.length) h += '<div class="desc" id="axp-desc">' + desc.map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</div><button type="button" class="rd" aria-controls="axp-desc" aria-expanded="false">' + T.rd + '</button>';
    if (p.goodToKnow) h += '<p class="know"><b>' + T.know + '</b> ' + esc(p.goodToKnow) + '</p>';
    h += '</div>';
    if (amen.length) h += '<details class="acc"' + (innerWidth > 750 ? ' open' : '') + '><summary><h2>' + T.presta + '</h2><span class="chev">+</span></summary>' + uline() + '<ul class="presta">' + amen.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></details>';
    h += '</div></section>';

    var vids = p.videos; if (typeof vids === 'string') { try { vids = JSON.parse(vids); } catch (e) { vids = []; } }
    vids = (vids || []).filter(function (v) { return v && v.src; });
    if (vids.length) {
      h += '<section><h2>' + T.vid + '</h2>' + uline() + '<div class="vids">' + vids.map(function (v, i) {
        var t = (p.videoTitles || [])[i] || v.title || '';
        return '<figure><video controls playsinline preload="none"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : '') + ' src="' + esc(v.src) + '"></video>' + (t ? '<figcaption>' + esc(t) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div></section>';
    }

    var gs = [1, 2, 3, 4].map(function (k, i) { return { t: p['g' + k + 'Title'], d: noPrev(p['g' + k + 'Text']), s: noPrev(shorts[i]), ic: gIcons[i] }; }).filter(function (g) { return g.t; });
    if (gs.length) {
      h += '<section><h2>' + T.guar + '</h2>' + uline() + '<div class="guar">' + gs.map(function (g) {
        return '<div class="g"><div class="ic">' + svg(g.ic) + '</div><h3>' + esc(g.t) + '</h3>' + (g.s ? '<small class="sh">' + esc(g.s) + '</small>' : '') + '<p>' + esc(g.d) + '</p></div>';
      }).join('') + '</div></section>';
    }

    // Règle (Yoel, 23/12/2026) : une deuxième carte seulement s'il y a une deuxième formule de paiement, reconnue à son
    // échéancier en pourcentage (« 20 % à la signature… »). Garanties, TVA, indexation et parking sont dits ailleurs dans la page.
    var pays = [[p.pay1Title, p.pay1Text]];
    if (/(^|\D)[1-9]\d?\s*%/.test(p.pay2Text || '')) pays.push([p.pay2Title, p.pay2Text]);
    pays = pays.filter(function (x) { return x[0]; });
    if (pays.length) {
      h += '<section><h2>' + (pays.length > 1 ? T.pay2 : T.pay) + '</h2>' + uline() + '<div class="pay">';
      pays.forEach(function (x) { h += '<div class="g"><h3>' + esc(x[0]) + '</h3>' + sched(x[1]) + '<p>' + esc(x[1]) + '</p></div>'; });
      h += '</div><p class="paynote">' + T.payNote + '</p></section>';
    }

    if (typos.length) {
      h += '<section id="axp-typos"><h2>' + T.apts + '</h2>' + uline();
      var minP = Math.min.apply(null, typos.map(function (t) { return t.priceFrom || Infinity; }));
      var chip = function (f, on, n, s, pr, t, x) {
        return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-f="' + esc(f) + '"' + (t ? ' data-r="' + esc(t.rooms || '') + '" data-a="' + esc(t.interiorAreaMin || '') + '"' : '') + (pr ? ' data-p="' + esc(pr) + '"' : '') + '><span class="n">' + n + '</span>' +
          (s ? '<span class="s">' + s + '</span>' : '') + (x ? '<span class="s x">' + esc(x) + '</span>' : '') + (pr ? '<span class="p">' + T.dès + short(pr) + '</span>' : '') + '</button>';
      };
      h += '<div class="chips">' + chip('all', true, T.allApts, T.nTypes(typos.length), isFinite(minP) ? minP : 0) + typos.map(function (t, i) {
        return chip(t._id, false, esc(SM[i].h), esc(SM[i].s), t.priceFrom, t, SM[i].x);
      }).join('') + '</div>';
      typos.forEach(function (t, n) {
        var slides = [];
        // Galerie de l'appartement type : élément { kind: "plan" } = plan supplémentaire (toit, niveau 2),
        // { kind: "photo" } = photo réelle de l'appartement (étiquette « état actuel »), { kind: "temoin" } = photo de l'appartement témoin, sinon image de synthèse.
        // Champ « videos » [{src, poster, title}] : vidéos de l'appartement, après les plans.
        if (t.plan) slides.push({ src: t.plan, plan: true, alt: T.planOf + t.title });
        var tg = (t.gallery || []).filter(function (g) { return g && g.src; });
        tg.forEach(function (g) { if (g.kind === 'plan') slides.push({ src: g.src, plan: true, alt: g.alt || g.title || '' }); });
        var tv = t.videos; if (typeof tv === 'string') { try { tv = JSON.parse(tv); } catch (e) { tv = []; } }
        (tv || []).forEach(function (v, i) { if (v && v.src) slides.push({ video: v.src, poster: v.poster || '', alt: (t.videoTitles || [])[i] || v.title || '' }); });
        tg.forEach(function (g) { if (g.kind !== 'plan') slides.push({ src: g.src, photo: g.kind === 'photo' || g.kind === 'temoin', temoin: g.kind === 'temoin', alt: g.alt || g.title || '' }); });
        var nPlans = slides.filter(function (s) { return s.plan; }).length;
        var realP = slides.some(function (s) { return s.photo || s.video; });
        var us = unitsOf(t), many = us.length > 1, manyF = many && +us[0].floor !== +us[us.length - 1].floor;
        // Plusieurs étages dans la liste : on les affiche ; sinon on garde le texte du CMS (« 14e et 15e (duplex) », « 9e (dernier étage) »)
        var sm = SM[n];
        var floors = manyF ? floorsTxt(us) : (sm.fl || (t.floorMin === t.floorMax ? String(t.floorMin) : t.floorMin + T.to + t.floorMax));
        var multi = manyF || t.floorMin !== t.floorMax;
        var more = multi ? T.moreF : sm.nl ? sm.nl : (many || +t.unitsAvailable > 1 ? T.moreL : '');
        var hasPlan = !!t.plan, has3d = slides.length > nPlans;
        var noun = T.noun(t.rooms);
        h += '<div class="typo" data-id="' + esc(t._id) + '" data-t="' + esc(t.title) + '"' + (n > 2 ? ' hidden data-more="1"' : '') + '><div class="car">';
        if (hasPlan && has3d) h += '<div class="tabs"><button type="button" class="on" data-go="0">' + T.plan + '</button><button type="button" data-go="' + nPlans + '">' + (realP ? T.pho : T.p3d) + '</button></div>';
        h += '<div class="stage">' + slides.map(function (s) {
          if (s.video) return '<div class="slide vid"><video controls playsinline muted preload="none"' + (s.poster ? ' poster="' + esc(s.poster) + '"' : '') + ' src="' + esc(s.video) + '" aria-label="' + esc(s.alt) + '"></video></div>';
          return '<div class="slide' + (s.plan ? ' plan' : '') + '"><img src="' + esc(img(s.src, s.plan ? 900 : 1000, s.plan ? 900 : 760, s.plan ? 'fit' : 'fill')) + '" alt="' + esc(s.alt) + '" loading="lazy">' + (s.plan ? '' : '<span class="lbl">' + (s.temoin ? T.model : s.photo ? T.real : T.synth) + '</span>') + '</div>';
        }).join('') + '</div>';
        if (slides.length > 1) {
          h += '<button type="button" class="arrow l" aria-label="' + T.prev + '">‹</button><button type="button" class="arrow r" aria-label="' + T.next + '">›</button><div class="count">1 / ' + slides.length + '</div>';
          h += '<div class="thumbs">' + slides.map(function (s, i) { return '<button type="button"' + (i ? '' : ' class="on"') + ' data-go="' + i + '">' + (s.video ? (s.poster ? '<img src="' + esc(s.poster) + '" alt="" loading="lazy">' : '') + '<b>▶</b>' : '<img src="' + esc(img(s.src, 160, 112, 'fill')) + '" alt="" loading="lazy">') + '</button>'; }).join('') + '</div>';
          h += '<div class="dots">' + slides.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>';
        }
        h += '</div><div class="det">';
        h += '<div class="ty">' + (t.typeLetter ? T.type + esc(t.typeLetter) : RTL ? 'סוג דירה' : T.type) + '</div>';
        if (more) h += '<div class="nl">' + more + '</div>';
        h += '<h3>' + esc(sm.h) + '</h3>' + (sm.s ? '<div class="sz">' + esc(sm.s) + '</div>' : '') + '<div class="dl">';
        h += '<div><span>' + (multi ? T.floors : T.floor) + '</span><strong>' + esc(floors) + '</strong></div>';
        if (sm.o) h += '<div><span>' + T.facing + '</span><strong>' + esc(sm.o) + '</strong></div>';
        if (sm.sea) h += '<div><strong>' + sm.sea + '</strong></div>';
        h += '</div>';
        var pMin = many ? us.reduce(function (m, u) { return u.price && (!m || u.price < m.price) ? u : m; }, null) : null;
        var pFrom = pMin ? pMin.price : t.priceFrom;
        if (pFrom) h += '<div class="price"><span>' + (many || /partir/i.test(t.priceTypeFr || t.priceType || '') ? T.fromP : T.priceL) + (pMin && manyF ? ' (' + T.atFl(+pMin.floor) + ')' : '') + '</span><b>' + (+t.priceBefore > pFrom ? '<s>' + price(+t.priceBefore) + '</s> ' : '') + price(pFrom) + '</b></div>';
        h += '<label class="int"><input type="checkbox" data-int="' + esc(t._id) + '"><span>' + T.intC + '</span></label>';
        h += '<div class="btns"><a class="btn full" href="' + SIM + '?typo=' + encodeURIComponent(t._id) + '&lang=' + LANG + '">' + esc(T.sim(noun)) + '</a>';
        h += '<a class="btn" href="#axp-contact" data-int-id="' + esc(t._id) + '" data-msg="' + esc(T.lotsMsg(name, t.title, t.typeLetter || '')) + '">' + T.lots + '</a></div>';
        h += typeShare(name + ' · ' + t.title, t._id);
        h += '</div></div>';
      });
      h += '<div class="more"' + (typos.length > 3 ? '' : ' hidden') + '><button type="button">' + T.more(typos.length - 3) + '</button></div>';
      h += '</section>';
    }

    var mq = String(p.mapsUrl || '').match(/[?&]query=([^&]+)/);
    if (mq || p.neighborhoodText) {
      h += '<section><h2>' + T.area2 + '</h2>' + uline();
      if (mq) h += '<div class="map"><iframe src="https://maps.google.com/maps?q=' + mq[1] + '&hl=' + LANG + '&z=16&output=embed" title="' + T.mapT + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>';
      if (p.neighborhoodText) h += '<p class="qtxt">' + esc(p.neighborhoodText) + '</p>';
      h += '</section>';
    }

    h += '<p class="legalnote" id="axp-contact">' + T.legal + '</p>';
    // Choix des appartements types : juste au-dessus du formulaire natif, facultatif.
    // La sélection part dans le champ caché « Page » du formulaire (code personnalisé du site, window.axiInterest).
    if (typos.length) {
      h += '<fieldset class="pick" id="axp-pick"><legend>' + T.intQ + ' <span>(' + T.intOpt + ')</span></legend><div class="opts">' + typos.map(function (t, i) {
        var m = SM[i];
        return '<label class="o"><input type="checkbox" data-int="' + esc(t._id) + '" data-fr="' + esc((t.typeLetter ? 'Type ' + t.typeLetter + ' – ' : '') + (t.titleFr || t.title)) + '" data-loc="' + esc(t.title) + '"><span' + (t.priceFrom ? ' data-p="' + esc(t.priceFrom) + '"' : '') + '><b>' + esc(m.h) + '</b>' + (m.s ? '<small>' + esc(m.s) + '</small>' : '') + (m.x ? '<small>' + esc(m.x) + '</small>' : '') +
          (t.priceFrom ? '<em class="p">' + T.dès + short(t.priceFrom) + '</em>' : '') + '</span></label>';
      }).join('') + '</div><div class="oth" hidden><p>' + T.intOth + '</p><ul></ul></div></fieldset>';
    }
    return { html: h, gal: gal };
  }

  function wire(root, gal) {
    // Descriptif replié : « Lire la suite » / « Réduire » ; pas de bouton si le texte tient déjà en 3 lignes
    var dsc = root.querySelector('.desc'), rd = root.querySelector('.rd');
    if (dsc && rd) {
      rd.addEventListener('click', function () {
        var o = dsc.classList.toggle('open');
        rd.textContent = o ? T.rdL : T.rd; rd.setAttribute('aria-expanded', o);
        if (!o && dsc.getBoundingClientRect().top < 0) dsc.scrollIntoView({ block: 'center' });
      });
      var fit = function () { if (!dsc.classList.contains('open') && dsc.clientHeight) rd.hidden = dsc.scrollHeight <= dsc.clientHeight + 4; };
      fit(); setTimeout(fit, 1500); window.addEventListener('resize', fit);
    }
    // Galerie du haut : points sur mobile et visionneuse
    var hero = root.querySelector('.hero'), hd = root.querySelectorAll('.hdots i');
    if (hero) hero.addEventListener('scroll', function () {
      var k = Math.round(hero.scrollLeft / hero.clientWidth);
      hd.forEach(function (d, i) { d.className = i === k ? 'on' : ''; });
    }, { passive: true });
    root.querySelectorAll('[data-lb]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.stopPropagation(); lightbox(gal, +el.getAttribute('data-lb')); });
    });
    // Carrousel de chaque appartement type
    root.querySelectorAll('.typo').forEach(function (c) {
      var st = c.querySelector('.stage'), n = st.children.length;
      var go = function (k) { k = Math.max(0, Math.min(n - 1, k)); st.scrollTo({ left: k * st.clientWidth, behavior: 'smooth' }); };
      var cur = function () { return Math.round(st.scrollLeft / Math.max(1, st.clientWidth)); };
      var sync = function () {
        var k = cur();
        var cnt = c.querySelector('.count'); if (cnt) cnt.textContent = (k + 1) + ' / ' + n;
        c.querySelectorAll('.thumbs button').forEach(function (b, i) { b.className = i === k ? 'on' : ''; });
        c.querySelectorAll('.dots i').forEach(function (b, i) { b.className = i === k ? 'on' : ''; });
        var tb = c.querySelectorAll('.tabs button'); if (tb.length) { var np = +tb[1].getAttribute('data-go') || 1; tb[0].className = k < np ? 'on' : ''; tb[1].className = k >= np ? 'on' : ''; }
      };
      st.addEventListener('scroll', function () { clearTimeout(st._t); st._t = setTimeout(sync, 60); }, { passive: true });
      c.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-go')); }); });
      var l = c.querySelector('.arrow.l'), r = c.querySelector('.arrow.r');
      if (l) l.addEventListener('click', function () { go(cur() - 1); });
      if (r) r.addEventListener('click', function () { go(cur() + 1); });
    });
    // Filtres par type et bouton « voir les autres »
    var chips = root.querySelectorAll('.chip'), more = root.querySelector('.more');
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        var f = ch.getAttribute('data-f');
        chips.forEach(function (x) { x.classList.toggle('on', x === ch); });
        root.querySelectorAll('.typo').forEach(function (c) {
          c.hidden = f === 'all' ? (c.hasAttribute('data-more') && !root._all) : c.getAttribute('data-id') !== f;
        });
        if (more) more.hidden = f !== 'all' || !!root._all || !root.querySelector('.typo[data-more]');
      });
    });
    // Le bouton compte les fiches vraiment masquées : le script des plans 3D (code personnalisé Wix) affiche
    // d'office les penthouses en retirant leur « data-more », parfois après coup.
    var countMore = function () {
      var n = root.querySelectorAll('.typo[data-more]').length;
      if (n) more.querySelector('button').textContent = T.more(n); else more.hidden = true;
    };
    if (more) {
      countMore();
      new MutationObserver(countMore).observe(root, { attributes: true, subtree: true, attributeFilter: ['data-more'] });
    }
    if (more) more.querySelector('button').addEventListener('click', function () {
      root._all = true; more.hidden = true;
      root.querySelectorAll('.typo[data-more]').forEach(function (c) { c.hidden = false; });
    });
    // Partage : « Copier le lien » ouvre le partage du téléphone quand il existe, sinon copie l'adresse
    root.querySelectorAll('.share .cp').forEach(function (cp) { cp.addEventListener('click', function () {
      var box = cp.parentNode, url = box.getAttribute('data-url'), title = box.getAttribute('data-title');
      var done = function () {
        var ok = box.querySelector('.ok') || box.appendChild(document.createElement('em'));
        ok.className = 'ok'; ok.textContent = T.copied;
        setTimeout(function () { if (ok.parentNode) ok.parentNode.removeChild(ok); }, 2500);
      };
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: title + ' | AXIHOME', url: url }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {});

    }); });
    // Appartements qui intéressent le visiteur : cases synchronisées (carte <-> bloc au-dessus du formulaire)
    // La sélection est gardée dans le navigateur (30 jours) pour suivre le visiteur d'un projet à l'autre,
    // et vidée après l'envoi du formulaire. Clé : identifiant de la typologie (unique sur tous les projets).
    var KEY = 'axiInterest', DAYS30 = 2592000000;
    var load = function () {
      try {
        var o = JSON.parse(localStorage.getItem(KEY) || '{}');
        var now = Date.now(), out = {};
        for (var k in o) if (o[k] && now - (o[k].t || 0) < DAYS30) out[k] = o[k];
        return out;
      } catch (e) { return {}; }
    };
    var save = function (o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
    var pFr = root.getAttribute('data-pfr') || '', pLoc = root.getAttribute('data-ploc') || '';
    // Lien du projet sans langue ni https (le champ caché garde l'URL complète de la page d'envoi à part)
    var pUrl = 'axihome.co.il' + location.pathname.replace(/^\/(en|he)(?=\/)/, '');
    var mine = {};
    root.querySelectorAll('.pick input[data-int]').forEach(function (x) { mine[x.getAttribute('data-int')] = x; });
    var refresh = function () {
      var st = load(), groups = {}, order = [], others = [];
      for (var k in st) {
        var it = st[k];
        var g = it.p + (it.u ? ' (' + it.u + ')' : '');
        if (!groups[g]) { groups[g] = []; order.push(g); }
        groups[g].push(it.l);
        if (!mine[k]) others.push({ id: k, d: it.d || (it.p + ' – ' + it.l) });
      }
      window.axiInterest = order.length ? 'Appartements : ' + order.map(function (p) { return p + ' : ' + groups[p].join(', '); }).join(' ; ') : '';
      var oth = root.querySelector('.pick .oth');
      if (oth) {
        oth.hidden = !others.length;
        oth.querySelector('ul').innerHTML = others.map(function (o) {
          return '<li>' + esc(o.d) + '<button type="button" data-rm="' + esc(o.id) + '" aria-label="' + esc(T.intRm + ' : ' + o.d) + '">×</button></li>';
        }).join('');
      }
    };
    var setInt = function (id, on) {
      root.querySelectorAll('input[data-int]').forEach(function (x) { if (x.getAttribute('data-int') === id) x.checked = on; });
      var st = load(), x = mine[id];
      if (on && x) st[id] = { p: pFr, u: pUrl, l: x.getAttribute('data-fr'), d: pLoc + ' – ' + x.getAttribute('data-loc'), t: Date.now() };
      else delete st[id];
      // Mode envoi (agence) : les cases servent à préparer l'envoi, rien n'est gardé dans le navigateur
      if (!AG) save(st);
      refresh();
    };
    // État au chargement : cases déjà cochées lors d'une visite précédente
    if (!AG) (function () { var st = load(); for (var k in mine) if (st[k]) root.querySelectorAll('input[data-int]').forEach(function (x) { if (x.getAttribute('data-int') === k) x.checked = true; }); save(st); refresh(); })();
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-rm]');
      if (!b) return;
      var st = load(); delete st[b.getAttribute('data-rm')]; save(st); refresh();
    });
    // Après un envoi réussi (Wix vide ou remplace le formulaire), la sélection est effacée.
    document.addEventListener('submit', function (e) {
      var f = e.target; if (!f || !f.closest || !f.closest('main')) return;
      var nameI = f.querySelector('input[type=text], input:not([type])'), n = 0;
      var chk = setInterval(function () {
        n++;
        if (!f.isConnected || (nameI && !nameI.value)) {
          clearInterval(chk); save({});
          root.querySelectorAll('input[data-int]').forEach(function (x) { x.checked = false; });
          refresh();
        } else if (n > 40) clearInterval(chk);
      }, 500);
    }, true);
    root.addEventListener('change', function (e) {
      var x = e.target; if (x && x.hasAttribute && x.hasAttribute('data-int')) setInt(x.getAttribute('data-int'), x.checked);
    });
    // Lien direct ?type=… : un ou plusieurs appartements types (?type=k1,k2), affichés seuls, puis défilement jusqu'à eux
    // Paramètres : ?type=<clé>[,<clé>] (identifiant du type) et ?apt=4p108[k6600][,5p121] (pièces + surface + prix en milliers facultatif, depuis le tableau interne).
    var qp = function (n) { var m = location.search.match(new RegExp('[?&]' + n + '=([^&#]+)')); return m ? decodeURIComponent(m[1]).split(',').slice(0, 20) : []; };
    var want = qp('type').map(function (k) { return k.trim().toLowerCase(); }).filter(Boolean);
    var apts = qp('apt').map(function (k) { var m = k.trim().toLowerCase().replace(/,/g, '.').match(/^(\d+(?:\.\d)?)p(\d+(?:\.\d+)?)(?:k(\d+))?/); return m && { r: +m[1], a: +m[2], k: m[3] ? +m[3] * 1000 : 0 }; }).filter(Boolean);
    var tchips = [].filter.call(chips, function (c) { return c.getAttribute('data-f') !== 'all'; });
    var hits = tchips.filter(function (c) {
      var f = c.getAttribute('data-f'), fl = f.toLowerCase(), k = typeKey(f).toLowerCase();
      return want.some(function (w) { return w === fl || w === k; });
    });
    // ?apt : même nombre de pièces et surface à 1,5 m² près ; sinon le type du même nombre de pièces à la surface la plus proche (10 % max)
    apts.forEach(function (q) {
      var same = tchips.filter(function (c) { return +c.getAttribute('data-r') === q.r; });
      var near = same.filter(function (c) { return Math.abs(+c.getAttribute('data-a') - q.a) <= 1.5; });
      if (!near.length && same.length) {
        var best = same.reduce(function (m, c) { return Math.abs(+c.getAttribute('data-a') - q.a) < Math.abs(+m.getAttribute('data-a') - q.a) ? c : m; });
        if (Math.abs(+best.getAttribute('data-a') - q.a) <= q.a * 0.1) near = [best];
      }
      // Plusieurs types de même taille : le prix (k = milliers de ₪) départage
      if (near.length > 1 && q.k) {
        var gap = function (c) { return Math.abs((+c.getAttribute('data-p') || 0) - q.k); };
        var g0 = Math.min.apply(null, near.map(gap));
        near = near.filter(function (c) { return gap(c) === g0; });
      }
      near.forEach(function (c) { if (hits.indexOf(c) < 0) hits.push(c); });
    });
    // Types sélectionnés : pastilles colorées « Pour vous » placées en premier, leurs fiches affichées en tête,
    // les autres restent affichées ensuite.
    if (hits.length) {
      var ids = hits.map(function (c) { return c.getAttribute('data-f'); });
      var allC = root.querySelector('.chip[data-f="all"]'), after = allC;
      hits.forEach(function (c) { c.classList.add('pk'); c.setAttribute('data-pk', T.pkS); after.parentNode.insertBefore(c, after.nextSibling); after = c; });
      var sec = root.querySelector('#axp-typos'), firstCard = sec.querySelector('.typo');
      ids.forEach(function (id) {
        var c = sec.querySelector('.typo[data-id="' + id + '"]'); if (!c) return;
        c.classList.add('pk'); c.hidden = false; c.removeAttribute('data-more');
        var det = c.querySelector('.det'); if (det && !det.querySelector('.pkb')) det.insertAdjacentHTML('afterbegin', '<span class="pkb">' + T.pk + '</span>');
        sec.insertBefore(c, firstCard); if (firstCard === c) firstCard = c.nextSibling;
      });
      // Les autres types restent visibles, après ceux sélectionnés
      sec.querySelectorAll('.typo').forEach(function (c) { c.hidden = false; });
      root._all = true; if (more) more.hidden = true;
    }
    if (hits.length) {
      var go = function () { var sec = document.getElementById('axp-typos'); if (sec && sec.isConnected) sec.scrollIntoView({ block: 'start' }); };
      // Wix peut encore bouger la page juste après le chargement : on recale deux fois
      setTimeout(go, 300); setTimeout(go, 1500);
    }
    // Mode envoi (agence) : les cases « m'intéresse » alimentent une barre avec WhatsApp / copier le lien de la sélection
    if (AG) {
      var bar = document.createElement('div'); bar.className = 'axp-ag'; bar.hidden = true; if (RTL) bar.setAttribute('dir', 'rtl');
      bar.style.fontFamily = getComputedStyle(root).fontFamily; document.body.appendChild(bar);
      var pname = (((root.querySelector('h1') || {}).textContent) || document.title.split(' | ')[0]).split(' — ')[0];
      // Une seule série de cases : « Cet appartement m'intéresse » (fiche) et « Quels appartements vous intéressent ? » (formulaire)
      var picked = function () {
        var ids = [];
        root.querySelectorAll('input[data-int]').forEach(function (x) { var id = x.getAttribute('data-int'); if (x.checked && ids.indexOf(id) < 0) ids.push(id); });
        return ids;
      };
      var titleOf = function (id) { var c = root.querySelector('.typo[data-id="' + id + '"]'); return c ? c.getAttribute('data-t') : id; };
      var upd = function () {
        var on = picked();
        bar.hidden = !on.length; if (!on.length) return;
        var url = location.origin + location.pathname + '?type=' + on.map(typeKey).join(',');
        var msg = T.agMsg(pname, on.length) + '\n\n' + on.map(function (id) { return '• ' + titleOf(id); }).join('\n') + '\n\n' + url;
        bar.innerHTML = '<span class="l">' + T.agN(on.length) + '</span><b class="n">' + on.length + ' ✓</b><a class="w" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">WhatsApp</a>' +
          '<button type="button" class="c">' + T.agCopy + '</button><button type="button" class="x" aria-label="' + T.agClr + '" title="' + T.agClr + '">×</button>';
        bar.querySelector('.c').onclick = function () {
          var b = this; if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { b.textContent = T.agCopied; setTimeout(upd, 2000); }, function () {});
        };
        bar.querySelector('.x').onclick = function () { picked().forEach(function (id) { setInt(id, false); }); upd(); };
      };
      root.addEventListener('change', function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-int')) upd(); });
      // « Obtenir plus d'infos » coche aussi le type
      root.addEventListener('click', function () { setTimeout(upd, 0); });
    }
    // Demandes : défilement vers le formulaire et message pré-rempli
    root.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#axp-contact"]');
      if (!a) return;
      e.preventDefault();
      if (a.getAttribute('data-int-id')) setInt(a.getAttribute('data-int-id'), true);
      var msg = a.getAttribute('data-msg');
      var form = document.querySelector('main form') || document.querySelector('form');
      var target = form || document.getElementById('axp-contact');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (form && msg) {
        var ta = form.querySelector('textarea');
        if (ta) {
          var set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
          set.call(ta, msg); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
  }

  function lightbox(gal, k) {
    var lb = document.createElement('div'); lb.id = 'axp-lb';
    lb.innerHTML = '<img alt=""><button class="x" aria-label="' + T.close + '">×</button><button class="p" aria-label="' + T.prevS + '">‹</button><button class="n" aria-label="' + T.nextS + '">›</button><div class="c"></div>';
    var im = lb.querySelector('img'), c = lb.querySelector('.c');
    var show = function () { k = (k + gal.length) % gal.length; im.src = img(gal[k].src, 1800, 1200, 'fit'); im.alt = gal[k].alt || ''; c.textContent = (gal[k].title || '') + '  ' + (k + 1) + ' / ' + gal.length; };
    var close = function () { lb.remove(); document.removeEventListener('keydown', key); };
    var key = function (e) { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { k++; show(); } if (e.key === 'ArrowLeft') { k--; show(); } };
    lb.querySelector('.x').onclick = close;
    lb.querySelector('.p').onclick = function (e) { e.stopPropagation(); k--; show(); };
    lb.querySelector('.n').onclick = function (e) { e.stopPropagation(); k++; show(); };
    lb.onclick = function (e) { if (e.target === lb) close(); };
    document.addEventListener('keydown', key);
    document.body.appendChild(lb); show();
  }

  var started = false;
  // Le contenu se place en tête de la première section de la page (section en colonne flex chez Wix),
  // juste au-dessus du formulaire natif.
  function anchor() {
    var main = document.querySelector('main');
    return main && main.querySelector('section');
  }
  // La page Wix contient aussi une section native (titre H1 + description reliés au CMS) pour que Google
  // lise le texte sans JavaScript. Une fois le bloc #axp affiché, on la masque pour éviter le doublon.
  // Règle CSS par id : elle tient même si Wix réhydrate la page. Si #axp échoue, la section reste visible.
  function hideNative(titles) {
    var main = document.querySelector('main'); if (!main) return;
    var norm = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
    titles = titles.map(norm).filter(Boolean);
    var css2 = '';
    Array.prototype.forEach.call(main.querySelectorAll('section'), function (s) {
      if (!s.id || s.querySelector('#axp') || s.querySelector('form')) return;
      var t = norm(s.textContent);
      if (titles.some(function (x) { return t.indexOf(x) !== -1; })) css2 += '#' + s.id + '{display:none!important}';
    });
    if (css2) { var h = document.createElement('style'); h.textContent = css2; document.head.appendChild(h); }
  }
  function start() {
    if (started) return; var first = anchor(); if (!first) return;
    started = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var root = document.createElement('div'); root.id = 'axp'; root.setAttribute('aria-busy', 'true');
    if (RTL) root.setAttribute('dir', 'rtl');
    root.setAttribute('lang', LANG);
    root.style.minHeight = '60vh'; root.style.width = '100%';
    first.insertBefore(root, first.firstChild);
    // Wix réhydrate la page après le chargement et peut retirer le bloc : on le remet en place (30 s).
    var dead = false, t0 = Date.now();
    var keep = setInterval(function () {
      if (dead || Date.now() - t0 > 30000) { clearInterval(keep); return; }
      if (!root.isConnected) { var a = anchor(); if (a) a.insertBefore(root, a.firstChild); }
    }, 300);
    fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
      .then(function (r) { return r.json(); })
      .then(function (tk) {
        return Promise.all([
          q(tk.access_token, 'Projets', { $or: [{ _slug: { $eq: SLUG } }, { _id: { $eq: SLUG } }] }),
          q(tk.access_token, 'AxihomeProjectTypologies', { projectSlug: { $eq: SLUG } }, [{ fieldName: 'sortOrder', order: 'ASC' }]),
          loadI18n()
        ]);
      })
      .then(function (res) {
        var I = res[2] || {}, IP = (I.project || {})[LANG], IT = I.typologies || {};
        var p = tr(res[0][0], IP);
        if (!p) { dead = true; root.remove(); window.AXP = { absent: true }; return; }
        var typos = res[1].filter(function (t) { return !/masqu|hidden|attente/i.test(t.status || ''); })
          .map(function (t) { var x = tr(t, (IT[t._id] || {})[LANG]); x.priceTypeFr = t.priceType; x.titleFr = t.title; x.extFr = t.exteriorLabel; x.parkingFr = t.parking; x.floorsFr = t.floorsDisplay; x.orientFr = t.orientation; return x; });
        // Projet masqué (statut « Masqué… ») : page accessible par lien privé seulement, on demande à Google de ne pas l'indexer
        if (/masqu|hidden|attente/i.test((res[0][0] || {}).status || '')) {
          var rb = document.querySelector('meta[name="robots"]');
          if (!rb) { rb = document.createElement('meta'); rb.setAttribute('name', 'robots'); document.head.appendChild(rb); }
          rb.setAttribute('content', 'noindex, nofollow');
        }
        if (IP && p.title) document.title = p.title + ' | Axihome';
        // Méta-description EN/HE : seulement si le fichier i18n du projet fournit "metaDescription"
        if (IP && IP.metaDescription) {
          var setMeta = function (attr, key, val) {
            var m = document.querySelector('meta[' + attr + '="' + key + '"]');
            if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
            m.setAttribute('content', val);
          };
          setMeta('name', 'description', IP.metaDescription);
          setMeta('property', 'og:description', IP.metaDescription);
          if (p.title) setMeta('property', 'og:title', p.title + ' | Axihome');
        }
        var waA = document.querySelector('header a[href*="whatsapp"], header a[href*="wa.me"]') || document.querySelector('a[href*="whatsapp"], a[href*="wa.me"]');
        // Nom du projet pour la sélection multi-projets : référence (BY-PROJ-01) + nom court pour Yoel, titre complet pour le visiteur
        var noPfx = function (x) { return String(x || '').split(' — ')[0].replace(/^(Projet neuf|Programme neuf|פרויקט חדש)\s+/i, '').trim(); };
        var p0 = res[0][0];
        root.setAttribute('data-pfr', ((p0.reference ? p0.reference + ' ' : '') + noPfx(p0.title).split(/\s*:\s/)[0]).trim() || SLUG);
        root.setAttribute('data-ploc', noPfx(p.title) || SLUG);
        var out = render(p, typos, waA && waA.href);
        root.innerHTML = out.html; root.style.minHeight = ''; root.removeAttribute('aria-busy');
        hideNative([p.title, p0.title]);
        // Le formulaire natif de la page se place juste après « Recevez le dossier complet »
        wire(root, out.gal);
        // Mêmes données pour la nouvelle présentation (refonte/fiches.js), qui pilote les cases « m'intéresse » de ce bloc
        window.AXP = { slug: SLUG, p: p, p0: p0, typos: typos, resumes: summaries(typos), steps: stepsOf(p), name: noPfx(p.title), root: root, T: T, img: img, unitsOf: unitsOf, floorsTxt: floorsTxt, delivTr: delivTr, noPrev: noPrev, typeUrl: typeUrl, agence: AG };
        if (innerWidth <= 750) {
          var bar = document.createElement('div'); bar.className = 'axp-mbar'; if (RTL) bar.setAttribute('dir', 'rtl');
          bar.innerHTML = '<a class="wa" href="' + esc((waA && waA.href) || '#axp-contact') + '" target="_blank" rel="noopener">WhatsApp</a><a class="full" href="#axp-contact">' + T.call + '</a>';
          bar.querySelector('.full').addEventListener('click', function (e) {
            e.preventDefault();
            var f = document.querySelector('main form') || document.getElementById('axp-contact');
            f.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
          document.body.appendChild(bar); document.body.classList.add('axp-on');
        }
      })
      .catch(function (e) { dead = true; root.remove(); window.AXP = { absent: true }; if (window.console) console.warn('AXIHOME projet', e); });
  }
  var obs = new MutationObserver(start);
  obs.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', start);
  start();
  setTimeout(function () { obs.disconnect(); }, 20000);
})();
