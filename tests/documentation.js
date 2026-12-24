// Liens et images valides, chiffres du README exacts, rien de prive dans le depot
const fs = require('fs'), path = require('path');
const { bilan } = require('./outils');
const racine = path.join(__dirname, '..'), lis = f => fs.readFileSync(path.join(racine, f), 'utf8');
const DOCS = ['README.md', ...fs.readdirSync(path.join(racine, 'docs')).filter(f => f.endsWith('.md')).map(f => 'docs/' + f)];
const ancre = t => t.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
const pb = [], D = JSON.parse(lis('build/donnees.json')), readme = lis('README.md'); let n = 0;
for (const c of [D.joueurs.length, D.clubs.length + D.fiches.length, D.geste.length, D.arb.length]) { n++; if (!readme.includes(String(c).replace(/(\d)(\d{3})$/, '$1 $2') + ' ')) pb.push(`chiffre absent du README : ${c}`); }
n++; if (!/>Version \d+\.\d+\.\d+</.test(lis('index.html'))) pb.push('index.html sans numero de version');
n++; if (fs.statSync(path.join(racine, 'index.html')).size > 1.25e6) pb.push('index.html depasse 1,25 Mo');
for (const doc of DOCS) {
  const texte = lis(doc);
  if (/\u2014| & /.test(texte.replace(/`[^`]*`/g, ''))) pb.push(`${doc} : tiret long ou esperluette`);
  for (const [, img] of texte.matchAll(/<img src="([^"]+)"/g)) { n++; if (!fs.existsSync(path.join(racine, path.dirname(doc), img))) pb.push(`${doc} : image absente ${img}`); }
  if (/<img(?![^>]*alt="[^"]{5,}")/.test(texte)) pb.push(`${doc} : image sans description`);
  for (const [, lien] of texte.matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
    const [fic, a] = lien.split('#'), cible = fic ? path.join(path.dirname(doc), fic) : doc; n++;
    if (!fs.existsSync(path.join(racine, cible))) { pb.push(`${doc} : lien casse vers ${lien}`); continue; }
    if (a && ![...lis(cible).matchAll(/^#+ (.+)$/gm)].some(m => ancre(m[1]) === decodeURIComponent(a))) pb.push(`${doc} : titre introuvable ${lien}`);
  }
}
/* rien de prive dans ce qui est publie */
const fichiers = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ['.git', 'node_modules', 'sources', '__pycache__', 'package-lock.json'].includes(e.name) ? [] : e.isDirectory() ? fichiers(path.join(d, e.name)) : [path.join(d, e.name)]);
const PRIVE = [[/[\w.+-]+@[\w-]+(\.[a-z]{2,})+/i, 'adresse mail'], [/(\/home\/|\/Users\/|[A-Z]:\\Users\\)\w+/, 'chemin personnel'], [/#pour=(?!Pr[ée]nom|Test)[A-ZÀ-Ý][a-zà-ÿ]+/, 'prénom dans un lien']];
for (const k of fichiers(racine)) {
  const nom = path.relative(racine, k), octets = fs.readFileSync(k); n++;
  if (k.endsWith('.png')) { for (let i = 8; i < octets.length;) { const type = octets.toString('latin1', i + 4, i + 8); if (/^(tEXt|iTXt|zTXt|eXIf|tIME)$/.test(type)) pb.push(`${nom} : information cachee ${type}`); i += octets.readUInt32BE(i) + 12; } continue; }
  if (k.endsWith('.jpg')) { if (octets.includes('Exif')) pb.push(`${nom} : information cachee`); continue; }
  if (k.endsWith('.woff2') || nom === path.join('tests', 'documentation.js')) continue;
  const texte = octets.toString('utf8'); for (const [motif, quoi] of PRIVE) if (motif.test(texte)) pb.push(`${nom} : ${quoi}`);
}
bilan('documentation', pb, `${n} elements`);
