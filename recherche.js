// Prix aussi en euro ou en dollar, pages FR et EN (devise.js, partagé avec le simulateur)
(function () {
  if (window.AXD || /^\/he(\/|$)/.test(location.pathname)) return;
  var s = document.createElement('script'); s.src = 'https://simulateur.axihome.co.il/devise.js'; s.async = true;
  document.head.appendChild(s);
})();

// Fiches revente : après un changement, Wix peut servir pendant des heures une ancienne copie de la page,
// sans le code « Fiches revente - nouvelle mise en page ». Ce fichier est chargé partout : il l'installe alors lui-même.
// Retour à l'ancienne page : retirer ce bloc ET désactiver le code Wix.
(function () {
  if (!/^\/(?:(?:en|he)\/)?properties\/[^\/]+/.test(location.pathname) || document.getElementById('axf-css')) return;
  var base = 'https://simulateur.axihome.co.il/';
  fetch(base + 'fiche-revente-snippet.html').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
    var m = t.match(/<style id="axf-css">([\s\S]*?)<\/style>/);
    if (!m || document.getElementById('axf-css')) return;
    var c = document.createElement('style'), s = document.createElement('script');
    c.id = 'axf-css'; c.textContent = m[1]; document.head.appendChild(c);
    s.src = base + 'fiche-revente.js'; s.async = true;
    s.onerror = function () { c.remove(); };
    document.head.appendChild(s);
  }).catch(function () { /* la page Wix d'origine reste affichée */ });
})();

// Page À propos (FR/EN/HE) : pas encore de photos, donc sans les grands vides du modèle Wix entre les paragraphes.
// Uniquement les marges : textes, cartes et boutons restent ceux de Wix. Retour arrière (ex. ajout de photos) : retirer ce bloc.
(function () {
  if (document.getElementById('ax-a-propos')) return;
  var C = '#PAGE_SECTIONStdm84>section>div>.max-width-container', T = C + '>interact-element>.wixui-rich-text';
  var st = document.createElement('style');
  st.id = 'ax-a-propos';
  st.textContent = [
    T + '{margin-top:0!important;margin-bottom:24px!important}',
    T + ':has(h1){margin-top:48px!important}',
    T + ':has(h2){margin-top:16px!important;margin-bottom:12px!important}',
    '#comp-mx3quf166 .max-width-container>:not(interact-element){margin-bottom:24px!important}'
  ].join('');
  document.head.appendChild(st);
})();

// Articles du blog : photo au-dessus du titre. Le modèle Wix n'affiche l'« Image à la une » que sur la liste du blog :
// ici, on la place dans l'emplacement prévu par Wix (post-hero-image, vide), pour les articles listés dans PHOTOS.
// Retour arrière : retirer l'article de PHOTOS, ou ce bloc.
(function () {
  if (window.AXP_PHOTO) return;
  window.AXP_PHOTO = true;
  var CHANTIER = 'e39aef_227dc896879d4c5c94769913061fdb58~mv2.jpg', PLAN = 'e39aef_3adacdb79016498ca2d2f1a782e36b69~mv2.jpg';
  var PHOTOS = {
    'offre-20-80-promoteur-israel': {
      id: 'e39aef_405bf0fb6dee43669dbcdf194ef839fd~mv2.png',
      alt: "Maquette d'immeuble, pièces de monnaie et calculatrice : calcul du financement d'un appartement neuf"
    },
    'acheter-sur-plan-israel-a-distance': { id: CHANTIER, alt: "Chantier d'un immeuble neuf : poteaux en béton et étais rouges" },
    'buying-off-plan-israel-from-abroad': { id: CHANTIER, alt: "Construction site of a new building: concrete columns and red braces" },
    'dira-al-hanyar-shinuyei-dayarim-mesira': { id: CHANTIER, alt: "אתר בנייה של בניין חדש: עמודי בטון ותמיכות אדומות" },
    'valorisation-future-achat-immobilier-israel': { id: PLAN, alt: "Esquisse de plan d'architecte et crayons" },
    'future-value-real-estate-israel': { id: PLAN, alt: "Architect's plan sketch and pencils" },
    'hashbacha-atidit-ba-knia': { id: PLAN, alt: "סקיצה של תוכנית אדריכלית ועפרונות" }
  };
  function url(id, w) {
    return 'https://static.wixstatic.com/media/' + id + '/v1/fill/w_' + w + ',h_' + Math.round(w * 9 / 16) + ',al_c,q_85,enc_auto/photo.jpg';
  }
  function place() {
    var m = location.pathname.match(/^\/(?:(?:en|he)\/)?post\/([^\/]+)/), slug = m ? m[1] : '';
    var photo = PHOTOS.hasOwnProperty(slug) ? PHOTOS[slug] : null, old = document.getElementById('ax-post-photo');
    if (old && (!photo || old.getAttribute('data-slug') !== slug)) { old.remove(); old = null; }
    if (!photo || old) return;
    var hote = document.querySelector('article[data-hook="post"] [data-hook="post-hero-image"]');
    if (!hote || hote.querySelector('img, wow-image')) return; // Wix l'affiche déjà
    var img = document.createElement('img');
    img.id = 'ax-post-photo';
    img.setAttribute('data-slug', slug);
    img.alt = photo.alt;
    img.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover';
    img.sizes = '(max-width: 767px) 100vw, 940px';
    img.srcset = [480, 960, 1500].map(function (w) { return url(photo.id, w) + ' ' + w + 'w'; }).join(', ');
    img.src = url(photo.id, 960);
    hote.appendChild(img);
    if (document.getElementById('ax-post-photo-css')) return;
    var st = document.createElement('style'), H = '[data-hook="post-hero-image"]:has(#ax-post-photo)+div';
    st.id = 'ax-post-photo-css'; // sans le grand vide de Wix entre la photo et le titre
    st.textContent = H + '{padding-top:36px!important}' + H + ' header::before{display:none!important}';
    document.head.appendChild(st);
  }
  place();
  // Wix peut redessiner l'article après le chargement, ou changer d'article sans recharger la page
  var prevu = false;
  new MutationObserver(function () {
    if (prevu) return;
    prevu = true;
    setTimeout(function () { prevu = false; place(); }, 150);
  }).observe(document.body, { childList: true, subtree: true });
})();

// AXIHOME : recherche de biens (page /rechercher, /en/rechercher, /he/rechercher) et barre de recherche de l'accueil.
// Chargé par le code personnalisé Wix. Lit Properties (revente, multilingue), Projets et AxihomeProjectTypologies
// (non multilingues : textes EN/HE dans cardTitleEn/He, cityLineEn/He). Les critères sont dans l'adresse :
// ?type=neuf|ancien&ville=bat-yam&pieces=3&budget=2-3&livraison=2028&exterieur=1&tri=prix-desc
// Test sans publication : window.AXR_TEST = { mode: 'page' | 'bar', lang: 'fr' | 'en' | 'he' } avant de charger le script.
// Toutes les pages : les liens vers le simulateur (menu, boutons) s'ouvrent dans la langue de la page (?lang=fr|en|he).
// Sans ?lang=fr, le simulateur prendrait la langue du navigateur (ex. hébreu) depuis une page française.
// Accueil (FR/EN/HE) : photo du haut (Wix #comp-mpavwxrz) sur toute la largeur de l'écran, voile blanc du côté où commence la lecture
// (à gauche en FR/EN, à droite en HE, où la photo est retournée comme dans un miroir) : la mer reste visible de l'autre côté.
// Texte de l'ancienne carte (#comp-mozjcjtc : titre H1, texte, 3 points) et bouton (#comp-mpctth2v) posés sur le voile.
// Téléphone : photo en haut, qui se fond dans le blanc ; texte et bouton dessous.
// Même style dans le code Wix « Accueil - photo du haut pleine largeur » (en-tête) : changer les deux. Uniquement du style : les textes et le texte alternatif restent ceux de Wix. Retour arrière : retirer ce bloc.
(function () {
  if (document.getElementById('ax-hero')) return;
  var SEC = '#comp-mozj86di', BOX = SEC + ' .comp-mozj86di-container', IMG = '#comp-mpavwxrz', CARD = '#comp-mozjcjtc',
    IN = '#comp-mozjcjtf', H = '#comp-mozjcjy2', P = '#comp-mpaw5fx4', LI = '#comp-mpawhrjp', BTN = '#comp-mpctth2v',
    HE = 'html[lang^="he"] ';
  function r(sel, css) { return sel + '{' + css.replace(/;/g, '!important;') + '}'; }
  function v(alpha, plus) { return 'rgba(var(--v),' + alpha + ') calc(var(--pad) + var(--w)' + plus + ')'; }
  var st = document.createElement('style');
  st.id = 'ax-hero';
  st.textContent = [
    SEC + '{--v:255,255,255;--titre:#0B3448;--texte:#24414F;--cote:right;--miroir:1}',
    HE + SEC + '{--cote:left;--miroir:-1}',
    r(SEC, '--w:clamp(330px,35vw,560px);--pad:max(5vw,calc((100vw - 1600px)/2));background:rgb(var(--v));'),
    r(BOX, 'position:static;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:30px;direction:ltr;box-sizing:border-box;width:100%;max-width:none;margin:0;min-height:clamp(560px,calc(100vh - 196px),56.25vw);padding:44px 24px 44px var(--pad);'),
    r(BOX + '>*', 'order:1;align-self:flex-start;'),
    r(BTN + ',' + BOX + '>:has(' + BTN + ')', 'order:2;align-self:flex-start;'),
    r(HE + BOX, 'padding:44px var(--pad) 44px 24px;'),
    r(HE + BOX + '>*', 'align-self:flex-end;'),
    r(HE + BTN + ',' + HE + BOX + '>:has(' + BTN + ')', 'align-self:flex-end;'),
    r(IMG, 'position:absolute;inset:0;width:100%;max-width:none;height:100%;min-height:0;margin:0;z-index:0;--border-radius:0px;'),
    r(IMG + ' [class*="_image3_"],' + IMG + ' [class*="_imageLayer_"],' + IMG + ' wow-image', 'width:100%;height:100%;border-radius:0;'),
    r(IMG + ' img', 'width:100%;height:100%;object-fit:cover;object-position:50% 62%;transform:scaleX(var(--miroir));'),
    IMG + '::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(to var(--cote),' +
      ['rgba(var(--v),.95) 0', v('.93', '*.8'), v('.88', ''), v('.66', ' + 5vw'), v('.38', ' + 11vw'), v('.16', ' + 17vw'), v('.05', ' + 23vw'), v('0', ' + 29vw')].join(',') + ')}',
    r(CARD, 'position:relative;z-index:1;width:var(--w);max-width:100%;height:auto;min-height:0;margin:0;'),
    r(IN, 'display:flex;flex-direction:column;gap:22px;width:100%;height:auto;min-height:0;padding:0;'),
    r(SEC + '>[class*="_backgroundLayer_"],' + IN + '>[class*="_backgroundLayer_"]', 'display:none;'),
    r([H, P, LI].join(','), 'position:relative;width:100%;height:auto;min-height:0;margin:0;'),
    r(H + ' h1', 'color:var(--titre);font-size:clamp(30px,2.75vw,48px);line-height:1.14;'),
    r(P + ' p', 'color:var(--texte);font-size:clamp(17px,1.3vw,21px);line-height:1.5;'),
    r(LI + ' p', 'color:var(--texte);font-size:clamp(16px,1.15vw,19px);line-height:1.75;'),
    r(BTN, 'position:relative;z-index:1;inset:auto;width:var(--w);max-width:100%;height:52px;min-height:0;margin:0;background:#9F200F;border-color:#9F200F;color:#fff;'),
    r(BTN + ' [class*="_label_"]', 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;padding:0 18px 0 54px;color:#fff;font-size:17px;line-height:1.2;white-space:nowrap;'),
    r(BTN + ' svg,' + BTN + ' svg *', 'fill:#F5EBE9;opacity:1;'),
    r(BTN + ' [class*="_icon_"],' + BTN + ' svg', 'width:40px;height:40px;opacity:1;'),
    r(BTN + ' [class*="_icon_"]', 'position:absolute;left:6px;top:50%;margin:0;transform:translateY(-50%);'),
    r(HE + BTN + ' svg', 'transform:scaleX(-1);'),
    '@media (max-width:767px){' + [
      r(BOX + ',' + HE + BOX, 'display:flex;align-items:stretch;justify-content:flex-start;gap:20px;min-height:0;padding:calc(78vw + 10px) 24px 34px;'),
      r(IMG, 'inset:0 0 auto 0;height:78vw;'),
      IMG + '::after{background:linear-gradient(to top,rgb(var(--v)) 0,rgba(var(--v),.6) 9%,rgba(var(--v),0) 26%)}',
      r(CARD + ',' + BTN, 'width:100%;'),
      r(IN, 'gap:12px;'),
      r(H + ' h1', 'font-size:21px;line-height:1.22;'),
      r(P + ' p', 'font-size:14px;'),
      r(LI + ' p', 'font-size:14px;line-height:1.65;'),
      r(BTN, 'height:46px;'),
      r(BTN + ' [class*="_label_"]', 'font-size:15px;')
    ].join('') + '}'
  ].join('');
  document.head.appendChild(st);
})();
// Accueil : la photo du haut avance lentement vers la mer, en relief (les objets proches bougent plus que l'horizon).
// Un dessin WebGL se pose sur la photo ; la photo et son texte alternatif restent dans la page. Le relief vient de
// accueil/hero-relief.webp et le décor caché derrière les meubles de
// accueil/hero-fond.webp, tous deux calculés pour CETTE photo : si la photo change, il faut les refaire.
// Bouton pause/lecture ; pas de mouvement si l'appareil demande moins d'animations ou économise les données, ni hors écran.
// Si l'appareil est trop lent, la photo reste fixe. Retour arrière : retirer ce bloc.
(function () {
  var TEST = window.AXH_TEST || {};
  var PHOTO = TEST.photo || 'a-renseigner-a-la-mise-en-ligne'; // nom du fichier Wix de la photo : sans lui, rien ne bouge
  var RELIEF = TEST.relief || 'https://simulateur.axihome.co.il/accueil/hero-relief.webp';
  var FOND = TEST.fond || 'https://simulateur.axihome.co.il/accueil/hero-fond.webp';
  var CYCLE = 26, AVANCE = TEST.avance || 0.12, COTE = 0.008, ZOOM = 0.04, FUITE = TEST.fuite || [0.62, 0.5]; // secondes par aller-retour, amplitudes, point visé
  var MOTS = { fr: ['Arrêter le mouvement', 'Lancer le mouvement'], en: ['Pause motion', 'Play motion'], he: ['עצירת התנועה', 'הפעלת התנועה'] };
  if (document.getElementById('ax-hero-mvt')) return;

  var VS = 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;varying vec2 u;uniform sampler2D photo,fond,relief;uniform vec2 fuite,taille,debut;uniform float avance,cote,zoom;' +
    'vec2 pos(vec2 q,float s){return fuite+(q-fuite)*(1.-avance*s)-vec2(cote*s,0.);}' +
    // relief.r = proximité de ce que montre la photo, relief.g = proximité de ce qui est caché derrière.
    // 1) On avance du plus proche au plus lointain jusqu'à toucher la scène, puis on affine.
    // 2) Si l'écart reste grand, le regard est passé derrière le bord d'un objet : on continue sur le décor caché.
    'void main(){vec2 q=fuite+(debut+u*taille-fuite)/zoom;float loin=0.,pres=1.;' +
    'for(int i=1;i<=28;i++){float s=1.-float(i)/28.;if(texture2D(relief,pos(q,s)).r>=s){loin=s;break;}pres=s;}' +
    'for(int i=0;i<7;i++){float m=(loin+pres)*.5;if(texture2D(relief,pos(q,m)).r>=m)loin=m;else pres=m;}' +
    'vec2 p=pos(q,loin);float cache=0.;' +
    'if(texture2D(relief,p).r-loin>.03){float haut=loin,bas=0.;pres=loin;' +
    'for(int i=1;i<=16;i++){float s=haut*(1.-float(i)/16.);if(texture2D(relief,pos(q,s)).g>=s){bas=s;break;}pres=s;}' +
    'for(int i=0;i<6;i++){float m=(bas+pres)*.5;if(texture2D(relief,pos(q,m)).g>=m)bas=m;else pres=m;}' +
    'p=pos(q,bas);cache=1.;}' +
    'gl_FragColor=vec4(cache>.5?texture2D(fond,p).rgb:texture2D(photo,p).rgb,1.);}';

  function charger(src) {
    return new Promise(function (ok, ko) {
      var i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = function () { ok(i); };
      i.onerror = ko;
      i.src = src;
    });
  }

  function lancer(boite, img) {
    if (document.getElementById('ax-hero-mvt')) return;
    var style = document.createElement('style');
    style.id = 'ax-hero-mvt';
    style.textContent = '#ax-hero-toile{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .6s;pointer-events:none;transform:scaleX(var(--miroir,1))}' +
      '#ax-hero-pause{position:absolute;z-index:2;bottom:18px;right:18px;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(11,52,72,.72);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      'html[lang^="he"] #ax-hero-pause{right:auto;left:18px}' +
      '#ax-hero-pause:hover{background:#0B3448}#ax-hero-pause:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
      '@media (max-width:767px){#ax-hero-pause{top:12px;bottom:auto;right:12px}html[lang^="he"] #ax-hero-pause{left:12px}}';
    document.head.appendChild(style);

    var toile = document.createElement('canvas');
    toile.id = 'ax-hero-toile';
    toile.setAttribute('aria-hidden', 'true');
    var gl = toile.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    function shader(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    function U(n) { return gl.getUniformLocation(prog, n); }
    var u = { fuite: U('fuite'), taille: U('taille'), debut: U('debut'), avance: U('avance'), cote: U('cote'), zoom: U('zoom') };
    function texture(n, im, filtre) {
      gl.activeTexture(gl.TEXTURE0 + n);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (w) { gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); });
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, filtre || gl.LINEAR); });
    }

    var source = TEST.source || function (l) {
      var h = Math.round(l * 2 / 3);
      return 'https://static.wixstatic.com/media/' + PHOTO + '/v1/fill/w_' + l + ',h_' + h + ',al_c,q_85,enc_auto/photo.jpg';
    };
    var large = boite.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 1300 ? 2100 : 1500;
    Promise.all([charger(source(large)), charger(RELIEF), charger(FOND)]).then(function (im) {
      if (!style.isConnected) return;
      texture(0, im[0]);
      texture(1, im[1], gl.NEAREST);
      texture(2, im[2]);
      gl.uniform1i(U('fond'), 2);
      gl.uniform1i(U('photo'), 0);
      gl.uniform1i(U('relief'), 1);
      gl.uniform2f(u.fuite, FUITE[0], FUITE[1]);
      var ratio = im[0].naturalWidth / im[0].naturalHeight, qualite = 1;
      function cadrer() {
        var l = boite.clientWidth, h = boite.clientHeight;
        if (!l || !h) return;
        var e = Math.min(window.devicePixelRatio || 1, 2, 1920 / l) * qualite;
        toile.width = Math.round(l * e);
        toile.height = Math.round(h * e);
        gl.viewport(0, 0, toile.width, toile.height);
        // même cadrage que la photo (object-fit: cover et son object-position)
        var w = Math.min(1, l / h / ratio), t = Math.min(1, ratio / (l / h));
        var p = getComputedStyle(img).objectPosition.split(' ').map(function (x) { return parseFloat(x) / 100; });
        gl.uniform2f(u.taille, w, t);
        gl.uniform2f(u.debut, (1 - w) * p[0], (1 - t) * p[1]);
      }
      function dessiner(t) {
        var a = 2 * Math.PI * t / CYCLE, k = (1 - Math.cos(a)) / 2;
        gl.uniform1f(u.avance, AVANCE * k);
        gl.uniform1f(u.cote, COTE * k * Math.sin(a));
        gl.uniform1f(u.zoom, 1 + ZOOM * k);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      var temps = 0, avant = 0, image = 0, visible = true, lentes = 0;
      var reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
      var marche = !reduit.matches && !(navigator.connection && navigator.connection.saveData);
      function boucle(n) {
        image = 0;
        var dt = avant ? (n - avant) / 1000 : 0;
        avant = n;
        lentes = dt > 0.034 && dt < 0.5 ? lentes + 1 : Math.max(0, lentes - 1);
        if (lentes > 45) {
          lentes = 0;
          if (qualite < 0.6) { arreter(); toile.remove(); bouton.remove(); return; }
          qualite *= 0.7;
          cadrer();
        }
        temps += Math.min(dt, 0.1);
        dessiner(temps);
        suivre();
      }
      function suivre() { if (marche && visible && !image) image = requestAnimationFrame(boucle); }
      function arreter() { marche = false; if (image) cancelAnimationFrame(image); image = 0; avant = 0; }

      var bouton = document.createElement('button');
      bouton.id = 'ax-hero-pause';
      bouton.type = 'button';
      function etat() {
        var mots = MOTS[(document.documentElement.lang || 'fr').slice(0, 2)] || MOTS.fr;
        bouton.setAttribute('aria-label', mots[marche ? 0 : 1]);
        bouton.title = mots[marche ? 0 : 1];
        bouton.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="' + (marche ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z') + '"/></svg>';
      }
      bouton.addEventListener('click', function () { if (marche) arreter(); else { marche = true; avant = 0; suivre(); } etat(); });
      reduit.addEventListener('change', function () { if (reduit.matches) { arreter(); etat(); } });
      toile.addEventListener('webglcontextlost', function () { arreter(); toile.remove(); bouton.remove(); });

      boite.appendChild(toile);
      boite.appendChild(bouton);
      cadrer();
      dessiner(0);
      toile.style.opacity = 1;
      etat();
      new ResizeObserver(function () { cadrer(); dessiner(temps); }).observe(boite);
      new IntersectionObserver(function (e) {
        visible = e[e.length - 1].isIntersecting;
        avant = 0;
        suivre();
      }).observe(boite);
      suivre();
      if (TEST.pret) TEST.pret({ dessiner: function (t) { arreter(); dessiner(temps = t); }, etat: function () { cadrer(); dessiner(temps); etat(); } });
    }).catch(function () { style.remove(); });
  }

  function chercher(reste) {
    var boite = document.querySelector('#comp-mpavwxrz'), img = boite && boite.querySelector('img');
    if (img && (img.currentSrc || img.src).indexOf(PHOTO) !== -1) { lancer(boite, img); return; }
    if (reste) setTimeout(function () { chercher(reste - 1); }, 400);
  }
  if (/^\/(en|he)?\/?$/.test(location.pathname) || TEST.photo) chercher(20);
})();
// Accueil (FR/EN/HE), section « Nos biens » (Wix #comp-mx3ddor5) : cartes aux angles arrondis, la photo suit l'arrondi.
// Téléphone : la photo a une marge dans la carte, elle reçoit donc son propre arrondi. Retour arrière : retirer ce bloc.
(function () {
  if (document.getElementById('ax-cartes')) return;
  var CARD = '[id^="comp-mx3ddoyc__"]', PHOTO = '[id^="comp-mx3ddoz5__"]';
  var st = document.createElement('style');
  st.id = 'ax-cartes';
  st.textContent = CARD + '{border-radius:24px!important;overflow:hidden!important}' +
    '@media (max-width:1000px){' + CARD + '{border-radius:20px!important}' +
    PHOTO + '{border-radius:12px!important;overflow:hidden!important}}';
  document.head.appendChild(st);
})();
// Accueil (FR/EN/HE), section rouge « Où que vous viviez… » (Wix #comp-mozj86e6) : rouge un peu plus foncé que les boutons.
// Ordinateur : la section a exactement la hauteur de la photo, titre et texte centrés à côté. Téléphone et tablette :
// photo au-dessus du texte, espaces de Wix gardés. Retour arrière : retirer ce bloc.
(function () {
  if (document.getElementById('ax-distance')) return;
  var SEC = '#comp-mozj86e6', BOX = SEC + ' .comp-mozj86e84-container', FOND = '#comp-mozj86ea',
    IMG = '#comp-mpcv1otg', H = '#comp-mozjirxa', P = '#comp-mozjisbe';
  var st = document.createElement('style');
  st.id = 'ax-distance';
  st.textContent = FOND + '{background-color:#861A0C!important}' +
    '@media (min-width:1024px){' +
    BOX + '{grid-template-rows:1fr auto auto 1fr!important;min-height:0!important}' +
    IMG + '{grid-row:1/-1!important;margin-top:0!important;margin-bottom:0!important}' +
    H + '{grid-row:2!important;margin-top:0!important;margin-bottom:clamp(24px,2.6vw,48px)!important}' +
    P + '{grid-row:3!important;margin-top:0!important;margin-bottom:0!important}}';
  document.head.appendChild(st);
})();
(function () {
  var m = location.pathname.match(/^\/(en|he)(\/|$)/);
  var L = m ? m[1] : 'fr';
  function fix(a) {
    try {
      var u = new URL(a.href);
      if (u.hostname !== 'simulateur.axihome.co.il' || /\.js$/.test(u.pathname) || u.searchParams.has('lang')) return;
      u.searchParams.set('lang', L);
      a.href = u.toString();
    } catch (e) {}
  }
  function all() { document.querySelectorAll('a[href*="simulateur.axihome.co.il"]').forEach(fix); }
  function onClick(e) { var a = e.target && e.target.closest && e.target.closest('a[href*="simulateur.axihome.co.il"]'); if (a) fix(a); }
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
  all(); setTimeout(all, 1500); setTimeout(all, 4000);
})();
(function () {
  var TEST = window.AXR_TEST || null;
  var path = location.pathname;
  var mPage = path.match(/^\/(?:(en|he)\/)?rechercher\/?$/);
  var mHome = path.match(/^\/(?:(en|he))?\/?$/);
  // Pages du menu « Seconde main » et « Projets neufs » : même bloc que /rechercher, type présélectionné,
  // la liste Wix d'origine est masquée.
  var mList = path.match(/^\/(?:(en|he)\/)?(2-e-main|projets-neufs)\/?$/);
  var LIST = TEST ? (TEST.list || '') : (mList && window.AXR_LIST_PAGES) ? (mList[2] === '2-e-main' ? 'ancien' : 'neuf') : '';
  var MODE = TEST ? TEST.mode : mPage ? 'page' : LIST ? 'page' : (mHome && window.AXR_HOME_BAR) ? 'bar' : null;
  if (!MODE) return;
  var ROOT_ID = MODE === 'page' ? 'axr' : 'axrb';
  if (document.getElementById(ROOT_ID)) return;
  var LANG = TEST ? TEST.lang : ((mPage || (LIST && mList) || mHome)[1] || 'fr');
  var PRE = LANG === 'fr' ? '' : '/' + LANG;
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1';
  var API = 'https://www.wixapis.com';
  var WA = '972548060794';
  var PAGE_SIZE = 12;

  // ---------- Textes ----------
  var T = {
    fr: {
      listH1: { ancien: 'Appartements à vendre à Tel Aviv et Bat Yam', neuf: 'Projets neufs en Israël : Tel Aviv, Bat Yam, Givatayim' },
      listIntro: { ancien: 'Appartements à la revente à Tel Aviv et Bat Yam, sélectionnés et visités par AXIHOME. Affinez avec les filtres.', neuf: 'Programmes neufs à Tel Aviv, Bat Yam et Givatayim, sélectionnés par AXIHOME : appartements neufs sur plan, garantie bancaire, suivi en français. Affinez avec les filtres.' },
      h1: 'Rechercher un bien', intro: 'Appartements en revente et projets neufs sélectionnés par AXIHOME. Affinez avec les filtres : la liste se met à jour aussitôt.',
      type: 'Type de bien', all: 'Tous', neuf: 'Projets neufs', ancien: 'Revente', ville: 'Ville', villes: 'Toutes les villes',
      pieces: 'Pièces', piecesAll: 'Toutes', budget: 'Budget', budgetAll: 'Tous les budgets',
      b: ['Moins de 1,5 M₪', '1,5 à 2,5 M₪', '2,5 à 4 M₪', '4 à 6 M₪', '6 à 8 M₪', '8 à 10 M₪', '10 à 14 M₪', 'Plus de 14 M₪'],
      r: ['1 à 2 pièces', '3 pièces', '4 pièces', '5 pièces et plus'],
      more: 'Plus de filtres', less: 'Moins de filtres', deliv: 'Disponible', delivAll: 'Peu importe', delivNow: 'Immédiatement (revente)',
      delivBy: function (y) { return 'Au plus tard fin ' + y; }, ext: 'Avec balcon, terrasse ou jardin',
      sort: 'Trier', sortAsc: 'Prix croissant', sortDesc: 'Prix décroissant', reset: 'Effacer les filtres', go: 'Rechercher',
      count: function (p, r) {
        if (!p && !r) return 'Aucun bien';
        var a = []; if (p) a.push(p + (p > 1 ? ' projets neufs' : ' projet neuf')); if (r) a.push(r + (r > 1 ? ' appartements en revente' : ' appartement en revente'));
        return a.join(' et ');
      },
      loading: 'Chargement des biens…', error: 'La recherche est momentanément indisponible. Contactez-nous sur WhatsApp, nous vous répondons rapidement.',
      newb: 'Projet neuf', resale: 'Revente', delivered: 'Livraison', from: 'dès', seeP: 'Voir le projet', seeR: 'Voir le bien',
      rooms: function (r) { return fmtNum(r) + (r > 1 ? ' pièces' : ' pièce'); },
      models: function (n) { return n > 1 ? n + ' modèles' : ''; }, floor: function (f) { return f === 0 ? 'rez-de-chaussée' : f + (f === 1 ? 'er' : 'e') + ' étage'; },
      showMore: function (n) { return 'Afficher ' + n + ' biens de plus'; },
      noneT: 'Aucun bien ne correspond à ces critères pour le moment.',
      noneP: 'Décrivez-nous votre recherche : nous vous prévenons dès qu\'un bien correspond. Vous pouvez aussi élargir un critère.',
      waBtn: 'Nous écrire sur WhatsApp', formBtn: 'Formulaire de contact',
      waMsg: 'Bonjour, je cherche un bien avec ces critères : ', share: 'Partager cette recherche', copy: 'Copier le lien', copied: 'Lien copié',
      shareMsg: 'Regarde cette sélection de biens AXIHOME : '
    },
    en: {
      listH1: { ancien: 'Apartments for sale in Tel Aviv and Bat Yam', neuf: 'New developments in Israel: Tel Aviv, Bat Yam, Givatayim' },
      listIntro: { ancien: 'Resale apartments in Tel Aviv and Bat Yam, selected and visited by AXIHOME. Narrow down with the filters.', neuf: 'New developments in Tel Aviv, Bat Yam and Givatayim, selected by AXIHOME: off-plan apartments, bank guarantee, support in English. Narrow down with the filters.' },
      h1: 'Find a property', intro: 'Resale apartments and new developments selected by AXIHOME. Narrow down with the filters: the list updates instantly.',
      type: 'Property type', all: 'All', neuf: 'New developments', ancien: 'Resale', ville: 'City', villes: 'All cities',
      pieces: 'Bedrooms', piecesAll: 'Any', budget: 'Budget', budgetAll: 'Any budget',
      b: ['Under ₪1.5M', '₪1.5M to ₪2.5M', '₪2.5M to ₪4M', '₪4M to ₪6M', '₪6M to ₪8M', '₪8M to ₪10M', '₪10M to ₪14M', 'Over ₪14M'],
      r: ['Studio or 1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms or more'],
      more: 'More filters', less: 'Fewer filters', deliv: 'Available', delivAll: 'Any time', delivNow: 'Now (resale)',
      delivBy: function (y) { return 'By the end of ' + y; }, ext: 'With balcony, terrace or garden',
      sort: 'Sort', sortAsc: 'Price: low to high', sortDesc: 'Price: high to low', reset: 'Clear filters', go: 'Search',
      count: function (p, r) {
        if (!p && !r) return 'No property';
        var a = []; if (p) a.push(p + (p > 1 ? ' new developments' : ' new development')); if (r) a.push(r + (r > 1 ? ' resale apartments' : ' resale apartment'));
        return a.join(' and ');
      },
      loading: 'Loading properties…', error: 'Search is temporarily unavailable. Message us on WhatsApp and we will reply quickly.',
      newb: 'New development', resale: 'Resale', delivered: 'Delivery', from: 'from', seeP: 'View the project', seeR: 'View the property',
      rooms: function (r) { var b = Math.floor(r) - 1; return b < 1 ? 'Studio' : b + '-bedroom'; },
      models: function (n) { return n > 1 ? n + ' layouts' : ''; }, floor: function (f) { return f === 0 ? 'ground floor' : ordinal(f) + ' floor'; },
      showMore: function (n) { return 'Show ' + n + ' more'; },
      noneT: 'No property matches these criteria yet.',
      noneP: 'Tell us what you are looking for and we will let you know as soon as a property matches. You can also widen one criterion.',
      waBtn: 'Message us on WhatsApp', formBtn: 'Contact form',
      waMsg: 'Hello, I am looking for a property with these criteria: ', share: 'Share this search', copy: 'Copy link', copied: 'Link copied',
      shareMsg: 'Have a look at these AXIHOME properties: '
    },
    he: {
      listH1: { ancien: 'דירות יד שנייה', neuf: 'דירות חדשות ופרויקטים חדשים בתל אביב, בת ים וגבעתיים' },
      listIntro: { ancien: 'דירות יד שנייה למכירה בתל אביב ובבת ים, שנבחרו ונבדקו על ידי AXIHOME. סננו לפי מה שחשוב לכם.', neuf: 'דירות חדשות ופרויקטים חדשים בתל אביב, בבת ים ובגבעתיים, שנבחרו על ידי AXIHOME: דירות על הנייר עם ערבות בנקאית וליווי אישי. סננו לפי מה שחשוב לכם.' },
      h1: 'חיפוש נכס', intro: 'דירות יד שנייה ופרויקטים חדשים שנבחרו על ידי AXIHOME. סננו לפי מה שחשוב לכם, והרשימה מתעדכנת מיד.',
      type: 'סוג נכס', all: 'הכול', neuf: 'פרויקטים חדשים', ancien: 'יד שנייה', ville: 'עיר', villes: 'כל הערים',
      pieces: 'חדרים', piecesAll: 'הכול', budget: 'תקציב', budgetAll: 'כל התקציבים',
      b: ['עד 1.5 מיליון ₪', 'בין 1.5 ל-2.5 מיליון ₪', 'בין 2.5 ל-4 מיליון ₪', 'בין 4 ל-6 מיליון ₪', 'בין 6 ל-8 מיליון ₪', 'בין 8 ל-10 מיליון ₪', 'בין 10 ל-14 מיליון ₪', 'מעל 14 מיליון ₪'],
      r: ['1–2 חדרים', '3 חדרים', '4 חדרים', '5 חדרים ומעלה'],
      more: 'סינון נוסף', less: 'פחות אפשרויות', deliv: 'כניסה', delivAll: 'לא משנה', delivNow: 'מיידית (יד שנייה)',
      delivBy: function (y) { return 'עד סוף ' + y; }, ext: 'עם מרפסת, מרפסת גג או גינה',
      sort: 'מיון', sortAsc: 'מחיר: מהנמוך לגבוה', sortDesc: 'מחיר: מהגבוה לנמוך', reset: 'ניקוי הסינון', go: 'חיפוש',
      count: function (p, r) {
        if (!p && !r) return 'לא נמצאו נכסים';
        var a = []; if (p) a.push(p > 1 ? p + ' פרויקטים חדשים' : 'פרויקט חדש אחד'); if (r) a.push(r > 1 ? r + ' דירות יד שנייה' : 'דירת יד שנייה אחת');
        return a.length > 1 ? a[0] + ' ו' + (/^\d/.test(a[1]) ? '-' : '') + a[1] : a[0];
      },
      loading: 'טוען נכסים…', error: 'החיפוש לא זמין כרגע. כתבו לנו בוואטסאפ ונחזור אליכם מהר.',
      newb: 'פרויקט חדש', resale: 'יד שנייה', delivered: 'מסירה', from: 'החל מ-', seeP: 'לצפייה בפרויקט', seeR: 'לצפייה בנכס',
      rooms: function (r) { return fmtNum(r) + ' חדרים'; },
      models: function (n) { return n > 1 ? n + ' דגמים' : ''; }, floor: function (f) { return f === 0 ? 'קומת קרקע' : 'קומה ' + f; },
      showMore: function (n) { return 'עוד ' + n + ' נכסים'; },
      noneT: 'כרגע אין נכס שמתאים לחיפוש הזה.',
      noneP: 'ספרו לנו מה אתם מחפשים ונעדכן אתכם ברגע שיגיע נכס מתאים. אפשר גם להרחיב את אחד הקריטריונים.',
      waBtn: 'כתבו לנו בוואטסאפ', formBtn: 'טופס יצירת קשר',
      waMsg: 'שלום, אני מחפש/ת נכס לפי הקריטריונים: ', share: 'שיתוף החיפוש', copy: 'העתקת קישור', copied: 'הקישור הועתק',
      shareMsg: 'תראו את הנכסים האלה של AXIHOME: '
    }
  }[LANG];

  // Villes connues (clé = ville en français normalisée). Une ville absente prend le libellé saisi dans le CMS.
  var CITIES = {
    'tel-aviv': ['Tel-Aviv', 'Tel Aviv', 'תל אביב'], 'bat-yam': ['Bat Yam', 'Bat Yam', 'בת ים'], 'jerusalem': ['Jérusalem', 'Jerusalem', 'ירושלים'],
    'netanya': ['Netanya', 'Netanya', 'נתניה'], 'raanana': ['Ra\'anana', 'Ra\'anana', 'רעננה'], 'herzliya': ['Herzliya', 'Herzliya', 'הרצליה'],
    'ramat-gan': ['Ramat Gan', 'Ramat Gan', 'רמת גן'], 'givatayim': ['Givatayim', 'Givatayim', 'גבעתיים'], 'holon': ['Holon', 'Holon', 'חולון'],
    'ashdod': ['Ashdod', 'Ashdod', 'אשדוד'], 'ashkelon': ['Ashkelon', 'Ashkelon', 'אשקלון'], 'haifa': ['Haïfa', 'Haifa', 'חיפה'],
    'kfar-saba': ['Kfar Saba', 'Kfar Saba', 'כפר סבא'], 'petah-tikva': ['Petah Tikva', 'Petah Tikva', 'פתח תקווה'],
    'rishon-lezion': ['Rishon LeZion', 'Rishon LeZion', 'ראשון לציון'], 'modiin': ['Modiin', 'Modi\'in', 'מודיעין'],
    'beit-shemesh': ['Beit Shemesh', 'Beit Shemesh', 'בית שמש'], 'hod-hasharon': ['Hod HaSharon', 'Hod HaSharon', 'הוד השרון'],
    'ramat-hasharon': ['Ramat HaSharon', 'Ramat HaSharon', 'רמת השרון'], 'eilat': ['Eilat', 'Eilat', 'אילת']
  };
  var ALIAS = { 'tel-aviv-yafo': 'tel-aviv', 'tel-aviv-jaffa': 'tel-aviv', 'tel-aviv-jaffo': 'tel-aviv', 'jerusalem-yerushalayim': 'jerusalem', 'herzlia': 'herzliya', 'raanana-': 'raanana', 'petach-tikva': 'petah-tikva', 'rishon-le-zion': 'rishon-lezion', 'modiin-maccabim-reut': 'modiin' };
  var LI = { fr: 0, en: 1, he: 2 }[LANG];
  var BUDGETS = [['0-1.5', 0, 1.5e6], ['1.5-2.5', 1.5e6, 2.5e6], ['2.5-4', 2.5e6, 4e6], ['4-6', 4e6, 6e6], ['6-8', 6e6, 8e6], ['8-10', 8e6, 10e6], ['10-14', 10e6, 14e6], ['14+', 14e6, Infinity]];
  var ROOMS = [['1-2', 0, 2.99], ['3', 3, 3.99], ['4', 4, 4.99], ['5', 5, 99]];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']
  };

  // ---------- Outils ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtNum(n) { return String(n).replace('.', LANG === 'fr' ? ',' : '.'); }
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  // Isolé en gauche-à-droite (LRI…PDI) : sinon, en hébreu, « 2 700 000 » s'affiche « 000 700 2 ».
  function price(n) { return '\u2066' + Math.round(n).toLocaleString('fr-FR').replace(/[\u00a0\u202f ]/g, '\u00a0') + '\u00a0₪\u2069'; }
  function key(s) {
    var k = String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return ALIAS[k] || k;
  }
  function titleCase(s) { return String(s || '').toLowerCase().replace(/(^|[\s-])\S/g, function (c) { return c.toUpperCase(); }); }
  function img(src, w, h) {
    var m = String(src || '').match(/^wix:image:\/\/v1\/([^\/]+)\/([^#]*)/);
    if (!m) return src || '';
    return 'https://static.wixstatic.com/media/' + m[1] + '/v1/fill/w_' + w + ',h_' + h + ',al_c,q_85,enc_auto/' + (m[2] || 'image.jpg');
  }
  function firstPart(s) { return String(s || '').split('·')[0].trim(); }
  function hidden(s) { return /masqu|hidden|attente|vendu|sold/i.test(s || ''); }
  // « Mai 2028 » -> { y: 2028, m: 4 }
  function parseDeliv(d) {
    var y = String(d || '').match(/(20\d\d)/); if (!y) return null;
    var w = String(d).toLowerCase().match(/[a-zéû]+/), m = w ? MOIS.indexOf(w[0]) : -1;
    return { y: +y[1], m: m < 0 ? 11 : m };
  }
  function delivLabel(d) {
    if (!d) return '';
    if (LANG === 'fr') return noPrev(d).trim().toLowerCase();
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

  function inRange(v, list, code) {
    if (!code) return true;
    for (var i = 0; i < list.length; i++) if (list[i][0] === code) return v != null && v >= list[i][1] && v < (list[i][2] === Infinity ? Infinity : list[i][2] + (list === ROOMS ? 0.01 : 0));
    return true;
  }
  function q(token, coll, lang) {
    var body = { dataCollectionId: coll, query: { paging: { limit: 1000 } } };
    if (lang) body.language = lang;
    return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': token }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { return (j.dataItems || []).map(function (i) { return i.data; }); });
  }

  // ---------- Données ----------
  var DATA = null; // { items: [...], cities: [[key,label,count]], years: [..] }
  function load() {
    return fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
      .then(function (r) { return r.json(); })
      .then(function (tk) {
        var t = tk.access_token;
        return Promise.all([
          q(t, 'Properties'),
          LANG === 'fr' ? Promise.resolve(null) : q(t, 'Properties', LANG).catch(function () { return null; }),
          q(t, 'Projets'),
          q(t, 'AxihomeProjectTypologies')
        ]);
      })
      .then(function (res) {
        var tr = {}; (res[1] || []).forEach(function (p) { tr[p._id] = p; });
        var items = [], cityLabels = {};
        function city(k, label) { if (k && !cityLabels[k]) cityLabels[k] = label; }
        res[0].forEach(function (p) {
          if (hidden(p.status) || !p.price) return;
          var t = tr[p._id] || p, k = key(p.city);
          city(k, t.city || p.city);
          items.push({
            kind: 'R', id: p._id, href: PRE + '/properties/' + encodeURIComponent(p._slug || p._id), pic: p.mainImage,
            city: k, title: t.title || p.title, place: [t.neighborhood || p.neighborhood, t.city || p.city].filter(Boolean).join(' · '),
            rooms: p.rooms, price: p.price, area: p.interiorArea, floor: p.floor, ext: (p.exteriorArea || 0) > 0, deliv: null
          });
        });
        var typos = res[3].filter(function (t) { return !hidden(t.status); });
        res[2].forEach(function (p) {
          if (hidden(p.status)) return;
          var slug = p._slug || p._id, k = key(firstPart(p.cityLine) || p.address);
          var lineFr = p.cityLine, line = LANG === 'en' ? (p.cityLineEn || lineFr) : LANG === 'he' ? (p.cityLineHe || lineFr) : lineFr;
          city(k, LANG === 'fr' ? titleCase(firstPart(lineFr)) : firstPart(line));
          var name = LANG === 'en' && p.cardTitleEn ? p.cardTitleEn : LANG === 'he' && p.cardTitleHe ? p.cardTitleHe : String(p.title || '').split(' — ')[0];
          if (LANG !== 'fr') name = name.split(/ — |: /)[0];
          var ty = typos.filter(function (t) { return t.projectSlug === slug || t.projectSlug === p._id; }).map(function (t) {
            return { rooms: t.rooms, price: t.priceFrom, area: t.interiorAreaMin, ext: (t.exteriorAreaMin || 0) > 0 };
          });
          items.push({
            kind: 'P', id: p._id, href: PRE + '/projets/' + encodeURIComponent(slug), pic: p.image || (p.gallery && p.gallery[0] && p.gallery[0].src),
            city: k, title: name, place: titleCase(line).replace(/ · /g, ' · '), typos: ty, price: p.priceFrom,
            deliv: parseDeliv(p.deliveryDisplay), delivTxt: delivLabel(p.deliveryDisplay)
          });
        });
        var count = {}; items.forEach(function (i) { count[i.city] = (count[i.city] || 0) + 1; });
        var cities = Object.keys(count).filter(Boolean).map(function (k) {
          var known = CITIES[k]; return [k, known ? known[LI] : cityLabels[k], count[k]];
        }).sort(function (a, b) { return b[2] - a[2] || String(a[1]).localeCompare(String(b[1])); });
        var now = new Date().getFullYear(), maxY = now;
        items.forEach(function (i) { if (i.deliv && i.deliv.y > maxY) maxY = i.deliv.y; });
        var years = []; for (var y = now; y <= Math.max(maxY, now + 2); y++) years.push(y);
        DATA = { items: items, cities: cities, years: years };
        return DATA;
      });
  }

  // ---------- Filtres ----------
  var KEYS = ['type', 'ville', 'pieces', 'budget', 'livraison', 'exterieur', 'tri'];
  function readState() {
    var s = {}, u = new URLSearchParams(location.search);
    KEYS.forEach(function (k) { s[k] = u.get(k) || ''; });
    // « 14+ » tapé tel quel dans une adresse arrive en « 14 » (le + devient une espace).
    s.budget = s.budget.replace(/ +$/, '+');
    // Pages Seconde main / Projets neufs : type présélectionné ; « tous » = choix explicite de tout voir.
    if (LIST && !u.has('type')) s.type = LIST;
    if (s.type === 'tous') s.type = '';
    if (s.budget && !BUDGETS.some(function (b) { return b[0] === s.budget; })) s.budget = '';
    return s;
  }
  function stateQuery(s) {
    var u = new URLSearchParams();
    KEYS.forEach(function (k) { if (s[k]) u.set(k, s[k]); });
    if (LIST && !s.type) u.set('type', 'tous');
    if (LIST && s.type === LIST) u.delete('type');
    var str = u.toString(); return str ? '?' + str : '';
  }
  // Renvoie null si le bien ne correspond pas ; sinon, pour un projet, la liste des typologies qui correspondent.
  function match(i, s) {
    if (s.type === 'neuf' && i.kind !== 'P') return null;
    if (s.type === 'ancien' && i.kind !== 'R') return null;
    if (s.ville && i.city !== s.ville) return null;
    if (s.livraison) {
      if (s.livraison === 'now') { if (i.kind !== 'R') return null; }
      else if (i.kind === 'P' && (!i.deliv || i.deliv.y > +s.livraison)) return null;
    }
    function ok(x) { return inRange(x.rooms, ROOMS, s.pieces) && inRange(x.price, BUDGETS, s.budget) && (!s.exterieur || x.ext); }
    if (i.kind === 'R') return ok(i) ? [] : null;
    if (!i.typos.length) return (s.pieces || s.budget || s.exterieur) ? null : [];
    var m = i.typos.filter(ok);
    return m.length ? m : null;
  }
  function results(s) {
    var out = [];
    DATA.items.forEach(function (i) {
      var m = match(i, s); if (!m) return;
      var p = i.kind === 'P' ? (m.length ? Math.min.apply(null, m.map(function (t) { return t.price || Infinity; })) : i.price || Infinity) : i.price;
      out.push({ i: i, m: m, p: p });
    });
    var dir = s.tri === 'prix-desc' ? -1 : 1;
    out.sort(function (a, b) { return dir * ((a.p || 0) - (b.p || 0)); });
    return out;
  }
  function criteriaText(s) {
    var a = [];
    if (s.type) a.push(s.type === 'neuf' ? T.neuf : T.ancien);
    if (s.ville) { var c = (DATA ? DATA.cities : []).filter(function (x) { return x[0] === s.ville; })[0]; a.push(c ? c[1] : s.ville); }
    ROOMS.forEach(function (r, k) { if (r[0] === s.pieces) a.push(T.r[k]); });
    BUDGETS.forEach(function (b, k) { if (b[0] === s.budget) a.push(T.b[k]); });
    if (s.livraison) a.push(T.deliv + ' : ' + (s.livraison === 'now' ? T.delivNow : T.delivBy(s.livraison)));
    if (s.exterieur) a.push(T.ext);
    return a.join(', ');
  }

  // ---------- Styles ----------
  var css = [
    '#axr,#axrb{--ink:#00050B;--txt:#4F4F4F;--bord:#9F200F;--sal:#FAAC9B;--pale:#FCEDE8;--line:#DADFE5;font-family:oktah-round,Onest,Arial,sans-serif;color:var(--txt);font-size:16px;line-height:1.5;box-sizing:border-box}',
    ':where(#axr,#axrb) *{box-sizing:border-box;margin:0;padding:0}',
    ':where(#axr,#axrb) a{text-decoration:none;color:inherit}',
    '#axr{max-width:1240px;width:100%;margin:0 auto;padding:56px 40px 60px}',
    '#axr h1{color:var(--ink);font-weight:700;font-size:48px;line-height:1.1;letter-spacing:-.01em;margin-bottom:12px}',
    '#axr .intro{font-size:18px;max-width:820px;margin-bottom:26px}',
    '.axr-f{background:var(--pale);border-radius:20px;padding:20px 22px}',
    '.axr-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}',
    '.axr-f label{display:block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink);margin-bottom:6px}',
    '.axr-f select{width:100%;height:48px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-size:16px;padding:0 12px;cursor:pointer}',
    '.axr-f select:focus{outline:2px solid var(--sal);outline-offset:1px}',
    '.axr-opts{display:flex;gap:20px;align-items:center;flex-wrap:wrap;margin-top:14px;font-size:15px}',
    '.axr-lnk{background:none;border:0;color:var(--bord);text-decoration:underline;font:inherit;font-size:15px;cursor:pointer}',
    '.axr-more{display:none;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:14px;align-items:end}',
    '.axr-more.on{display:grid}',
    '.axr-chk{display:flex;gap:10px;align-items:center;height:48px;font-size:15px;color:var(--ink);cursor:pointer}',
    '.axr-chk input{width:20px;height:20px;accent-color:var(--bord)}',
    '#axr .bar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin:26px 0 18px}',
    '#axr .count{font-size:17px;color:var(--ink);font-weight:600}',
    '#axr .bar select{height:42px;border:1px solid var(--line);border-radius:10px;background:#fff;font:inherit;font-size:15px;padding:0 10px;color:var(--ink)}',
    '#axr .card{display:grid;grid-template-columns:40% 60%;border:1px solid var(--line);border-radius:22px;overflow:hidden;margin-bottom:22px;background:#fff;transition:box-shadow .2s}',
    '#axr .card:hover{box-shadow:0 10px 30px rgba(0,5,11,.08)}',
    '#axr .ph{position:relative;min-height:270px;background:#E9EEF2}',
    '#axr .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '#axr .tag{position:absolute;top:14px;left:14px;background:#fff;color:var(--ink);font-size:13px;font-weight:600;padding:5px 13px;border-radius:20px}',
    '#axr .tag.n{background:#087EA7;color:#fff}',
    '#axr .tx{padding:24px 28px;display:flex;flex-direction:column}',
    '#axr .city{font-size:13px;letter-spacing:.12em;text-transform:uppercase}',
    '#axr h2{color:var(--ink);font-weight:700;font-size:26px;line-height:1.2;margin:6px 0 8px}',
    '#axr .facts{font-size:15.5px;margin-bottom:10px}',
    '#axr .price{font-size:26px;font-weight:700;color:var(--ink);margin-bottom:12px}',
    '#axr .price small{font-size:15px;font-weight:400;margin-right:6px}',
    '#axr ul{list-style:none;margin:4px 0 16px}',
    '#axr li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line);font-size:15.5px;color:var(--ink)}',
    '#axr li:last-child{border-bottom:1px solid var(--line)}#axr li span:first-child{font-weight:600}#axr li em{font-style:normal;color:var(--txt);font-weight:400}',
    '#axr .btn{margin-top:auto;align-self:flex-start;background:var(--bord);color:#fff;padding:12px 28px;border-radius:30px;font-weight:500;font-size:16px}',
    '#axr .more{display:block;margin:6px auto 0;background:#fff;border:1px solid var(--bord);color:var(--bord);border-radius:30px;padding:12px 30px;font:inherit;font-size:16px;cursor:pointer}',
    '#axr .none{border:1px solid var(--line);border-radius:22px;padding:34px 30px;text-align:center}',
    '#axr .none h2{font-size:24px;margin:0 0 10px}#axr .none p{max-width:620px;margin:0 auto 22px}',
    '#axr .acts{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}',
    '#axr .wa{background:#25D366;color:#fff;padding:12px 26px;border-radius:30px;font-weight:600}',
    '#axr .ghost{border:1px solid var(--bord);color:var(--bord);padding:11px 26px;border-radius:30px}',
    '#axr .share{display:flex;gap:18px;justify-content:center;margin-top:30px;font-size:15px;flex-wrap:wrap}',
    '#axr .share a,#axr .share button{color:var(--bord);text-decoration:underline;background:none;border:0;font:inherit;cursor:pointer}',
    '#axr .msg{padding:30px 0;font-size:17px}',
    // Barre de l'accueil : mêmes bords que les cartes « Nos biens » (marges de la liste Wix #comp-mx3ddor5, en % d'une page de 1920 px au plus)
    '#axrb{width:100%;max-width:1920px;margin:0 auto}',
    '#axrb .axr-f{background:#fff;box-shadow:0 10px 34px rgba(0,5,11,.10);margin:0 7.864% 0 6.259%;padding:clamp(20px,1.7vw,32px) clamp(20px,1.8vw,34px);border-radius:24px}',
    '#axrb .axr-row{grid-template-columns:repeat(4,1fr) auto;align-items:end;gap:clamp(12px,1.1vw,20px)}',
    '#axrb label{font-size:clamp(13px,.95vw,16px);margin-bottom:8px}',
    '#axrb select{height:clamp(50px,3.7vw,64px);font-size:clamp(16px,1.2vw,20px);padding:0 clamp(10px,.9vw,16px)}',
    '#axrb .go{height:clamp(50px,3.7vw,64px);border:0;border-radius:32px;background:var(--bord);color:#fff;font:inherit;font-size:clamp(16px,1.2vw,20px);font-weight:500;padding:0 clamp(28px,2.6vw,48px);cursor:pointer}',
    '[dir=rtl] #axr .tag,#axr[dir=rtl] .tag{left:auto;right:14px}',
    '#axr[dir=rtl] .price small{margin-right:0;margin-left:6px}',
    '#axr[dir=rtl] .btn{align-self:flex-end}',
    '#axr[dir=rtl],#axrb[dir=rtl]{font-family:Assistant,Arial,sans-serif}',
    '#axr[dir=rtl] h1,#axr[dir=rtl] h2{font-family:Assistant,Arial,sans-serif;font-weight:800}',
    '@media (max-width:900px){.axr-row,.axr-more{grid-template-columns:1fr 1fr}#axrb .axr-row{grid-template-columns:1fr 1fr}#axrb .go{grid-column:1/-1}}',
    '@media (max-width:1000px){#axrb .axr-f{margin:0 5.3%;padding:18px 16px;border-radius:20px}}',
    '@media (max-width:750px){',
    '#axr{padding:26px 16px 40px}#axr h1{font-size:32px}#axr .intro{font-size:16px;margin-bottom:18px}',
    '.axr-f{padding:16px 14px;border-radius:16px}.axr-row,.axr-more{gap:10px}',
    '.axr-f label{font-size:11.5px;margin-bottom:4px}.axr-f select{height:44px;font-size:15px;padding:0 8px}',
    '#axr .card{grid-template-columns:1fr;border-radius:18px}#axr .ph{min-height:210px}',
    '#axr .tx{padding:16px 16px 20px}#axr h2{font-size:21px}#axr .price{font-size:22px}',
    '#axr .btn{align-self:stretch;text-align:center}#axr .bar{margin:18px 0 14px}',
    '#axrb label{font-size:12.5px;margin-bottom:5px}#axrb .axr-f{padding:18px 14px}#axrb .axr-row{gap:12px 8px;grid-template-columns:.88fr 1.12fr}#axrb select{height:50px;font-size:16px;padding:0;padding-inline-start:8px}#axrb .go{height:52px;font-size:17px}',
    '}'
  ].join('\n');

  // ---------- Rendu ----------
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function selects(s) {
    var h = '<div class="axr-row">';
    h += '<div><label for="axr-type">' + T.type + '</label><select id="axr-type" data-k="type">' + opt('', T.all, s.type) + opt('neuf', T.neuf, s.type) + opt('ancien', T.ancien, s.type) + '</select></div>';
    h += '<div><label for="axr-ville">' + T.ville + '</label><select id="axr-ville" data-k="ville">' + opt('', T.villes, s.ville);
    (DATA ? DATA.cities : []).forEach(function (c) { h += opt(c[0], c[1], s.ville); });
    if (s.ville && DATA && !DATA.cities.some(function (c) { return c[0] === s.ville; })) h += opt(s.ville, CITIES[s.ville] ? CITIES[s.ville][LI] : s.ville, s.ville);
    h += '</select></div>';
    h += '<div><label for="axr-pieces">' + T.pieces + '</label><select id="axr-pieces" data-k="pieces">' + opt('', T.piecesAll, s.pieces);
    ROOMS.forEach(function (r, k) { h += opt(r[0], T.r[k], s.pieces); });
    h += '</select></div>';
    h += '<div><label for="axr-budget">' + T.budget + '</label><select id="axr-budget" data-k="budget">' + opt('', T.budgetAll, s.budget);
    BUDGETS.forEach(function (b, k) { h += opt(b[0], T.b[k], s.budget); });
    h += '</select></div>';
    return h;
  }

  function factsR(i) {
    var a = [];
    if (i.rooms) a.push(T.rooms(i.rooms));
    if (i.area) a.push(fmtNum(Math.round(i.area)) + ' m²');
    if (i.floor != null && i.floor !== '') a.push(T.floor(i.floor));
    return a.join(' · ');
  }
  function cardR(i) {
    var h = '<a class="card" href="' + esc(i.href) + '"><div class="ph">';
    if (i.pic) h += '<img src="' + esc(img(i.pic, 760, 560)) + '" alt="' + esc(i.title) + '" loading="lazy">';
    h += '<span class="tag">' + T.resale + '</span></div><div class="tx">';
    if (i.place) h += '<div class="city">' + esc(i.place) + '</div>';
    h += '<h2>' + esc(i.title) + '</h2><div class="facts">' + esc(factsR(i)) + '</div>';
    h += '<div class="price">' + price(i.price) + '</div>';
    return h + '<span class="btn">' + T.seeR + '</span></div></a>';
  }
  function cardP(i, m) {
    var h = '<a class="card" href="' + esc(i.href) + '"><div class="ph">';
    if (i.pic) h += '<img src="' + esc(img(i.pic, 760, 560)) + '" alt="' + esc(i.title) + '" loading="lazy">';
    h += '<span class="tag n">' + T.newb + (i.delivTxt ? ' · ' + T.delivered + ' ' + esc(i.delivTxt) : '') + '</span></div><div class="tx">';
    if (i.place) h += '<div class="city">' + esc(i.place) + '</div>';
    h += '<h2>' + esc(i.title) + '</h2>';
    var list = m.length ? m : i.typos;
    var by = {};
    list.forEach(function (t) {
      if (!t.rooms) return;
      var g = by[t.rooms] || (by[t.rooms] = { r: t.rooms, n: 0, p: Infinity });
      g.n++; if (t.price) g.p = Math.min(g.p, t.price);
    });
    var rows = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.r - b.r; });
    var minP = rows.reduce(function (x, g) { return Math.min(x, g.p); }, Infinity);
    if (minP === Infinity && i.price) minP = i.price;
    if (minP < Infinity) h += '<div class="price"><small>' + T.from + '</small>' + price(minP) + '</div>';
    if (rows.length) h += '<ul>' + rows.map(function (g) {
      var mo = T.models(g.n);
      return '<li><span>' + esc(T.rooms(g.r)) + (mo ? ' <em>· ' + esc(mo) + '</em>' : '') + '</span><span>' + (g.p < Infinity ? T.from + (LANG === 'he' ? '' : ' ') + price(g.p) : '') + '</span></li>';
    }).join('') + '</ul>';
    return h + '<span class="btn">' + T.seeP + '</span></div></a>';
  }

  function pageView(root) {
    var s = readState(), shown = PAGE_SIZE;
    var h1 = LIST ? T.listH1[LIST] : T.h1;
    root.innerHTML = '<h1>' + h1 + '</h1><p class="intro">' + (LIST && T.listIntro ? T.listIntro[LIST] : T.intro) + '</p>' +
      '<div class="axr-f"></div><div class="bar"><div class="count" aria-live="polite"></div><div class="srt"></div></div><div class="list"><p class="msg">' + T.loading + '</p></div>';
    var F = root.querySelector('.axr-f'), L = root.querySelector('.list'), C = root.querySelector('.count'), S = root.querySelector('.srt');
    var moreOpen = !!(s.livraison || s.exterieur);

    function drawFilters() {
      var h = selects(s) + '</div>';
      h += '<div class="axr-more' + (moreOpen ? ' on' : '') + '"><div><label for="axr-liv">' + T.deliv + '</label><select id="axr-liv" data-k="livraison">' + opt('', T.delivAll, s.livraison) + opt('now', T.delivNow, s.livraison);
      (DATA ? DATA.years : []).forEach(function (y) { h += opt(String(y), T.delivBy(y), s.livraison); });
      h += '</select></div><label class="axr-chk" style="grid-column:span 2"><input type="checkbox" data-k="exterieur"' + (s.exterieur ? ' checked' : '') + '> ' + T.ext + '</label></div>';
      h += '<div class="axr-opts"><button type="button" class="axr-lnk" data-a="more">' + (moreOpen ? T.less : T.more) + '</button>';
      if (KEYS.some(function (k) { return k !== 'tri' && s[k]; })) h += '<button type="button" class="axr-lnk" data-a="reset">' + T.reset + '</button>';
      F.innerHTML = h + '</div>';
      S.innerHTML = '<label class="axr-vh" for="axr-tri" style="position:absolute;left:-9999px">' + T.sort + '</label><select id="axr-tri" data-k="tri">' + opt('', T.sortAsc, s.tri) + opt('prix-desc', T.sortDesc, s.tri) + '</select>';
    }
    function drawList() {
      if (!DATA) return;
      var r = results(s), nP = 0, nR = 0;
      r.forEach(function (x) { if (x.i.kind === 'P') nP++; else nR++; });
      C.textContent = T.count(nP, nR);
      var url = location.origin + location.pathname + stateQuery(s);
      if (!r.length) {
        var crit = criteriaText(s);
        L.innerHTML = '<div class="none"><h2>' + T.noneT + '</h2><p>' + T.noneP + '</p><div class="acts">' +
          '<a class="wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent(T.waMsg + (crit || '-') + '\n' + url) + '">' + T.waBtn + '</a>' +
          '<a class="ghost" href="' + PRE + '/#Contact%20Us">' + T.formBtn + '</a></div></div>';
        return;
      }
      var h = r.slice(0, shown).map(function (x) { return x.i.kind === 'P' ? cardP(x.i, x.m) : cardR(x.i); }).join('');
      if (r.length > shown) h += '<button type="button" class="more" data-a="show">' + T.showMore(Math.min(PAGE_SIZE, r.length - shown)) + '</button>';
      h += '<div class="share"><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(T.shareMsg + url) + '">' + T.share + '</a>' +
        '<button type="button" data-a="copy">' + T.copy + '</button></div>';
      L.innerHTML = h;
    }
    function update(push) {
      shown = PAGE_SIZE;
      try { history.replaceState(history.state, '', location.pathname + stateQuery(s) + location.hash); } catch (e) {}
      drawFilters(); drawList();
    }
    root.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      s[k] = e.target.type === 'checkbox' ? (e.target.checked ? '1' : '') : e.target.value;
      update();
    });
    root.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-a]'); if (!a) return;
      var act = a.getAttribute('data-a');
      if (act === 'more') { moreOpen = !moreOpen; drawFilters(); }
      else if (act === 'reset') { KEYS.forEach(function (k) { if (k !== 'tri') s[k] = ''; }); update(); }
      else if (act === 'show') { shown += PAGE_SIZE; drawList(); }
      else if (act === 'copy') {
        var u = location.origin + location.pathname + stateQuery(s);
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { a.textContent = T.copied; }, function () { prompt(T.copy, u); });
      }
    });
    drawFilters();
    load().then(function () { drawFilters(); drawList(); }).catch(function (e) {
      if (window.console) console.warn('AXIHOME recherche', e);
      L.innerHTML = '<div class="none"><p>' + T.error + '</p><div class="acts"><a class="wa" target="_blank" rel="noopener" href="https://wa.me/' + WA + '">' + T.waBtn + '</a></div></div>';
    });
  }

  function barView(root) {
    var s = { type: '', ville: '', pieces: '', budget: '' };
    function draw() {
      root.innerHTML = '<form class="axr-f" role="search">' + selects(s) + '<button class="go" type="submit">' + T.go + '</button></div></form>';
    }
    root.addEventListener('change', function (e) { var k = e.target.getAttribute('data-k'); if (k) s[k] = e.target.value; });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = PRE + '/rechercher' + stateQuery(s);
    });
    draw();
    load().then(draw).catch(function () {});
  }

  // ---------- Insertion dans la page Wix ----------
  function anchor() {
    if (TEST && TEST.anchor) return document.querySelector(TEST.anchor);
    var main = document.querySelector('main'); if (!main) return null;
    var secs = main.querySelectorAll('section');
    return MODE === 'bar' ? (window.AXR_HOME_ANCHOR ? document.querySelector(window.AXR_HOME_ANCHOR) : secs[0]) : secs[0];
  }
  function place(root) {
    var a = anchor(); if (!a) return false;
    // Accueil : en bas de la première section (sous l'image principale). Page recherche : en tête de la première section.
    if (MODE === 'bar') a.appendChild(root);
    else { a.insertBefore(root, a.firstChild); if (LIST) a.setAttribute('data-axr-host', ''); }
    return true;
  }
  var started = false;
  function start() {
    if (started || !anchor()) return;
    started = true;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (LIST) {
      // Masque la liste Wix d'origine (et le bloc projets-liste.js) : seul le bloc de recherche reste.
      var hide = document.createElement('style');
      hide.textContent = 'main section:not([data-axr-host]){display:none!important}[data-axr-host]>:not(#axr){display:none!important}#axl{display:none!important}';
      document.head.appendChild(hide);
    }
    var root = document.createElement('div'); root.id = ROOT_ID;
    if (LANG === 'he') root.setAttribute('dir', 'rtl');
    root.style.flexShrink = '0'; // la section Wix est une colonne flex : sans cela le bloc est écrasé
    if (MODE === 'page') root.style.minHeight = '70vh';
    if (MODE === 'bar') root.style.margin = '28px auto';
    place(root);
    // Wix réhydrate la page après chargement et peut retirer le bloc : on le remet en place (30 s)
    var t0 = Date.now(), keep = setInterval(function () {
      if (Date.now() - t0 > 30000) { clearInterval(keep); return; }
      if (!root.isConnected) place(root);
    }, 300);
    if (MODE === 'page') pageView(root); else barView(root);
  }
  var obs = new MutationObserver(start);
  obs.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', start);
  start();
  setTimeout(function () { obs.disconnect(); }, 20000);
})();
// Fiches de revente (/properties/<slug>, /en/..., /he/...) : bouton « Partager » flottant en bas à gauche
// (WhatsApp, Facebook, LinkedIn, copier le lien ; partage natif du téléphone sur mobile).
// Partage l'adresse propre de la page et son titre, jamais d'adresse exacte en plus.
(function () {
  var m = location.pathname.match(/^\/(?:(en|he)\/)?properties\/[^\/?#]+/);
  if (!m || document.getElementById('axs')) return;
  var L = m[1] || 'fr';
  var T = { fr: ['Partager', 'Copier le lien', 'Lien copié'], en: ['Share', 'Copy link', 'Link copied'], he: ['שיתוף', 'העתקת קישור', 'הקישור הועתק'] }[L];
  var P = {
    sh: '<path d="M18 16a3 3 0 0 0-2.4 1.2l-6.8-3.4a3 3 0 0 0 0-1.6l6.8-3.4A3 3 0 1 0 15 7c0 .3 0 .5.1.8L8.3 11.2a3 3 0 1 0 0 3.6l6.8 3.4A3 3 0 1 0 18 16z"/>',
    wa: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3z"/>',
    fb: '<path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7l.3-3z"/>',
    li: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
    ln: '<path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-2.1 2.1-1.4-1.4 2.1-2.1a1 1 0 1 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 1 1-4.2-4.2l2.1-2.1 1.4 1.4-2.1 2.1a1 1 0 1 0 1.4 1.4l3.5-3.5a1 1 0 0 1 1.4 0z"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[k] + '</svg>'; }
  function go() {
    if (document.getElementById('axs') || !document.body) return;
    var url = location.origin + location.pathname, u = encodeURIComponent(url);
    var title = String(document.title || '').replace(/\s*\|\s*Axihome\s*$/i, '');
    var txt = encodeURIComponent(title + ' | AXIHOME\n' + url);
    var st = document.createElement('style');
    st.textContent = [
      // Ordinateur : à droite du bouton d'accessibilité (20 px + 52 px de large), sans le cacher
      '#axs{position:fixed;left:84px;bottom:24px;z-index:9998;font:500 14px oktah-round,Onest,Arial,sans-serif}',
      '#axs>button{display:flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:30px;border:1px solid #DADFE5;background:#fff;color:#00050B;cursor:pointer;font:inherit;box-shadow:0 4px 14px rgba(0,5,11,.12)}',
      '#axs svg{width:18px;height:18px;fill:currentColor}',
      '#axs .m{position:absolute;bottom:52px;left:0;display:none;flex-direction:column;gap:4px;background:#fff;border:1px solid #DADFE5;border-radius:16px;padding:8px;box-shadow:0 8px 24px rgba(0,5,11,.15);min-width:190px}',
      '#axs.on .m{display:flex}',
      '#axs .m a,#axs .m button{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;color:#00050B;text-decoration:none;background:none;border:0;cursor:pointer;font:inherit;text-align:start}',
      '#axs .m a:hover,#axs .m button:hover{background:#F0F4F8}',
      '#axs .ok{color:#1F7A45}',
      // Téléphone : petite icône ronde sans texte (le nom reste lu par les lecteurs d'écran), centrée au-dessus du bouton d'accessibilité
      '@media (max-width:750px){#axs{left:24px;bottom:82px}#axs>button{width:44px;height:44px;padding:0;justify-content:center;border-radius:50%}#axs>button svg{width:20px;height:20px}#axs>button span{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'axs'; if (L === 'he') d.setAttribute('dir', 'rtl');
    d.innerHTML = '<button type="button" aria-expanded="false" aria-label="' + T[0] + '">' + ic('sh') + '<span>' + T[0] + '</span></button><div class="m">' +
      '<a href="https://wa.me/?text=' + txt + '" target="_blank" rel="noopener">' + ic('wa') + 'WhatsApp</a>' +
      '<a href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener">' + ic('fb') + 'Facebook</a>' +
      '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '" target="_blank" rel="noopener">' + ic('li') + 'LinkedIn</a>' +
      '<button type="button" class="cp">' + ic('ln') + '<span>' + T[1] + '</span></button></div>';
    var b = d.firstChild, cp = d.querySelector('.cp');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (navigator.share && matchMedia('(pointer:coarse)').matches) { navigator.share({ title: title + ' | AXIHOME', url: url }).catch(function () {}); return; }
      var on = d.classList.toggle('on'); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.classList.remove('on'); });
    cp.addEventListener('click', function () {
      var sp = cp.querySelector('span');
      var done = function () { sp.textContent = T[2]; cp.classList.add('ok'); setTimeout(function () { sp.textContent = T[1]; cp.classList.remove('ok'); }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () {});
    });
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  setTimeout(go, 3000);
})();
// Fiches de revente : section « Visite vidéo » séparée des photos.
// Lit le champ CMS Properties.videos ([{src, poster, title}]) ; à défaut, reprend les vidéos de la galerie
// (wix:video://v1/<id>/...). Lecteur vidéo natif (lecture sur place, aussi sur mobile), placé juste au-dessus du titre « Photos ».
(function () {
  var m = location.pathname.match(/^\/(?:(en|he)\/)?properties\/([^\/?#]+)/);
  if (!m) return;
  var L = m[1] || 'fr', SLUG = decodeURIComponent(m[2]);
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1', API = 'https://www.wixapis.com';
  var TT = { fr: 'Visite vidéo', en: 'Video tour', he: 'סיור וידאו' }[L];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fromGallery(g) {
    return (g || []).filter(function (x) { return x && x.type === 'video' && /^wix:video:\/\/v1\//.test(x.src || ''); }).map(function (x) {
      var id = x.src.replace('wix:video://v1/', '').split('/')[0];
      var pu = (x.src.match(/posterUri=([^&]+)/) || [])[1];
      return { src: 'https://video.wixstatic.com/video/' + id + '/480p/mp4/file.mp4', poster: pu ? 'https://static.wixstatic.com/media/' + pu : '' };
    });
  }
  function photosTitle() {
    var hs = document.querySelectorAll('main h2');
    for (var i = 0; i < hs.length; i++) if (/^(Photos|תמונות|Gallery|Galerie photos?)$/i.test(hs[i].textContent.trim())) return hs[i];
    return null;
  }
  function render(vids) {
    var st = document.createElement('style');
    st.textContent = [
      '#axv{max-width:980px;margin:0 auto;padding:0 0 36px;text-align:center;font-family:oktah-round,Onest,Arial,sans-serif}',
      '#axv h2{font-size:32px;font-weight:700;margin:0;color:#00050B}',
      '#axv .ul{width:160px;height:3px;background:#1F7A8C;margin:14px auto 28px;border-radius:2px}',
      '#axv .vv{display:flex;flex-wrap:wrap;justify-content:center;gap:24px}',
      '#axv figure{margin:0;width:320px;max-width:100%}',
      '#axv video{width:100%;aspect-ratio:9/16;background:#000;border-radius:20px;display:block;object-fit:cover}',
      '#axv figcaption{font-size:14px;margin-top:8px;color:#4A5563}',
      '@media (max-width:750px){#axv h2{font-size:26px}#axv figure{width:100%}}'
    ].join('\n');
    var root = document.createElement('div'); root.id = 'axv'; if (L === 'he') root.setAttribute('dir', 'rtl');
    root.innerHTML = '<h2>' + TT + '</h2><div class="ul"></div><div class="vv">' + vids.map(function (v) {
      return '<figure><video controls playsinline preload="metadata"' + (v.poster ? ' poster="' + esc(v.poster) + '"' : '') + ' src="' + esc(v.src) + '"></video>' +
        (v.title && v.title !== 'Visite vidéo' ? '<figcaption>' + esc(v.title) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
    function place() {
      if (root.isConnected) return true;
      // dans le bloc texte du titre « Photos » : la mise en page Wix (grille) garde alors l'ordre et la hauteur
      var h = photosTitle(); if (!h || !h.parentNode) return false;
      if (!document.getElementById('axv-st')) { st.id = 'axv-st'; document.head.appendChild(st); }
      h.parentNode.insertBefore(root, h); return true;
    }
    var t0 = Date.now(), keep = setInterval(function () { if (Date.now() - t0 > 30000) { clearInterval(keep); return; } place(); }, 400);
    place();
  }
  fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
    .then(function (r) { return r.json(); })
    .then(function (tk) {
      return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': tk.access_token },
        body: JSON.stringify({ dataCollectionId: 'Properties', query: { filter: { _slug: SLUG }, paging: { limit: 1 } } }) });
    })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      var p = ((j.dataItems || [])[0] || {}).data; if (!p) return;
      var v = p.videos; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = null; } }
      v = (v || []).filter(function (x) { return x && x.src; });
      if (!v.length) v = fromGallery(p.gallery);
      if (v.length) render(v);
    })
    .catch(function () {});
})();
// Fiches de revente : images différentes selon la langue (ex. plans annotés en FR / EN / HE).
// Champ CMS Properties.mediaByLang = { "<id média FR>": { "en": "<id média EN>", "he": "<id média HE>" } }
// (id sans extension, ex. "e39aef_3c90...").  La galerie Wix n'est pas traduisible : sur /en et /he, on remplace
// l'id du média dans les src / srcset / href / style des images (vignettes, galerie, visionneuse plein écran).
(function () {
  var m = location.pathname.match(/^\/(en|he)\/properties\/([^\/?#]+)/);
  if (!m) return;
  var L = m[1], SLUG = decodeURIComponent(m[2]);
  var CLIENT = 'c7f69d37-b598-4517-a461-ec87ce2b5ce1', API = 'https://www.wixapis.com';
  var ATTRS = ['src', 'srcset', 'href', 'style', 'data-src', 'data-srcset'];
  function start(map) {
    var pairs = Object.keys(map).filter(function (k) { return map[k] && map[k][L]; }).map(function (k) { return [k, map[k][L]]; });
    if (!pairs.length) return;
    function fixEl(el) {
      if (!el.getAttribute) return;
      for (var i = 0; i < ATTRS.length; i++) {
        var v = el.getAttribute(ATTRS[i]); if (!v) continue;
        var n = v;
        for (var j = 0; j < pairs.length; j++) if (n.indexOf(pairs[j][0]) >= 0) n = n.split(pairs[j][0]).join(pairs[j][1]);
        if (n !== v) el.setAttribute(ATTRS[i], n);
      }
    }
    function fixTree(root) {
      fixEl(root);
      if (root.querySelectorAll) root.querySelectorAll('img,source,a,[style],[data-src]').forEach(fixEl);
    }
    fixTree(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (mu) {
        if (mu.type === 'attributes') fixEl(mu.target);
        else mu.addedNodes.forEach(function (nd) { if (nd.nodeType === 1) fixTree(nd); });
      });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ATTRS });
  }
  fetch(API + '/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: CLIENT, grantType: 'anonymous' }) })
    .then(function (r) { return r.json(); })
    .then(function (tk) {
      return fetch(API + '/wix-data/v2/items/query', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': tk.access_token },
        body: JSON.stringify({ dataCollectionId: 'Properties', query: { filter: { _slug: SLUG }, paging: { limit: 1 } } }) });
    })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      var p = ((j.dataItems || [])[0] || {}).data; if (!p) return;
      var mp = p.mediaByLang; if (typeof mp === 'string') { try { mp = JSON.parse(mp); } catch (e) { mp = null; } }
      if (mp && typeof mp === 'object') start(mp);
    })
    .catch(function () {});
})();
// Toutes les pages (FR/EN/HE) : menu du haut sur fond blanc, qui reste fixe et devient plus fin dès qu'on descend.
// En haut de page : filet rose sous le menu. En descendant : ombre légère. Uniquement du style : liens et textes restent ceux de Wix.
// La place du menu est réservée dans la page (header::before), le contenu ne bouge donc pas quand le menu s'affine.
// Retour arrière : retirer ce bloc.
(function () {
  if (document.getElementById('ax-menu')) return;
  var root = document.documentElement, SEC = 'header.S829f_>section,header[class*="-container"]>section', S = 'html.axm header>section', SLIM = 'html.axm-slim header>section';
  function sec() { return document.querySelector(SEC); }
  function id(k) { return ' [id$="_r_comp-' + k + '"]'; }
  var ROW = id('mdr142kt'), BG = id('mhs1biva'), INNER = ' [class*="mdr142kt-container"]',
    LOGO = id('mozs9svo') + ':not(wow-image)', LOGO_M = id('mozw7ewy') + ':not(wow-image)', NAV = id('mozjn86d'), WA = id('mpcuj9r1'), LANG = id('mx240l10');
  function r(sel, css) { return sel + '{' + css.replace(/;/g, '!important;') + '}'; }
  var st = document.createElement('style');
  st.id = 'ax-menu';
  // En haut de page (S) puis version fine en descendant (SLIM) : même ligne logo, liens, langue ; seules les tailles changent.
  // Le style du haut de page est aussi dans le code Wix « Menu du haut fond blanc » (en-tête), pour éviter un saut au chargement : changer les deux.
  // Le bouton WhatsApp du menu est masqué (demande de Yoel, 24/12) : la bulle flottante le remplace.
  st.textContent = [
    r('html.axm', 'scroll-padding-top:84px;'),
    r('html.axm header', 'z-index:9000;'),
    'html.axm header::before{content:"";display:block;height:var(--axm-h)}',
    r(S, 'position:fixed;top:0;left:0;right:0;width:100%;z-index:9000;background:#fff;border-bottom:2px solid #EBD5D0;box-sizing:border-box;'),
    r(S + BG, 'background:#fff;'),
    r(S + ROW, 'height:116px;min-height:0;'),
    r(S + INNER, 'display:flex;align-items:center;justify-content:space-between;gap:20px;height:116px;min-height:0;padding:0 clamp(16px,3vw,64px);box-sizing:border-box;'),
    r([LOGO, LOGO_M, NAV, LANG].map(function (k) { return S + k; }).join(','), 'margin:0;align-self:center;flex:0 0 auto;'),
    r(S + WA, 'display:none;'),
    r(S + LOGO + ',' + S + LOGO_M, 'width:200px;height:142px;margin:-14px -23px;'), // le fichier du logo a des marges vides : on les laisse déborder
    r(SLIM, 'border-bottom-color:transparent;box-shadow:0 2px 14px rgba(0,5,11,.14);'),
    r(SLIM + ROW + ',' + SLIM + INNER, 'height:72px;'),
    // Version fine : la ligne « ISRAEL REAL ESTATE » ferait 3 ou 4 px de haut, donc illisible et floue. On la coupe (clip-path)
    // et on agrandit le reste : toit + AXIHOME plus nets. Le fichier du logo n'est pas modifié.
    r(SLIM + LOGO + ',' + SLIM + LOGO_M, 'width:150px;height:106px;margin:-13px -17px -23px;clip-path:inset(0 0 25% 0);'),
    // Liens répartis sur la largeur libre, sans passer sous le choix de langue.
    '@media (min-width:1001px){' + r(S + NAV, 'flex:1 1 0;width:auto;min-width:0;max-width:1180px;') +
      r(S + NAV + ' nav', 'padding-left:0;padding-right:0;') + r(S + NAV + ' nav>ul', 'width:100%;box-sizing:border-box;column-gap:0;justify-content:space-between;') +
      r(S + NAV + ' nav>ul>li', 'gap:0;') + '}',
    // Téléphone et tablette : logo à gauche ; langue à droite, à côté du ☰, loin du logo et plus compacte.
    '@media (max-width:1000px){' + r(S + NAV, 'order:9;') + r(S + LANG, 'margin:0 0 0 auto;width:auto;') +
      r(S + LANG + ' .language-picker-menu-bar', 'padding:0 9px;min-height:30px;') +
      r(S + LANG + ' .language-picker-menu-bar [class*="_itemRow_"],' + S + LANG + ' .language-picker-menu-bar [class*="_itemContentSlot_"]', 'gap:6px;') + '}',
    '@media (max-width:767px){' + [
      r('html.axm', 'scroll-padding-top:72px;'),
      r(S + ROW + ',' + S + INNER, 'height:84px;'),
      r(S + LOGO_M, 'width:136px;height:97px;margin:-9px -16px;'),
      r(SLIM + ROW + ',' + SLIM + INNER, 'height:60px;'),
      r(SLIM + LOGO_M, 'width:126px;height:89px;margin:-11px -15px -20px;')
    ].join('') + '}',
    '@media print{' + r(S, 'position:static;') + 'html.axm header::before{display:none}}'
  ].join('');
  document.head.appendChild(st);

  var cur = null, w = 0;
  function measure() {
    var s = sec(); if (!s) return;
    var slim = root.classList.contains('axm-slim');
    root.classList.remove('axm-slim');
    root.style.setProperty('--axm-h', s.offsetHeight + 'px');
    if (slim) root.classList.add('axm-slim');
  }
  function onScroll() {
    var y = window.pageYOffset, slim = root.classList.contains('axm-slim');
    if (!slim && y > 40) root.classList.add('axm-slim');
    else if (slim && y < 10) root.classList.remove('axm-slim');
  }
  // Wix remplace l'en-tête quand on change de page sans rechargement : on se rattache au nouveau.
  function attach() {
    var s = sec();
    if (s === cur && (!s || innerWidth === w)) return;
    cur = s; w = innerWidth;
    root.classList.toggle('axm', !!s);
    if (!s) { root.classList.remove('axm-slim'); return; }
    measure(); onScroll();
  }
  attach();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', attach);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  setInterval(attach, 1000);
})();
