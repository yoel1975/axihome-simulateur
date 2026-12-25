#!/usr/bin/env python3
"""Fabrique les fichiers de la refonte à partir de la maquette validée.

Usage : python3 refonte/fabrique/fabriquer.py <dossier maquette> <dossier des fragments par langue> <commande lightningcss>
Produit refonte/refonte.css (styles limités à #axn, le reste de la page n'est pas touché) et refonte/{fr,en,he}.html
(en-tête, accueil et bas de page dans chaque langue ; les biens sont ajoutés par refonte.js à partir du CMS),
refonte/pages/<page>.<langue>.html (pages fixes, extraites de la maquette par extraire.js) et leurs photos.
"""
import pathlib, re, shutil, subprocess, sys

maq, frag, lcss = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
ici = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://simulateur.axihome.co.il/refonte/'

# ---------- Styles ----------
css = re.search(r'<style>(.*?)</style>', (maq / 'index.html').read_text(), re.S)[1] + (maq / 'pages.css').read_text()
css = re.sub(r'html\{scroll-behavior:[^}]*\}', '', css)
css = css.replace(':root{color-scheme:light;', '&{color-scheme:light;').replace(':root{', '&{').replace('body{margin:0;', '&{')
css = css.replace('html[lang=he]', '&[lang=he]').replace('[lang=he] ', '&[lang=he] ').replace('&&', '&').replace('[dir=rtl] ', '&[dir=rtl] ')
css = '#axn{' + css + '}\n' + (ici / 'fabrique' / 'site.css').read_text()
tmp = ici / 'fabrique' / '.tmp.css'
tmp.write_text(css)
subprocess.run([lcss, '--minify', '--targets', 'safari 14, chrome 88, firefox 85', str(tmp), '-o', str(ici / 'refonte.css')], check=True)
tmp.unlink()

# ---------- Textes ----------
PAGES = {
    'fr': {'': '', 'projets-neufs': 'projets-neufs', 'reventes': '2-e-main', 'gestion-de-biens': 'gestion-de-biens', 'cas-bat-yam': 'etude-de-cas-bat-yam', 'blog': 'blog', 'a-propos': 'a-propos'},
    'en': {'': 'en', 'projets-neufs': 'en/projets-neufs', 'reventes': 'en/2-e-main', 'gestion-de-biens': 'en/property-management', 'cas-bat-yam': 'en/bat-yam-case-study', 'blog': 'en/blog', 'a-propos': 'en/a-propos'},
    'he': {'': 'he', 'projets-neufs': 'he/projets-neufs', 'reventes': 'he/2-e-main', 'gestion-de-biens': 'he/ניהול-נכסים', 'cas-bat-yam': 'he/מקרה-בוחן-בת-ים', 'blog': 'he/blog', 'a-propos': 'he/a-propos'},
}
POSTS = {
    'fr': ['acheter-sur-plan-israel-a-distance', 'offre-20-80-promoteur-israel', 'valorisation-future-achat-immobilier-israel'],
    'en': ['buying-off-plan-israel-from-abroad', 'future-value-real-estate-israel'],
    'he': ['limkor-dira-lekone-mechul', 'dira-al-hanyar-shinuyei-dayarim-mesira', 'hashbacha-atidit-ba-knia'],
}
for l, p in PAGES.items():
    h = (frag / f'frag.{l}.html').read_text()
    pre = '' if l == 'fr' else '/' + l
    h = h.replace('href="#top"', f'href="{pre or "/"}"').replace('href="#simulateur"', f'href="https://simulateur.axihome.co.il/?lang={l}"')
    h = h.replace('href="#contact"', f'href="{pre or "/"}#contact"')
    for k, v in p.items():
        if k:
            h = h.replace(f'href="#{k}"', f'href="/{v}"')
    n = iter(POSTS[l])
    h = re.sub(r'href="#article"', lambda _: f'href="{pre}/post/{next(n)}"', h)
    assert next(n, None) is None, l
    h = re.sub(r'src="((?:p2-photo|logo|yoel-accueil|yoel|a\d)\.\w+)"', lambda m: f'src="{BASE}img/{m[1]}"', h)
    # Formulaire de recherche : rempli par refonte.js avec les villes et budgets du site
    h = re.sub(r'(<select id="s\d">).*?</select>', r'\1</select>', h, flags=re.S)
    # Bas de page : liens réels
    pied = h.index('<footer')
    f = h[pied:]
    f = f.replace('yoel@axihome.co.il', '<a href="mailto:yoel@axihome.co.il">yoel@axihome.co.il</a>', 1)
    f = re.sub(r'(\u2066?)(\+972 54-806-0794)(\u2069?)', r'<a href="tel:+972548060794">\1\2\3</a>', f, count=1)
    f = re.sub(r'<p>(?!<a)([^<]+)<br>', rf'<p><a href="{pre}/accessibilite">\1</a><br>', f, count=1)
    h = h[:pied] + f
    restes = re.findall(r'href="#(?!neuf|contact)[^"]*"', h)
    assert not restes, (l, restes)
    (ici / f'{l}.html').write_text(h)
    print(l, len(h))

# ---------- Pages fixes ----------
(ici / 'pages').mkdir(exist_ok=True)
for l, p in PAGES.items():
    for v in ('gestion-de-biens', 'a-propos', 'cas-bat-yam'):
        h = (frag / f'page.{v}.{l}.html').read_text()
        h = h.replace('href="#simulateur"', f'href="https://simulateur.axihome.co.il/?lang={l}"')
        for k, adr in p.items():
            if k:
                h = h.replace(f'href="#{k}"', f'href="/{adr}"')

        def photo(m):
            if not (ici / 'img' / m[1]).exists():
                shutil.copy(maq / m[1], ici / 'img' / m[1])
            return f'src="{BASE}img/{m[1]}"'
        h = re.sub(r'src="([\w-]+\.jpg)"', photo, h)
        assert not re.findall(r'(?:href="#|src="(?!https))[^"]*"', h), (v, l)
        assert v != 'gestion-de-biens' or ('value="Neuf"' in h and 'value="Ancien"' in h), l
        (ici / 'pages' / f'{v}.{l}.html').write_text(h)

# ---------- Simulateur : même page, feuille de style ajoutée (voir index.html) ----------
shutil.copy(maq / 'simu.css', ici / 'simu.css')
