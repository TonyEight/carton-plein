// Le jeu face a l'imprevu : appuis au hasard, memoire abimee, interruptions, deux onglets, appareil ancien, reseau defaillant
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const { ouvre, bilan } = require('./outils');
const DUREE = +process.env.SINGE || 25, pause = (p, t) => p.waitForTimeout(t);
/* chaque ecran doit garder une sortie : un bouton actif et visible */
const vivant = p => p.evaluate(() => [...document.querySelectorAll('button:not([disabled])')].some(b => b.getClientRects().length) && !document.querySelector('#secours') && T.pannes.length === 0 ? '' : (document.querySelector('#secours') ? 'secours ' : 'sans issue ') + T.pannes.join(' | ') + ' : ' + document.querySelector('#app').innerText.slice(0, 80)).catch(e => e.message);

async function singes(dit) {
  const { nav, onglet, erreurs } = await ouvre(); let total = 0;
  await Promise.all(Array.from({ length: 5 }, async (_, g) => {
    const p = await onglet({ vit: ['rapide', 'sans', 'normal'][g % 3], niv: ['espoir', 'pro', 'legende'][g % 3], duel: g === 3 }), url = p.url(), trace = []; let s = (g + 1) * 7919 + (+process.env.GRAINE || 0);
    await p.addInitScript(() => { const k = sessionStorage.getItem('copie'); if (k) localStorage.setItem('carton-plein', k); });
    const h = () => (s = s * 16807 % 2147483647) / 2147483647, fin = Date.now() + DUREE * 1000;
    while (Date.now() < fin) {
      const a = h(); total++;
      try {
        if (a < .9) trace.push(await p.evaluate(v => {
          const D = document.querySelector('dialog[open]') || document, b = [...D.querySelectorAll('button,select,input,summary')].filter(e => !e.disabled && e.getClientRects().length && e.type !== 'file'); if (!b.length) return 'rien';
          const e = b[Math.floor(v * b.length)], t = (e.id || JSON.stringify(e.dataset)) + ' ' + (e.textContent || '').slice(0, 16);
          if (e.tagName === 'INPUT') { e.value = ['za', '', 'ronal', 'é', '<b>', '   '][Math.floor(v * 997) % 6]; e.dispatchEvent(new Event('input', { bubbles: true })); } else if (e.tagName === 'SELECT') { e.selectedIndex = Math.floor(v * 991) % e.options.length; e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click(); return t;
        }, h()));
        else if (a < .94) { trace.push('retour'); await p.evaluate(() => history.state && history.state.cp && history.back()); await pause(p, 60); }
        else if (a < .97) { trace.push('recharge'); await p.evaluate(() => sessionStorage.setItem('copie', localStorage.getItem('carton-plein'))); await p.reload(); }
        else { trace.push('clavier'); await p.keyboard.press(['Enter', '1', '2', 'Escape', 'Tab'][Math.floor(h() * 5)]); await pause(p, 150); }
      } catch (e) { if (!/navigat|destroyed/i.test(e.message)) return dit(false, `${g} : ${e.message.slice(0, 120)} apres ${trace.slice(-5).join(' > ')}`); }
      const v = await vivant(p); if (v || erreurs.length) return dit(false, `${g} : ${v} ${erreurs.join(' | ')} apres ${trace.slice(-6).join(' > ')}`);
    }
    dit(url && true, '');
  }));
  await nav.close(); return total + ' actions';
}

async function memoire(dit) {
  const { nav, onglet, erreurs } = await ouvre(), p = await onglet(), url = p.url();
  const bases = await p.evaluate(() => ['cm:France', 'FRA:Lens', 'ballon:'].map(x => { const [id, eq] = x.split(':'); T.commence(id, eq || null); return { ...JSON.parse(JSON.stringify(T.M)), xp: 900, album: { 'j:Zinédine Zidane': 2 }, stat: { carriere: [3, 5], tirs: [1, 2] }, hist: { '2026-12-20': [100, 2, 5] }, eco: { 'p:Gardien': [1, '2026-12-20'] }, rec: { 'carriere-espoir': 300 }, jour: { '2026-12-22-espoir': 200 }, tro: { 'cm-espoir': 1 }, suc: { but: 1 }, vus: { carriere: ['a'] } }; }));
  dit(await p.evaluate(b => b.every(m => T.coupeOk(m.coupe)), bases), 'une competition saine est refusee');
  const MAL = [null, 5, 'x', [], {}, [null], { a: null }, -1, true, 1e99], cas = [];
  const parcourt = (b, o, ch) => { for (const k of Object.keys(o)) { for (const v of MAL) cas.push([b, [...ch, k], v]); if (o[k] && typeof o[k] === 'object' && ch.length < 3) parcourt(b, o[k], [...ch, k]); } };
  bases.forEach((b, i) => parcourt(i, b, []));
  await Promise.all(Array.from({ length: 6 }, async (_, g) => {
    const q = await (await nav.newContext()).newPage(); let e = ''; q.on('pageerror', x => { e = x.message; }); await q.goto(url);
    const l = cas.filter((_, i) => i % 6 === g && (process.env.TOUT || i % 3 === 0));
    for (const [b, ch, v] of l) {
      const m = JSON.parse(JSON.stringify(bases[b])); let o = m; for (const k of ch.slice(0, -1)) o = o[k]; o[ch[ch.length - 1]] = v; e = '';
      await q.evaluate(m => localStorage.setItem('carton-plein', JSON.stringify(m)), m); await q.reload();
      const r = await q.evaluate(() => { const o = [...T.pannes]; try { for (const f of ['ecole', 'album', 'vitrine', 'reglages', 'accueil']) T[f](); const b = document.querySelector('#reprend'); if (b) for (let i = 0; i < 6; i++) { const g = document.querySelector(i ? '#go, #non, #suite:not([hidden]), [data-r], [data-z]' : '#reprend'); if (g) g.click(); } } catch (x) { o.push(x.message); } return [...o, ...T.pannes].join(' | '); }).catch(x => x.message);
      if (e || r) dit(false, `${ch.join('.')} = ${JSON.stringify(v)} : ${e || r}`);
    }
  }));
  for (const brut of ['', '{', 'null', '[]', '"x"', '{"xp":"9"}', '{"__proto__":{"a":1}}']) { const q = await onglet(); await q.addInitScript(b => localStorage.setItem('carton-plein', b), brut); await q.reload(); dit(!await vivant(q), 'texte illisible : ' + brut); }
  await nav.close(); erreurs.forEach(e => dit(false, e)); return cas.length + ' cas possibles';
}

async function interruptions(dit) {
  const { nav, onglet, erreurs } = await ouvre();
  const ouvreVide = async m => { const p = await onglet(m); const c = p.context(), q = await c.newPage(); q.on('pageerror', e => erreurs.push(e.message)); await q.goto(p.url()); await p.close(); return q; }; // sans reecriture de la memoire a chaque ouverture
  const p = await ouvreVide({ prenom: 'Test' });
  await p.evaluate(() => { T.lance('carriere'); T.fin(true); document.querySelector('#suite').click(); T.fin(false, 'x'); }); const xp = await p.evaluate(() => T.M.xp); await p.reload();
  dit(/Partie en cours : Carrière mystère/.test(await p.innerText('#app')) && /Question 3 sur 8/.test(await p.innerText('#app')), 'la partie interrompue est proposee');
  await p.click('#reprendP'); dit(await p.evaluate(x => T.sess.i === 2 && T.sess.res.length === 2 && T.sess.res[0].ok && T.M.xp === x && T.sess.mode === 'carriere', xp), 'la reprise garde les reponses, sans recompter les points');
  await p.evaluate(() => { for (let i = 0; i < 6; i++) { T.fin(true); if (i < 5) document.querySelector('#suite').click(); } }); await p.reload(); dit(/Ton résultat t'attend/.test(await p.innerText('#app')), 'arret juste avant le resultat'); await p.click('#reprendP'); dit(await p.locator('#copie').count() === 1 && await p.evaluate(() => T.M.rec['carriere-espoir'] > 0), 'le resultat est retrouve'); await p.reload(); dit(await p.locator('#reprendP').count() === 0, 'une partie finie n\'est plus proposee');
  const q1 = await p.evaluate(() => { T.lance('jour', true); T.fin(true); document.querySelector('#suite').click(); return T.q.rep; }); await p.reload(); await p.click('#reprendP'); dit(await p.evaluate(r => T.q.rep === r && !!T.sess.jour, q1), 'le defi du jour reprend sur la meme question');
  const d = { mode: 'match', niv: 'espoir', nb: 5, g: 'abcd1234', score: 300, nom: 'Leo' }, suite = await p.evaluate(d => { T.lance(d.mode, false, d); const l = [T.q.rep]; for (let i = 0; i < 4; i++) { T.fin(true); document.querySelector('#suite').click(); l.push(T.q.rep); } T.lance(d.mode, false, d); T.fin(true); document.querySelector('#suite').click(); return l; }, d); await p.reload(); await p.click('#reprendP');
  dit(await p.evaluate(l => { const o = []; for (let i = 1; i < 5; i++) { o.push(T.q.rep); T.fin(true); document.querySelector('#suite').click(); } return o.join() === l.slice(1).join() && /Défi/.test(document.querySelector('h2').textContent); }, suite), 'le defi d\'un copain garde ses questions apres une coupure');
  for (const f of ['{"v":1}', '{"v":1,"quand":' + Date.now() + ',"i":2,"s":{"liste":["zzz"]}}', '[]', 'x']) { await p.evaluate(f => localStorage.setItem('carton-plein-partie', f), f); await p.reload(); dit(!await vivant(p) && await p.locator('#reprendP').count() === 0, 'partie abimee : ' + f.slice(0, 20)); }
  // seance de tirs au but deja gagnee, coupee avant l'ecran suivant
  await p.evaluate(() => { T.commence('cm', 'France'); Object.assign(T.M.coupe, { sc: [1, 1], nq: 4, tab: { m: [1, 1, 1, 1], a: [1, 0, 0, 1] } }); T.garde(); }); await p.reload(); await p.click('#reprend'); await p.click('#go'); dit(/Qualification/.test(await p.innerText('#app')), 'une seance gagnee reste gagnee apres une coupure');
  await p.evaluate(() => { T.M.tab = 0; T.M.coupe = null; T.tirs(null); const i = document.querySelectorAll('[data-z]'); i[0].click(); }); const ok = await p.evaluate(() => !!document.querySelector('.zones .bon:not(.mauvais)') && !document.querySelector('.zones .mauvais')); await p.reload(); dit(await p.evaluate(() => T.M.tab) === (ok ? 1 : 0), 'le record de tirs au but est garde a chaque but');
  // competition coupee a chaque etape, jusqu'au bout
  for (const [id, eq] of [['cm', 'France'], ['FRA', 'Lens'], ['ballon', null]]) { await p.evaluate(([id, eq]) => T.commence(id, eq), [id, eq]); let n = 0; while (n++ < 90 && await p.evaluate(() => !!T.M.coupe)) { await p.reload(); if (!await p.locator('#reprend').count()) { dit(false, id + ' : competition perdue a l\'etape ' + n + ' ' + await p.innerText('.toast').catch(() => '')); break; } await p.evaluate(() => { document.querySelector('#reprend').click(); for (let i = 0; i < 7; i++) { if (T.q && !T.q.fini) { T.fin(Math.random() < .8, 'x'); return; } const z = document.querySelector('[data-z]:not([disabled])'); if (z) { z.click(); return; } const b = document.querySelector('#go, #non'); if (b) b.click(); } }); } dit(n < 90 && !await vivant(p), id + ' : terminee malgre une coupure a chaque etape, ' + n); }
  await nav.close(); erreurs.forEach(e => dit(false, e));
}

async function deuxOnglets(dit) {
  const { nav, onglet, erreurs } = await ouvre(), z = await onglet(), url = z.url(), c = await nav.newContext(), a = await c.newPage(), b = await c.newPage(); for (const p of [a, b]) p.on('pageerror', e => erreurs.push(e.message));
  await a.goto(url); await a.evaluate(() => { T.M.accueilli = true; T.garde(); }); await a.reload(); await b.goto(url);
  await b.evaluate(() => T.lance('carriere')); await a.evaluate(() => { T.lance('match'); T.fin(true); }); await pause(b, 300); /* le navigateur partage la memoire entre onglets avec un leger retard */ await b.evaluate(() => T.fin(true));
  const m = await b.evaluate(() => JSON.parse(localStorage.getItem('carton-plein'))); dit(Object.keys(m.album).length === 2 && m.stat.match && m.stat.carriere, 'le jeu ouvert deux fois garde les deux progressions');
  await a.evaluate(() => { T.reglages('zero'); document.querySelector('[data-zero=tout]').click(); }); await pause(a, 450); await a.click('[data-zero=tout]'); await pause(b, 300); await b.evaluate(() => T.garde()); dit(await b.evaluate(() => { const m = JSON.parse(localStorage.getItem('carton-plein')); return !Object.keys(m.album).length && m.xp === 0; }), 'une remise a zero n\'est pas annulee par l\'autre onglet'); dit(!await vivant(b), 'l\'autre onglet continue');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}

async function appareils(dit) {
  const { nav, onglet, erreurs } = await ouvre();
  const neuf = async (f, m) => { const p = await onglet(m); await p.addInitScript(f); await p.reload(); return p; };
  const joue = p => p.evaluate(async () => { for (const m of ['carriere', 'geste', 'lecture', 'match']) { T.lance(m); T.fin(true); } T.commence('cm', 'France'); T.album(); const v = document.querySelector('[data-f]'); v.click(); const o = document.querySelector('#fic').hasAttribute('open'); document.querySelector('#fer').click(); const f = document.querySelector('#fic').hasAttribute('open'); T.vitrine(); T.reglages(); T.accueil(); return o && !f; });
  const vieux = await neuf(() => { delete window.structuredClone; delete Array.prototype.at; delete Array.prototype.findLastIndex; delete Object.hasOwn; delete HTMLDialogElement.prototype.showModal; delete HTMLDialogElement.prototype.close; delete Element.prototype.animate; delete window.AudioContext; delete window.OfflineAudioContext; delete navigator.__proto__.vibrate; delete navigator.__proto__.clipboard; delete String.prototype.replaceAll; }, { son: true, mus: 1 }); dit(await joue(vieux) && !await vivant(vieux), 'appareil ancien : ' + await vivant(vieux));
  const bloque = await neuf(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('refus'); } }); }); await bloque.click('#go').catch(() => {}); dit(await joue(bloque) && !await vivant(bloque), 'memoire refusee : ' + await vivant(bloque));
  const plein = await neuf(() => { const s = Storage.prototype.setItem; localStorage.removeItem('x'); s.call(localStorage, 'carton-plein-avant', JSON.stringify({ date: '2026-12-01', m: { t: 'a'.repeat(5e4) } })); s.call(localStorage, 'carton-plein-secours', JSON.stringify({ points: [1, 2, 3].map(i => ({ date: '2026-12-0' + i, m: { t: 'a'.repeat(3e4) } })) })); Storage.prototype.setItem = function (k, v) { let n = 0; for (let i = 0; i < localStorage.length; i++) { const c = localStorage.key(i); if (c !== k) n += localStorage.getItem(c).length; } if (n + v.length > 6e4) throw new DOMException('plein', 'QuotaExceededError'); s.call(this, k, v); }; }); await plein.evaluate(() => { T.lance('carriere'); T.fin(true); }); dit(await plein.evaluate(() => JSON.parse(localStorage.getItem('carton-plein')).xp > 0 && !document.querySelector('.toast.x')), 'memoire pleine : la progression du jour passe avant les copies');
  const coupe = await neuf(() => {}); await coupe.evaluate(() => { T.lance('carriere'); T.fin(true); Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => new Promise((_, n) => setTimeout(n, 50)) }, configurable: true }); T.envoie('u', 't', '#absent'); T.copie('t', '#absent'); T.accueil(); }); await pause(coupe, 200); dit(!await vivant(coupe), 'copie terminee apres un changement d\'ecran');
  await nav.close(); erreurs.forEach(e => dit(false, e));
}

async function secours(dit) {
  const { nav, onglet } = await ouvre(), p = await onglet({ xp: 700, prenom: 'Test' });
  await p.evaluate(() => { const c = T.MODES.match.cree; T.MODES.match.cree = () => { throw new Error('essai'); }; T.lance('match'); T.MODES.match.cree = c; }); dit(await p.evaluate(() => T.q && T.q.m === 'carriere' && document.querySelectorAll('[data-r]').length === 4), 'une question impossible est remplacee');
  const casse = f => p.evaluate(f => { setTimeout(() => { throw new Error(f); }, 0); }, f);
  await casse('imprevu'); await pause(p, 100); dit(/Petit arrêt de jeu/.test(await p.innerText('#app')) && !/Error|imprevu|undefined/.test(await p.innerText('#app')), 'une erreur imprevue affiche l\'ecran de secours'); await p.click('#rentre'); dit(await p.locator('.hero').count() === 1 && await p.evaluate(() => T.M.xp >= 700), 'retour au jeu avec la progression');
  await p.evaluate(() => { T.commence('cm', 'France'); }); for (let i = 0; i < 3; i++) { await casse('encore'); await pause(p, 600); await p.click('#rentre'); } dit(await p.evaluate(() => T.M.coupe === null) && await p.locator('.hero').count() === 1, 'une competition qui plante trois fois est ecartee');
  await p.evaluate(() => { T.M.stat = null; T.M.album = null; }); await casse('memoire'); await pause(p, 600); await p.click('#rentre'); dit(await p.locator('.hero').count() === 1 && await p.evaluate(() => T.M.prenom === 'Test'), 'une memoire inutilisable ne bloque pas le jeu');
  const seul = await p.evaluate(() => { T.M.niv = 'pro'; T.setSess({ niv: 'pro' }); let n = 0; for (let i = 0; i < 1500; i++) { const h = T.MODES.vestiaire.cree().vue(6), j = T.D.joueurs.filter(j => h.includes('<b>' + j.n.replace(/'/g, '&#39;') + '</b>')); if (new Set(j[0].c.map(c => c[0]).filter(c => j.every(x => x.c.some(k => k[0] === c)))).size !== 1) n++; } return n; }); dit(seul === 0, 'vestiaire : deux clubs possibles, ' + seul);
  await nav.close();
}

async function reseau(dit) {
  const racine = path.join(__dirname, '..'), html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8'), type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }; let mode = '';
  const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.setHeader('cache-control', 'no-store'); if (f === 'index.html' && mode) { if (mode === '500' || mode === '404') { r.statusCode = +mode; return r.end('<h1>Erreur</h1>'); } if (mode === 'coupee') return r.end(html.slice(0, 700000)); if (mode === 'portail') return r.end('<html><body>Connecte-toi au wifi</body></html>'); if (mode === 'neuve') return r.end(html.replace('<title>', '<title>Neuve ')); } try { r.end(fs.readFileSync(path.join(racine, f))); } catch (e) { r.statusCode = 404; r.end(); } });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, nav = await chromium.launch(), c = await nav.newContext(), p = await c.newPage(), pret = () => p.evaluate(() => !!window.cartonPret && !!document.querySelector('.hero, .bienv'));
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await pause(p, 600); await p.reload(); await pause(p, 400);
  for (mode of ['500', '404', 'coupee', 'portail']) { await p.goto(url + '?x=' + mode); dit(await pret(), 'reponse ' + mode + ' : la copie prend le relais'); }
  await c.setOffline(true); await p.goto(url + '#pour=Test'); dit(await pret() || await p.locator('#boite').count() === 1, 'hors reseau, apres des reponses defaillantes'); await c.setOffline(false);
  mode = 'neuve'; await p.goto(url + '?n=1'); dit(/^Neuve/.test(await p.title()), 'une nouvelle version saine s\'affiche'); await pause(p, 300); await c.setOffline(true); await p.goto(url + '?n=2'); dit(/^Neuve/.test(await p.title()), 'et remplace la copie'); dit(await p.evaluate(async () => (await (await caches.open('carton-plein')).keys()).filter(k => k.url.includes('?')).length) === 0, 'une seule copie de la page');
  const v = await (await nav.newContext({ serviceWorkers: 'block' })).newPage(); mode = 'coupee'; await v.goto(url); await pause(v, 200); dit(/n'a pas pu démarrer/.test(await v.innerText('#app')), 'page coupee en route : un message, pas un ecran vide');
  mode = 'x'; const t = await (await nav.newContext({ serviceWorkers: 'block' })).newPage(); await t.addInitScript(() => { JSON.parse = () => { throw new Error('non'); }; }); await t.goto(url); await pause(t, 200); dit(/Essayer encore/.test(await t.innerText('#app')), 'demarrage impossible : un message et un bouton');
  await nav.close(); srv.closeAllConnections(); srv.close();
}
(async () => {
  const lance = async ([nom, f]) => { const pb = []; let n = 0, d = ''; try { d = await f((ok, t) => { n++; if (!ok) pb.push(t); }) || ''; } catch (e) { pb.push('interrompu : ' + e.message.slice(0, 400)); } bilan(nom, pb, d || n + ' controles'); };
  await Promise.all([['interruptions', interruptions], ['deux onglets', deuxOnglets], ['appareils anciens ou bloques', appareils], ['ecran de secours', secours], ['reseau defaillant', reseau]].map(lance));
  await lance(['memoire abimee', memoire]); await lance(['appuis au hasard', singes]);
  process.exit(process.exitCode || 0);
})();
