// Parcours complets : cadeau, hors reseau, defi entre copains, sauvegarde, remise a zero, reprise d'une competition
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium, devices } = require('playwright');
const { ouvre, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), pause = (p, t = 560) => p.waitForTimeout(t);

async function horsReseau(dit) {
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png' };
  const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; try { r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(path.join(racine, f))); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch(), c = await nav.newContext(devices['Pixel 7']), p = await c.newPage();
  await p.goto(url + '#pour=Test'); await p.evaluate(() => navigator.serviceWorker.ready); await pause(p, 900); await p.reload();
  dit((await p.innerText('h1')).includes('Test'), 'le cadeau porte le prenom');
  await p.click('#boite'); await pause(p); await p.click('#entre'); await pause(p); await p.click('#go'); await pause(p);
  dit(await p.locator('.hero').count() === 1, 'le cadeau mene a l\'accueil');
  srv.closeAllConnections(); srv.close(); await c.setOffline(true); await p.reload(); await pause(p, 300);
  dit((await p.innerText('h1')).includes('Test'), 'le jeu s\'ouvre sans reseau et garde la progression');
  await p.click('#jour'); dit(await p.locator('#act').count() === 1, 'une partie se joue sans reseau'); await nav.close();
}
async function progression(dit) {
  const { nav, onglet, erreurs } = await ouvre();
  const p = await onglet({ xp: 700, album: { 'j:Pelé': 3 }, tro: { 'cm-pro': 2 }, suc: { but: 1 } });
  const texte = await p.evaluate(() => T.exporte()); await p.evaluate(() => T.reglages()); await pause(p);
  await p.click('[data-zero=tout]'); await pause(p); await p.click('[data-zero=tout]'); await pause(p);
  dit(await p.evaluate(() => T.M.xp === 0 && !Object.keys(T.M.album).length), 'tout effacer efface');
  await p.click('#annule'); await pause(p); dit(await p.evaluate(() => T.M.xp === 700 && T.M.album['j:Pelé'] === 3), 'annuler retablit');
  const b = await onglet({ xp: 900, album: { 'j:Pelé': 1, 'j:Zico': 2 } });
  dit(await b.evaluate(t => { T.importe(t, T.clesAlbum()); return T.M.xp === 900 && T.M.album['j:Pelé'] === 3 && T.M.album['j:Zico'] === 2 && T.M.tro['cm-pro'] === 2; }, texte), 'la recharge garde le meilleur des deux');
  dit(await b.evaluate(() => { const a = JSON.stringify(T.M); return !T.importe('{"jeu":"autre"}', T.clesAlbum()).ok && T.importe('{"jeu":"carton-plein","xp":-5,"tro":{"x-y":9},"album":{"faux":3},"suc":{"zz":1}}', T.clesAlbum()).ok && a === JSON.stringify(T.M); }), 'un fichier invalide ne change rien');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function defi(dit) {
  const { nav, onglet, erreurs } = await ouvre(), liens = [];
  const joue = async p => { const t = []; for (let i = 0; i < 5; i++) { t.push(await p.evaluate(() => T.q.rep + T.q.faux.join() + (T.q.choix || []).join())); await p.evaluate(() => T.fin(true)); await p.evaluate(() => document.querySelector('#suite').click()); } return t; };
  const a = await onglet({ nb: 5, prenom: 'Test' }); await a.evaluate(() => T.partage()); await pause(a); await a.click('#dgo'); await pause(a, 100);
  const g = await a.evaluate(() => document.querySelector('#passe') && T.q.m); dit(!!g, 'le defi commence');
  const d = { mode: 'mix', niv: 'espoir', nb: 5, g: 'abcd1234', score: 50, nom: 'Test' };
  const lien = await a.evaluate(d => T.lienDefi(d), d), ancre = lien.slice(lien.indexOf('#'));
  const jeux = await Promise.all([{}, { xp: 5000, vus: { carriere: ['Pelé'] }, ep: 'a' }].map(async m => { const p = await onglet(m, ancre); await pause(p, 300); dit((await p.innerText('.carte')).includes('Test te défie'), 'le defi recu porte le nom'); await p.click('#go'); await pause(p, 100); const t = await joue(p); dit((await p.innerText('.carte h2')).includes('gagné'), 'le defi annonce le resultat'); return t.join('/'); }));
  dit(jeux[0] === jeux[1], 'les deux personnes ont les memes questions');
  const x = await onglet({}, '#defi=mix.espoir.5.<b>.1.1'); await pause(x, 200); dit(await x.locator('.hero').count() === 1, 'un lien invalide ouvre l\'accueil');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function reprise(dit) {
  const { nav, onglet, erreurs } = await ouvre();
  for (const [id, eq] of [['cm', 'France'], ['FRA', 'Lens'], ['bleus', null]]) {
    const p = await onglet(); await p.evaluate(([id, eq]) => { T.commence(id, eq); if (T.M.coupe.type !== 'x') T.joue(); if (T.q) T.fin(true); T.accueil(); }, [id, eq]);
    const av = await p.evaluate(() => JSON.stringify([T.M.coupe.sc, T.M.coupe.pts, T.M.coupe.ok, T.M.coupe.nq, T.M.coupe.j]));
    await pause(p); await p.click('#reprend'); await pause(p, 100);
    dit(av === await p.evaluate(() => JSON.stringify([T.M.coupe.sc, T.M.coupe.pts, T.M.coupe.ok, T.M.coupe.nq, T.M.coupe.j])), 'la reprise garde le score : ' + id);
    dit(!/undefined|NaN/.test(await p.innerText('#app')), 'la reprise affiche un ecran sain : ' + id);
  }
  const v = await onglet({ coupe: { id: 'cm', niv: 'espoir', eq: 'France', tour: 1 } }); dit(await v.locator('.hero').count() === 1 && await v.evaluate(() => T.M.coupe === null), 'une competition d\'une ancienne version est ignoree');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
(async () => {
  await Promise.all([['cadeau et hors reseau', horsReseau], ['sauvegarde et remise a zero', progression], ['defi entre copains', defi], ['reprise d\'une competition', reprise]].map(async ([nom, f]) => {
    const pb = []; let n = 0; try { await f((ok, t) => { n++; if (!ok) pb.push(t); }); } catch (e) { pb.push('interrompu : ' + e.message.slice(0, 300)); } bilan(nom, pb, n + ' controles');
  }));
  process.exit(process.exitCode || 0);
})();
