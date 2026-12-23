// Le jeu sur WebKit, le moteur de Safari. A part de la suite : demande Linux, WebKitWebDriver et xvfb (paquets webkit2gtk-driver et xvfb)
const { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path');
const { expose, bilan } = require('./outils');
const racine = path.join(__dirname, '..'), attend = t => new Promise(o => setTimeout(o, t)), MB = ['4.1', '4.0'].map(v => `/usr/lib/${process.arch === 'arm64' ? 'aarch64' : 'x86_64'}-linux-gnu/webkit2gtk-${v}/MiniBrowser`).find(fs.existsSync);
if (!MB) { console.log('ignore  webkit : MiniBrowser introuvable'); process.exit(0); }
const type = { '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const html = expose(fs.readFileSync(path.join(racine, 'index.html'), 'utf8'), "window.ERR=[];addEventListener('error',e=>ERR.push(e.message));addEventListener('unhandledrejection',e=>ERR.push('rejet '+(e.reason&&e.reason.message||e.reason)));");
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].slice(1); if (!f) { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(html); } try { r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(path.join(racine, f))); } catch (e) { r.statusCode = 404; r.end(); } });
const demande = (methode, url, corps) => new Promise((o, n) => { const r = http.request({ host: '127.0.0.1', port: 4455, path: url, method: methode, headers: { 'content-type': 'application/json' } }, x => { let t = ''; x.on('data', c => t += c); x.on('end', () => { const j = JSON.parse(t); j.value && j.value.error ? n(new Error(j.value.message)) : o(j.value); }); }); r.on('error', n); if (corps) r.write(JSON.stringify(corps)); r.end(); });
(async () => {
  await new Promise(o => srv.listen(0, o)); const d = spawn('xvfb-run', ['-a', 'WebKitWebDriver', '--port=4455'], { stdio: 'ignore', detached: true }), pb = []; let id, n = 0;
  const dit = (ok, t) => { n++; if (!ok) pb.push(t); }; await attend(2500);
  try {
    const s = await demande('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: MB, args: ['--automation'] } } } }); id = '/session/' + s.sessionId;
    const js = f => demande('POST', id + '/execute/async', { script: `const cb=arguments[0];(${f})().then(cb,e=>cb('erreur '+e.message))`, args: [] });
    await demande('POST', id + '/timeouts', { script: 120000 }); await demande('POST', id + '/window/rect', { width: 430, height: 900 }); await demande('POST', id + '/url', { url: `http://localhost:${srv.address().port}/#pour=Test` }); await attend(800);
    const cadeau = await js(async () => { document.querySelector('#boite').click(); await new Promise(o => setTimeout(o, 500)); document.querySelector('#entre').click(); document.querySelector('#go').click(); return !!document.querySelector('.hero'); }); dit(cadeau === true, 'cadeau et premier acces : ' + cadeau);
    const jeux = await js(async () => { const o = []; for (const niv of ['espoir', 'pro', 'legende']) { T.M.niv = niv; for (const m in T.MODES) if (m !== 'ecole') for (let i = 0; i < 4; i++) { T.lance(m); const b = [...document.querySelectorAll('[data-r]')]; if (b.length) b.find(x => T.q.choix[x.dataset.r] === T.q.rep).click(); else T.fin(true); if (!document.querySelector('.verdict:not(.non)')) o.push(m + ' ' + niv); } } for (const f of ['ecole', 'album', 'vitrine', 'reglages', 'infos', 'partage', 'accueil']) T[f](); return o.join(); }); dit(jeux === '', 'jeux et ecrans : ' + jeux);
    const comp = await js(async () => { for (const id in T.COMPS) { T.M.coupe = null; const c = T.COMPS[id]; T.commence(id, c.eq ? c.eq()[0] : null); let g = 0; while (T.M.coupe && g++ < 400) { if (T.q && !T.q.fini) { T.fin(Math.random() < .8, 'x'); continue; } const b = document.querySelector('[data-z]:not([disabled])') || document.querySelector('#suite:not([hidden]),#go,#non'); if (b) b.click(); } if (g >= 400) return 'bloquee ' + id; } return ''; }); dit(comp === '', 'competitions : ' + comp);
    dit(await js(async () => { T.accueil(); return !!await T.creeCarte(); }) === true, 'carte de joueur creee puis relue');
    const son = await js(async () => { T.M.son = true; T.M.mus = 1; T.M.muet = false; T.moteur(); const b = await T.composer(); for (const k in T.SONS) T.effet(k); return b.length === 5 && b.every(x => { let m = 0; for (const v of x.getChannelData(0)) m = Math.max(m, Math.abs(v)); return m > .05 && m < 1.5; }); }); dit(son === true, 'musique et effets : ' + son);
    dit(await js(async () => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(o => setTimeout(o, 5000))])) === true, 'jeu hors reseau');
    const err = await js(async () => [...ERR, ...T.pannes].join(' | ')); dit(err === '', err);
  } catch (e) { pb.push('interrompu : ' + e.message.slice(0, 300)); }
  if (id) await demande('DELETE', id).catch(() => {}); try { process.kill(-d.pid); } catch (e) {} srv.closeAllConnections(); srv.close(); bilan('webkit', pb, n + ' controles'); process.exit(process.exitCode || 0);
})();
