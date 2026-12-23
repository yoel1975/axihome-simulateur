// AXIHOME : prix aussi en euro ou en dollar (site Wix FR / EN et simulateur). La version hébraïque reste en shekels.
// Le prix réel est en shekels ; la devise est indicative, au taux représentatif de la Banque d'Israël
// (lu une fois toutes les 6 h par navigateur via api.frankfurter.dev, sans clé). Taux indisponible ou vieux de plus de
// 10 jours : aucune conversion n'est affichée, les prix en shekels restent seuls.
// Le choix € / $ est gardé dans un cookie commun à www.axihome.co.il et simulateur.axihome.co.il.
//
// Sur le site, le montant converti est posé en attribut (data-axd) et affiché par CSS (::after) : le texte de la page,
// lu par Google et redessiné par Wix, reste le prix en shekels.
(function () {
  if (window.AXD) return;
  var URL_ = 'https://api.frankfurter.dev/v2/rates?base=ILS&quotes=EUR,USD&providers=boi';
  var KEY = 'axi_taux', COOKIE = 'axi_devise', H = 3600e3, DAY = 24 * H;
  var ON = /(^|\.)axihome\.co\.il$/.test(location.hostname);
  var listeners = [], rate = null;

  function readCur() { var m = document.cookie.match(/(?:^|;\s*)axi_devise=(eur|usd)/); return m ? m[1].toUpperCase() : 'EUR'; }
  var cur = readCur();
  function emit() { listeners.forEach(function (f) { try { f(); } catch (e) { if (window.console) console.warn('AXIHOME devise', e); } }); }
  function set(c) {
    if ((c !== 'EUR' && c !== 'USD') || c === cur) return;
    cur = c;
    document.cookie = COOKIE + '=' + c.toLowerCase() + ';path=/;max-age=31536000;SameSite=Lax' + (ON ? ';domain=.axihome.co.il;Secure' : '');
    emit();
  }

  // ---------- Taux ----------
  function valid(r) {
    var age = r && Date.now() - Date.parse(r.date);
    return !!r && r.EUR > 0.05 && r.EUR < 2 && r.USD > 0.05 && r.USD < 2 && age > -2 * DAY && age < 10 * DAY;
  }
  function cached() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function loadRate() {
    var c = cached();
    if (valid(c)) { rate = c; if (Date.now() - c.at < 6 * H) return; }
    fetch(URL_).then(function (r) { if (!r.ok) throw new Error('taux ' + r.status); return r.json(); }).then(function (a) {
      var n = { at: Date.now() };
      a.forEach(function (x) { if (x.base === 'ILS') { n[x.quote] = x.rate; n.date = x.date; } });
      if (!valid(n)) return;
      rate = n;
      try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (e) {}
      emit();
    }).catch(function () { /* dernier taux connu s'il est récent, sinon shekels seuls */ });
  }

  // ---------- Affichage d'un montant ----------
  // Arrondi à trois ou quatre chiffres utiles, le même sur le site et dans le simulateur : le montant est une indication
  function money(ils, lang) {
    if (!rate || lang === 'he' || !isFinite(ils)) return '';
    var x = ils * rate[cur], step = x >= 1e5 ? 1000 : x >= 1e4 ? 100 : x >= 1000 ? 10 : 1;
    var v = Math.round(x / step) * step, s = cur === 'EUR' ? '€' : '$';
    if (lang === 'en') return '≈\u00a0' + s + v.toLocaleString('en-US');
    return '≈\u00a0' + v.toLocaleString('fr-FR').replace(/[\u202f ]/g, '\u00a0') + '\u00a0' + s;
  }
  // « 3 300 000 ₪ », « ₪3,300,000 », « 2,45 M₪ » -> nombre ; 0 si le texte ne contient pas un seul montant
  function parse(t) {
    t = String(t).replace(/[\u2066-\u2069\u200e\u200f]/g, '');
    if ((t.match(/₪/g) || []).length !== 1) return 0;
    var m = t.match(/(\d[\d\s.,]*?)\s*(M)?\s*₪/) || t.match(/₪\s*(\d[\d\s.,]*)()/);
    if (!m) return 0;
    return m[2] ? parseFloat(m[1].replace(',', '.')) * 1e6 : +m[1].replace(/\D/g, '');
  }
  var T = {
    fr: { lbl: 'Devise affichée à côté des shekels', eur: 'Euro', usd: 'Dollar', note: function (d) { return 'Conversion indicative, taux Banque d\'Israël du ' + d + '. Le prix de référence est en shekels.'; } },
    en: { lbl: 'Currency shown next to shekels', eur: 'Euro', usd: 'US dollar', note: function (d) { return 'Indicative conversion, Bank of Israel rate of ' + d + '. The reference price is in shekels.'; } }
  };
  function note(lang) {
    if (!rate || !T[lang]) return '';
    var p = rate.date.split('-');
    return T[lang].note(lang === 'fr' ? p[2] + '/' + p[1] + '/' + p[0] : new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
  }

  // ---------- Curseur € / $ ----------
  var CSS = '.axd{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;font:400 13px/1.35 oktah-round,Onest,Arial,sans-serif;color:#4F4F4F;text-align:start}' +
    '.axd[hidden]{display:none}.axd-n{flex:1 1 200px;min-width:0}' +
    '.axd-s{position:relative;flex:none;display:inline-grid;grid-template-columns:1fr 1fr;width:92px;height:36px;padding:3px;box-sizing:border-box;border:1.5px solid #087EA7;border-radius:999px;background:#fff;cursor:pointer;font:700 16px/1 Arial,sans-serif;color:#087EA7;align-items:center;text-align:center;direction:ltr}' +
    '.axd-s:hover{background:#EAF5FA}' +
    '.axd-s i{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 3px);border-radius:999px;background:#087EA7;transition:transform .2s}' +
    '.axd-s[aria-checked=true] i{transform:translateX(100%)}' +
    '.axd-s span{position:relative;font:inherit}.axd-s[aria-checked=false] span:nth-of-type(1),.axd-s[aria-checked=true] span:nth-of-type(2){color:#fff}' +
    '.axd-s:focus-visible{outline:3px solid #9F200F;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.axd-s i{transition:none}}';
  function style(id, css) { if (document.getElementById(id)) return; var s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s); }
  function control(lang) {
    style('axd-css', CSS);
    var d = document.createElement('div'); d.className = 'axd';
    d.innerHTML = '<button type="button" class="axd-s" role="switch"><i></i><span aria-hidden="true">€</span><span aria-hidden="true">$</span></button><span class="axd-n"></span>';
    var b = d.firstChild;
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); set(cur === 'EUR' ? 'USD' : 'EUR'); });
    d.paint = function (l) {
      if (l) lang = l;
      d.hidden = !rate || !T[lang]; if (d.hidden) return;
      b.setAttribute('aria-checked', cur === 'USD' ? 'true' : 'false');
      b.setAttribute('aria-label', T[lang].lbl + ' : ' + (cur === 'USD' ? T[lang].usd : T[lang].eur));
      var n = note(lang); if (d.lastChild.textContent !== n) d.lastChild.textContent = n;
    };
    d.paint();
    return d;
  }

  window.AXD = { money: money, note: note, control: control, set: set, on: function (f) { listeners.push(f); }, get cur() { return cur; }, get ready() { return !!rate; } };
  loadRate();
  // Retour sur un onglet (ou avec le bouton Précédent) : le choix a pu changer dans le simulateur ou sur une autre page
  function resync() { var c = readCur(); if (c !== cur) { cur = c; emit(); } }
  window.addEventListener('pageshow', resync);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) resync(); });

  // ---------- Pages du site (Wix) ----------
  if (/^simulateur\./.test(location.hostname) || document.getElementById('priceIn')) return;
  function lang() { var m = location.pathname.match(/^\/(en|he)(\/|$)/); return m ? m[1] : 'fr'; }
  // Prix de vente, et loyer de la fiche revente. comp-mwuloewo : prix de la fiche ; comp-mx207aan : liste Wix d'origine.
  var PRICES = '#axr .price,#axr li>span:last-child,#axl .from b,#axl td.p,#axp .from b,#axp .price b,#axp .chip .p,#axp .pick .p,[id^="comp-mwuloewo"] p,[id^="comp-mx207aan"] p,.axf-rent dd bdi';
  var SITE_CSS = '[data-axd]::after{content:attr(data-axd);font-weight:400;font-size:max(.6em,13px);color:#4F4F4F;white-space:nowrap;margin-inline-start:.6em;letter-spacing:0}' +
    '#axp .chip .p[data-axd]::after,#axp .pick .p[data-axd]::after,.axf-rent dd bdi[data-axd]::after{display:block;margin-inline-start:0;line-height:1.4}' +
    '#axr li>span[data-axd]:last-child{text-align:end}' +
    '.axd-site{margin-top:14px}[id^="comp-mwuloewo"] .axd-site,#axr .axd-site{margin-bottom:6px}#axr .axd-site{margin-bottom:16px}' +
    '@media (max-width:750px){#axr li>span[data-axd]::after,#axl td.p[data-axd]::after{display:block;margin-inline-start:0}}';
  function mark(sel) {
    var l = lang();
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (e) {
      var n = +(e.parentNode.getAttribute('data-p') || 0) || parse(e.textContent), v = n ? money(n, l) : '';
      if (v) { if (e.getAttribute('data-axd') !== v) e.setAttribute('data-axd', v); } else if (e.hasAttribute('data-axd')) e.removeAttribute('data-axd');
    });
  }
  // Emplacement du curseur : sous le prix sur une fiche, au-dessus des résultats sur une liste
  function host() {
    var e = document.querySelector('#axp .from') || document.querySelector('#axp .head>div');
    if (e) return [e, null];
    e = document.querySelector('[id^="comp-mwuloewo"]'); if (e) return [e, null];
    e = document.querySelector('#axr .list'); if (e) return [e.parentNode, e];
    return null;
  }
  var ctl = null;
  function sweep() {
    mark(PRICES);
    if (!rate || lang() === 'he') { if (ctl) ctl.remove(); return; }
    var h = host(); if (!h) { if (ctl) ctl.remove(); return; }
    if (!ctl) { ctl = control(lang()); ctl.classList.add('axd-site'); }
    ctl.paint(lang());
    if (ctl.parentNode !== h[0]) h[0].insertBefore(ctl, h[1]);
  }
  var wait = 0;
  function later() { if (!wait) wait = setTimeout(function () { wait = 0; sweep(); }, 60); }
  function start() {
    style('axd-site-css', SITE_CSS);
    listeners.push(sweep); sweep();
    new MutationObserver(later).observe(document.body, { childList: true, characterData: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
