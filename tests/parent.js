// Espace parent : temps par jour, week-end, alertes, pause, code, code de secours et contournements simples
const { pbkdf2Sync } = require('crypto'), http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { ouvre, touche, bilan } = require('./outils');
const pause = (p, t = 450) => p.waitForTimeout(t), CLE = 'carton-plein-parent';
/* des codes d'essai remplacent les vrais, qui ne sont pas dans le depot */
const codeS = n => 'TEST' + String(n).padStart(8, '0'), vus = Array.from({ length: 400 }, (_, i) => i < 3 ? pbkdf2Sync(codeS(100 + i), 'carton-plein-secours-' + (100 + i), 1e5, 15, 'sha256').toString('base64') : 'x'.repeat(20)).join('');
const retouche = h => h.replace(/SECOURS="[^"]{8000}"/, `SECOURS="${vus}"`);
const etat = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), CLE), change = (p, o) => p.evaluate(([k, o]) => { localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), ...o })); T.surveille(); }, [CLE, o]);
const tape = async (p, ...codes) => { for (const [i, c] of codes.entries()) await p.fill('#p' + (i + 1), c); await p.click('#verrou form .btn'); await pause(p, 700); };
const active = async p => { await p.evaluate(() => T.reglages()); await pause(p); await p.click('#opar'); await pause(p); await tape(p, '2468', '2468'); };
const voit = (p, s = '#verrou') => p.locator(s).count().then(n => n ? p.innerText(s) : '');
const SEMAINE = '2026-12-23T15:00:00', SAMEDI = '2026-12-26T15:00:00';

async function semaine(dit) {
  const { nav, onglet, erreurs, reseau } = await ouvre({ servi: true, retouche, heure: SEMAINE, largeur: 360, hauteur: 700 }), p = await onglet({ xp: 500 });
  dit(!await p.locator('.tmp').count(), 'sans espace parent, rien ne change'); await p.evaluate(() => { T.passe(9000); T.surveille(); }); dit(!await voit(p), 'sans espace parent, aucune limite');
  await p.evaluate(() => T.reglages()); await pause(p); await p.click('#opar'); await pause(p); await tape(p, '12', '12'); dit(/4 à 8/.test(await voit(p)), 'un code trop court est refuse'); await tape(p, '2468', '2469'); dit(/différents/.test(await voit(p)), 'deux codes differents sont refuses');
  await tape(p, '2468', '2468'); let t = await voit(p); dit(/0 min sur 45 min/.test(t) && /Il reste 45 minutes/.test(t), 'activation : 45 minutes pour la journee'); const o = await etat(p); dit(!JSON.stringify(o).includes('2468'), 'le code n\'est pas ecrit en clair');
  for (const m of [30, 35, 40]) { await p.click(`[data-p="lim:${m}"]`); await pause(p); dit((await etat(p)).lim === m, 'limite de ' + m + ' minutes'); }
  await p.click('#verrou .btn[data-p=sort]'); await pause(p); dit(!await voit(p) && !await p.evaluate(() => document.querySelector('#app').inert), 'le jeu revient'); await p.evaluate(() => { T.accueil(); T.surveille(); }); dit(await voit(p, '.tmp') === '40 min', 'le temps restant est affiche');
  for (const [s, texte] of [[1830, '10 minutes'], [300, '5 minutes'], [240, 'Dernière minute']]) { await p.evaluate(s => { T.passe(s); T.surveille(); }, s); await pause(p, 150); dit((await p.locator('.toast').allInnerTexts()).join().includes(texte), 'alerte : ' + texte); await p.waitForSelector('.toast', { state: 'detached' }); }
  dit(await p.evaluate(() => document.querySelector('.tmp').classList.contains('fin')), 'la derniere minute se voit');
  await p.evaluate(() => { T.lance('carriere'); T.passe(60); T.surveille(); }); dit(!await voit(p), 'la question en cours peut finir'); await p.evaluate(() => T.fin(true)); await pause(p, 1200); dit(!await voit(p), 'la reponse se lit'); await touche(p, '#suite'); await pause(p, 1400);
  t = await voit(p); dit(/À demain/.test(t) && /joué 4\d min/.test(t), 'puis le jeu se ferme : ' + t); const q = await p.evaluate(() => [T.q.t, T.sess.i]); await pause(p, 900); dit(await p.evaluate(() => T.q.t) - q[0] < .05, 'le chrono est arrete');
  await p.keyboard.press('1'); dit(await p.evaluate(() => !T.q.fini && !T.q.err), 'le clavier ne repond pas a travers'); await p.goBack().catch(() => {}); await pause(p); dit(/À demain/.test(await voit(p)), 'le bouton retour ne rouvre pas'); await p.reload(); await pause(p); dit(/À demain/.test(await voit(p)), 'recharger ne rouvre pas');
  await p.evaluate(() => { for (const k of ['carton-plein', 'carton-plein-temps']) localStorage.removeItem(k); }); await p.reload(); await pause(p); dit(/À demain/.test(await voit(p)), 'repartir de zero ne rouvre pas');
  await p.click('[data-p=entre]'); await pause(p); await tape(p, '1111'); dit(/Encore 4 essais/.test(await voit(p)), 'un mauvais code est refuse'); await tape(p, '2468'); await p.click('[data-p="plus:15"]'); await pause(p); dit(/Il reste 1[56] minutes/.test(await voit(p)), 'le parent ajoute 15 minutes'); await p.click('#verrou .btn[data-p=sort]'); await pause(p, 300); dit(!await voit(p) && (await p.locator('.toast').allInnerTexts()).join().includes('15 minutes'), 'le joueur est prevenu');
  await p.evaluate(() => { T.passe(960); }); await pause(p, 1300); dit(/À demain/.test(await voit(p)), 'l\'ajout a une fin'); await p.click('[data-p=entre]'); await pause(p); await tape(p, '2468'); await p.click('[data-p="plus:999"]'); await pause(p); await p.click('#verrou .btn[data-p=sort]'); await p.evaluate(() => { T.passe(20000); T.surveille(); }); dit(!await voit(p), 'libre jusqu\'au soir');
  await p.clock.setSystemTime(new Date('2026-12-24T10:00:00')); await p.evaluate(() => T.surveille()); dit(await p.evaluate(() => { const u = T.lisPar().u; return u.s === 0 && u.m === 0; }), 'le lendemain, le compteur repart et l\'ajout disparait');
  await p.evaluate(() => { T.passe(2400); T.surveille(); }); await p.clock.setSystemTime(new Date('2026-12-23T10:00:00')); await p.evaluate(() => T.surveille()); dit(/À demain/.test(await voit(p)), 'reculer l\'horloge ne redonne pas de temps');
  dit(!reseau.length, 'aucune requete'); await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function weekend(dit) {
  const { nav, onglet, erreurs } = await ouvre({ servi: true, retouche, heure: SAMEDI }), p = await onglet(); await active(p); dit(/libre aujourd'hui/.test(await voit(p)), 'le samedi est libre'); await p.click('#verrou .btn[data-p=sort]'); await p.evaluate(() => { T.passe(20000); T.surveille(); }); dit(!await voit(p) && !await p.locator('.tmp').count(), 'aucune limite le week-end');
  await change(p, { we: false }); dit(/À demain/.test(await voit(p)), 'sans week-end libre, la limite s\'applique'); await change(p, { we: true }); await pause(p, 100); dit(!await voit(p), 'et se leve quand il redevient libre');
  await p.clock.setSystemTime(new Date('2026-12-28T10:00:00')); await p.evaluate(() => T.surveille()); dit(await voit(p, '.tmp') === '45 min' || (await p.evaluate(() => { T.accueil(); return document.querySelector('.tmp').textContent; })) === '45 min', 'le lundi, la limite revient avec un compteur neuf');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function enPause(dit) {
  const { nav, onglet, erreurs } = await ouvre({ servi: true, retouche, heure: SAMEDI }), p = await onglet(); await active(p); await p.click('[data-p="bloc:3"]'); await pause(p); await p.click('#verrou .btn[data-p=sort]'); await pause(p, 200);
  let t = await voit(p); dit(/en pause/.test(t) && /mardi 29 décembre/.test(t), 'la pause ferme le jeu, week-end compris, avec le jour du retour'); dit(!/puni/i.test(t), 'le mot punition n\'apparait pas'); await pause(p, 1500); await p.reload(); await pause(p); dit(/en pause/.test(await voit(p)), 'recharger ne leve pas la pause');
  await p.clock.setSystemTime(new Date('2026-12-29T08:00:00')); await p.evaluate(() => T.surveille()); dit(!await voit(p), 'la pause se leve le jour dit');
  await p.evaluate(() => T.parent()); await pause(p); await tape(p, '2468'); await p.click('[data-p="bloc:x"]'); await pause(p); await p.click('#verrou .btn[data-p=sort]'); await p.clock.setSystemTime(new Date('2027-06-01T08:00:00')); await p.evaluate(() => T.surveille()); dit(/C'est lui qui le relancera/.test(await voit(p)), 'une pause sans fin attend le parent'); await pause(p, 600);
  await p.click('[data-p=entre]'); await pause(p); await tape(p, '2468'); await p.click('[data-p="bloc:"]'); await pause(p); await p.click('#verrou .btn[data-p=sort]'); await pause(p, 200); dit(!await voit(p), 'le parent relance le jeu');
  await p.evaluate(() => T.parent()); await pause(p); await tape(p, '2468'); await p.click('[data-p="we:false"]'); await pause(p); await p.click('[data-p=stop]'); await pause(p, 600); dit((await etat(p)).h !== '' && /Désactiver \?/.test(await voit(p)), 'desactiver demande une confirmation');
  await p.click('[data-p=panneau]'); await pause(p, 600); dit((await etat(p)).h !== '' && /Temps de jeu par jour/.test(await voit(p)), 'dire non garde tout'); await p.click('#verrou .btn[data-p=sort]'); await pause(p, 1300); dit(await p.locator('.tmp').count() === 1, 'le compteur est la'); await p.evaluate(() => T.parent()); await pause(p); await tape(p, '2468');
  await p.click('[data-p=stop]'); await pause(p, 6500); await p.click('[data-p=stopoui]'); await pause(p, 1300); dit((await etat(p)).h === '' && !await voit(p), 'le parent peut tout desactiver, meme en prenant son temps'); dit(!await p.locator('.tmp').count(), 'le compteur disparait'); await p.reload(); await pause(p, 1300); dit(!await p.locator('.tmp').count() && !await voit(p), 'et ne revient pas');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
async function secours(dit) {
  const { nav, onglet, erreurs } = await ouvre({ servi: true, retouche, heure: SEMAINE }), p = await onglet(); await active(p); await p.click('#verrou .btn[data-p=sort]'); await change(p, { dem: 101, u: { d: '2026-12-23', s: 2700, m: 0 } });
  await p.click('[data-p=entre]'); await pause(p); for (let i = 0; i < 5; i++) await tape(p, '9999'); dit(/Trop d'essais/.test(await voit(p)), 'cinq erreurs font attendre'); await tape(p, '2468'); dit(/Trop d'essais/.test(await voit(p)), 'meme avec le bon code'); 
  await p.click('[data-p=oubli]'); await pause(p); dit(/101/.test(await voit(p)), 'le numero de demande est affiche'); await tape(p, codeS(100)); dit(/ne correspond pas/.test(await voit(p)), 'le code d\'une autre demande est refuse');
  await p.evaluate(() => document.querySelector('#verrou').insertAdjacentHTML('beforeend', '<button id="triche" data-p="plus:999">x</button>')); await p.evaluate(() => document.querySelector('#triche').click()); dit((await etat(p)).u.m === 0, 'aucune action sans code');
  const c = codeS(101); await tape(p, `${c.slice(0, 4)}-${c.slice(4, 8)} ${c.slice(8)}`.toLowerCase().replace('0', 'o')); dit(/Nouveau code/.test(await voit(p)), 'le code de secours est accepte, meme mal recopie'); await tape(p, '1357', '1357'); const o = await etat(p); dit(o.uses.includes(101) && o.dem === 0 && o.lim === 45 && o.u.s === 2700, 'il ne sert qu\'une fois et garde les reglages');
  await p.click('#verrou .btn[data-p=sort]'); await pause(p); await p.click('[data-p=entre]'); await pause(p); await tape(p, '2468'); dit(/pas le bon code/.test(await voit(p)), 'l\'ancien code ne marche plus'); await tape(p, '1357'); dit(/Temps de jeu par jour/.test(await voit(p)), 'le nouveau code marche');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await pause(p, 200); dit(!/Temps de jeu par jour/.test(await voit(p)), 'quitter le jeu referme l\'espace parent');
  for (const x of ['null', '[]', '{"h":5}', '{"h":"a","u":7,"lim":"z","bloc":[],"es":null,"uses":{}}']) { const e = await p.evaluate(([k, x]) => { localStorage.setItem(k, x); try { T.surveille(); T.parent(); return ''; } catch (e) { return e.message; } }, [CLE, x]); dit(!e, 'memoire abimee ' + x + ' : ' + e); }
  await nav.close(); erreurs.forEach(e => dit(false, e));
}
/* en ligne, avancer l'horloge du telephone ne donne pas de temps */
async function horloge(dit) {
  const srv = http.createServer((q, r) => { const f = path.basename(q.url.split('?')[0]) || 'index.html'; try { const b = fs.readFileSync(path.join(__dirname, '..', f)); r.setHeader('content-type', f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'image/png'); r.end(b); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise(r => srv.listen(0, r)); const nav = await chromium.launch(), p = await (await nav.newContext()).newPage(), iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
  await p.addInitScript(([k, v]) => { localStorage.setItem('carton-plein', '{"accueilli":true,"son":false,"mus":0}'); if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [CLE, JSON.stringify({ h: 'x', sel: 'x', lim: 30, we: false, bloc: iso(3), u: { d: iso(0), s: 9000, m: 0 } })]);
  await p.clock.install({ time: Date.now() + 10 * 864e5 }); await p.goto(`http://localhost:${srv.address().port}/`); await pause(p, 2500); dit(/en pause/.test(await voit(p)), 'en ligne, avancer l\'horloge ne leve pas la pause'); await nav.close(); srv.close();
}
(async () => {
  await Promise.all([['horloge', horloge], ['semaine', semaine], ['week-end', weekend], ['mise en pause', enPause], ['code de secours', secours]].map(async ([nom, f]) => {
    const pb = []; let n = 0; await f((ok, t) => { n++; if (!ok) pb.push(t); }).catch(e => pb.push(e.message.slice(0, 400))); bilan('parent, ' + nom, pb, n + ' controles');
  }));
})();
