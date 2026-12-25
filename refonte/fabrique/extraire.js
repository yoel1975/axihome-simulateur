// Extrait de la maquette les pages fixes (Gestion de biens, À propos, cas de Bat Yam) dans les trois langues.
// Usage : node refonte/fabrique/extraire.js <dossier maquette> <dossier des fragments>
// Produit page.<vue>.<langue>.html, repris ensuite par fabriquer.py.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , maquette, sortie] = process.argv;
(async () => {
  const b = await chromium.launch(), g = await b.newPage();
  await g.goto('file://' + path.resolve(maquette, 'index.html'));
  await g.waitForTimeout(800);
  for (const l of ['fr', 'en', 'he']) {
    await g.evaluate(l => document.querySelector(`[data-langue=${l}]`).click(), l);
    await g.waitForTimeout(600);
    for (const v of ['gestion-de-biens', 'a-propos', 'cas-bat-yam', 'blog', 'article']) {
      fs.writeFileSync(path.join(sortie, `page.${v}.${l}.html`), await g.evaluate(v => document.querySelector(`main[data-vue=${v}]`).innerHTML, v));
    }
  }
  await b.close();
})();
