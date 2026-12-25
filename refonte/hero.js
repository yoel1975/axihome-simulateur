// Mouvement en relief de la photo du haut. AXN_HERO(langue) le lance (réglages dans AXH_TEST, posés par refonte.js).
window.AXN_HERO = function (LG) {
// Accueil : la photo du haut avance lentement vers la mer, en relief (les objets proches bougent plus que l'horizon).
// Un dessin WebGL se pose sur la photo ; la photo et son texte alternatif restent dans la page. Le relief vient de
// accueil/hero-relief.webp et le décor caché derrière les meubles de
// accueil/hero-fond.webp, tous deux calculés pour CETTE photo : si la photo change, il faut les refaire.
// Ordinateur : va-et-vient, avec bouton pause/lecture. Téléphone (TEST.unique = durée en secondes) : un seul zoom, automatique et sans bouton,
// rejoué quand la photo revient à l'écran ; il est court, donc joué aussi quand l'appareil réduit les animations. Sur ordinateur, pas de mouvement si l'appareil demande moins d'animations ou économise les données, ni hors écran.
// Si l'appareil est trop lent, la photo reste fixe. Retour arrière : retirer ce bloc.
(function () {
  var TEST = window.AXH_TEST || {};
  var PHOTO = TEST.photo || 'a-renseigner-a-la-mise-en-ligne'; // nom du fichier Wix de la photo : sans lui, rien ne bouge
  var RELIEF = TEST.relief || 'https://simulateur.axihome.co.il/accueil/hero-relief.webp';
  var FOND = TEST.fond || 'https://simulateur.axihome.co.il/accueil/hero-fond.webp';
  var UNIQUE = TEST.unique || 0;
  var ALLER = 9, RETOUR = 13, AVANCE = TEST.avance || 0.12, COTE = 0.008, ZOOM = TEST.zoom || 0.04, FUITE = TEST.fuite || [0.62, 0.5]; // secondes du premier avancement, puis de chaque trajet suivant ; amplitudes ; point visé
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
    style.textContent = '#ax-hero-toile{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s;pointer-events:none;transform:scaleX(var(--miroir,1))}' +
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
        // même cadrage que la photo fixe, calculé par la page
        var c = TEST.cadre(l, h, ratio);
        gl.uniform2f(u.taille, c.w, c.h);
        gl.uniform2f(u.debut, c.x, c.y);
      }
      function dessiner(t) {
        // Le premier avancement part tout de suite à pleine vitesse et ralentit à l'arrivée ; ensuite, va-et-vient régulier
        var a = Math.PI * (t < ALLER ? t / ALLER : 1 + (t - ALLER) / RETOUR), k = t < ALLER ? Math.sin(a / 2) : (1 - Math.cos(a)) / 2;
        if (UNIQUE) { a = Math.PI * Math.min(t / UNIQUE, 1); k = (1 - Math.cos(a)) / 2; }
        gl.uniform1f(u.avance, AVANCE * k);
        gl.uniform1f(u.cote, COTE * k * Math.sin(a));
        gl.uniform1f(u.zoom, 1 + ZOOM * k);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      var temps = 0, avant = 0, image = 0, visible = true, lentes = 0;
      var reduit = window.matchMedia('(prefers-reduced-motion: reduce)');
      var marche = UNIQUE ? true : !reduit.matches && !(navigator.connection && navigator.connection.saveData);
      function boucle(n) {
        image = 0;
        var dt = avant ? (n - avant) / 1000 : 0;
        avant = n;
        lentes = dt > (UNIQUE ? 0.045 : 0.034) && dt < 0.5 ? lentes + 1 : Math.max(0, lentes - 1);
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
      function suivre() { if (marche && visible && !image && !(UNIQUE && temps >= UNIQUE)) image = requestAnimationFrame(boucle); }
      function arreter() { marche = false; if (image) cancelAnimationFrame(image); image = 0; avant = 0; }

      var bouton = document.createElement('button');
      bouton.id = 'ax-hero-pause';
      bouton.type = 'button';
      function etat() {
        var mots = MOTS[LG] || MOTS.fr;
        bouton.setAttribute('aria-label', mots[marche ? 0 : 1]);
        bouton.title = mots[marche ? 0 : 1];
        bouton.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="' + (marche ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z') + '"/></svg>';
      }
      bouton.addEventListener('click', function () { if (marche) arreter(); else { marche = true; avant = 0; suivre(); } etat(); });
      reduit.addEventListener('change', function () { if (reduit.matches && !UNIQUE) { arreter(); etat(); } });
      toile.addEventListener('webglcontextlost', function () { arreter(); toile.remove(); bouton.remove(); });

      boite.appendChild(toile);
      if (!UNIQUE) boite.appendChild(bouton);
      cadrer();
      dessiner(0);
      toile.style.opacity = 1;
      etat();
      new ResizeObserver(function () { cadrer(); dessiner(temps); }).observe(boite);
      new IntersectionObserver(function (e) {
        visible = e[e.length - 1].isIntersecting;
        if (UNIQUE && !visible && temps >= UNIQUE) dessiner(temps = 0);
        avant = 0;
        suivre();
      }).observe(boite);
      suivre();
      if (TEST.pret) TEST.pret({ dessiner: function (t) { arreter(); dessiner(temps = t); }, etat: function () { cadrer(); dessiner(temps); etat(); } });
    }).catch(function () { style.remove(); });
  }

  function chercher(reste) {
    var boite = document.getElementById('hero'), img = boite && boite.querySelector('img');
    if (img && (img.currentSrc || img.src).indexOf(PHOTO) !== -1) { lancer(boite, img); return; }
    if (reste) setTimeout(function () { chercher(reste - 1); }, 400);
  }
  if (/^\/(en|he)?\/?$/.test(location.pathname) || TEST.photo) chercher(20);
})();
};
