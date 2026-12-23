// La documentation cite tout ce que contient le jeu, et ses liens internes existent
const fs = require('fs'), path = require('path');
const { ouvre, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), lis = f => fs.readFileSync(path.join(racine, f), 'utf8');
const DOCS = ['README.md', 'CHANGELOG.md', ...fs.readdirSync(path.join(racine, 'docs')).map(f => 'docs/' + f)];
const ancre = t => t.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
(async () => {
  const pb = [], f = lis('docs/fonctionnel.md'), t = lis('docs/technique.md'), d = lis('docs/donnees.md'), x = lis('docs/tests.md');
  const { nav, onglet } = await ouvre(), p = await onglet();
  const jeu = await p.evaluate(() => {
    const s = x => x.replace(/\u00a0/g, ' '), paires = o => Object.entries(o).map(([k, v]) => [k, s(v.n || v[0])]);
    T.reglages(); const reglages = [...document.querySelectorAll('.reglages > div > b')].map(e => s(e.textContent));
    return { jeux: paires(T.MODES), competitions: paires(T.COMPS), succes: paires(T.SUCCES), chapitres: paires(T.CHAP), album: Object.entries(T.catalogue()).map(([k, c]) => [k, c[0] + ' | `' + k + '` | ' + c[1].length]), niveaux: paires(T.NIV), rangs: T.RANGS.map(r => r[1] + ' | ' + r[0]), ecrans: Object.keys(T.VUES), reglages, memoire: Object.keys(T.BASE), donnees: Object.keys(T.D), chiffres: [T.D.joueurs.length, T.D.geste.length, T.D.arb.length, T.EXOS.length, Object.values(T.catalogue()).reduce((n, c) => n + c[1].length, 0)] };
  });
  await nav.close(); let n = 0;
  const veut = (doc, texte, quoi) => { n++; if (!doc.includes(texte)) pb.push(`${quoi} absent : ${texte}`); };
  for (const g of ['jeux', 'competitions', 'succes', 'chapitres', 'niveaux']) for (const [k, nom] of jeu[g]) { veut(f, '`' + k + '`', g); veut(f, nom, g); }
  jeu.album.forEach(a => veut(f, a[1], 'album')); jeu.rangs.forEach(r => veut(f, r, 'rang')); jeu.ecrans.forEach(e => veut(f, '`' + e + '`', 'ecran')); jeu.reglages.forEach(r => veut(f, '| ' + r + ' |', 'reglage'));
  jeu.memoire.forEach(k => veut(t, '`' + k + '`', 'memoire')); jeu.donnees.forEach(k => veut(d, '`' + k + '`', 'donnees'));
  const sans = v => v.replace(/(\d) (\d{3})/g, '$1$2'), readme = sans(lis('README.md')); jeu.chiffres.forEach(c => veut(readme, String(c), 'chiffre du README'));
  fs.readdirSync(path.join(racine, 'build')).filter(k => !k.startsWith('__')).forEach(k => veut(d + t, k, 'fichier de build'));
  fs.readdirSync(__dirname).filter(k => k.endsWith('.js')).forEach(k => veut(x, '`' + k + '`', 'test'));
  for (const doc of DOCS) {
    const texte = lis(doc);
    if (/\u2014| & /.test(texte.replace(/`[^`]*`/g, ''))) pb.push(`${doc} : tiret long ou esperluette`);
    for (const [, lien] of texte.matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      const [fic, a] = lien.split('#'), cible = fic ? path.join(path.dirname(doc), fic) : doc; n++;
      if (!fs.existsSync(path.join(racine, cible))) { pb.push(`${doc} : lien casse vers ${lien}`); continue; }
      if (a && ![...lis(cible).matchAll(/^#+ (.+)$/gm)].some(m => ancre(m[1]) === decodeURIComponent(a))) pb.push(`${doc} : titre introuvable ${lien}`);
    }
  }
  bilan('documentation', pb, `${n} elements`);
})();
