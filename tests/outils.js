// Outils communs : ouvre une copie du jeu dont les fonctions internes sont exposees dans window.T
const fs = require('fs'), http = require('http'), os = require('os'), path = require('path');
const { chromium, devices } = require('playwright');

const EXPOSE = ['creeLec', 'creeOeil', 'creeHJ', 'LEC', 'MODES', 'COMPS', 'SUCCES', 'CHAP', 'EXOS', 'REGLES', 'SIGN', 'NIV', 'VIT', 'EP', 'RANGS', 'ZERO', 'BASE', 'DEFIS', 'LIBE', 'CIBLE', 'VUES', 'D',
  'N', 'eclair', 'enjeu', 'choisitQ', 'catalogue', 'clesAlbum', 'lance', 'fin', 'commence', 'joue', 'choisit', 'tirs', 'tableau', 'importe', 'range', 'deplie', 'motif', 'litImage', 'creeCarte', 'dessineCarte', 'cleH', 'listeC', 'points', 'PROG',
  'moteur', 'composer', 'DOSE', 'SONS', 'effet', 'ambiance', 'musique', 'annonce', 'ajouteTemps', 'bilanTemps', 'lisTemps', 'duree', 'installe', 'autorise', 'bandes',
  'accueil', 'competitions', 'quiz', 'ecole', 'espace', 'ESPACES', 'ouvreJeu', 'attente', 'album', 'vitrine', 'reglages', 'partage', 'infos', 'lienDefi', 'SIG', 'pannes', 'coupeOk', 'remplit', 'lisPartie', 'question', 'garde', 'copie', 'envoie', 'reve', 'route', 'tire', 'heros1', 'parent', 'lisPar', 'surveille', 'isoJ', 'finSem', 'reprendPartie', 'passe', 'panneauP', 'cadeau'];

function expose(html, avant = '') {
  const i = html.lastIndexOf('habille();try{if(!saine');
  if (i < 0) throw new Error('point d\'insertion introuvable dans index.html');
  return html.slice(0, i) + `window.T={${EXPOSE.join(',')},get M(){return M},get q(){return q},get ac(){return ac},get mix(){return mix},get tension(){return tension},get combo(){return combo},get sess(){return sess},setSess(s){sess=s}};${avant}\n` + html.slice(i);
}
function page(retouche) {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'carton-')), 'essai.html');
  fs.writeFileSync(f, expose(retouche(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'))));
  return 'file://' + f;
}

/* servi : ouvre la copie par une adresse web. Un fichier local perd parfois sa memoire quand un test le recharge */
async function sert(fichier) {
  const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); if (q.url !== '/') { r.statusCode = 404; return r.end(); } r.end(fs.readFileSync(new URL(fichier))); });
  await new Promise(r => s.listen(0, '127.0.0.1', r)); s.unref(); return `http://127.0.0.1:${s.address().port}/`;
}

/* decalage : avance en ms de l'horloge du jeu sur celle de l'ecran, pour provoquer les soucis de chrono */
async function ouvre({ largeur = 412, hauteur = 839, memoire = {}, decalage = 0, mobile = true, retouche = x => x, heure = null, servi = false } = {}) {
  const nav = await chromium.launch(), fichier = page(retouche), url = servi ? await sert(fichier) : fichier, erreurs = [], reseau = [];
  const options = mobile ? { ...devices['Pixel 7'], viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 1 } : { viewport: { width: largeur, height: hauteur } };
  const onglet = async (m = {}, ancre = '') => {
    const p = await (await nav.newContext(options)).newPage(); // un contexte par onglet : la memoire n'est pas partagee
    p.on('pageerror', e => erreurs.push(e.message));
    p.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(url)) reseau.push(r.url()); });
    if (decalage) await p.addInitScript(d => { const n = performance.now.bind(performance); performance.now = () => n() + d; }, decalage);
    if (heure) await p.clock.install({ time: new Date(heure) });
    await p.addInitScript(m => localStorage.setItem('carton-plein', JSON.stringify(m)), { accueilli: true, son: false, mus: 0, ...memoire, ...m });
    await p.goto(url + ancre);
    return p;
  };
  return { nav, onglet, erreurs, reseau };
}

/* centre d'un element, apres l'avoir amene au milieu de l'ecran */
const centre = (p, sel) => p.evaluate(s => {
  const e = document.querySelector(s); if (!e) return null;
  e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2];
}, sel);
const touche = async (p, sel) => { const c = await centre(p, sel); if (!c) throw new Error('introuvable : ' + sel); await p.touchscreen.tap(...c); return c; };

/* deroule l'ouverture du cadeau, bouton apres bouton, jusqu'a l'entree du jeu */
const deballe = p => p.evaluate(async () => { for (let i = 0; i < 400 && !document.querySelector('#entre'); i++) { const b = document.querySelector('#pas'); if (b && !b.hidden) b.click(); await new Promise(o => setTimeout(o, 250)); } document.querySelector('#entre').click(); });

function bilan(nom, problemes, details = '') {
  console.log(`${problemes.length ? 'ECHEC' : 'ok'}  ${nom}${details ? ' : ' + details : ''}`);
  problemes.slice(0, 30).forEach(x => console.log('   - ' + x));
  if (problemes.length) process.exitCode = 1;
}
module.exports = { expose, ouvre, touche, centre, bilan, deballe };
