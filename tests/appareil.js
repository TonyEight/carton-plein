// Son, mouvement, temps de jeu, installation et autorisations
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium, devices } = require('playwright');
const { ouvre, touche, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), pause = (p, t = 560) => p.waitForTimeout(t);

async function son(dit) {
  const { nav, onglet, erreurs } = await ouvre(), p = await onglet({ anim: false, son: true, mus: 1 });
  dit(await p.evaluate(() => T.ac === null), 'aucun son avant le premier appui');
  await touche(p, '#mix'); await p.waitForFunction(() => T.mix && T.mix.pistes, null, { timeout: 15000 }); await pause(p, 900);
  dit(await p.evaluate(() => T.ac.state === 'running' && T.mix.mu.gain.value > 0.2), 'la musique demarre au premier appui');
  const g = () => p.evaluate(() => T.mix.pistes.map(x => +x.gain.value.toFixed(2))), a = await g(); dit(a[1] > 0.4 && a[2] < 0.05, 'question normale : pas de piste de tension ' + a);
  await p.evaluate(() => { T.commence('cm', 'France'); T.M.coupe.fort = [0]; T.joue(); }); await pause(p, 900); const b = await g(); dit(b[2] > 0.5 && b[4] > 0.4, 'moment fort : tension et tribunes ' + b);
  await touche(p, '[data-muet]'); await pause(p, 1600); dit(await p.evaluate(() => T.M.muet && T.mix.mu.gain.value < 0.02 && document.querySelector('[data-muet]').getAttribute('aria-pressed') === 'true'), 'le bouton coupe tout');
  await touche(p, '[data-muet]'); await pause(p, 900); dit(await p.evaluate(() => !T.M.muet && T.mix.mu.gain.value > 0.2), 'le bouton remet le son');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => window.CACHE, configurable: true }); window.CACHE = true; document.dispatchEvent(new Event('visibilitychange')); }); await pause(p, 300); dit(await p.evaluate(() => T.ac.state === 'suspended'), 'silence quand le jeu quitte l\'ecran');
  await p.evaluate(() => { window.CACHE = false; document.dispatchEvent(new Event('visibilitychange')); }); await pause(p, 300); dit(await p.evaluate(() => T.ac.state === 'running'), 'reprise au retour');
  const s = await p.evaluate(async () => { const o = []; for (const k in T.SONS) { const c = new OfflineAudioContext(1, 44100 * 3, 44100); T.SONS[k](c, c.destination, 0.01, 4); const d = (await c.startRendering()).getChannelData(0); let m = 0, nul = false; for (const v of d) { m = Math.max(m, Math.abs(v)); nul = nul || !Number.isFinite(v); } if (nul || m < 0.02 || m > 1.8) o.push(k + ' ' + m.toFixed(2)); } return o; }); dit(!s.length, 'effets trop faibles ou trop forts : ' + s);
  const z = await onglet({ son: false, mus: 0 }); await touche(z, '#mix'); await pause(z, 300); dit(await z.evaluate(() => T.ac === null), 'sans son, rien n\'est prepare');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function mouvement(dit) {
  const { nav, onglet, erreurs } = await ouvre(), compte = p => p.evaluate(() => document.querySelectorAll('.eclat,.impact,.lame,.conf').length);
  const c = await onglet({ anim: false }); await c.evaluate(() => { T.lance('carriere'); T.fin(true); }); dit(await compte(c) === 0, 'animations coupees : aucun effet');
  const p = await onglet(); await p.evaluate(() => T.lance('carriere')); dit(await p.evaluate(() => document.querySelectorAll('.lame').length === 1), 'une question arrive en mouvement');
  const ecart = () => p.evaluate(() => { const i = document.querySelector('#jauge i'); return Math.abs(new DOMMatrix(getComputedStyle(i).transform).a - (1 - T.q.t / T.q.T)); });
  await pause(p, 700); dit(await ecart() < 0.02, 'la jauge suit le chrono'); await p.click('#ind'); await pause(p, 300); dit(await ecart() < 0.02, 'la jauge suit apres un indice'); await p.click('#tm'); await pause(p, 300); const t = await p.evaluate(() => T.q.t); await pause(p, 600); dit(await ecart() < 0.02 && t === await p.evaluate(() => T.q.t), 'la jauge s\'arrete avec la pause');
  await p.evaluate(() => { T.lance('carriere'); for (let i = 0; i < 3; i++) { T.fin(true); document.querySelector('#suite').click(); } }); dit(await p.evaluate(() => T.combo === 3 && !!document.querySelector('.carte.zone .combo')), 'la serie de bonnes reponses s\'affiche'); await p.evaluate(() => T.fin(false, 'x')); dit(await p.evaluate(() => T.combo === 0), 'une erreur arrete la serie');
  await p.evaluate(() => { T.lance('carriere'); for (let i = 0; i < 3; i++) { T.fin(true); if (i < 2) document.querySelector('#suite').click(); } }); dit(await p.evaluate(() => !!document.querySelector('.eclat.serieE .regard')), 'le regard n\'apparait pas a la troisieme bonne reponse');
  await p.evaluate(() => { T.commence('cm', 'France'); T.M.coupe.fort = [1]; T.M.coupe.vu = 0; }); dit(await p.evaluate(() => /France contre /.test(document.querySelector('.face').getAttribute('aria-label'))), 'le face a face n\'annonce pas les deux equipes'); await p.evaluate(() => { T.joue(); T.fin(true); }); dit(await p.evaluate(() => document.querySelectorAll('.eclat.avecB .verre path').length > 8), 'le but ne brise pas l\'ecran');
  const flamme = xp => p.evaluate(xp => { T.M.xp = xp; T.accueil(); return document.querySelector('.affiche1 .f2').getBoundingClientRect().width; }, xp); dit(await flamme(0) < await flamme(40000) - 40, 'l\'aura ne grandit pas avec le rang');
  await pause(p, 1900); dit(await compte(p) === 0, 'les effets se retirent de la page');
  dit(await p.evaluate(() => { const l = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.type === CSSRule.KEYFRAMES_RULE); return l.length > 10; }), 'les animations sont chargees');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function temps(dit) {
  const { nav, onglet, erreurs } = await ouvre(), p = await onglet(), s = () => p.evaluate(() => T.lisTemps().t), proche = (a, b, m = 11) => Math.abs(a - b) <= m;
  await p.clock.install({ time: new Date('2026-12-27T21:00:00') }); await p.reload(); await p.clock.runFor(60000); dit(await s() === 0, 'rien ne compte avant le premier appui');
  await touche(p, 'h1'); await p.clock.runFor(60000); dit(proche(await s(), 60), 'une minute de jeu : ' + await s()); await p.clock.runFor(600000); dit(proche(await s(), 120), 'le compteur s\'arrete apres 2 minutes sans toucher : ' + await s());
  await touche(p, 'h1'); await p.clock.runFor(30000); const v = await s(); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => window.CACHE, configurable: true }); window.CACHE = true; document.dispatchEvent(new Event('visibilitychange')); }); await p.clock.runFor(60000); dit(proche(await s(), v, 2), 'rien ne compte quand le jeu est cache');
  const b = await p.evaluate(() => { localStorage.removeItem('carton-plein-temps'); const h = (d, t) => new Date(d + 'T' + t).getTime(); T.ajouteTemps(600, h('2026-12-14', '10:00')); T.ajouteTemps(1200, h('2026-12-20', '10:00')); T.ajouteTemps(1800, h('2026-12-21', '10:00')); T.ajouteTemps(40, h('2026-12-27', '18:30')); T.ajouteTemps(50, h('2026-12-27', '20:30')); T.ajouteTemps(30, h('2026-12-27', '21:05')); return T.bilanTemps('2026-12-27', Math.floor(h('2026-12-27', '21:10') / 6e4)); });
  dit(b.auj === 120 && b.semaine === 1920 && b.avant === 1800 && b.deux === 80 && b.total === 3720 && b.rang === 6 && b.sem[0] === '2026-12-21' && b.tranches[8] === 0 + b.tranches[8] && b.tranches.reduce((x, y) => x + y) === 80, 'jour, semaine, deux heures et total : ' + JSON.stringify(b));
  dit(await p.evaluate(() => [0, 20, 300, 3600, 3900, 36000].map(T.duree).join('|') === '0 min|moins d\'une minute|5 min|1 h|1 h 05|10 h'), 'durees lisibles');
  const q = await onglet({ xp: 50 }); await q.evaluate(() => { T.ajouteTemps(500); T.reglages('temps'); }); await pause(q); dit(/8 min/.test(await q.innerText('#r-temps')), 'la zone est dans les reglages'); await q.evaluate(() => T.reglages('zero')); await pause(q); await q.click('[data-zero=tout]'); await pause(q); await q.click('[data-zero=tout]'); await pause(q); dit(await q.evaluate(() => T.M.xp === 0 && T.lisTemps().t >= 500), 'la remise a zero garde le temps de jeu');
  dit(await q.evaluate(() => { const c = T.clesAlbum(), o = T.range(T.M, c); localStorage.removeItem('carton-plein-temps'); T.importe(T.deplie(o, c), c); const a = T.lisTemps().t; T.importe(T.deplie(o, c), c); return a >= 500 && a === T.lisTemps().t; }), 'la carte de joueur transporte le temps sans le compter deux fois');
  dit(await q.evaluate(() => { localStorage.setItem('carton-plein-temps', '{"t":-4,"j":{"x":5,"2026-01-01":"a"},"m":[1,[2]]}'); const o = T.lisTemps(); return o.t === 0 && !Object.keys(o.j).length && !o.m.length; }), 'un compteur abime repart proprement');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function installation(dit) {
  const m = JSON.parse(fs.readFileSync(path.join(racine, 'carton.webmanifest'), 'utf8')), taille = f => { const b = fs.readFileSync(path.join(racine, f)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
  dit(m.icons.every(i => taille(i.src) === i.sizes) && m.display === 'standalone' && m.name && m.start_url, 'fiche d\'installation complete');
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  let lent = 0; const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; setTimeout(() => { try { r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(path.join(racine, f))); } catch (e) { r.statusCode = 404; r.end(); } }, lent); });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, nav = await chromium.launch(), vieux = { accueilli: true, xp: 900 };
  const ouvreEn = async (opt, avant) => { const c = await nav.newContext(opt), p = await c.newPage(); await p.addInitScript(v => localStorage.setItem('carton-plein', JSON.stringify(v)), vieux); if (avant) await p.addInitScript(avant); await p.goto(url); return p; };
  const p = await ouvreEn(devices['Pixel 7']); dit(await p.locator('#instal').isVisible(), 'l\'accueil propose l\'installation, meme apres le premier acces'); await p.click('#vinst'); await pause(p); dit(/menu à trois points/.test(await p.innerText('#r-inst')), 'etapes Android');
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { window.DEMANDE = 1; }; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); dispatchEvent(e); }); await p.click('#ipose'); await pause(p, 200); dit(await p.evaluate(() => window.DEMANDE === 1) && /plus tard/.test(await p.innerText('#r-inst')) && /menu à trois points/.test(await p.innerText('#r-inst')), 'installation en une touche, puis etapes si refus');
  const c = await p.context().newCDPSession(p), er = (await c.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito'); dit(!er.length, 'le navigateur juge le jeu installable : ' + JSON.stringify(er));
  const i = await ouvreEn(devices['iPhone 14']); await i.click('#vinst'); await pause(i); dit(/Sur l'écran d'accueil/.test(await i.innerText('#r-inst')) && /crée ta carte/.test(await i.innerText('#r-inst')), 'etapes iPhone et rappel de la carte');
  const s = await ouvreEn(devices['Pixel 7'], () => { const m = window.matchMedia.bind(window); window.matchMedia = q => /standalone/.test(q) ? { matches: true } : m(q); }); dit(await s.locator('#instal').count() === 0, 'plus de proposition une fois installe'); await s.click('.pied [data-v=reglages]'); await pause(s); await s.click('[data-va=inst]'); await pause(s); dit(/C'est fait/.test(await s.innerText('#r-inst')), 'installation confirmee dans les reglages');
  await p.evaluate(() => navigator.serviceWorker.ready); await pause(p, 700); await p.reload(); lent = 6000; const t = Date.now(); await p.reload({ waitUntil: 'domcontentloaded' }); dit(Date.now() - t < 5000, `ouverture rapide avec un reseau lent : ${Date.now() - t} ms`);
  await nav.close(); srv.closeAllConnections(); srv.close();
}
async function autorisations(dit) {
  const { nav, onglet, erreurs } = await ouvre({ memoire: { son: true } }), espion = () => { window.DEM = []; const n = (o, k, nom) => { if (o && o[k]) o[k] = async () => { DEM.push(nom); return false; }; }; n(navigator.mediaDevices, 'getUserMedia', 'camera'); n(navigator.geolocation, 'getCurrentPosition', 'position'); n(window.Notification, 'requestPermission', 'notifications'); n(navigator.storage, 'persist', 'protection'); if (navigator.storage) navigator.storage.persisted = async () => false; };
  const p = await onglet(); await p.addInitScript(espion); await p.reload(); await touche(p, '#mix'); await p.evaluate(() => { T.fin(true); T.reglages('auto'); }); await pause(p); dit((await p.evaluate(() => DEM.filter(x => x !== 'protection'))).length === 0, 'aucune autorisation sensible demandee');
  const t = await p.innerText('#r-auto'); dit(/Aucune autorisation n'est nécessaire/.test(t) && await p.locator('.etats li').count() === 7 && /Pas encore/.test(t), 'l\'etat de chaque autorisation est affiche'); await p.click('#iprot'); await pause(p, 200); dit(/n'a pas accordé/.test(await p.innerText('#eauto')), 'le bouton de protection repond');
  await p.evaluate(() => T.reglages('son')); await pause(p); await p.click('[data-k=vib][data-x=false]'); await p.evaluate(() => T.reglages('auto')); await pause(p, 200); dit(/Faire vibrer\s+Coupé/.test(await p.innerText('.etats')), 'l\'etat suit les reglages');
  const f = await onglet(); await f.addInitScript(espion); await f.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Android 14; Mobile; rv:130.0) Gecko/130.0 Firefox/130.0' })); await f.reload(); await touche(f, '#mix'); await pause(f, 200); dit((await f.evaluate(() => DEM)).length === 0, 'Firefox ne voit aucune question surprise');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
(async () => {
  await Promise.all([['son', son], ['mouvement', mouvement], ['temps de jeu', temps], ['installation', installation], ['autorisations', autorisations]].map(async ([nom, f]) => {
    const pb = []; let n = 0; try { await f((ok, t) => { n++; if (!ok) pb.push(t); }); } catch (e) { pb.push('interrompu : ' + e.message.slice(0, 400)); } bilan(nom, pb, n + ' controles');
  }));
  process.exit(process.exitCode || 0);
})();
