// AXIHOME, nouvelle présentation du site (dossier refonte/) : décide si elle s'affiche, et masque l'ancienne page le temps du chargement.
// Mise en ligne : LANGUES = 'fr en he' (ou une partie seulement). Retour arrière : LANGUES = ''.
// Aperçu privé : ?apercu=nouveau (retenu dans ce navigateur) ; ?apercu=non, ou « Quitter » dans le bandeau, revient au site public.
// ?frais=oui (retenu dans ce navigateur) : charge toujours la dernière version, sans les 10 minutes de mémoire du navigateur ; ?frais=non l'arrête.
// Chargé en haut de page par un code Wix, pour que l'ancienne page n'apparaisse pas, et sinon par recherche.js.
(function () {
  var LANGUES = 'fr en he';
  if (window.AXN_TETE) return;
  window.AXN_TETE = true;
  var langue = (location.pathname.match(/^\/(en|he)(\/|$)/) || [])[1] || 'fr', enLigne = LANGUES.split(' ').indexOf(langue) >= 0, voulu = false, v = '';
  try {
    var m = location.search.match(/[?&]apercu=(nouveau|non)\b/);
    if (m) { if (m[1] === 'nouveau') localStorage.setItem('axn_apercu', '1'); else localStorage.removeItem('axn_apercu'); }
    var f = location.search.match(/[?&]frais=(oui|non)\b/);
    if (f) { if (f[1] === 'oui') localStorage.setItem('axn_frais', '1'); else localStorage.removeItem('axn_frais'); }
    if (localStorage.getItem('axn_frais') === '1') v = '?t=' + Date.now();
    voulu = localStorage.getItem('axn_apercu') === '1';
  } catch (e) {}
  if (!enLigne && !voulu) return;
  window.AXN = { apercu: !enLigne, v: v };
  var base = 'https://simulateur.axihome.co.il/refonte/', h = document.documentElement, st = document.createElement('style'), s = document.createElement('script');
  st.textContent = 'html.axn-attente{background:#fff}html.axn-attente #SITE_CONTAINER{visibility:hidden!important}';
  document.head.appendChild(st);
  // refonte.js retire la classe dès que la nouvelle page est posée ; au plus tard ici, l'ancienne page réapparaît
  h.classList.add('axn-attente');
  setTimeout(function () { h.classList.remove('axn-attente'); }, 6000);
  s.src = base + 'refonte.js' + v; s.async = true;
  s.onerror = function () { h.classList.remove('axn-attente'); };
  document.head.appendChild(s);
})();
