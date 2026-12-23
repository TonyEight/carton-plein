// Garde une copie du jeu pour jouer sans reseau.
// Le reseau passe en premier. S'il ne repond pas en 2,5 secondes, la copie s'affiche et la mise a jour se fait en arriere-plan.
const C = 'carton-plein', FICHIERS = ['./', 'carton.webmanifest', 'icone.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FICHIERS))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const copie = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  const reseau = fetch(e.request).then(async r => { if (r.ok) { const k = r.clone(); await (await caches.open(C)).put(e.request, k); } return r; });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith((async () => {
    const lent = new Promise(ok => setTimeout(ok, 2500)).then(copie);
    try { return await Promise.race([reseau, lent.then(r => r || reseau)]); } catch (x) { return (await copie()) || Response.error(); }
  })());
});
