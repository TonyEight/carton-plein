// Textes pieges et protection de la page : rien de ce qui vient d'un lien, d'une carte ou de la memoire ne doit s'executer
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium, devices } = require('playwright'), { ouvre, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), PIEGES = ['<img src=x onerror=pris()>', '"><svg onload=pris()>', "'-pris()-'", '</script><script>pris()</script>', 'javascript:pris()'];
const garde = () => { window.PRIS = 0; window.pris = () => window.PRIS++; window.REFUS = []; addEventListener('securitypolicyviolation', e => REFUS.push(e.violatedDirective + ' ' + e.blockedURI)); };
(async () => {
  const pb = [], dit = (ok, t) => { n++; if (!ok) pb.push(t); }; let n = 0;
  /* la vraie page, servie comme en ligne */
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }, dehors = [], ailleurs = http.createServer((q, r) => { dehors.push(q.url); r.end('x'); }); // un autre site, qui note tout ce qu'il recoit
  const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; try { r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(path.join(racine, path.basename(f)))); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise(r => srv.listen(0, r)); await new Promise(r => ailleurs.listen(0, r)); const autre = `http://127.0.0.1:${ailleurs.address().port}/`, url = `http://localhost:${srv.address().port}/`, nav = await chromium.launch();
  const neuf = async (ancre, memoire) => { const p = await (await nav.newContext(devices['Pixel 7'])).newPage(); p.on('pageerror', e => pb.push('erreur : ' + e.message)); await p.addInitScript(garde); if (memoire) await p.addInitScript(m => { if (!localStorage.getItem('carton-plein')) localStorage.setItem('carton-plein', JSON.stringify(m)); }, memoire); await p.goto(url + ancre); await p.waitForTimeout(250); return p; };
  const sain = async (p, quoi) => { const r = await p.evaluate(() => [window.PRIS, document.querySelectorAll('#app [onerror],#app [onload],#app script,#app iframe,#app img[src="x"]').length, REFUS.length]); dit(!r[0] && !r[1], quoi + ' : texte execute ou insere tel quel'); return r[2]; };
  const p = await neuf('', { accueilli: true, son: false, mus: 0 }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(300);
  dit(await p.locator('.hero').count() === 1 && await p.evaluate(() => window.cartonPret && !REFUS.length), 'la page protegee demarre sans refus');
  for (const v of ['ecole', 'album', 'vitrine', 'reglages']) { await p.click(`.pied [data-v=${v}]`); await p.waitForTimeout(400); } dit(await p.evaluate(() => !REFUS.length), 'les ecrans ne demandent rien d\'interdit : ' + await p.evaluate(() => REFUS.join()));
  const essais = await p.evaluate(async autre => { const s = document.createElement('script'); s.textContent = 'pris()'; document.body.append(s); const d = document.createElement('div'); d.innerHTML = '<img src="data:image/png;base64,xx" onerror="pris()">'; document.body.append(d); let envoi = 'parti'; try { await fetch(autre, { mode: 'no-cors' }); } catch (e) { envoi = 'refuse'; } const i = new Image(); i.src = autre + 'x.png'; await new Promise(o => setTimeout(o, 400)); return [window.PRIS, envoi, REFUS.length]; }, autre);
  dit(essais[0] === 0, 'un script ajoute est refuse'); dit(essais[1] === 'refuse', 'un envoi vers un autre site est refuse'); dit(essais[2] >= 4, 'chaque tentative est refusee : ' + essais[2]);
  /* textes pieges par les liens */
  await Promise.all(PIEGES.map(async t => {
    const c = encodeURIComponent(t);
    const a = await neuf(`#pour=${c}&de=${c}`); if (await a.locator('#boite').count()) { await a.click('#boite'); await a.waitForTimeout(400); } dit(await sain(a, 'lien cadeau') === 0, 'lien cadeau : la protection a du intervenir'); await a.context().close();
    const b = await neuf(`#defi=mix.espoir.5.abc.100.1&de=${c}`, { accueilli: true, son: false, mus: 0 }); dit(await sain(b, 'lien de defi') === 0, 'lien de defi : la protection a du intervenir'); await b.context().close();
    const d = await neuf(`#defi=${c}.${c}.${c}.${c}.${c}.${c}`, { accueilli: true, son: false, mus: 0 }); dit(await sain(d, 'defi invalide') === 0, 'defi invalide : la protection a du intervenir'); await d.context().close();
  }));
  await nav.close(); srv.close(); ailleurs.close(); dit(!dehors.length, 'un autre site a recu : ' + dehors.join());
  /* textes pieges dans la memoire, sur tous les ecrans */
  const x = await ouvre();
  await Promise.all(PIEGES.map(async t => {
    const m = { prenom: t, club: t, noms: [t, t], duel: true, album: { ['j:' + t]: 2, [t]: 3 }, rec: { [t]: 5 }, tro: { [t]: 1 }, suc: { [t]: 1 }, stat: { [t]: [1, 2] }, eco: { [t]: [1, '2026-01-01'] }, vus: { carriere: [t] }, coupe: { v: 2, id: 'cm', niv: 'espoir', eq: t, tour: 0, sc: [0, 0] } };
    const o = await x.onglet(m); await o.evaluate(garde);
    const r = await o.evaluate(() => { for (const v of ['accueil', 'ecole', 'album', 'vitrine', 'reglages', 'infos', 'partage', 'reve']) T[v](); T.lance('carriere'); T.fin(true); T.accueil(); return new Promise(k => setTimeout(() => k([window.PRIS, REFUS.length, document.querySelectorAll('#app [onerror],#app [onload],#app script').length]), 200)); });
    dit(!r[0] && !r[1] && !r[2], 'memoire piegee ' + t + ' : ' + r);
  }));
  x.erreurs.forEach(e => pb.push('erreur : ' + e)); await x.nav.close(); bilan('securite', pb, n + ' controles');
})();
