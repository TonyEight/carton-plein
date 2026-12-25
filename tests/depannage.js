// Page de depannage : ancienne version bloquee, memoire videe, espace parent maintenu, reseau absent ou coupe
const fs = require('fs'), http = require('http'), path = require('path'), { chromium, devices } = require('playwright'), { expose, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), lis = f => fs.readFileSync(path.join(racine, f)), JEU = expose(lis('index.html').toString()), pause = (p, t = 600) => p.waitForTimeout(t);
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const jour = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const JOUEUR = { accueilli: true, prenom: 'Test', club: 'Lens', son: false, mus: 0, xp: 900, noel: 'Test||1', album: { 'j:Pelé': 3 }, tro: { 'cm-pro': 2 }, suc: { but: 1 } };
const PARENT = { v: 1, h: 'x', sel: 'x', lim: 30, we: false, bloc: null, u: { d: jour, s: 600, m: 0 }, es: { n: 2, t: 0 }, dem: 0, uses: [101], dep: jour };

(async () => {
  const pb = []; let n = 0, version = 'ancienne', mode = ''; const dit = (ok, t) => { n++; if (!ok) pb.push(t); };
  const srv = http.createServer((q, r) => {
    const f = q.url.split('?')[0].slice(1) || 'index.html'; let c; try { c = f === 'index.html' ? JEU.replace('<title>', '<title>' + version + ' ') : lis(f); } catch (e) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPE[path.extname(f)] || 'text/plain'); r.setHeader('cache-control', 'max-age=600'); // comme GitHub Pages
    if (f === 'index.html' && mode === 'coupee' && q.method === 'GET') return r.end(c.slice(0, 5e5)); r.end(q.method === 'HEAD' ? '' : c);
  });
  await new Promise(o => srv.listen(0, o)); const url = `http://localhost:${srv.address().port}/`, nav = await chromium.launch();
  const ouvre = async (parent, largeur = 360) => {
    version = 'ancienne'; mode = ''; const c = await nav.newContext({ ...devices['Pixel 7'], viewport: { width: largeur, height: 740 }, deviceScaleFactor: 1 }), p = await c.newPage(); p.on('pageerror', e => pb.push(e.message));
    await p.goto(url + 'icone.png'); await p.evaluate(([m, o]) => { const s = localStorage; s.setItem('carton-plein', JSON.stringify(m)); s.setItem('carton-plein-secours', JSON.stringify({ points: [{ date: '2026-12-01', m }] })); s.setItem('carton-plein-avant', JSON.stringify({ date: '2026-12-01', m })); s.setItem('carton-plein-partie', '{"abime":1}'); s.setItem('carton-plein-voix', '{'); s.setItem('autre-projet', 'x'); if (o) s.setItem('carton-plein-parent', JSON.stringify(o)); }, [JOUEUR, parent]);
    await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await pause(p); await p.reload(); await pause(p); return p;
  };
  const cles = p => p.evaluate(() => Object.keys(localStorage).sort().join()), par = p => p.evaluate(() => JSON.parse(localStorage.getItem('carton-plein-parent')));
  const parMenu = async p => { await p.evaluate(() => T.reglages()); await pause(p); await p.click('[data-va=depan]'); await p.waitForURL('**/depannage.html'); }, fini = p => p.waitForFunction(() => window.cartonPret && document.querySelector('.hero, .bienv, #verrou'), null, { timeout: 20000 });
  const toutEffacer = async p => { await p.click('#efface'); await p.click('#oui'); await p.waitForURL(url); await fini(p); await pause(p, 300); };

  // reparer : la nouvelle version arrive, rien ne se perd
  let p = await ouvre(PARENT); dit(/^ancienne/.test(await p.title()), 'depart sur l\'ancienne version'); await parMenu(p); version = 'neuve'; const avant = await p.evaluate(() => localStorage.getItem('carton-plein'));
  await p.click('#repare'); await p.waitForURL(url); await fini(p); dit(/^neuve/.test(await p.title()), 'reparer apporte la nouvelle version');
  dit(await p.evaluate(() => T.M.xp === 900 && T.M.album['j:Pelé'] === 3 && T.M.club === 'Lens'), 'reparer garde la progression ' + avant.length); dit((await par(p)).lim === 30, 'reparer garde l\'espace parent'); dit(/dernière version/.test(await p.innerText('.toast')), 'reparer le confirme');
  await p.evaluate(() => navigator.serviceWorker.ready); await pause(p); await p.context().setOffline(true); await p.reload(); await fini(p); dit(/^neuve/.test(await p.title()), 'la copie hors reseau est la nouvelle');
  // sans reseau : rien ne bouge
  await p.evaluate(() => T.reglages()); await pause(p); await p.click('[data-va=depan]'); await pause(p); dit(/réseau/.test(await p.locator('.toast').allInnerTexts().then(t => t.join())) && p.url() === url, 'sans reseau, le menu previent'); await p.context().setOffline(false);
  await parMenu(p); await p.context().setOffline(true); await p.click('#efface'); await p.click('#oui'); await p.waitForSelector('#etat3.ko'); dit((await p.evaluate(() => JSON.parse(localStorage.getItem('carton-plein')).xp)) === 900, 'sans reseau, rien n\'est efface'); await p.goto(url); await fini(p); dit(await p.locator('.hero').count() === 1, 'sans reseau, la copie marche encore'); await p.context().setOffline(false);
  // page recue a moitie : la copie revient
  await parMenu(p); mode = 'coupee'; await p.click('#repare'); await p.waitForSelector('#etat1.ko'); await p.context().setOffline(true); await p.goto(url); await fini(p); dit(/^neuve/.test(await p.title()), 'telechargement coupe : la copie est remise'); await p.close();

  // tout reinitialiser : la memoire est videe, l'espace parent et le temps deja joue restent
  p = await ouvre(PARENT); await p.evaluate(() => T.passe(60)); await p.goto(url + '#carte'); await p.reload(); await pause(p); dit(await p.locator('#sauve').count() === 1, 'le lien ouvre la carte de joueur');
  const carte = await p.evaluate(async () => (await T.creeCarte()).url.split(',')[1]);
  await parMenu(p); version = 'neuve'; dit(await p.locator('#oui').isVisible() === false, 'une confirmation est demandee'); await p.click('#efface'); dit(await p.locator('#sans').isVisible(), 'sans carte, un avertissement'); await p.click('#non'); dit(await p.evaluate(() => JSON.parse(localStorage.getItem('carton-plein')).xp) === 900, 'non : rien n\'est efface');
  const q = await p.context().newPage(); await q.goto(url); await fini(q); // un second onglet reste ouvert
  await toutEffacer(p); const k = await cles(p); dit(k.split(',').every(x => ['autre-projet', 'carton-plein', 'carton-plein-parent', 'carton-plein-temps', 'carton-plein-voix'].includes(x)), 'memoire videe : ' + k);
  dit(await p.evaluate(() => T.M.xp === 0 && !Object.keys(T.M.album).length && !T.M.prenom && !T.M.club) && await p.locator('.bienv').count() === 1, 'le jeu est comme neuf'); dit(await p.evaluate(() => T.M.noel) === 'Test||1', 'le cadeau reste a revoir');
  const o = await par(p); dit(o.lim === 30 && o.h === 'x' && o.u.s >= 660 && o.es.n === 2 && o.uses.includes(101), 'espace parent intact : code, limite, temps joue, essais'); await p.evaluate(() => { T.passe(3000); T.surveille(); }); dit(await p.locator('#verrou').count() === 1, 'la limite s\'applique encore');
  await q.evaluate(() => { T.garde(); }); dit(await q.evaluate(() => JSON.parse(localStorage.getItem('carton-plein')).xp) === 0, 'un second onglet ne remet pas l\'ancienne progression'); await p.context().close();
  // jeu en pause : la reinitialisation ne le relance pas
  p = await ouvre({ ...PARENT, bloc: 'x' }); await p.goto(url + 'depannage.html'); await toutEffacer(p); dit(/pause/.test(await p.innerText('#verrou')), 'le jeu en pause le reste'); await p.context().close();
  // la carte rend la progression
  p = await ouvre(null); await p.goto(url + 'depannage.html'); await toutEffacer(p); dit(!(await cles(p)).includes('parent'), 'sans espace parent, rien n\'est ajoute'); await p.setInputFiles('#fichier', { name: 'carte.png', mimeType: 'image/png', buffer: Buffer.from(carte, 'base64') }); await p.waitForSelector('#oui'); await pause(p); await p.click('#oui'); await pause(p); dit(await p.evaluate(() => T.M.xp === 900 && T.M.album['j:Pelé'] === 3), 'la carte de joueur rend la progression'); await p.context().close();
  // mise en page et accessibilite
  let axe = null; try { axe = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) {}
  for (const l of [320, 412, 1280]) { p = await ouvre(null, l); await p.goto(url + 'depannage.html'); await p.click('#efface'); dit(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('button, a')].every(e => !e.offsetParent || e.getBoundingClientRect().height >= 44)), 'mise en page ' + l + ' px');
    if (axe) { await p.evaluate(axe); (await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }).then(r => r.violations.map(v => v.id)))).forEach(v => dit(false, 'accessibilite : ' + v)); } if (process.env.VUE) await p.screenshot({ path: `${process.env.VUE}/dep${l}.png`, fullPage: true }); await p.context().close(); }
  await nav.close(); srv.closeAllConnections(); srv.close(); bilan('depannage', pb, n + ' controles');
})();
