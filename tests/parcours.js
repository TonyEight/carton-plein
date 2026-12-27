// Parcours complets : cadeau, hors reseau, defi entre copains, carte de joueur, retour en arriere, reprise d'une competition
const fs = require('fs'), os = require('os'), http = require('http'), path = require('path');
const { chromium, devices } = require('playwright');
const { ouvre, bilan, deballe } = require('./outils');
const racine = path.join(__dirname, '..'), lis = f => fs.readFileSync(path.join(racine, f), 'utf8'), pause = (p, t = 560) => p.waitForTimeout(t);

async function horsReseau(dit) {
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png' };
  const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; try { r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(path.join(racine, f))); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const nav = await chromium.launch(), c = await nav.newContext(devices['Pixel 7']), p = await c.newPage();
  await p.goto(url + '#pour=Test'); await p.evaluate(() => navigator.serviceWorker.ready); await pause(p, 900); await p.reload();
  dit((await p.innerText('h1')).includes('Test'), 'le cadeau porte le prenom');
  await deballe(p); await pause(p); await p.click('#go'); await pause(p);
  dit(await p.locator('.hero').count() === 1, 'le cadeau mene a l\'accueil');
  srv.closeAllConnections(); srv.close(); await c.setOffline(true); await p.reload(); await pause(p, 300);
  dit((await p.innerText('h1')).includes('Test'), 'le jeu s\'ouvre sans reseau et garde la progression');
  await p.click('#jour'); dit(await p.locator('#act').count() === 1, 'une partie se joue sans reseau'); await nav.close();
}
async function progression(dit) {
  const { nav, onglet, erreurs } = await ouvre();
  const p = await onglet({ xp: 700, album: { 'j:Pelé': 3 }, tro: { 'cm-pro': 2 }, suc: { but: 1 } });
  const objet = () => p.evaluate(() => T.deplie(T.range(T.M, T.clesAlbum()), T.clesAlbum())), texte = await objet(); await p.evaluate(() => T.reglages('zero')); await pause(p);
  await p.click('[data-zero=tout]'); await pause(p); await p.click('[data-zero=tout]'); await pause(p);
  dit(await p.evaluate(() => T.M.xp === 0 && !Object.keys(T.M.album).length), 'tout effacer efface');
  await p.click('#annule'); await pause(p); dit(await p.evaluate(() => T.M.xp === 700 && T.M.album['j:Pelé'] === 3), 'annuler retablit');
  const b = await onglet({ xp: 900, album: { 'j:Pelé': 1, 'j:Zico': 2 } });
  dit(await b.evaluate(t => { T.importe(t, T.clesAlbum()); return T.M.xp === 900 && T.M.album['j:Pelé'] === 3 && T.M.album['j:Zico'] === 2 && T.M.tro['cm-pro'] === 2; }, texte), 'la recharge garde le meilleur des deux');
  dit(await b.evaluate(() => { const a = JSON.stringify(T.M); return !T.importe({ jeu: 'autre' }, T.clesAlbum()).ok && T.importe({ jeu: 'carton-plein', xp: -5, tro: { 'x-y': 9 }, album: { faux: 3 }, suc: { zz: 1 } }, T.clesAlbum()).ok && a === JSON.stringify(T.M); }), 'une progression invalide ne change rien');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
/* la carte de joueur : dessin, relecture apres recompression, reduction ou capture d'ecran, puis reprise sur un autre appareil */
async function carte(dit) {
  const { nav, onglet, erreurs } = await ouvre(), dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'carte-'));
  const a = await onglet({ prenom: 'Zoé', club: 'Lens', niv: 'pro', ep: 'p', xp: 5200, tab: 9, anim: false, grand: true });
  dit(await a.evaluate(() => Object.values(T.listeC(T.clesAlbum())).concat([T.D.clubs.map(c => c.n)]).every(l => new Set(l.map(T.cleH)).size === l.length)), 'deux elements ont la meme empreinte');
  for (const [part, reduite] of [[0.2, 0.5], [1, 0.68]]) {
    const r = await a.evaluate(async ([part, reduite]) => {
      const cles = T.clesAlbum(), L = T.listeC(cles), M = T.M, tri = o => JSON.stringify(Object.entries(o).sort((x, y) => x[0] < y[0] ? -1 : 1)), pris = l => l.filter((_, i) => i % 100 < part * 100), jour = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
      pris(L.album).forEach((k, i) => M.album[k] = 1 + i % 5); pris(L.eco).forEach((k, i) => M.eco[k] = [i % 6, jour(-1 - i % 35)]); pris(L.suc).forEach(k => M.suc[k] = 1); pris(L.tro).forEach((k, i) => M.tro[k] = 1 + i); pris(L.rec).forEach((k, i) => M.rec[k] = i * 37); pris(L.stat).forEach((k, i) => M.stat[k] = [i, 40 + i]);
      for (let i = 1; i < 110 * part; i++) { M.hist[jour(i)] = [i * 9, i % 20, 20]; M.jour[jour(i) + '-pro'] = i * 5; }
      const c = await T.creeCarte(); if (!c) return ['carte non creee']; window.U = c.url; const im = new Image(); im.src = c.url; await im.decode(); const pb = [];
      const essai = async (nom, W, H, x, y, l, q) => { const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(im, x, y, l, l * im.height / im.width); const d = await T.litImage(await new Promise(o => k.toBlob(o, 'image/jpeg', q)), cles); if (!d) return pb.push(nom + ' : illisible'); for (const z of T.PROG) if (typeof M[z] === 'object' ? tri(M[z]) !== tri(d[z]) : M[z] !== d[z]) pb.push(nom + ' : ' + z); if (d.prenom !== M.prenom || d.club !== M.club || d.niv !== 'pro' || d.ep !== 'p' || d.grand !== true) pb.push(nom + ' : profil'); };
      await essai('recompressee', 1200, 1880, 0, 0, 1200, 0.6); await essai('reduite', Math.round(1200 * reduite), Math.round(1880 * reduite), 0, 0, 1200 * reduite, 0.75); await essai('capture d\'ecran', 1080, 2340, 56.5, 180.3, 968, 0.92); return pb;
    }, [part, reduite]);
    dit(!r.length, `carte remplie a ${part * 100} % : ${r.join(', ')}`);
  }
  // une carte d'avant les editions : memes vignettes, et l'epoque 1970-1989 devient depuis 1970
  const v2 = await a.evaluate(t => T.deplie(Array.from(atob(t), c => c.charCodeAt(0)), T.clesAlbum()), 'IJ+BFpvw6kAAAZepgYAAyTlvBKMudRdgAAARcKQAFLvAEAAAAAAAAJ+AAA==');
  dit(v2.ep === 'tout' && v2.xp === 900 && v2.album['j:Pelé'] === 3 && v2.album['j:Zico'] === 2 && v2.album['c:Nice'] === 1 && v2.tro['cm-pro'] === 2, 'une ancienne carte se relit sans perte');
  const f = path.join(dossier, 'carte.png'), g = path.join(dossier, 'autre.png'); fs.writeFileSync(f, Buffer.from((await a.evaluate(() => U)).split(',')[1], 'base64')); fs.copyFileSync(path.join(racine, 'icone.png'), g);
  await a.evaluate(() => T.reglages('prog')); await pause(a); await a.click('#sauve'); await a.waitForSelector('#garder'); dit(await a.evaluate(() => !!T.M.copie), 'la date de la carte est retenue');
  const [t] = await Promise.all([a.waitForEvent('download'), a.click('#garder')]); dit(/^Carton plein, ma carte du \d\d-\d\d-\d{4}\.png$/.test(t.suggestedFilename()), 'nom de l\'image : ' + t.suggestedFilename());
  const b = await onglet({ accueilli: false }); await pause(b); await b.setInputFiles('#fichier', g); await b.waitForFunction(() => /ne reconnais pas/.test(document.querySelector('#etat').textContent)); dit(await b.evaluate(() => T.M.xp === 0), 'une autre image ne change rien');
  await b.setInputFiles('#fichier', f); await b.waitForSelector('#oui'); dit(await b.evaluate(() => T.M.xp === 0), 'rien ne change avant l\'accord'); await pause(b); await b.click('#oui'); await pause(b);
  dit(await b.evaluate(() => T.M.xp === 5200 && T.M.prenom === 'Zoé' && T.M.club === 'Lens' && T.M.niv === 'pro' && Object.keys(T.M.album).length === T.clesAlbum().size && !!document.querySelector('.hero')), 'la progression et le profil sont repris');
  await nav.close(); fs.rmSync(dossier, { recursive: true }); erreurs.forEach(e => dit(false, e));
}
/* points de retour : ancien format relu, trois jours gardes, reprise si la memoire principale est abimee, alerte si rien ne s'enregistre */
async function retour(dit) {
  const { nav, onglet, erreurs } = await ouvre({ servi: true }), jours = p => p.evaluate(() => T.points().map(x => x.date + ':' + x.m.xp).join());
  const pose = async (principal, points) => { const p = await onglet(); await p.addInitScript(([a, b]) => { if (sessionStorage.fait) return; sessionStorage.fait = 1; localStorage.setItem('carton-plein', a); localStorage.setItem('carton-plein-secours', JSON.stringify(b)); }, [principal, points]); await p.reload(); return p; };
  const m = xp => ({ accueilli: true, xp, album: {} }), a = await pose(JSON.stringify(m(500)), { date: '2026-01-05', m: m(400) });
  dit(/^\d{4}-\d\d-\d\d:500,2026-01-05:400$/.test(await jours(a)), 'l\'ancienne copie devient un point de retour');
  await a.evaluate(() => T.reglages('prog')); await pause(a); await a.click('[data-point="1"]'); await pause(a); await a.click('[data-point="1"]'); await pause(a); dit(await a.evaluate(() => T.M.xp === 400), 'le retour en arriere fonctionne'); await a.click('#annule'); await pause(a); dit(await a.evaluate(() => T.M.xp === 500), 'le retour s\'annule');
  const b = await pose(JSON.stringify(m(900)), { points: [4, 3, 2].map(n => ({ date: `2026-01-0${n}`, m: m(n) })) }); dit(/:900,2026-01-04:4,2026-01-03:3$/.test(await jours(b)), 'trois points au plus');
  const c = await pose('{abime', { points: [{ date: '2026-01-04', m: m(777) }] }); dit(await c.evaluate(() => T.M.xp === 777), 'la progression abimee est retrouvee');
  const d = await onglet(); await d.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('plein'); }; T.lance('mix'); T.fin(true); }); await pause(d, 200); dit(/ne garde pas ta progression/.test(await d.evaluate(() => document.body.innerText)), 'une alerte previent si rien ne s\'enregistre');
  const e = await onglet({ xp: 10 }), f = await e.context().newPage(); await pause(e, 1500); await f.goto(e.url()); await f.evaluate(() => { const m = JSON.parse(localStorage.getItem('carton-plein')); m.xp = 60; localStorage.setItem('carton-plein', JSON.stringify(m)); }); await pause(e, 200); dit(await e.evaluate(() => T.M.xp === 60), 'le jeu ouvert deux fois reste d\'accord');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
/* aucun mot de technicien ni contenu brut a l'ecran, textes caches compris */
async function mots(dit) {
  const { nav, onglet } = await ouvre(), p = await onglet({ prenom: 'Test', xp: 9000, copie: '2026-01-01' }), n = await onglet({ accueilli: false });
  const lit = () => { const z = document.querySelector('#app').cloneNode(true); z.querySelectorAll('details').forEach(d => d.remove()); return z.textContent + [...z.querySelectorAll('*')].flatMap(e => ['aria-label', 'placeholder', 'title', 'alt', 'value'].map(a => e.getAttribute(a) || '')).join(' ') + [...document.querySelectorAll('#app textarea')].map(t => t.value).join(' '); };
  const interdits = /json|\{"|"\}|\[object|undefined|\bNaN\b|\bnull\b|navigateur|serveur|fichier|\bcache\b|\bdonnées\b|\bstockage\b|\bURL\b|html|javascript|github|t[ée]l[ée]charg|\bcode source\b/i, voit = (t, ou) => { const m = t.match(interdits); dit(!m, `mot technique (${ou}) : ${m && t.slice(Math.max(0, m.index - 30), m.index + 40)}`); };
  voit(await n.evaluate(lit), 'bienvenue');
  for (const v of ['accueil', 'ecole', 'album', 'vitrine', 'reglages', 'partage', 'infos']) { await p.evaluate(v => T[v](), v); voit(await p.evaluate(lit), v); } for (const z of ['profil', 'partie', 'son', 'temps', 'inst', 'auto', 'prog', 'zero']) { await p.evaluate(z => T.reglages(z), z); voit(await p.evaluate(lit), z); }
  await p.evaluate(() => T.reglages('prog')); await pause(p); await p.click('#sauve'); await p.waitForSelector('#garder'); voit(await p.evaluate(lit), 'carte creee');
  voit(lis('index.html').match(/<noscript>([^]*?)<\/noscript>/)[1].replace(/<[^>]+>/g, ''), 'jeu bloque'); await nav.close();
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
/* la surprise : invisible au depart, atteignable dans l'ordre seulement, gardee ensuite */
async function surprise(dit) {
  const { nav, onglet, erreurs } = await ouvre({ largeur: 320, hauteur: 640 }), J = 'j:Kylian Mbappé', C = ['c:Monaco', 'c:Paris SG', 'c:Real Madrid'];
  const album = Object.fromEntries([J, ...C, 'c:Lens'].map(k => [k, 2])), hist = n => Object.fromEntries(Array.from({ length: n }, (_, i) => ['2026-11-0' + (i + 1), [10, 1, 2]]));
  const n = await onglet({ hist: hist(4), album }); await n.click('.pied [data-v=vitrine]'); await pause(n, 100);
  let t = await n.innerText('#app'); dit(!/Trois maillots|Rêve d'enfant/.test(t) && t.includes('sur 38'), 'rien ne trahit la surprise au debut'); await n.evaluate(() => T.reglages('profil')); dit(!(await n.innerText('#app')).includes('Tenue de rêve'), 'pas de reglage avant la surprise');
  const p = await onglet({ prenom: 'Maximilien-Test', grand: true, hist: hist(5), album }); await p.evaluate(() => T.vitrine()); dit((await p.innerText('#app')).includes('Trois maillots'), 'un indice attend la personne qui joue regulierement');
  const suit = l => p.evaluate(l => l.map(k => T.route(k)).join(), l);
  dit(await suit(C) === '0,0,0', 'la route commence par le joueur'); dit(await suit([J, C[1], C[0], C[2]]) === '0,0,0,0', 'un mauvais ordre ne donne rien');
  dit(await suit([J, C[0], 'c:Lens', C[1], C[2]]) === '0,1,0,0,0', 'une autre equipe coupe la route'); dit(await suit([J, C[0], C[0], C[1]]) === '0,1,1,2', 'le premier club peut etre rouvert');
  await p.click('.pied [data-v=album]'); await pause(p);
  const fiche = async (cat, k) => { await p.click(`[data-cat="${cat}"]`); await pause(p); await p.locator('#al .vig', { hasText: k.slice(2) }).click(); await pause(p); };
  await fiche('j', J); dit((await p.innerText('#fic')).includes('Trois maillots'), 'la fiche donne une piste'); await p.click('#fer'); await pause(p);
  for (const [i, k] of C.slice(0, 2).entries()) { await fiche('c', k); dit(await p.innerText('.compte') === ['Uno...', 'Dos...'][i], 'le jeu compte ' + (i + 1)); await p.click('#fer'); await pause(p); }
  await fiche('c', C[2]); const large = async q => dit(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'aucun debordement : ' + q);
  dit(await p.locator('.scene').count() === 1, 'le troisieme club ouvre l\'histoire'); await large('2012'); await p.click('#go'); await pause(p); await large('2024');
  for (let i = 0; i < 3; i++) { await p.click('#go'); await pause(p); } dit((await p.innerText('#cri')).includes('Hala Madrid'), 'le stade repond'); await large('le cri'); await p.click('#go'); await pause(p); await large('l\'affiche');
  dit((await p.innerHTML('.affiche1')).includes('MAXIMILIEN-TEST'), 'l\'affiche porte le prenom'); await p.click('#go'); await pause(p); dit((await p.innerHTML('.affiche1')).includes('#c9971c'), 'la tenue est portee sur l\'accueil');
  const xp = await p.evaluate(() => T.M.xp); await p.evaluate(() => { T.reve(); T.vitrine(); }); t = await p.innerText('#app'); dit(t.includes('sur 39') && t.includes('Rêve d\'enfant') && await p.evaluate(() => T.M.xp) === xp, 'le succes est compte une seule fois');
  await p.evaluate(() => T.reglages('profil')); await p.click('[data-k=tenue][data-x=false]'); await p.evaluate(() => T.accueil()); dit(!(await p.innerHTML('.affiche1')).includes('#c9971c'), 'la tenue se retire dans les reglages');
  await p.evaluate(() => T.album()); await fiche('j', J); await p.click('#revoir'); await pause(p); dit(await p.locator('.scene').count() === 1, 'la surprise se revoit');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
/* le duel : la zone, le score de Jade, la reprise au meme score et la page d'histoire */
async function duel(dit) {
  const { nav, onglet, erreurs } = await ouvre({ servi: true }), p = await onglet({ xp: 100 });
  const suite = () => p.evaluate(() => document.querySelector('#suite').click()), rep = ok => p.evaluate(ok => { T.q.t = 0; T.fin(ok, 'Raté'); return T.sess.res[T.sess.res.length - 1]; }, ok);
  await p.evaluate(() => { T.lance('carriere'); T.sess.face = [50, 0, 50, 0, 50, 0, 50, 0]; }); const g = [];
  for (let i = 0; i < 4; i++) { g.push(await rep(true)); await suite(); }
  dit(g[2].p === g[0].p && g[3].p === Math.round(g[0].p * 1.5), 'la zone donne 1,5 fois les points apres trois bonnes reponses'); dit(g[0].f > 0 && g[1].f === 0, 'le score de Jade suit son plan');
  const av = await p.innerText('.face2'); await p.reload(); await p.click('#reprendP'); await pause(p); dit(await p.innerText('.face2') === av, 'la partie reprend au meme score');
  await rep(false); await suite(); dit((await rep(true)).p === g[0].p, 'une erreur fait sortir de la zone'); await suite(); await rep(true); await suite(); await rep(true); await suite(); await pause(p);
  dit((await p.innerText('.bil h2')).includes('Tu bats Jade') && await p.evaluate(() => T.M.jg === 1 && T.M.jp === 0), 'la victoire est comptee'); await p.click('#hist'); await pause(p); dit(await p.locator('.histo .caseR').count() === 3, 'la premiere page s\'ouvre'); await p.click('#go');
  await p.evaluate(() => { T.lance('carriere'); T.sess.face = T.sess.face.map(() => 300); for (let i = 0; i < 8; i++) { T.fin(false, 'Raté'); document.querySelector('#suite').click(); } }); dit(await p.evaluate(() => T.M.jp === 1 && T.M.jg === 1) && await p.innerText('#re') === 'Prendre ma revanche', 'la defaite propose une revanche');
  await p.evaluate(() => { T.lance('ecole'); }); dit(await p.locator('.face2').count() === 0, 'l\'ecole reste sans adversaire'); await nav.close(); erreurs.forEach(e => dit(false, e));
}
(async () => {
  await Promise.all([['cadeau et hors reseau', horsReseau], ['remise a zero et fusion', progression], ['carte de joueur', carte], ['points de retour', retour], ['mots techniques', mots], ['defi entre copains', defi], ['reprise d\'une competition', reprise], ['surprise', surprise], ['duel contre Jade', duel]].map(async ([nom, f]) => {
    const pb = []; let n = 0; try { await f((ok, t) => { n++; if (!ok) pb.push(t); }); } catch (e) { pb.push('interrompu : ' + e.message.slice(0, 300)); } bilan(nom, pb, n + ' controles');
  }));
  process.exit(process.exitCode || 0);
})();
